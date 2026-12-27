import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const SOURCE = ts.transpileModule(readFileSync(new URL("../../lib/ga4.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function load({ url = "https://vientonorte.io/aruma/flash/", qa = false, stored = {}, referrer = "", cookies = [] } = {}) {
  const store = new Map(Object.entries(stored));
  const written = [];
  const u = new URL(url);
  const location = { href: u.href, hostname: u.hostname, host: u.hostname, origin: u.origin, pathname: u.pathname, search: u.search };
  const scripts = [];
  const document = {
    referrer,
    get cookie() { return cookies.join("; "); },
    set cookie(v) { written.push(v); },
    querySelector: () => scripts[0] ?? null,
    createElement: () => ({ setAttribute() {} }),
    head: { appendChild: (s) => scripts.push(s) },
  };
  const localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  location.hash = u.hash;
  const replaced = [];
  const sent = []; let reloadCount = 0; location.reload = () => { reloadCount++; };
  const window = { navigator: { sendBeacon: (u) => { sent.push(String(u)); return true; } }, fetch: async (u) => { sent.push(String(u)); }, location, history: { state: null, replaceState: (_s, _t, href) => replaced.push(href) } };
  const mod = { exports: {} };
  vm.runInNewContext(SOURCE, { module: mod, exports: mod.exports, require: () => ({ IS_QA_BUILD: qa }), window, document, location, localStorage, URL, Set, WeakMap, Response, console, Event });
  return { sent, reloads: () => reloadCount, ga: mod.exports, window, store, written, scripts, replaced };
}

const consent = (analytics, ads) => JSON.stringify({ analytics, ads, ts: 1, version: 1 });
const saved = (env, key) => JSON.parse(env.store.get(key));
const events = (env) => (env.window.dataLayer ?? []).map((a) => Array.from(a));

test("Aceptar conserva ads:true", () => {
  const stored = { "vn-consent-v1": consent(true, true) };
  const env = load({ stored });
  assert.equal(saved(env, "vn-consent-v1").ads, true);
  env.ga.writeConsent(true);
  assert.equal(saved(env, "vn-consent-v1").analytics, true);
  assert.equal(saved(env, "vn-consent-v1").ads, true);
});

test("Sin publicidad aceptada", () => {
  // Caso sin stored
  const env1 = load({});
  env1.ga.writeConsent(true);
  assert.equal(saved(env1, "vn-consent-v1")?.ads, false);

  // Caso con stored consent(false,false)
  const env2 = load({ stored: { "vn-consent-v1": consent(false, false) } });
  env2.ga.writeConsent(true);
  assert.equal(saved(env2, "vn-consent-v1")?.ads, false);
});

test("Rechazar revoca todo", () => {
  const stored = { "vn-consent-v1": consent(true, true) };
  const env = load({ stored });
  env.ga.writeConsent(false);
  assert.equal(saved(env, "vn-consent-v1").analytics, false);
  assert.equal(saved(env, "vn-consent-v1").ads, false);
});

test('QA no toca producción', () => {
  const casos = [
    { qa: true, url: "https://vientonorte.io/aruma/qa/flash/" },
    { qa: false, url: "https://vientonorte.io/aruma/qa/" },
    { qa: false, url: "https://preview.example.test/aruma/" },
    { qa: false, url: "http://localhost/aruma/" }
  ];

  for (const caso of casos) {
    const original = consent(true, true);
    const env = load({ ...caso, stored: { "vn-consent-v1": original }, cookies: ["_ga=1"] });
    assert.equal(env.ga.readConsent(), null);

    for (const granted of [true, false]) {
      env.ga.writeConsent(granted);
      assert.equal(env.store.get("vn-consent-v1"), original);
      assert.equal(env.store.has("aruma-qa-consent-v1"), true);
      env.ga.revokeGa4();
      assert.equal(env.written.length, 0);
      assert.equal(env.ga.canTrack(), false);
      assert.equal(env.ga.loadGa4(), false);
      assert.equal(env.scripts.length, 0);
    }
  }
});

test("QA no borra cookies", () => {
  const env = load({ qa: true, cookies: ["_ga=1", "_gid=2"] });
  env.ga.revokeGa4();
  assert.equal(env.written.length, 0);
});

test("Producción borra _ga, _gid, _gat, _gcl y _gac", () => {
  const googleCookies = ["_ga=1", "_ga_ABC=1", "_gid=2", "_gat=1", "_gcl_au=3", "_gac_x=4"];
  const otherCookie = "otra=5";
  const allCookies = [...googleCookies, otherCookie];
  
  const env = load({ cookies: allCookies });
  env.ga.revokeGa4();

  // Verificar que se escribieron las cookies de Google
  for (const cookieName of googleCookies) {
    const namePrefix = cookieName.split('=')[0];
    assert.ok(env.written.some(w => w.startsWith(namePrefix + "=") && w.includes("domain=.vientonorte.io")));
  }

  // Verificar que no se borró la otra cookie
  assert.equal(env.written.every(w => !w.startsWith("otra=")), true);
});

test("sanitizeUrl", () => {
  const input = "https://vientonorte.io/aruma/?utm_source=ig&email=a@b.cl&utm_medium=x@y.cl&utm_campaign=a%40b.cl&gclid=" + "z".repeat(257) + "&utm_term=ok&utm_term=dos#frag";
  const env = load({});
  const result = env.ga.sanitizeUrl(input);
  assert.equal(result, "https://vientonorte.io/aruma/?utm_source=ig&utm_term=ok");
});

test("page_referrer saneado", () => {
  const stored = { "vn-consent-v1": consent(true, false) };
  const referrer = "https://vientonorte.io/contacto/?email=a@b.cl&nombre=Ana&utm_source=ig";
  const env = load({ stored, referrer });

  env.ga.loadGa4();
  env.ga.trackEvent("page_view", {});

  const jsonEvents = JSON.stringify(events(env));
  
  assert.ok(!jsonEvents.includes("a@b.cl"));
  assert.ok(!jsonEvents.includes("Ana"));
  assert.ok(jsonEvents.includes('page_referrer":"https://vientonorte.io/contacto/?utm_source=ig'));
});

test("Arüma nunca activa publicidad", () => {
  const stored = { "vn-consent-v1": consent(true, true) };
  const env = load({ stored });
  
  // Simular que ya se cargó GA4 (escribe el evento de consentimiento)
  env.ga.loadGa4();

  const consentEvents = events(env).filter(e => e[0] === "consent");
  assert.ok(consentEvents.length > 0);

  for (const e of consentEvents) {
    const config = e[2];
    // Verificar que no tiene las propiedades de ads concedidas
    assert.notEqual(config.ad_storage, "granted");
    assert.notEqual(config.ad_user_data, "granted");
    assert.notEqual(config.ad_personalization, "granted");
  }
});

test("Marca y referrer en config", () => {
  const stored = { "vn-consent-v1": consent(true, false) };
  const referrer = "https://vientonorte.io/contacto/?email=a@b.cl&utm_source=ig";
  const env = load({ stored, referrer });

  env.ga.loadGa4();
  
  // Buscar evento config
  const configEvent = events(env).find(e => e[0] === "config");
  assert.ok(configEvent);
  assert.equal(configEvent[2].brand, "aruma");
  assert.equal(configEvent[2].send_page_view, false);
  assert.equal(configEvent[2].page_referrer, "https://vientonorte.io/contacto/?utm_source=ig");

  env.ga.trackEvent("page_view", {});
  
  const pageViewEvent = events(env).find(e => e[0] === "event" && e[1] === "page_view");
  assert.ok(pageViewEvent);
  assert.equal(pageViewEvent[2].page_referrer, "https://vientonorte.io/contacto/?utm_source=ig");
  assert.ok(!pageViewEvent[2].page_referrer.includes("a@b.cl"));
});

test('cleanAddressBar', () => {
  const url = "https://vientonorte.io/aruma/flash/?utm_source=ig&email=a@b.cl&estilo=grabado&q=x#reserva";
  const prod = load({ url });
  prod.ga.cleanAddressBar();
  assert.equal(prod.replaced.length, 1);
  assert.equal(prod.replaced[0], "https://vientonorte.io/aruma/flash/?utm_source=ig&estilo=grabado#reserva");

  const qa = load({ url, qa: true });
  qa.ga.cleanAddressBar();
  assert.equal(qa.replaced.length, 0);
});

test("syncPageFields no envía eventos", () => {
  const stored = { "vn-consent-v1": consent(true, false) };
  const env = load({ stored });
  
  env.ga.loadGa4();
  
  // Contar eventos tipo 'event' antes de sync
  let countBefore = events(env).filter(e => e[0] === "event").length;

  env.ga.syncPageFields();

  // Contar después
  const countAfter = events(env).filter(e => e[0] === "event").length;
  
  assert.equal(countBefore, countAfter);
  
  // El último evento debe ser 'set' (o similar), no un nuevo 'event' de página
  const lastEvent = events(env)[events(env).length - 1];
  assert.equal(lastEvent[0], "set");
});

test('guardia: tras revocar no sale ningún envío y al aceptar vuelve', async () => {
  const env = load({ stored: { "vn-consent-v1": consent(true, false) } });
  env.ga.installSendGuard(); env.ga.installSendGuard();
  const url = "https://www.google-analytics.com/g/collect?en=scroll";
  env.window.navigator.sendBeacon(url); assert.equal(env.sent.length, 1);
  env.ga.writeConsent(false);
  assert.equal(env.window.navigator.sendBeacon(url), true);
  await env.window.fetch(url);  // la prueba es async
  assert.equal(env.sent.length, 1);
  env.window.navigator.sendBeacon("https://example.test/otro"); assert.equal(env.sent.length, 2);
  env.ga.writeConsent(true);
  env.window.navigator.sendBeacon(url); assert.equal(env.sent.length, 3);
});

test('revocar recarga solo si gtag estaba cargado', () => {
  const a = load(); a.ga.revokeGa4(); assert.equal(a.reloads(), 0);
  const b = load({ stored: { "vn-consent-v1": consent(true, false) } }); b.ga.loadGa4(); assert.equal(b.scripts.length, 1); b.ga.revokeGa4(); assert.equal(b.reloads(), 1);
});

test("si no se puede guardar el borrador: no recarga y los envíos siguen cortados aunque vuelva a aceptar", () => {
  const env = load({ stored: { "vn-consent-v1": consent(true, false) } });
  env.ga.loadGa4();
  env.window.dispatchEvent = () => false;
  env.ga.writeConsent(false);
  env.ga.revokeGa4();
  env.ga.writeConsent(true);
  env.window.navigator.sendBeacon("https://www.google-analytics.com/g/collect?en=scroll");
  assert.equal(env.reloads(), 0);
  assert.equal(env.sent.length, 0);
});

test('guardia: tras revocar no salen los envíos de diagnóstico de la etiqueta', async () => {
  const env = load({ stored: { "vn-consent-v1": consent(true, false) } });
  env.ga.installSendGuard();
  env.ga.writeConsent(false);
  await env.window.fetch("https://www.googletagmanager.com/td?id=G-X");
  assert.equal(env.sent.length, 0);
  await env.window.fetch("https://www.googletagmanager.com/a?id=G-X");
  assert.equal(env.sent.length, 0);
  await env.window.navigator.sendBeacon("https://www.googletagmanager.com/a?id=G-X", new ArrayBuffer(0));
  assert.equal(env.sent.length, 0);
  await env.window.fetch("https://www.googletagmanager.com/gtag/js?id=G-X");
  assert.equal(env.sent.length, 1);
});
