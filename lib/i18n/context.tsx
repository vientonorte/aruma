'use client';

import React, { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, getDictionary, type Dictionary, type Locale } from './dictionary';

type I18n = { locale: Locale; t: Dictionary };

const I18nContext = createContext<I18n>({ locale: DEFAULT_LOCALE, t: getDictionary(DEFAULT_LOCALE) });

/** Idioma de la página para los componentes de cliente (reserva, mapa). Sin proveedor → español. */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <I18nContext.Provider value={{ locale, t: getDictionary(locale) }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
