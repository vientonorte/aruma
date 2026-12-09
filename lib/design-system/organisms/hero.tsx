/**
 * ARUMA Design System - Hero Organism
 *
 * Alineado con el «Web hero · 1440×900» de Figma (9qC19XZwmYCZz0SbGnlSlH, node 24:104):
 *  - Panel título NEGRO (640 px de 1440): título abajo. (La marca va en el header; no se repite aquí.)
 *  - Foto a la derecha (800×804).
 *  - Banda CTA crema (alto 96): «RESERVAR AHORA» a la izquierda, URL a la derecha.
 * Estilos de texto: Etiqueta/24 (Inter Semi Bold 24, 10 %), Título/72 (Inter Bold 72, −3 %),
 * URL/28 (Inter Bold 28). Espaciado: space/24·48·64 (Figma: 24, 48, 64; 32/80/96 no se usan aquí).
 * Tamaños bajo 1024 px: NO DATO en Figma → se usan los del OG 1200×630 (Etiqueta/20, Título/56, URL/24);
 * en móvil (<640 px) los tamaños son una adaptación responsive (NO DATO en Figma).
 */

import React from 'react';

export interface HeroAction {
  label: string;
  /** Ancla o ruta: permite usar el Hero desde Server Components. */
  href: string;
}

export interface HeroImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface HeroProps {
  /** Título (h1). Figma: «Exploración visual.» */
  title: string;
  /** Texto accesible del h1 que precede al título visible (p. ej. el nombre de la marca). */
  titlePrefix?: string;
  /** Etiqueta sobre el título (Figma: «01 · Tatuaje»). */
  label?: string;
  description?: string;
  /** CTA principal dentro del panel negro, junto al secundario. Estilo de la banda CTA de Figma 24:104
   *  (fondo acento/crema, texto negro, Inter Semi Bold, mayúsculas, tracking 10 %). */
  primaryAction?: HeroAction;
  /** Enlace secundario dentro del panel negro. */
  secondaryAction?: HeroAction;
  image?: HeroImage;
  /** Banda CTA crema (Figma: «RESERVAR AHORA» + URL). */
  cta?: HeroAction & { url?: string };
}

export function Hero({ title, titlePrefix, label, description, primaryAction, secondaryAction, image, cta }: HeroProps) {
  return (
    <section aria-labelledby="hero-heading" className="w-full">
      <div className={image ? 'grid lg:grid-cols-[640fr_800fr]' : ''}>
        {/* Panel título · fondo negro (color/negro), texto blanco (color/blanco) */}
        <div className="surface-inverse flex flex-col justify-between gap-16 p-6 sm:p-12 lg:p-16">
          {label ? (
            <p className="max-w-xs text-xl font-semibold uppercase leading-none tracking-[0.1em] lg:max-w-[18rem] lg:text-2xl">
              {label}
            </p>
          ) : (
            // Sin etiqueta: conserva la posición del título (abajo) que tiene la fila superior en Figma 24:104.
            <div aria-hidden="true" className="hidden lg:block" />
          )}

          <div>
            <h1
              id="hero-heading"
              className="text-[2.5rem] font-bold leading-none tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4.5rem]"
            >
              {titlePrefix && <span className="sr-only">{titlePrefix} </span>}
              {title}
            </h1>
            {description && <p className="mt-8 max-w-md text-base leading-relaxed">{description}</p>}
            {(primaryAction || secondaryAction) && (
              <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-8">
                {primaryAction && (
                  <a
                    href={primaryAction.href}
                    className="hero-focus inline-flex min-h-11 items-center justify-center bg-acento px-6 py-3 text-base font-semibold uppercase leading-none tracking-[0.1em] text-negro transition-opacity hover:opacity-90 sm:text-lg lg:text-xl"
                  >
                    {primaryAction.label}
                  </a>
                )}
                {secondaryAction && (
                  <a
                    href={secondaryAction.href}
                    className="hero-focus inline-flex min-h-11 items-center text-base font-semibold text-inverse-foreground underline decoration-2 underline-offset-4 hover:no-underline"
                  >
                    {secondaryAction.label}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {image && (
          <div className="aspect-[800/804] w-full overflow-hidden bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Banda CTA · fondo acento (color/acento), texto negro */}
      {cta && (
        <div className="flex flex-col gap-2 border-b border-line bg-acento px-6 py-6 text-negro sm:flex-row sm:items-center sm:justify-between sm:px-12 lg:h-24 lg:px-16 lg:py-0">
          <a
            href={cta.href}
            className="inline-flex min-h-11 items-center text-xl font-semibold uppercase leading-none tracking-[0.1em] hover:underline hover:underline-offset-4 lg:text-2xl"
          >
            {cta.label}
          </a>
          {cta.url && <p className="text-2xl font-bold leading-none lg:text-[1.75rem]">{cta.url}</p>}
        </div>
      )}
    </section>
  );
}
