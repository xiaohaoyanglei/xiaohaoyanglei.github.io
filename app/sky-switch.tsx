"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { skies } from "./content";
import { locales, otherLocale, type Locale } from "./i18n";
import { loadFonts } from "./language-wipe";
import { useLocale } from "./locale";
import { mulberry32, prefersReducedMotion, smoothstep } from "./noise";

// The language switch is a constellation in the night sky. English is the sky
// over Melbourne: the Southern Cross with its two Pointers. Chinese is the sky
// over Suzhou: the Big Dipper. Both have seven stars and share the same hours of
// right ascension, one far south and one far north, so every star of one becomes
// a star of the other. Click to turn the sky once around, the way it turns over
// a night (anticlockwise in the north, clockwise in the south), or drag to turn
// it by hand. It is a plain link to the other language's page underneath.

type Side = { x: number; y: number; r: number; color: string };
type Star = { south: Side; north: Side };

const VIEW = { width: 176, height: 124 };
const PIVOT = { x: 88, y: 62 };
const TURN = Math.PI * 2;
const TURN_MS = 1500;
const SETTLE_MS = 700;
const TRAIL_MS = 340;
/** Turning the sky by hand past this angle switches languages on release. */
const COMMIT = Math.PI * 0.3;

const BLUE = "#dfe8ff";
const WHITE = "#f0f3ff";

// Catalogue positions (J2000), projected stereographically with north up and
// east left, then turned a little; sizes follow magnitude, colours the star's
// type (Gacrux is a red giant, Dubhe an orange one). Paired by right ascension.
const STARS: Star[] = [
  // Rigil Kentaurus → Alkaid 瑶光
  { south: { x: 15, y: 110.3, r: 3.25, color: "#fff1d8" }, north: { x: 12, y: 42.6, r: 2.06, color: BLUE } },
  // Hadar → Mizar 开阳
  { south: { x: 46, y: 82.8, r: 2.76, color: BLUE }, north: { x: 51.3, y: 35.8, r: 1.85, color: WHITE } },
  // Mimosa → Alioth 玉衡
  { south: { x: 124.7, y: 41.8, r: 2.4, color: BLUE }, north: { x: 74.1, y: 48.1, r: 2.11, color: WHITE } },
  // Gacrux → Megrez 天权
  { south: { x: 138.8, y: 13.7, r: 2.19, color: "#ffc99a" }, north: { x: 103.5, y: 61, r: 1.25, color: WHITE } },
  // Acrux → Phecda 天玑
  { south: { x: 154.8, y: 67.6, r: 2.67, color: BLUE }, north: { x: 109.8, y: 87, r: 1.73, color: WHITE } },
  // Ginan → Merak 天璇
  { south: { x: 156.1, y: 41.7, r: 1.09, color: "#ffdfbf" }, north: { x: 156.7, y: 88.2, r: 1.77, color: WHITE } },
  // Imai → Dubhe 天枢
  { south: { x: 161, y: 25.3, r: 1.54, color: BLUE }, north: { x: 164, y: 57, r: 2.1, color: "#ffd9a6" } },
];

const line = (side: keyof Star, ...indices: number[]) =>
  `M ${indices.map((index) => `${STARS[index][side].x} ${STARS[index][side].y}`).join(" L ")}`;

const SOUTH_LINES = [line("south", 3, 4), line("south", 2, 6), line("south", 0, 1)];
const NORTH_LINES = [line("north", 0, 1, 2, 3, 4, 5, 6, 3)];

/** Faint stars that only turn. */
const DUST = (() => {
  const random = mulberry32(88);
  return Array.from({ length: 20 }, () => {
    const radius = 16 + 72 * Math.sqrt(random());
    const angle = random() * TURN;
    return {
      x: Number((radius * Math.cos(angle)).toFixed(1)),
      y: Number((radius * Math.sin(angle)).toFixed(1)),
      r: Number((0.45 + random() * 0.45).toFixed(2)),
      opacity: Number((0.25 + random() * 0.4).toFixed(2)),
    };
  });
})();

/** Where the sky is: turned by `phi`, and how far it has become the northern one. */
type Pose = { phi: number; north: number };

const restingPose = (locale: Locale): Pose => ({ phi: 0, north: locale === "zh" ? 1 : 0 });

function turned(x: number, y: number, phi: number) {
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  return { x: PIVOT.x + x * cos - y * sin, y: PIVOT.y + x * sin + y * cos };
}

function starAt(star: Star, { phi, north }: Pose) {
  const x = star.south.x + (star.north.x - star.south.x) * north;
  const y = star.south.y + (star.north.y - star.south.y) * north;
  return turned(x - PIVOT.x, y - PIVOT.y, phi);
}

const place = (point: { x: number; y: number }, scale: number) =>
  `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) scale(${scale.toFixed(3)})`;

const trail = (points: { x: number; y: number }[]) =>
  points.length < 2 ? "" : `M ${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")}`;

const easeInOut = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const easeOut = (u: number) => 1 - (1 - u) ** 3;

type Drag = { id: number; x: number; y: number; cx: number; cy: number; angle: number; phi: number; active: boolean };

export default function SkySwitch() {
  const { locale, s, switchTo } = useLocale();
  const other = otherLocale(locale);
  const haloId = `halo${useId().replace(/[^\w-]/g, "")}`;

  // React draws the stars once, where they first rest; after that they are moved by hand.
  const [first] = useState(() => restingPose(locale));
  const [resting, setResting] = useState(locale);
  const [turning, setTurning] = useState(false);
  const [grabbed, setGrabbed] = useState(false);
  const [hinting, setHinting] = useState(false);
  const [switched, setSwitched] = useState(false);

  const starRefs = useRef<(SVGGElement | null)[]>([]);
  const coreRefs = useRef<(SVGCircleElement | null)[]>([]);
  const trailRefs = useRef<(SVGPathElement | null)[]>([]);
  const dustRef = useRef<SVGGElement>(null);
  const dustTrailRefs = useRef<(SVGPathElement | null)[]>([]);
  const pose = useRef<Pose>(first);
  const history = useRef<(Pose & { at: number })[]>([]);
  const frame = useRef(0);
  const target = useRef(locale);
  const drag = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);

  const draw = useCallback((next: Pose, now: number) => {
    pose.current = next;
    history.current.push({ ...next, at: now });
    while (history.current.length > 1 && now - history.current[0].at > TRAIL_MS) history.current.shift();
    const past = history.current;
    STARS.forEach((star, index) => {
      const { south, north } = star;
      starRefs.current[index]?.setAttribute("transform", place(starAt(star, next), south.r + (north.r - south.r) * next.north));
      coreRefs.current[index]?.setAttribute("fill", next.north > 0.5 ? north.color : south.color);
      trailRefs.current[index]?.setAttribute("d", trail(past.map((item) => starAt(star, item))));
    });
    dustRef.current?.setAttribute("transform", `rotate(${((next.phi * 180) / Math.PI).toFixed(2)} ${PIVOT.x} ${PIVOT.y})`);
    DUST.forEach((speck, index) => {
      dustTrailRefs.current[index]?.setAttribute("d", trail(past.map((item) => turned(speck.x, speck.y, item.phi))));
    });
  }, []);

  const stop = useCallback(() => {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  /** Moves the sky to rest at `next`, turning through `phi`. */
  const settle = useCallback(
    (next: Locale, phi: number, duration: number, ease: (u: number) => number) => {
      stop();
      const from = { ...pose.current };
      const to = restingPose(next);
      const finish = () => {
        frame.current = 0;
        history.current = [];
        draw(to, 0);
        history.current = [];
        setResting(next);
        setTurning(false);
      };
      if (prefersReducedMotion()) {
        finish();
        return;
      }
      setTurning(true);
      const started = performance.now();
      const step = (now: number) => {
        const u = Math.min(1, Math.max(0, (now - started) / duration));
        if (u >= 1) {
          finish();
          return;
        }
        const e = ease(u);
        draw({ phi: from.phi + (phi - from.phi) * e, north: from.north + (to.north - from.north) * smoothstep(0.1, 0.9, e) }, now);
        frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [draw, stop],
  );

  const turnTo = useCallback(
    (next: Locale) => {
      target.current = next;
      setHinting(false);
      const { phi } = pose.current;
      if (phi === 0) {
        settle(next, next === "zh" ? -TURN : TURN, TURN_MS, easeInOut);
      } else {
        // Let go mid-turn: carry on the way it was going.
        settle(next, Math.sign(phi) * TURN * Math.ceil(Math.abs(phi) / TURN), TURN_MS * 0.8, easeOut);
      }
    },
    [settle],
  );

  // The language can also change from the Contents menu or the back button.
  useEffect(() => {
    if (target.current !== locale) turnTo(locale);
    if (restingPose(locale).north !== first.north) setSwitched(true);
  }, [first, locale, turnTo]);

  useEffect(() => stop, [stop]);

  // A reader whose browser asks for Chinese: fetch its font early, and let the
  // constellation light up once so they notice the switch.
  useEffect(() => {
    if (first.north === 1 || !navigator.languages?.some((tag) => /^zh\b/i.test(tag))) return;
    const start = window.setTimeout(() => {
      setHinting(true);
      void loadFonts("zh");
    }, 2600);
    const end = window.setTimeout(() => setHinting(false), 9000);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
    };
  }, [first]);

  const prepare = () => void loadFonts(other);

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 || !event.isPrimary || turning || prefersReducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      cx: box.left + (PIVOT.x / VIEW.width) * box.width,
      cy: box.top + (PIVOT.y / VIEW.height) * box.height,
      angle: 0,
      phi: 0,
      active: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    const angle = Math.atan2(event.clientY - held.cy, event.clientX - held.cx);
    if (!held.active) {
      if (Math.hypot(event.clientX - held.x, event.clientY - held.y) < 6) return;
      held.active = true;
      held.angle = angle;
      event.currentTarget.setPointerCapture(held.id);
      prepare();
      setGrabbed(true);
      setTurning(true);
      const base = restingPose(target.current).north;
      const follow = (now: number) => {
        // The sky follows the hand exactly; the stars change as it turns.
        const changed = smoothstep(0.15, 0.95, Math.abs(held.phi) / Math.PI);
        draw({ phi: held.phi, north: base + (1 - 2 * base) * changed }, now);
        frame.current = requestAnimationFrame(follow);
      };
      stop();
      frame.current = requestAnimationFrame(follow);
      return;
    }
    let delta = angle - held.angle;
    if (delta > Math.PI) delta -= TURN;
    if (delta < -Math.PI) delta += TURN;
    held.angle = angle;
    held.phi += delta;
  };

  const release = (event: React.PointerEvent<SVGSVGElement>, cancelled: boolean) => {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    drag.current = null;
    if (!held.active) return; // Not a drag: the link's click follows.
    setGrabbed(false);
    ignoreClick.current = true;
    window.setTimeout(() => (ignoreClick.current = false), 60);
    if (!cancelled && Math.abs(held.phi) > COMMIT && switchTo(other)) turnTo(other);
    else settle(target.current, Math.round(held.phi / TURN) * TURN, SETTLE_MS, easeOut);
  };

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (ignoreClick.current) {
      event.preventDefault();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // Opens elsewhere.
    event.preventDefault();
    if (switchTo(other)) turnTo(other);
  };

  const classes = ["sky-switch", resting === "zh" ? "is-north" : "is-south"];
  if (turning) classes.push("is-turning");
  if (grabbed) classes.push("is-grabbed");
  if (hinting) classes.push("is-hinting");

  return (
    <>
      <a
        className={classes.join(" ")}
        href={locales[other].path}
        hrefLang={locales[other].htmlLang}
        draggable={false}
        onClick={onClick}
        onPointerEnter={prepare}
        onFocus={prepare}
      >
        <svg
          className="sky-chart"
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          aria-hidden="true"
          focusable="false"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => release(event, false)}
          onPointerCancel={(event) => release(event, true)}
        >
          <defs>
            <radialGradient id={haloId}>
              <stop offset="0%" stopColor="#dfe8ff" stopOpacity="0.6" />
              <stop offset="40%" stopColor="#b9c9ff" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#b9c9ff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="sky-dust" ref={dustRef}>
            {DUST.map((speck, index) => (
              <circle key={index} cx={PIVOT.x + speck.x} cy={PIVOT.y + speck.y} r={speck.r} opacity={speck.opacity} />
            ))}
          </g>
          <g className="sky-trails is-dust">
            {DUST.map((speck, index) => (
              <path
                key={index}
                ref={(element) => {
                  dustTrailRefs.current[index] = element;
                }}
                strokeWidth={speck.r * 1.4}
              />
            ))}
          </g>
          <g className="sky-trails">
            {STARS.map((star, index) => (
              <path
                key={index}
                ref={(element) => {
                  trailRefs.current[index] = element;
                }}
                strokeWidth={(star.south.r + star.north.r) * 0.42}
              />
            ))}
          </g>
          <g className="sky-tilt">
            <g className="sky-lines is-south">
              {SOUTH_LINES.map((d, index) => (
                <path key={index} d={d} pathLength={1} />
              ))}
            </g>
            <g className="sky-lines is-north">
              {NORTH_LINES.map((d, index) => (
                <path key={index} d={d} pathLength={1} />
              ))}
            </g>
            {STARS.map((star, index) => {
              const side = first.north ? star.north : star.south;
              return (
                <g
                  key={index}
                  ref={(element) => {
                    starRefs.current[index] = element;
                  }}
                  transform={place(side, side.r)}
                >
                  <circle
                    className="sky-halo"
                    r={4.6}
                    fill={`url(#${haloId})`}
                    style={{ "--twinkle": `${(index * 0.83) % 5}s` } as CSSProperties}
                  />
                  <circle
                    ref={(element) => {
                      coreRefs.current[index] = element;
                    }}
                    r={0.92}
                    fill={side.color}
                  />
                </g>
              );
            })}
          </g>
        </svg>
        <span className="sky-words">
          <span className="sky-language" lang={locales[other].htmlLang}>
            {locales[other].ownName}
          </span>
          <span className="sky-caption" aria-hidden="true">
            <span>{skies[locale].constellation}</span>
            <span>{s.sky.hint}</span>
          </span>
        </span>
      </a>
      <span className="sr-only" role="status">
        {switched ? s.sky.switched : ""}
      </span>
    </>
  );
}
