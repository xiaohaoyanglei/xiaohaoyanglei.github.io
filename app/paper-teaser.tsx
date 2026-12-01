"use client";

import { useEffect, useRef } from "react";
import type { TeaserKind } from "./content";
import { useLocale } from "./locale";
import { prefersReducedMotion } from "./noise";

// Each paper gets an input → output pair. While the pointer is anywhere on the
// paper's entry, or after a tap on the figure, an editing-style wipe brings the
// output in, holds it and takes it out again, in a loop. The drawings are
// schematic, not figures from the papers.

const BG = "#0f1830";
const INK = "#a3adc4";
const FAINT = "rgba(163, 173, 196, 0.22)";
const MOON = "#f3ba5d";
const LINK = "#8eaeff";

function Label({ children, x = 9, y = 92 }: { children: string; x?: number; y?: number }) {
  return (
    <text x={x} y={y} className="teaser-label" fill={INK}>
      {children}
    </text>
  );
}

/** Five people in a row; "the third from the left" resolves to exactly one of them. */
const PEOPLE = [
  { x: 24, y: 46, shirt: "#2b4178" },
  { x: 52, y: 43, shirt: "#35508f" },
  { x: 80, y: 46, shirt: "#2f4783" },
  { x: 108, y: 42, shirt: "#26396c" },
  { x: 136, y: 45, shirt: "#324b8a" },
];
const TARGET = 2;

function Person({ x, y, shirt }: { x: number; y: number; shirt: string }) {
  return (
    <>
      <path d={`M ${x - 10} 76 V ${y + 19} a 10 9.5 0 0 1 20 0 V 76 Z`} fill={shirt} />
      <circle cx={x} cy={y} r="6.6" fill="#c9b8a6" />
      <path d={`M ${x - 6.6} ${y - 0.4} a 6.6 6.6 0 0 1 13.2 0 q -3.4 -3.4 -6.6 -3.2 q -3.2 -0.2 -6.6 3.2 Z`} fill="#3a2f35" />
    </>
  );
}

function MorEdit({ output }: { output: boolean }) {
  const { s } = useLocale();
  const target = PEOPLE[TARGET];
  return (
    <>
      <rect width="160" height="100" fill={BG} />
      <line x1="8" y1="76" x2="152" y2="76" stroke={FAINT} />
      {PEOPLE.map((person, index) => (
        <Person key={index} {...person} shirt={output && index === TARGET ? "#b9822f" : person.shirt} />
      ))}
      {output ? (
        <>
          {/* The edit: a wizard's hat and a starry robe, on the third person only. */}
          <path d={`M ${target.x - 10} ${target.y - 4} q 10 3.4 20 0 l -2.2 -3 q -3.6 -9 -6.6 -17.4 q -1.6 8.6 -9 17.4 Z`} fill={MOON} />
          <path d={`M ${target.x - 7.4} ${target.y - 7.2} q 7.6 2.6 15 0`} fill="none" stroke="#8a5f1f" strokeWidth="1.4" />
          <circle cx={target.x - 3.6} cy={target.y + 18} r="1.1" fill="#ffe9b8" />
          <circle cx={target.x + 3.4} cy={target.y + 23} r="0.9" fill="#ffe9b8" />
          <circle cx={target.x - 1.4} cy={target.y + 27} r="0.8" fill="#ffe9b8" />
          <rect
            x={target.x - 13}
            y="14"
            width="26"
            height="65"
            rx="1.5"
            fill="none"
            stroke={MOON}
            strokeWidth="1"
            strokeDasharray="2.5 2"
          />
          {PEOPLE.slice(0, TARGET + 1).map((person, index) => (
            <text
              key={index}
              x={person.x}
              y={index === TARGET ? 11 : 31}
              textAnchor="middle"
              className="teaser-label"
              fill={index === TARGET ? MOON : INK}
              opacity={index === TARGET ? 1 : 0.65}
            >
              {index + 1}
            </text>
          ))}
        </>
      ) : null}
      <Label>{output ? s.teaser.moreditOutput : s.teaser.moreditInput}</Label>
    </>
  );
}

function BlendEmo({ output }: { output: boolean }) {
  const { s } = useLocale();
  if (!output) {
    return (
      <>
        <defs>
          <radialGradient id="be-joy">
            <stop offset="0%" stopColor={MOON} stopOpacity="0.95" />
            <stop offset="100%" stopColor={MOON} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="be-surprise">
            <stop offset="0%" stopColor={LINK} stopOpacity="0.95" />
            <stop offset="100%" stopColor={LINK} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="160" height="100" fill={BG} />
        <g style={{ mixBlendMode: "screen" }}>
          <circle cx="70" cy="47" r="36" fill="url(#be-joy)" />
          <circle cx="92" cy="45" r="32" fill="url(#be-surprise)" />
        </g>
        <Label>{s.teaser.blendemoInput}</Label>
      </>
    );
  }
  return (
    <>
      <rect width="160" height="100" fill={BG} />
      <circle cx="50" cy="31" r="19" fill="rgba(243, 186, 93, 0.1)" stroke={MOON} strokeWidth="1.2" />
      <circle cx="113" cy="33" r="13.5" fill="rgba(142, 174, 255, 0.1)" stroke={LINK} strokeWidth="1.2" />
      <text x="50" y="61" textAnchor="middle" className="teaser-label" fill={MOON}>
        {s.teaser.happy}
      </text>
      <text x="113" y="61" textAnchor="middle" className="teaser-label" fill={LINK}>
        {s.teaser.surprise}
      </text>
      <rect x="14" y="69" width="84" height="5" rx="1" fill={MOON} />
      <rect x="99" y="69" width="47" height="5" rx="1" fill={LINK} />
      <Label x={14} y={87}>
        0.64
      </Label>
      <text x="146" y="87" textAnchor="end" className="teaser-label" fill={INK}>
        0.36
      </text>
    </>
  );
}

const PANEL = { x: 24, y: 12, cols: 6, rows: 4, cell: 18.6, h: 16.5 };

function PanelGrid({ fill }: { fill: string }) {
  const cells = [];
  for (let row = 0; row < PANEL.rows; row += 1) {
    for (let col = 0; col < PANEL.cols; col += 1) {
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={PANEL.x + col * PANEL.cell}
          y={PANEL.y + row * PANEL.h}
          width={PANEL.cell - 1.6}
          height={PANEL.h - 1.6}
          rx="0.8"
          fill={fill}
        />,
      );
    }
  }
  return <>{cells}</>;
}

function R2I({ output }: { output: boolean }) {
  const { s } = useLocale();
  const hotX = PANEL.x + 4 * PANEL.cell;
  const hotY = PANEL.y + 1 * PANEL.h;
  if (!output) {
    return (
      <>
        <defs>
          <linearGradient id="r2i-glare" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" fill={BG} />
        <PanelGrid fill="#24468c" />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.cols * PANEL.cell} height={PANEL.rows * PANEL.h} fill="url(#r2i-glare)" />
        <Label>{s.teaser.r2iInput}</Label>
      </>
    );
  }
  return (
    <>
      <defs>
        <radialGradient id="r2i-hot">
          <stop offset="0%" stopColor="#ffe9a8" />
          <stop offset="35%" stopColor="#ff9a4d" />
          <stop offset="70%" stopColor="#c2416d" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#c2416d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="160" height="100" fill={BG} />
      <PanelGrid fill="#2d1a52" />
      <circle cx={hotX + 8.5} cy={hotY + 7.5} r="15" fill="url(#r2i-hot)" />
      <circle cx={PANEL.x + 1 * PANEL.cell + 8} cy={PANEL.y + 3 * PANEL.h + 7} r="8" fill="url(#r2i-hot)" opacity="0.55" />
      <rect
        x={hotX - 3}
        y={hotY - 3}
        width={PANEL.cell + 4.4}
        height={PANEL.h + 4.4}
        fill="none"
        stroke={MOON}
        strokeWidth="1"
        strokeDasharray="2.5 2"
      />
      <Label>{s.teaser.r2iOutput}</Label>
    </>
  );
}

function GaN({ output }: { output: boolean }) {
  const { s } = useLocale();
  const axis = (
    <>
      <line x1="14" y1="80" x2="148" y2="80" stroke={FAINT} />
      <line x1="14" y1="18" x2="14" y2="80" stroke={FAINT} />
    </>
  );
  if (!output) {
    let d = "M 14 80";
    for (let x = 14; x < 146; x += 22) d += ` L ${x} 22 L ${x + 11} 22 L ${x + 11} 80 L ${x + 22} 80`;
    return (
      <>
        <rect width="160" height="100" fill={BG} />
        {axis}
        <path d={d} fill="none" stroke={LINK} strokeWidth="1.3" strokeLinejoin="round" />
        <Label>{s.teaser.ganInput}</Label>
      </>
    );
  }
  let ripple = "M 14 71";
  for (let x = 14; x <= 148; x += 2) ripple += ` L ${x} ${(71 + Math.sin(x * 0.55) * 0.9).toFixed(2)}`;
  return (
    <>
      <rect width="160" height="100" fill={BG} />
      {axis}
      <line x1="14" y1="22" x2="148" y2="22" stroke={FAINT} strokeDasharray="2 3" />
      <path d={ripple} fill="none" stroke={MOON} strokeWidth="1.5" />
      <Label>{s.teaser.ganOutput}</Label>
    </>
  );
}

function FPGA({ output }: { output: boolean }) {
  const { s } = useLocale();
  if (!output) {
    const blocks = [];
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        blocks.push(
          <rect key={`${row}-${col}`} x={20 + col * 21} y={14 + row * 21} width="12" height="12" rx="1.5" fill="none" stroke={LINK} />,
        );
      }
    }
    const wires = [];
    for (let row = 0; row < 4; row += 1) wires.push(<line key={`h${row}`} x1="16" x2="146" y1={10.5 + row * 21} y2={10.5 + row * 21} stroke={FAINT} />);
    for (let col = 0; col < 7; col += 1) wires.push(<line key={`v${col}`} y1="8" y2="76" x1={16.5 + col * 21} x2={16.5 + col * 21} stroke={FAINT} />);
    return (
      <>
        <rect width="160" height="100" fill={BG} />
        {wires}
        {blocks}
        <Label>{s.teaser.fpgaInput}</Label>
      </>
    );
  }
  const widths = [9, 14, 6, 11, 18, 7, 12, 9, 16, 8, 13, 10, 6, 15, 9, 12, 7, 19, 8, 11];
  const rows = [];
  for (let row = 0; row < 5; row += 1) {
    let x = 16;
    let i = row * 3;
    const y = 12 + row * 13.5;
    rows.push(<line key={`rail${row}`} x1="14" x2="148" y1={y - 2} y2={y - 2} stroke={FAINT} />);
    while (x < 140) {
      const w = Math.min(widths[i % widths.length], 146 - x);
      rows.push(
        <rect
          key={`${row}-${x}`}
          x={x}
          y={y}
          width={w - 1.4}
          height="9"
          rx="0.6"
          fill={i % 4 === 0 ? MOON : "#2a3a66"}
          opacity={i % 4 === 0 ? 0.85 : 1}
        />,
      );
      x += w;
      i += 1;
    }
  }
  return (
    <>
      <rect width="160" height="100" fill={BG} />
      {rows}
      <Label>{s.teaser.fpgaOutput}</Label>
    </>
  );
}

const DRAWINGS: Record<TeaserKind, (props: { output: boolean }) => React.ReactElement> = {
  moredit: MorEdit,
  blendemo: BlendEmo,
  r2i: R2I,
  gan: GaN,
  fpga: FPGA,
};

/** One round, in terms of --reveal (see globals.css): in, hold the output, out, hold the input. */
const LOOP_MS = 4400;
const IN_ENDS = 0.19;
const OUT_MS = 560;
const EASE = "cubic-bezier(0.65, 0.05, 0.25, 1)";
const LOOP: Keyframe[] = [
  { "--reveal": 0, easing: EASE },
  { "--reveal": 1, offset: IN_ENDS },
  { "--reveal": 1, offset: 0.54, easing: EASE },
  { "--reveal": 0, offset: 0.73 },
  { "--reveal": 0 },
];

export default function PaperTeaser({ kind }: { kind: TeaserKind }) {
  const ref = useRef<HTMLDivElement>(null);
  const Drawing = DRAWINGS[kind];

  useEffect(() => {
    const teaser = ref.current;
    const entry = teaser?.closest<HTMLElement>(".reference");
    if (!teaser || !entry || typeof teaser.animate !== "function") return;
    let animation: Animation | undefined;
    let tapped = false;
    const revealed = () => Number(getComputedStyle(teaser).getPropertyValue("--reveal")) || 0;

    const play = () => {
      if (prefersReducedMotion()) return; // globals.css shows the output as it is.
      const from = revealed();
      animation?.cancel();
      const loop = teaser.animate(LOOP, { duration: LOOP_MS, iterations: Infinity });
      animation = loop;
      if (from <= 0) return;
      // Still on its way out: carry on from there. The wipe in only grows, so halve the interval.
      let before = 0;
      let after = LOOP_MS * IN_ENDS;
      for (let i = 0; i < 9; i += 1) {
        const middle = (before + after) / 2;
        loop.currentTime = middle;
        if (revealed() < from) before = middle;
        else after = middle;
      }
    };

    const stop = () => {
      const from = revealed();
      animation?.cancel();
      animation =
        from > 0 ? teaser.animate([{ "--reveal": from }, { "--reveal": 0 }], { duration: OUT_MS, easing: EASE }) : undefined;
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "touch") play();
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== "touch" && !tapped) stop();
    };
    const onTap = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      tapped = !tapped;
      if (tapped) play();
      else stop();
    };

    entry.addEventListener("pointerenter", onEnter);
    entry.addEventListener("pointerleave", onLeave);
    teaser.addEventListener("pointerup", onTap);
    return () => {
      entry.removeEventListener("pointerenter", onEnter);
      entry.removeEventListener("pointerleave", onLeave);
      teaser.removeEventListener("pointerup", onTap);
      animation?.cancel();
    };
  }, []);

  return (
    <div className="teaser" ref={ref} aria-hidden="true">
      <svg className="teaser-layer" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
        <Drawing output={false} />
      </svg>
      <svg className="teaser-layer is-output" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
        <Drawing output />
      </svg>
      <span className="teaser-wipe" />
    </div>
  );
}
