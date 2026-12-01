import type { Locale } from "./i18n";
import { prefersReducedMotion } from "./noise";

// How the page turns into the other language: the way the paper figures turn
// into their outputs. A bright edge sweeps across and leaves the new text behind
// it, while everything that is not text stays exactly as it was. Chinese comes in
// from the right, as vertical text was read; English comes back from the left.

const WIPE_MS = 950;
const EASE = "cubic-bezier(0.65, 0.05, 0.25, 1)";
const EDGE = 2;

/** The self-hosted Chinese serif (see globals.css); English text does not use it. */
const ZH_FONT = '"Noto Serif SC Web"';

/** Starts loading the fonts a language needs; resolves once they are ready. */
export function loadFonts(locale: Locale): Promise<unknown> {
  if (locale !== "zh" || !document.fonts?.load) return Promise.resolve();
  return document.fonts.load(`17px ${ZH_FONT}`, "中").catch(() => undefined);
}

/**
 * Remembers the first block that starts below the running head. The two
 * languages differ in length, so the returned function scrolls that block back
 * to where it was.
 */
export function holdReadingPosition(): () => void {
  if (window.scrollY < 4) return () => undefined;
  const head = document.querySelector(".running-head")?.getBoundingClientRect().bottom ?? 0;
  let anchor: Element | null = null;
  let top = Number.POSITIVE_INFINITY;
  for (const block of document.querySelectorAll("main :is(h1, h2, h3, p, li, tr, figure, summary)")) {
    if (block.closest('[aria-hidden="true"], .sky-switch')) continue;
    const box = block.getBoundingClientRect();
    if (box.height > 0 && box.top >= head && box.top < top) {
      anchor = block;
      top = box.top;
    }
  }
  return () => {
    if (!anchor) return;
    const drift = anchor.getBoundingClientRect().top - top;
    if (Math.abs(drift) >= 1) window.scrollBy({ top: drift, behavior: "instant" });
  };
}

/** For browsers without View Transitions. */
async function fade(update: () => void) {
  const main = document.getElementById("main-content");
  const out = main?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in", fill: "forwards" });
  await new Promise((done) => window.setTimeout(done, 140));
  update();
  out?.cancel();
  main?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
}

/** Runs `update`, which must change the page synchronously, behind the wipe. */
export async function wipe(next: Locale, update: () => void): Promise<void> {
  if (prefersReducedMotion() || document.visibilityState !== "visible") {
    update();
    return;
  }
  if (typeof document.startViewTransition !== "function") {
    await fade(update);
    return;
  }

  const root = document.documentElement;
  const running: Animation[] = [];
  root.dataset.switching = next;
  try {
    const transition = document.startViewTransition(update);
    transition.ready
      .then(() => {
        const fromRight = next === "zh";
        const right = window.innerWidth - EDGE;
        const play = (pseudoElement: string, keyframes: Keyframe[], easing = EASE) =>
          running.push(root.animate(keyframes, { duration: WIPE_MS, easing, fill: "both", pseudoElement }));
        play("::view-transition-new(root)", [
          { clipPath: fromRight ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0 0 0)" },
        ]);
        play("::view-transition-group(language-edge)", [
          { transform: `translateX(${fromRight ? right : 0}px)` },
          { transform: `translateX(${fromRight ? 0 : right}px)` },
        ]);
        play("::view-transition-group(language-edge)", [{ opacity: 1 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], "linear");
      })
      .catch(() => undefined); // Skipped (e.g. the tab was hidden): the text has changed anyway.
    // A tab that stops painting (hidden mid-wipe, say) must not hold the switch up.
    const overdue = window.setTimeout(() => transition.skipTransition(), WIPE_MS + 2000);
    await transition.finished.finally(() => window.clearTimeout(overdue));
  } finally {
    running.forEach((animation) => animation.cancel());
    delete root.dataset.switching;
  }
}
