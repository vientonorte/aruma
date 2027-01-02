"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { fillQuote, quoteFieldLabels, quoteMessage, type FlashItem } from "@/lib/flash";
import { type Locale } from "@/lib/i18n/dictionary";
import { INSTAGRAM_DM_URL } from "@/lib/instagram";
import { withBasePath } from "@/lib/site-path";

type Labels = typeof es;

const es = {
  toggle: "Instagram, formulario y correo",
  copyMessage: "Copiar mensaje",
  copyEmail: "Copiar correo",
  copied: "Copiado",
  copyFailed: "No se pudo copiar. El texto quedó seleccionado para copiarlo manualmente.",
  email: "Correo",
  subject: "Asunto",
  message: "Mensaje para Instagram o correo",
  instagram: "Abrir mensaje directo de Instagram",
  instagramHint: "Copia el mensaje y pégalo en Instagram.",
  form: "Formulario",
  formHint: "Este formulario prepara un mensaje en tu navegador. No lo envía automáticamente.",
  design: "Diseño",
  ref: "Ref.",
  prepare: "Preparar mensaje",
  consent: "Acepto usar estos datos para responder a mi cotización.",
  privacy: "Política de privacidad",
  openEmail: "Abrir en mi correo",
  prepared: "Mensaje preparado. Puedes copiarlo o abrir tu correo.",
};

const pt: Labels = {
  "toggle": "Instagram, formulário e e-mail",
  "copyMessage": "Copiar mensagem",
  "copyEmail": "Copiar e-mail",
  "copied": "Copiado",
  "copyFailed": "Não foi possível copiar. O texto ficou selecionado para copiá-lo manualmente.",
  "email": "E-mail",
  "subject": "Assunto",
  "message": "Mensagem para Instagram ou e-mail",
  "instagram": "Abrir mensagem direta do Instagram",
  "instagramHint": "Copie a mensagem e cole no Instagram.",
  "form": "Formulário",
  "formHint": "Este formulário prepara uma mensagem em seu navegador. Não envia automaticamente.",
  "design": "Design",
  "ref": "Ref.",
  "prepare": "Preparar mensagem",
  "consent": "Aceito usar esses dados para responder à minha cotação.",
  "privacy": "Política de privacidade",
  "openEmail": "Abrir no meu e-mail",
  "prepared": "Mensagem preparada. Você pode copiá-la ou abrir seu e-mail."
};

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const button =
  "inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-surface px-3 py-2 text-center text-xs font-medium text-gris-texto hover:border-line-strong " +
  focus;
const field =
  "block w-full min-w-0 rounded-lg border border-line bg-surface p-2 text-sm text-gris-texto " + focus;
const link = "inline-flex min-h-11 items-center font-medium text-gris-texto underline underline-offset-2 " + focus;

async function copyText(text: string, field: HTMLElement | null): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback
    }
  }

  if (field) {
    try {
      field.focus();
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(field);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      return document.execCommand('copy');
    } catch {
      // Ignorar erro de execCommand
    }
  }

  return false;
}

function formLabels(l: string): string {
  return l.replace(/^-\s*/, "").replace(/:$/, "");
}

export function FlashQuoteChannels({ item, locale, email }: { item: FlashItem; locale: Locale; email: string }) {
  const l: Labels = locale === "pt" ? pt : es;
  const id = useId();
  const title = locale === "pt" ? item.name_pt : item.name_es;
  const context = ": " + title + " (Ref. " + item.ref + ")";
  const { subject, body } = quoteMessage(item, locale);
  const labels = quoteFieldLabels[locale];
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState("");
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const emailRef = useRef<HTMLParagraphElement>(null);
  const preparedRef = useRef<HTMLTextAreaElement>(null);
  const [prepared, setPrepared] = useState("");
  const names = ["zone", "size", "schedule", "phone"] as const;

  async function copy(text: string, element: HTMLElement | null) {
    setStatus("");
    const ok = await copyText(text, element);
    setStatus(ok ? l.copied : l.copyFailed);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get("consent") !== "on") return;
    setPrepared(fillQuote(body, labels, names.map((n) => String(data.get(n) ?? ""))));
    setStatus(l.prepared);
  }

  return (
    <details
      className="mt-2 min-w-0 text-xs"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true);
      }}
    >
      <summary className={"flex min-h-11 cursor-pointer items-center rounded-lg px-1 font-medium underline underline-offset-2 " + focus}>
        {l.toggle}
        <span className="sr-only">{context}</span>
      </summary>

      <div className="flex min-w-0 flex-col gap-3 pt-2">
        <div>
          {email && (
            <>
              <p className="font-medium">{l.email}</p>
              <p ref={emailRef} tabIndex={-1} className="mb-2 break-all select-all">{email}</p>
              <button type="button" data-copy="email" className={button} aria-label={l.copyEmail + context} onClick={() => copy(email, emailRef.current)}>
                {l.copyEmail}
              </button>
            </>
          )}
        </div>

        {opened ? (
          <>
            <div>
              <label htmlFor={id + "-subject"} className="mb-1 block font-medium">{l.subject}</label>
              <input id={id + "-subject"} type="text" readOnly value={subject} className={field} />
            </div>
            <div>
              <label htmlFor={id + "-message"} className="mb-1 block font-medium">{l.message}</label>
              <textarea id={id + "-message"} ref={messageRef} data-quote="message" readOnly rows={6} value={body} className={field} />
            </div>
            <button type="button" data-copy="message" className={button} aria-label={l.copyMessage + context} onClick={() => copy(body, messageRef.current)}>
              {l.copyMessage}
            </button>
          </>
        ) : (
          <noscript>
            <p className="font-medium">{l.subject}: {subject}</p>
            <p className="mt-2 whitespace-pre-line break-words select-all">{body}</p>
          </noscript>
        )}

        <div>
          <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className={link}>
            {l.instagram}
            <span className="sr-only">{context}</span>
          </a>
          <p>{l.instagramHint}</p>
        </div>

        {opened && (
          <form onSubmit={submit} onChange={() => setPrepared("")} method="dialog" aria-label={l.form + context} className="flex min-w-0 flex-col gap-2 border-t border-line pt-3">
            <p id={id + "-form"} className="text-sm font-semibold">{l.form}</p>
            <p>{l.formHint}</p>
            <label htmlFor={id + "-design"} className="font-medium">{l.design}</label>
            <input id={id + "-design"} name="design" readOnly value={title} className={field} />
            <label htmlFor={id + "-ref"} className="font-medium">{l.ref}</label>
            <input id={id + "-ref"} name="ref" readOnly value={item.ref} className={field} />
            {names.map((name, i) => (
              <div key={name}>
                <label htmlFor={id + "-" + name} className="mb-1 block font-medium">{formLabels(labels[i])}</label>
                <input
                  id={id + "-" + name}
                  name={name}
                  type={name === "phone" ? "tel" : "text"}
                  autoComplete={name === "phone" ? "tel" : "off"}
                  maxLength={200}
                  className={field}
                />
              </div>
            ))}
            <label className="flex min-h-11 items-start gap-2 py-2">
              <input type="checkbox" name="consent" required className={"mt-0.5 h-4 w-4 shrink-0 " + focus} />
              <span>{l.consent}</span>
            </label>
            <a href={withBasePath(locale === "pt" ? "/pt/privacidad/" : "/privacidad/")} hrefLang={locale === "pt" ? "pt-BR" : "es"} className={link}>{l.privacy}</a>
            <button type="submit" className={button}>{l.prepare}</button>
            {prepared && (
              <>
                <label htmlFor={id + "-prepared"} className="font-medium">{l.message}</label>
                <textarea id={id + "-prepared"} ref={preparedRef} readOnly rows={6} value={prepared} className={field} />
                <button type="button" data-copy="prepared" className={button} aria-label={l.copyMessage + " — " + l.form + context} onClick={() => copy(prepared, preparedRef.current)}>
                  {l.copyMessage}
                </button>
                {email && (
                  <a
                    className={link}
                    href={"mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(prepared)}
                  >
                    {l.openEmail}
                  </a>
                )}
              </>
            )}
          </form>
        )}
        <p role="status" aria-live="polite" aria-atomic="true" className="text-xs">{status}</p>
      </div>
    </details>
  );
}
