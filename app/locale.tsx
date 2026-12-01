"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { pageMeta } from "./content";
import { localeOfPath, locales, pick, type Locale, type Text } from "./i18n";
import { holdReadingPosition, loadFonts, wipe } from "./language-wipe";
import { strings, type Strings } from "./strings";

// Which language the page is in. Switching changes the text in place: the
// document stays (so a visit is still counted once, and the portrait, the toy
// and the reading position survive), and the address moves between / and /zh/,
// which are also real pages that can be opened and shared on their own.

type LocaleValue = {
  locale: Locale;
  /** A bilingual text in the current language. */
  t: (text: Text) => string;
  /** Interface strings in the current language. */
  s: Strings;
  /** Starts turning the page into another language; false if it is already doing so. */
  switchTo: (next: Locale) => boolean;
};

const LocaleContext = createContext<LocaleValue | null>(null);

export function useLocale(): LocaleValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale needs a LocaleProvider");
  return value;
}

/** Fonts that are not ready by then swap in after the wipe. */
const FONT_WAIT_MS = 450;

export function LocaleProvider({ initial, children }: { initial: Locale; children: React.ReactNode }) {
  const [locale, setLocale] = useState(initial);
  const shown = useRef(initial);
  const busy = useRef(false);

  const show = useCallback((next: Locale) => {
    shown.current = next;
    const release = holdReadingPosition();
    document.documentElement.lang = locales[next].htmlLang;
    flushSync(() => setLocale(next));
    release();
  }, []);

  const change = useCallback(
    async (next: Locale) => {
      busy.current = true;
      try {
        await Promise.race([loadFonts(next), new Promise((done) => window.setTimeout(done, FONT_WAIT_MS))]);
        await wipe(next, () => {
          show(next);
          const { search, hash } = window.location;
          window.history.replaceState(null, "", `${locales[next].path}${search}${hash}`);
        });
      } finally {
        busy.current = false;
      }
    },
    [show],
  );

  const switchTo = useCallback(
    (next: Locale) => {
      if (busy.current || next === shown.current) return false;
      void change(next);
      return true;
    },
    [change],
  );

  useEffect(() => {
    document.documentElement.lang = locales[locale].htmlLang;
    document.title = pageMeta[locale].title;
  }, [locale]);

  // Back and forward can land on an address of the other language.
  useEffect(() => {
    const follow = () => {
      const next = localeOfPath(window.location.pathname);
      if (!busy.current && next !== shown.current) show(next);
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [show]);

  const value = useMemo<LocaleValue>(
    () => ({ locale, t: (text) => pick(text, locale), s: strings[locale], switchTo }),
    [locale, switchTo],
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
