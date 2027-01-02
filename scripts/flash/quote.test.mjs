import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./load-ts.mjs";

const { flashItems, quoteMessage, quoteMailto } = load("@/lib/flash");

const expected = {
  es: ["Zona del cuerpo:", "Tamaño deseado:", "Días/horarios preferidos:", "Teléfono/WhatsApp:"],
  pt: ["Zona do corpo:", "Tamanho desejado:", "Dias/horários preferidos:", "Telefone/WhatsApp:"],
};

test("todas las referencias del catálogo son únicas", () => {
  assert.ok(flashItems.length > 0);
  assert.equal(new Set(flashItems.map((i) => i.ref)).size, flashItems.length);
  for (const item of flashItems) assert.match(item.ref, /^[A-Z]{3}-\d{3,}$/);
});

for (const locale of ["es", "pt"]) {
  test("cada cotización lleva el diseño, su Ref. y los datos mínimos (" + locale + ")", () => {
    for (const item of flashItems) {
      const { subject, body } = quoteMessage(item, locale);
      const title = locale === "pt" ? item.name_pt : item.name_es;
      assert.ok(subject.includes(title), item.ref);
      assert.ok(subject.includes(item.ref), item.ref);
      assert.ok(body.includes(title), item.ref);
      assert.ok(body.includes(item.ref), item.ref);
      assert.ok(!subject.includes(item.id) && !body.includes(item.id), item.ref);
      const lines = body.split("\r\n");
      for (const field of expected[locale]) assert.ok(lines.includes(field), item.ref + " " + field);
      assert.equal(body.replace(/\r\n/g, "").includes("\n"), false);

      const href = quoteMailto("qa@example.invalid", item, locale);
      assert.ok(href.startsWith("mailto:qa@example.invalid?"));
      assert.ok(!href.includes(" "));
      const params = new URLSearchParams(href.slice(href.indexOf("?") + 1));
      assert.equal(params.get("subject"), subject);
      assert.equal(params.get("body"), body);
    }
  });
}
