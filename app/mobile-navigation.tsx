"use client";

import { useEffect, useRef, useState } from "react";
import { chapters, profile } from "./content";
import { locales, otherLocale } from "./i18n";
import { useLocale } from "./locale";

// "Contents" menu for screens too narrow for the margin table of contents. The
// constellation scrolls away with the title page there, so the menu carries the
// language switch too.
export default function MobileNavigation() {
  const { locale, t, s, switchTo } = useLocale();
  const other = otherLocale(locale);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open]);

  return (
    <div
      className={`mobile-menu${open ? " is-open" : ""}`}
      ref={menuRef}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        className="mobile-menu-trigger"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation-panel"
        onClick={() => setOpen((current) => !current)}
      >
        {s.contents}
      </button>
      {open ? (
        <nav className="mobile-menu-panel" id="mobile-navigation-panel" aria-label={s.contents}>
          {chapters.map((chapter) => (
            <a key={chapter.id} href={chapter.number ? `#${chapter.id}` : "#title"} onClick={() => setOpen(false)}>
              <span className="contents-number">{chapter.number}</span>
              {t(chapter.label)}
            </a>
          ))}
          <a href={profile.cv} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            <span className="contents-number" />
            {s.menuCv}
            <span className="sr-only">{s.newTab}</span>
          </a>
          <a
            className="mobile-menu-language"
            href={locales[other].path}
            hrefLang={locales[other].htmlLang}
            lang={locales[other].htmlLang}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              setOpen(false);
              switchTo(other);
            }}
          >
            <span className="contents-number" aria-hidden="true">
              ✦
            </span>
            {locales[other].ownName}
          </a>
        </nav>
      ) : null}
    </div>
  );
}
