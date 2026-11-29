import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "../theme";
import { clamp01, rnd } from "../lib/anim";
import { OwnedStamp, VBuck } from "./Basics";
import { LineBust, LineExpr, LineWho } from "./LineArt";
import { ext07Path, genSrc, hasGen } from "../genAssets";
import { RENDER_FRAMES_PER_TICK } from "../timeline";

/* ------------------------------------------------------------ backgrounds */
export const Paper: React.FC<{ tint?: string; lines?: boolean }> = ({ tint = "#fbf6f1", lines = true }) => (
  <AbsoluteFill style={{ background: tint }}>
    {lines && (
      <>
        <AbsoluteFill
          style={{
            backgroundImage: "repeating-linear-gradient(180deg, transparent 0 46px, rgba(214,170,190,0.35) 46px 48px)",
            backgroundPosition: "0 22px",
          }}
        />
        <div style={{ position: "absolute", left: 150, top: 0, bottom: 0, width: 3, background: "rgba(240,140,170,0.45)" }} />
      </>
    )}
  </AbsoluteFill>
);

export const ShopBackground: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: "linear-gradient(160deg, #6fd06a 0%, #58c257 55%, #4aa94a 100%)", overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: -300,
        top: -200,
        width: 1500,
        height: 900,
        background: "rgba(255,255,255,0.22)",
        transform: `rotate(-14deg) translateX(${Math.sin(frame / 60) * 10}px)`,
      }}
    />
    <div style={{ position: "absolute", right: -200, top: -100, width: 900, height: 1400, background: "rgba(255,255,255,0.12)", transform: "rotate(18deg)" }} />
    <AbsoluteFill
      style={{
        backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.14) 0 22px, transparent 22px 54px)",
        backgroundPosition: `${frame * 0.6}px 0`,
      }}
    />
  </AbsoluteFill>
);

export const ShopHeader: React.FC<{ title?: string }> = ({ title = "心跳文学部！" }) => (
  <div style={{ position: "absolute", left: 60, top: 40, display: "flex", alignItems: "center", gap: 22, color: "#fff", fontFamily: F.ui, fontWeight: 900 }}>
    <svg width={48} height={48} viewBox="0 0 24 24">
      <path d="M2 3 H5 L7.6 14.5 H18.5 L21 6.5 H6.4" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={9} cy={19} r={1.9} fill="#fff" />
      <circle cx={17} cy={19} r={1.9} fill="#fff" />
    </svg>
    <span style={{ fontSize: 40, letterSpacing: 4 }}>商城</span>
    <span style={{ width: 3, height: 40, background: "rgba(255,255,255,0.6)" }} />
    <span style={{ fontSize: 36, letterSpacing: 3, opacity: 0.95 }}>{title}</span>
  </div>
);

/* --------------------------------------------------------------- shop card */
export const CARD = {
  monika: { x: 92, y: 196, w: 415, h: 566 },
  bundle: { x: 529, y: 196, w: 1298, h: 566 },
};

export const ShopCard: React.FC<{
  kind: "monika" | "bundle";
  frame: number;
  ownedAt?: number | null;
  focus?: number;
  dim?: number;
  style?: React.CSSProperties;
}> = ({ kind, frame, ownedAt = null, focus = 0, dim = 0, style }) => {
  const r = CARD[kind];
  const owned = ownedAt !== null && frame >= ownedAt;
  const name = kind === "monika" ? "莫妮卡" : "心跳文学部！三人同捆包";
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: 26,
        overflow: "hidden",
        transform: `scale(${1 + focus * 0.025})`,
        boxShadow: focus > 0 ? `0 0 0 ${6 * focus}px rgba(255,255,255,${0.95 * focus}), 0 20px 50px rgba(0,0,0,0.3)` : "0 14px 34px rgba(0,0,0,0.22)",
        filter: dim > 0 ? `brightness(${1 - dim * 0.35}) saturate(${1 - dim * 0.4})` : undefined,
        ...style,
      }}
    >
      <Img src={staticFile(ext07Path(`card-${kind}.jpg`) ?? `img/card_${kind}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
      {/* repaint the bottom strip with our own Chinese labels */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "36%",
          background: "linear-gradient(180deg, rgba(214,84,146,0) 0%, rgba(214,84,146,0.88) 38%, rgba(196,66,128,0.98) 70%)",
        }}
      />
      <div style={{ position: "absolute", left: 26, bottom: 24, color: "#fff", fontFamily: F.ui }}>
        {!owned && (
          <div
            style={{
              display: "inline-block",
              background: "#fff23a",
              color: "#111",
              fontWeight: 900,
              fontStyle: "italic",
              fontSize: 24,
              padding: "3px 14px",
              borderRadius: 8,
              marginBottom: 10,
            }}
          >
            新品！
          </div>
        )}
        <div style={{ fontWeight: 900, fontSize: kind === "monika" ? 42 : 44, letterSpacing: 2, textShadow: "0 3px 8px rgba(80,0,40,0.4)" }}>{name}</div>
        {owned ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, fontWeight: 900, fontSize: 32, color: "#b8ffc9" }}>
            <svg width={34} height={34} viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="11" fill={C.owned} />
              <path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            已拥有
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, fontFamily: F.round, fontWeight: 700, fontSize: 36 }}>
            <VBuck size={36} />
            {kind === "monika" ? "1,200" : "1,800"}
            {kind === "bundle" && <span style={{ marginLeft: 12, fontSize: 28, opacity: 0.75, textDecoration: "line-through" }}>3,600</span>}
          </div>
        )}
      </div>
      {ownedAt !== null && <OwnedStamp frame={frame} at={ownedAt} style={{ left: "50%", top: "42%" }} size={kind === "monika" ? 1 : 1.3} />}
    </div>
  );
};

/* ------------------------------------------------------------ locker tile */
export type TileId = "monika" | "sayori" | "yuri" | "natsuki" | "miku" | "kafka" | "perlica";
export type ClubMember = Extract<TileId, "monika" | "sayori" | "yuri" | "natsuki">;
export const CLUB_MEMBERS: ClubMember[] = ["monika", "sayori", "yuri", "natsuki"];

export const Turntable: React.FC<{ who: ClubMember; frame: number; style?: React.CSSProperties }> = ({ who, frame, style }) => {
  const index = Math.min(155, Math.max(0, Math.round(frame * RENDER_FRAMES_PER_TICK)));
  const file = index.toString().padStart(3, "0");
  const animationFrame = ext07Path(`${who}/${file}.webp`);
  return (
    <Img
      src={staticFile(animationFrame ?? `img/tile_${who}.png`)}
      style={animationFrame ? style : { width: "100%", height: "88%", objectFit: "cover", objectPosition: "50% 0%" }}
    />
  );
};

const TILE_NAME: Record<TileId, string> = {
  monika: "莫妮卡",
  sayori: "纱世里",
  yuri: "优里",
  natsuki: "夏树",
  miku: "初音未来·猫猫",
  kafka: "卡芙卡",
  perlica: "佩丽卡",
};
const TILE_BG: Record<TileId, string> = {
  monika: "linear-gradient(180deg,#ff9ccc,#e2589b)",
  sayori: "linear-gradient(180deg,#ff9ccc,#e2589b)",
  yuri: "linear-gradient(180deg,#ff9ccc,#e2589b)",
  natsuki: "linear-gradient(180deg,#ff9ccc,#e2589b)",
  miku: "linear-gradient(180deg,#5fe3d6,#138c8c)",
  kafka: "linear-gradient(180deg,#c76aa8,#5a1f4a)",
  perlica: "linear-gradient(180deg,#bfe0ff,#4d6fae)",
};

/** Generic bust silhouette for collab skins we don't depict. */
const Silhouette: React.FC<{ id: TileId }> = ({ id }) => {
  const hair = id === "miku" ? "M 30 70 C 10 120, 6 190, 18 236 L 38 236 C 34 180, 38 120, 52 86 Z M 170 70 C 190 120, 194 190, 182 236 L 162 236 C 166 180, 162 120, 148 86 Z" : id === "kafka" ? "M 46 70 C 36 110, 40 150, 52 176 L 64 160 Z M 154 70 C 164 110, 160 150, 148 176 L 136 160 Z" : "M 44 74 C 34 104, 36 132, 48 150 L 58 136 Z M 156 74 C 166 104, 164 132, 152 150 L 142 136 Z";
  return (
    <svg viewBox="0 0 200 240" style={{ position: "absolute", left: "8%", top: "8%", width: "84%", height: "92%" }}>
      <g fill="rgba(10,10,20,0.38)">
        <path d={hair} />
        <circle cx={100} cy={82} r={48} />
        <path d="M 30 240 C 34 180, 64 150, 100 150 C 136 150, 166 180, 170 240 Z" />
      </g>
      <text x={100} y={96} textAnchor="middle" fontSize={44} fill="rgba(255,255,255,0.55)" fontFamily="Fredoka" fontWeight={700}>
        ?
      </text>
    </svg>
  );
};

export const LockerTile: React.FC<{
  id: TileId;
  x: number;
  y: number;
  w: number;
  h: number;
  empty?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ id, x, y, w, h, empty, style, children }) => {
  if (empty) {
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 16,
          border: "3px dashed rgba(255,255,255,0.28)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 6,
          color: "rgba(255,255,255,0.35)",
          fontFamily: F.ui,
          fontWeight: 700,
          fontSize: Math.round(h * 0.085),
          letterSpacing: 2,
          ...style,
        }}
      >
        <span>{TILE_NAME[id]}</span>
        <span style={{ opacity: 0.75 }}>已移除</span>
        {children}
      </div>
    );
  }
  const real = id === "monika" || id === "sayori" || id === "yuri" || id === "natsuki";
  const key = `tile_${id}`;
  const imagePath = ext07Path(`tile-${id}.${real ? "webp" : "jpg"}`) ?? (real ? `img/${key}.png` : undefined);
  const image = !real && hasGen(key) ? genSrc(key) : imagePath && staticFile(imagePath);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 16, overflow: "hidden", background: TILE_BG[id], boxShadow: "0 10px 24px rgba(0,0,0,0.35)", ...style }}>
      {image ? <Img src={image} style={{ width: "100%", height: "86%", objectFit: "cover", objectPosition: "50% 0%" }} /> : <Silhouette id={id} />}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "22%",
          background: "rgba(10,8,20,0.78)",
          color: "#fff",
          fontFamily: F.ui,
          fontWeight: 900,
          fontSize: Math.round(h * 0.085),
          display: "flex",
          alignItems: "center",
          paddingLeft: 16,
          letterSpacing: 2,
        }}
      >
        {TILE_NAME[id]}
      </div>
      {children}
    </div>
  );
};

/* ------------------------------------------------------- the club lineup */
export const ClubLineup: React.FC<{
  frame: number;
  height: number;
  /** per-member draw progress */
  draw?: Partial<Record<LineWho, number>>;
  color?: number;
  hidden?: LineWho[];
  expr?: Partial<Record<LineWho, LineExpr>>;
  ink?: string;
  paper?: string;
  gap?: number;
}> = ({ frame, height, draw = {}, color = 1, hidden = [], expr = {}, ink, paper, gap = -70 }) => {
  const order: LineWho[] = ["sayori", "monika", "yuri", "natsuki"];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap }}>
      {order.map((w) => (
        <div key={w} style={{ opacity: hidden.includes(w) ? 0 : 1 }}>
          <LineBust who={w} height={height} frame={frame} draw={draw[w] ?? 1} color={color} expr={expr[w]} ink={ink} paper={paper} />
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------- crimson flash */
export const CrimsonFlash: React.FC<{ amount: number; seed?: string; frame: number }> = ({ amount, seed = "cf", frame }) => {
  if (amount <= 0.01) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "normal" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(120,0,16,${0.75 * amount}) 0%, rgba(30,0,4,${0.95 * amount}) 75%)` }} />
      <AbsoluteFill
        style={{
          opacity: amount * 0.5,
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.6) 0 2px, transparent 2px 5px)",
          transform: `translateY(${rnd(`${seed}${Math.floor(frame)}`, -4, 4)}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const flashAmount = (frame: number, at: number, len = 3) => (frame >= at && frame < at + len ? 1 - (frame - at) / (len + 1) : 0);

export const pct = (x: number) => `${clamp01(x) * 100}%`;
