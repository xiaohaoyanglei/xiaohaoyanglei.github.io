// The homepage speaks English at / and Chinese at /zh/. Both are exported as
// static pages; the constellation on the title page (app/sky-switch.tsx) turns
// one into the other in place, without loading another document.

export type Locale = "en" | "zh";

/** Text in both languages. A plain string reads the same in both. */
export type Text = string | Readonly<Record<Locale, string>>;

export const locales: Record<Locale, { path: string; htmlLang: string; ownName: string }> = {
  en: { path: "/", htmlLang: "en", ownName: "English" },
  zh: { path: "/zh/", htmlLang: "zh-CN", ownName: "中文" },
};

export const otherLocale = (locale: Locale): Locale => (locale === "en" ? "zh" : "en");

export function pick(text: Text, locale: Locale): string {
  return typeof text === "string" ? text : text[locale];
}

export function localeOfPath(pathname: string): Locale {
  return /^\/zh(?:\/|$)/.test(pathname) ? "zh" : "en";
}
