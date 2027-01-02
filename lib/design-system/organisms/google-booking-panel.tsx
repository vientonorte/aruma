/**
 * ARUMA v2 — Panel de reserva con selector de sesión → Google Calendar Appointments
 */

'use client';

import React, { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Calendar, Mail, Shield, Clock, AlertTriangle } from 'lucide-react';
import { ButtonLink } from '../atoms/button';
import { Card } from '../atoms/card';
import { Heading, Text, Overline } from '../atoms/typography';
import { Badge } from '../atoms/badge';
import { StatusMessage } from '../molecules/status-message';
import { useBrandConfig } from '@/lib/use-brand-config';
import {
  isValidBookingUrl,
  resolveBookingUrlFromConfig,
} from '@/lib/brand-storage';
import type { SessionType } from '@/lib/brand.config';
import { withBasePath } from '@/lib/site-path';
import { useI18n } from '@/lib/i18n/context';
import { fill, getDictionary, translateSession, type Locale } from '@/lib/i18n/dictionary';
import { formatBusinessHours } from '@/lib/business-hours';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/instagram';
import { CALENDAR_BOOKING_ENABLED } from '@/lib/calendar-booking';

/** Notas de puesta en marcha. El build público (NODE_ENV=production) no las pinta. */
const SHOW_STUDIO_SETUP = process.env.NODE_ENV !== 'production';

/** Mailto de respaldo — no expone inbox privado; solo canal público. Textos en el diccionario. */
function buildReservationMailto(
  email: string,
  sessionName: string,
  locale: Locale,
  duration?: string,
): string {
  const m = getDictionary(locale).mailto;
  const sesion = duration ? `${sessionName} (${duration})` : sessionName;
  const subject = fill(m.subject, { session: sessionName });
  const body = [
    m.greeting,
    '',
    fill(m.wantToBook, { session: sesion }),
    '',
    m.leaveData,
    '',
    m.name,
    m.schedule,
    m.phone,
    m.idea,
    m.notes,
    '',
    m.thanks,
    '',
    m.signoff,
    '',
  ].join('\r\n');
  // RFC 6068: espacios como %20, no '+'. URLSearchParams usa '+' y los
  // clientes de correo lo muestran literal («Hola+Estudio»).
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const BENEFIT_ICONS = [Calendar, Mail, Clock, Shield];

function SessionCard({
  session,
  selected,
  onSelect,
}: {
  session: SessionType;
  selected: boolean;
  onSelect: () => void;
}) {
  const inputId = `session-${session.id}`;

  return (
    <label
      htmlFor={inputId}
      className={`block cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
        selected
          ? 'border-botanical bg-botanical/10 ring-1 ring-botanical/50'
          : 'border-line bg-background/40 hover:border-line-strong'
      }`}
    >
      <input
        type="radio"
        id={inputId}
        name="session-type"
        value={session.id}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 text-left">
          <span className="font-semibold text-foreground">{session.name}</span>
          {session.featured && (
            <Badge variant="botanical" size="sm" className="ml-2 align-middle">
              Signature
            </Badge>
          )}
          <Text size="sm" muted className="mt-1.5">
            {session.description}
          </Text>
        </div>
        <div className="shrink-0 text-right text-xs text-muted">
          <div className="font-medium text-botanical">{session.duration}</div>
          {session.priceLabel && <div className="mt-0.5">{session.priceLabel}</div>}
        </div>
      </div>
    </label>
  );
}

export function GoogleBookingPanel() {
  const config = useBrandConfig();
  const { locale, t } = useI18n();
  const b = t.booking;
  const sessions = config.sessionTypes.map((s) => translateSession(s, locale));
  const businessHours = formatBusinessHours(config.businessHoursRules, config.timezone, locale);
  const [selectedId, setSelectedId] = useState(config.sessionTypes[0]?.id ?? '');
  const selectedSession = sessions.find((s) => s.id === selectedId) ?? sessions[0];
  const bookingUrl = CALENDAR_BOOKING_ENABLED ? resolveBookingUrlFromConfig(config, selectedSession) : '';
  const bookingReady = isValidBookingUrl(bookingUrl);
  const contactEmail = config.contactEmail?.trim();

  return (
    <Card variant="botanical" className="mx-auto w-full max-w-2xl p-5 sm:p-8">
      <div className="px-1 text-center sm:px-2">
        <Overline>{b.step1}</Overline>
        <Heading as="h3" className="mt-2 text-xl sm:text-2xl">
          {b.heading}
        </Heading>
        <Text size="sm" muted className="mx-auto mt-3 max-w-md">
          {b.intro}
        </Text>
      </div>

      {CALENDAR_BOOKING_ENABLED && !bookingReady && SHOW_STUDIO_SETUP && (
        <div className="mt-6 sm:mt-8">
          <StatusMessage
            type="warning"
            title="Agenda Google aún no conectada"
            message="No hay bookingUrl de calendar.app.google en la marca. Por eso no se abre el calendario de citas: hay que crear la página de reservas ĀRŪḾA y pegar el link. Mientras tanto usa «Escribir para reservar» (mailto)."
          />
          <div className="mt-4 rounded-xl border border-line bg-background/60 p-4 text-left text-sm text-muted sm:p-5">
            <p className="flex items-start gap-2 font-medium text-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              Dueño del estudio · checklist
            </p>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5">
              <li>
                Abre{' '}
                <a
                  href="https://calendar.google.com/calendar/u/0/r/appointments"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-botanical underline hover:text-botanical-strong"
                >
                  Google Calendar → Páginas de reserva
                </a>{' '}
                (cuenta marca ĀRŪḾA)
              </li>
              <li>Crea 3 agendas: 30 / 90 / 120 min · TZ America/Santiago.</li>
              <li>
                Copia <code className="rounded bg-surface px-1 text-foreground">calendar.app.google/…</code>
              </li>
              <li>
                Pégalo en{' '}
                <a
                  href={withBasePath('/brand')}
                  className="text-botanical underline hover:text-botanical-strong"
                >
                  /aruma/brand → Servicios y agenda
                </a>{' '}
                o en <code className="text-foreground">lib/brand.config.ts</code>
              </li>
            </ol>
          </div>
        </div>
      )}

      <fieldset className="mt-6 space-y-3 sm:mt-8" aria-label={b.fieldsetLabel}>
        <legend className="sr-only">{b.legend}</legend>
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            selected={selectedId === session.id}
            onSelect={() => setSelectedId(session.id)}
          />
        ))}
      </fieldset>

      <AnimatePresence mode="wait">
        <m.div
          key={selectedId}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="mt-6 rounded-xl border border-line bg-background/60 p-4"
        >
          <Text size="sm" className="text-foreground">
            <span className="font-semibold text-botanical">{b.step2}</span>{' '}
            {bookingReady
              ? <>{b.step2Ready}{' '}
                  <span className="font-medium">{selectedSession?.name}</span>.</>
              : <>{b.step2Pending}{' '}
                  <span className="font-medium">{selectedSession?.name}</span>.</>}
          </Text>
        </m.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-col items-center gap-3">
        {bookingReady ? (
          <>
            {/* Primario: agenda Google · mailto solo secundario */}
            <ButtonLink
              variant="botanical"
              size="lg"
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              {b.continueCalendar}
            </ButtonLink>
            {contactEmail ? (
              <a
                href={buildReservationMailto(
                  contactEmail,
                  selectedSession?.name ?? t.mailto.fallbackSession,
                  locale,
                  selectedSession?.duration,
                )}
                className="text-sm text-muted underline underline-offset-2 hover:text-foreground"
              >
                {fill(b.troubleCalendar, { email: contactEmail })}
              </a>
            ) : null}
          </>
        ) : contactEmail ? (
          <ButtonLink
            variant="botanical"
            size="lg"
            href={buildReservationMailto(
              contactEmail,
              selectedSession?.name ?? t.mailto.fallbackSession,
              locale,
              selectedSession?.duration,
            )}
            className="w-full sm:w-auto"
          >
            {b.writeToBook}
          </ButtonLink>
        ) : CALENDAR_BOOKING_ENABLED && SHOW_STUDIO_SETUP ? (
          <div className="text-center">
            <p className="text-sm text-muted">
              La agenda de Google aún no está activa.
            </p>
            <a
              href={withBasePath('/brand')}
              className="mt-2 inline-block text-sm text-botanical underline hover:text-botanical-strong"
            >
              Configurar en /brand → Servicios y agenda
            </a>
          </div>
        ) : null}
        <Text size="sm" muted>
          {bookingReady
            ? fill(b.opensNewTab, { hours: businessHours })
            : businessHours}
        </Text>
        {/* Alternativa de contacto por Instagram (Rö vía I11) */}
        <p className="text-center text-sm text-muted">
          {t.instagram.bookingLine}{' '}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.instagram.ariaLabel}
            className="inline-flex min-h-11 items-center rounded px-1 font-medium text-botanical-strong underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {INSTAGRAM_HANDLE}
          </a>
        </p>
      </div>

      {CALENDAR_BOOKING_ENABLED && (
      <ul
        className="mt-8 grid gap-3 sm:grid-cols-2"
        aria-label={b.benefitsLabel}
      >
        {b.benefits.map((benefit, i) => {
          const Icon = BENEFIT_ICONS[i];
          return (
          <li
            key={benefit.title}
            className="flex gap-3 rounded-lg border border-line/80 bg-background/40 p-3"
          >
            <Icon
              className="mt-0.5 h-5 w-5 shrink-0 text-botanical"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-medium text-foreground">{benefit.title}</p>
              <p className="mt-0.5 text-xs text-muted">{benefit.description}</p>
            </div>
          </li>
          );
        })}
      </ul>
      )}
    </Card>
  );
}