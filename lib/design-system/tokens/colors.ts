/**
 * ARUMA Design System - Color Tokens
 *
 * FUENTE DE VERDAD: Figma 9qC19XZwmYCZz0SbGnlSlH (ARUMA - TATUAJES),
 * colección de variables «ARUMA / Marca» (modo Base).
 *
 * Todo valor que NO está en Figma está marcado «NO DATO (Figma)». Los valores
 * de Figma se reflejan 1:1 en `figma-variables.css` (el @theme de Tailwind);
 * `npm run tokens:check` verifica que ambos coincidan.
 */

/** Figma · ARUMA / Marca. */
export const figmaColors = {
  negro: '#000000', // color/negro
  blanco: '#FFFFFF', // color/blanco
  grisTexto: '#333333', // color/gris-texto
  acento: '#F5F0E8', // color/acento (crema)
} as const;

/**
 * Verde botánico — NO DATO (Figma): no existe como variable.
 * Si se usa, solo 600 (#2D764B, AA con texto blanco: 5.5:1) y 700 (AA sobre crema).
 * Nunca #3D9461 (3.75:1 con texto blanco → falla AA).
 */
export const botanical = {
  100: '#DCEFE1',
  600: '#2D764B',
  700: '#245D3C',
} as const;

/**
 * Colores de estado — NO DATO (Figma). Se conservan los valores que ya
 * existían en el repo (tonos «dark»), elegidos por contraste AA sobre crema/blanco.
 */
export const status = {
  success: botanical[600],
  error: '#B91C1C',
  warning: '#D97706', // solo para íconos/bordes (no para texto)
  info: '#1E40AF',
} as const;

/** Tema base: crema (Figma). Cada rol usa solo variables de «ARUMA / Marca». */
export const themeCream = {
  background: figmaColors.acento,
  foreground: figmaColors.negro,
  muted: figmaColors.grisTexto,
  surface: figmaColors.blanco,
  inverse: figmaColors.negro,
  inverseForeground: figmaColors.blanco,
  focus: figmaColors.negro,
  focusOnInverse: figmaColors.blanco,
} as const;

/*
 * Tema oscuro: NO incluido. Con solo variables de Figma sería
 * fondo negro / texto blanco / superficie #333 / texto secundario crema (todos ≥ 11:1),
 * pero el verde botánico 600 como texto sobre negro da 3.8:1 (falla AA) y el verde
 * no existe en Figma → decisión de Rö (ver PR).
 */

/** Bordes: negro con opacidad (derivado de color/negro, sin hex nuevos). Ver figma-variables.css. */
export const lineOpacity = { default: 0.2, strong: 0.5 } as const;

export const colors = {
  brand: {
    black: figmaColors.negro,
    white: figmaColors.blanco,
    grayText: figmaColors.grisTexto,
    cream: figmaColors.acento,
    botanical,
  },
  status,
  themes: { cream: themeCream },
} as const;

export type ColorToken = typeof colors;
