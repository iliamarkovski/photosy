import bgDictionary from "@/lib/i18n/bg.json";
import enDictionary from "@/lib/i18n/en.json";
import type { Dictionary } from "@/lib/i18n/types";

export const supportedLocales = ["en", "bg"] as const;

export type Locale = (typeof supportedLocales)[number];

export const defaultLocale: Locale = "bg";

const dictionaries = {
  en: enDictionary,
  bg: bgDictionary,
} satisfies Record<Locale, Dictionary>;

export function isLocale(value: string): value is Locale {
  return supportedLocales.includes(value as Locale);
}

export function resolveLocale(value: string): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
