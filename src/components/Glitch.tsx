import React from "react";
import { AbsoluteFill } from "remotion";
import { HEIGHT } from "../timeline";
import { rnd, stepped } from "../lib/anim";

/** SVG colour-matrix filters used for real RGB channel splitting. Render once. */
export const GlitchDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id="keepR" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
      </filter>
      <filter id="keepGB" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
      </filter>
    </defs>
  </svg>
);

/**
 * Wraps a full-frame layer and corrupts it: RGB channel split + displaced
 * horizontal slices. `amount` 0..1. Children must be opaque full frames.
 */
export const Glitch: React.FC<{
  amount: number;
  frame: number;
  seed?: string;
  hold?: number;
  children: React.ReactNode;
}> = ({ amount, frame, seed = "g", hold = 2, children }) => {
  if (amount <= 0.01) return <AbsoluteFill>{children}</AbsoluteFill>;
  const s = `${seed}${stepped(frame, hold)}`;
  const split = Math.round(amount * 22 * (0.4 + rnd(s + "sp")));
  const jx = Math.round(rnd(s + "jx", -1, 1) * 24 * amount * amount);

  const base =
    split >= 2 ? (
      <AbsoluteFill style={{ background: "#000", isolation: "isolate" }}>
        <AbsoluteFill style={{ filter: "url(#keepGB)", transform: `translateX(${-split / 2 + jx}px)` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ filter: "url(#keepR)", mixBlendMode: "screen", transform: `translateX(${split / 2 + jx}px)` }}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    ) : (
      <AbsoluteFill style={{ transform: `translateX(${jx}px)` }}>{children}</AbsoluteFill>
    );

  const n = Math.round(amount * 9);
  const slices: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k = `${s}-sl${i}`;
    if (rnd(k + "on") > 0.4 + amount * 0.6) continue;
    const y = Math.round(rnd(k + "y", 0, HEIGHT));
    const h = Math.round(rnd(k + "h", 6, 30 + 140 * amount));
    const dx = Math.round(rnd(k + "dx", -1, 1) * 220 * amount);
    const tint = rnd(k + "t");
    slices.push(
      <AbsoluteFill
        key={i}
        style={{
          clipPath: `inset(${y}px 0 ${Math.max(0, HEIGHT - y - h)}px 0)`,
          transform: `translateX(${dx}px)`,
        }}
      >
        {children}
        {tint > 0.72 && <AbsoluteFill style={{ background: tint > 0.86 ? "rgba(255,30,60,0.35)" : "rgba(40,255,255,0.18)", mixBlendMode: "screen" }} />}
      </AbsoluteFill>,
    );
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {base}
      {slices}
    </AbsoluteFill>
  );
};

/** Cheap RGB split for text (no extra renders of heavy layers). */
export const splitShadow = (px: number, alpha = 0.85) =>
  px <= 0.2 ? "none" : `${px}px 0 rgba(255,30,60,${alpha}), ${-px}px 0 rgba(30,240,255,${alpha * 0.85})`;
