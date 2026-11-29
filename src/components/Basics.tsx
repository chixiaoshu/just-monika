import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { C, F } from "../theme";
import { fmt, kf, rnd, stepped } from "../lib/anim";

/* ------------------------------------------------------------------ V-Buck */
export const VBuck: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 40, style }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", ...style }}>
    <defs>
      <linearGradient id="vb-ring" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d9d6ff" />
        <stop offset="0.5" stopColor={C.vbuckA} />
        <stop offset="1" stopColor={C.vbuckB} />
      </linearGradient>
      <radialGradient id="vb-core" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#7d7bff" />
        <stop offset="1" stopColor="#2a2ab8" />
      </radialGradient>
    </defs>
    <circle cx="20" cy="20" r="19" fill="url(#vb-ring)" />
    <circle cx="20" cy="20" r="14.5" fill="url(#vb-core)" />
    <path d="M12.5 12.5 L17.6 28 L22.4 28 L27.5 12.5 L23.4 12.5 L20 23.6 L16.6 12.5 Z" fill="#fff" />
  </svg>
);

/* ------------------------------------------------------------------ Wallet */
export const Wallet: React.FC<{
  frame: number;
  /** [frame, value] keys – value rolls between keys */
  keys: [number, number][];
  style?: React.CSSProperties;
  dark?: boolean;
}> = ({ frame, keys, style, dark }) => {
  const v = kf(frame, keys, (t) => 1 - Math.pow(1 - t, 3));
  // pulse when rolling
  let pulse = 0;
  for (let i = 1; i < keys.length; i++) {
    const [f0] = keys[i - 1];
    const [f1] = keys[i];
    if (frame >= f0 && frame <= f1 + 6 && keys[i][1] !== keys[i - 1][1]) pulse = 1;
  }
  const up = keys.some((k, i) => i > 0 && frame >= keys[i - 1][0] && frame <= k[0] + 6 && k[1] > keys[i - 1][1]);
  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        right: 60,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "10px 26px 10px 14px",
        borderRadius: 999,
        background: dark ? "rgba(20,16,24,0.82)" : "rgba(20,30,40,0.55)",
        border: `2px solid ${pulse ? (up ? "#9effb4" : "#ffd0e6") : "rgba(255,255,255,0.35)"}`,
        boxShadow: pulse ? `0 0 28px ${up ? "rgba(80,255,140,0.55)" : "rgba(255,120,190,0.5)"}` : "0 6px 20px rgba(0,0,0,0.25)",
        transform: `scale(${pulse ? 1.06 : 1})`,
        color: "#fff",
        fontFamily: F.round,
        fontWeight: 700,
        fontSize: 40,
        letterSpacing: 1,
        ...style,
      }}
    >
      <VBuck size={44} />
      <span style={{ fontVariantNumeric: "tabular-nums", minWidth: 110, textAlign: "right" }}>{fmt(v)}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ Cursor */
export const Cursor: React.FC<{ x: number; y: number; frame: number; clicks?: number[]; opacity?: number; scale?: number }> = ({
  x,
  y,
  frame,
  clicks = [],
  opacity = 1,
  scale = 1,
}) => {
  const active = clicks.find((c) => frame >= c && frame < c + 16);
  const press = clicks.some((c) => frame >= c && frame < c + 4);
  const t = active !== undefined ? (frame - active) / 16 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity, pointerEvents: "none", zIndex: 50 }}>
      {active !== undefined && (
        <div
          style={{
            position: "absolute",
            left: -40 * (0.3 + t),
            top: -40 * (0.3 + t),
            width: 80 * (0.3 + t),
            height: 80 * (0.3 + t),
            borderRadius: "50%",
            border: `4px solid rgba(255,255,255,${1 - t})`,
            boxShadow: `0 0 20px rgba(255,160,210,${0.8 * (1 - t)})`,
          }}
        />
      )}
      <svg
        width={44}
        height={56}
        viewBox="0 0 22 28"
        style={{ transform: `scale(${scale * (press ? 0.86 : 1)})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.45))" }}
      >
        <path d="M1 1 L1 22 L6.2 17.2 L9.6 25.4 L13 24 L9.7 16 L16.8 16 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------- Stamp */
export const OwnedStamp: React.FC<{ frame: number; at: number; style?: React.CSSProperties; size?: number }> = ({
  frame,
  at,
  style,
  size = 1,
}) => {
  if (frame < at) return null;
  const t = Math.min(1, (frame - at) / 7);
  const s = interpolate(t, [0, 1], [2.4, 1]);
  const shake = frame - at < 12 ? Math.sin((frame - at) * 2.2) * (12 - (frame - at)) * 0.6 : 0;
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 10 * size,
        padding: `${10 * size}px ${22 * size}px`,
        borderRadius: 14 * size,
        border: `${4 * size}px solid ${C.owned}`,
        background: "rgba(10,40,20,0.72)",
        color: "#c9ffd8",
        fontFamily: F.ui,
        fontWeight: 900,
        fontSize: 40 * size,
        letterSpacing: 4 * size,
        boxShadow: `0 0 ${30 * size}px rgba(61,220,106,0.6)`,
        transform: `translate(-50%,-50%) translateX(${shake}px) rotate(-8deg) scale(${s})`,
        opacity: t,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <svg width={36 * size} height={36 * size} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="11" fill={C.owned} />
        <path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      已拥有
    </div>
  );
};

/* ------------------------------------------------------------- overlays */
export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "0,0,0" }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at center, rgba(${color},0) 45%, rgba(${color},${strength}) 100%)`,
    }}
  />
);

export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.07 }) => {
  const tick = stepped(frame, 3);
  const i = tick % 6;
  const ox = Math.floor(rnd(`gx${tick}`, 0, 512));
  const oy = Math.floor(rnd(`gy${tick}`, 0, 512));
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: `url(${staticFile(`img/noise${i}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundRepeat: "repeat",
        opacity,
        mixBlendMode: "overlay",
      }}
    />
  );
};

export const Scanlines: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.25 }) => {
  if (opacity <= 0) return null;
  const band = ((frame * 9) % 1400) - 200;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 1px, transparent 2px, transparent 4px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: band,
          height: 160,
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Red pixel blocks à la corrupted texture (matches the poster's look). */
export const PixelBlocks: React.FC<{ frame: number; amount: number; seed?: string; hold?: number; palette?: string[] }> = ({
  frame,
  amount,
  seed = "pb",
  hold = 3,
  palette = ["#ff2a3d", "#ff5a1f", "#ff8a3d", "#2a0006", "#ffffff"],
}) => {
  if (amount <= 0.01) return null;
  const n = Math.round(10 + amount * 70);
  const s = stepped(frame, hold);
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k = `${seed}-${s}-${i}`;
    if (rnd(k + "on") > 0.35 + amount * 0.6) continue;
    const size = Math.round(rnd(k + "s", 6, 18 + 40 * amount) / 2) * 2;
    const cluster = Math.floor(rnd(k + "c", 0, 5));
    const cx = rnd(`${seed}-cl${cluster}-${Math.floor(s / 6)}x`, 0, 1920);
    const cy = rnd(`${seed}-cl${cluster}-${Math.floor(s / 6)}y`, 0, 1080);
    const x = cx + rnd(k + "x", -260, 260);
    const y = cy + rnd(k + "y", -160, 160);
    const col = palette[Math.floor(rnd(k + "p", 0, palette.length))];
    blocks.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: size * (rnd(k + "w") > 0.7 ? 3 : 1),
          height: size,
          background: col,
          opacity: rnd(k + "o", 0.35, 0.95),
          boxShadow: col === "#ffffff" ? "none" : `0 0 ${size}px ${col}`,
        }}
      />,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{blocks}</AbsoluteFill>;
};

type ParticleKind = "hearts" | "embers" | "dust" | "sparkles";
export const Particles: React.FC<{ frame: number; kind: ParticleKind; count?: number; opacity?: number; seed?: string }> = ({
  frame,
  kind,
  count = 30,
  opacity = 1,
  seed = "p",
}) => {
  const items: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const k = `${seed}${kind}${i}`;
    const x0 = rnd(k + "x", -40, 1960);
    const y0 = rnd(k + "y", 0, 1200);
    const sp = kind === "dust" ? rnd(k + "v", 0.15, 0.6) : kind === "embers" ? rnd(k + "v", 0.6, 2.2) : rnd(k + "v", 0.8, 2.4);
    const sway = Math.sin(frame / rnd(k + "sw", 18, 50) + rnd(k + "ph", 0, 6)) * rnd(k + "a", 6, 30);
    const y = ((y0 - frame * sp) % 1240 + 1240) % 1240 - 80;
    const x = x0 + sway;
    const size = kind === "hearts" ? rnd(k + "s", 18, 44) : kind === "dust" ? rnd(k + "s", 2, 6) : kind === "embers" ? rnd(k + "s", 3, 9) : rnd(k + "s", 8, 22);
    const tw = 0.5 + 0.5 * Math.sin(frame / rnd(k + "t", 4, 12) + i);
    let el: React.ReactNode;
    if (kind === "hearts") {
      el = (
        <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${sway}deg)` }}>
          <path d="M12 21 C5 15 1.5 11.5 1.5 7.5 A5 5 0 0 1 12 5.5 A5 5 0 0 1 22.5 7.5 C22.5 11.5 19 15 12 21 Z" fill={i % 3 === 0 ? "#fff" : i % 3 === 1 ? "#ff9fd0" : "#ffc6e3"} opacity={0.85} />
        </svg>
      );
    } else if (kind === "sparkles") {
      el = (
        <svg width={size} height={size} viewBox="0 0 24 24" style={{ opacity: tw }}>
          <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="#fff" />
        </svg>
      );
    } else if (kind === "embers") {
      el = <div style={{ width: size, height: size, background: i % 4 === 0 ? "#ffd2a0" : "#ff3b2a", boxShadow: `0 0 ${size * 2}px #ff4020`, opacity: 0.4 + 0.6 * tw }} />;
    } else {
      el = <div style={{ width: size, height: size, borderRadius: "50%", background: "rgba(255,225,180,0.9)", boxShadow: "0 0 8px rgba(255,200,140,0.9)", opacity: 0.3 + 0.7 * tw }} />;
    }
    items.push(
      <div key={i} style={{ position: "absolute", left: x, top: y }}>
        {el}
      </div>,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: "none", opacity }}>{items}</AbsoluteFill>;
};

/** Small chip label used in several scenes. */
export const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: "8px 18px",
      borderRadius: 12,
      background: C.gold,
      color: "#111",
      fontFamily: F.ui,
      fontWeight: 900,
      fontStyle: "italic",
      fontSize: 24,
      ...style,
    }}
  >
    {children}
  </div>
);
