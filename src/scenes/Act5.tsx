import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { AFTER, CREDITS, JM, JM_COLS, jmEntries } from "../timeline";
import { C, F } from "../theme";
import { backOut, clamp01, easeInOut, easeOut, fade, prog, rnd, stepped, useTimelineFrame } from "../lib/anim";
import { Particles, PixelBlocks, Scanlines, Vignette, VBuck } from "../components/Basics";
import { Glitch, splitShadow } from "../components/Glitch";
import { ext07Path } from "../genAssets";
import { LineBust } from "../components/LineArt";
import { LockerTile } from "../components/Shared";
import { ErrorDialog } from "./Act3";

/* ============================================================= aftermath */
const ResultRow: React.FC<{ frame: number; at: number; label: string; value: React.ReactNode; note: string; noteColor?: string }> = ({ frame, at, label, value, note, noteColor = "#d9b8c6" }) => {
  const p = prog(frame, at, 14, easeOut);
  if (p <= 0) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "22px 0", borderBottom: "1px solid rgba(255,200,220,0.14)", opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
      <div style={{ width: 230, fontSize: 32, color: "#cbb0bd" }}>{label}</div>
      <div style={{ flex: 1, fontFamily: F.round, fontWeight: 700, fontSize: 60, color: "#fff2f7", display: "flex", alignItems: "center", gap: 14 }}>{value}</div>
      <div style={{ fontSize: 28, color: noteColor, fontWeight: 700 }}>{note}</div>
    </div>
  );
};

export const Aftermath: React.FC = () => {
  const frame = useTimelineFrame();
  const lockerIn = fade(frame, AFTER.locker, 16);
  const W = 190;
  const H = 228;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#180a10 0%,#2a1018 100%)" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 30%, rgba(255,140,190,0.12), transparent 60%)" }} />
      <Particles frame={frame} kind="dust" count={40} seed="af" opacity={0.6} />
      <div style={{ position: "absolute", left: 110, top: 150, width: 900, fontFamily: F.ui }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginBottom: 10, opacity: fade(frame, 4, 12) }}>
          <span style={{ fontWeight: 900, fontSize: 64, color: "#fff", letterSpacing: 8 }}>结算</span>
          <span style={{ fontFamily: F.round, fontSize: 30, color: "#ff9fc8", letterSpacing: 6 }}>RESULT</span>
        </div>
        <ResultRow frame={frame} at={AFTER.rows[0]} label="实付金额" value="¥91.87" note="退不回来了" noteColor="#ff6b80" />
        <ResultRow frame={frame} at={AFTER.rows[1]} label="游戏启动" value="报错" note="验证结果：无异常" />
        <ResultRow
          frame={frame}
          at={AFTER.rows[2]}
          label="文学部部员"
          value={
            <>
              4 <span style={{ fontSize: 40, opacity: 0.6 }}>→</span> 1
            </>
          }
          note="亲手删除 ×3"
          noteColor="#ff6b80"
        />
        <ResultRow
          frame={frame}
          at={AFTER.rows[3]}
          label="V币余额"
          value={
            <>
              <VBuck size={54} /> 2,600
            </>
          }
          note="够再买两个莫妮卡"
        />
      </div>
      {lockerIn > 0 && (
        <div style={{ position: "absolute", left: 1090, top: 150, width: 760, opacity: lockerIn, transform: `translateY(${(1 - lockerIn) * 20}px)` }}>
          <div style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 34, color: "#fff", letterSpacing: 4, marginBottom: 18 }}>储物柜 · 文学部</div>
          <div style={{ position: "relative", height: 2 * H + 30 }}>
            <LockerTile id="monika" x={0} y={0} w={W} h={H} style={{ boxShadow: `0 0 ${20 + Math.sin(frame / 10) * 8}px rgba(255,140,190,0.6)` }} />
            <LockerTile id="sayori" x={W + 16} y={0} w={W - 20} h={H} empty />
            <LockerTile id="yuri" x={2 * W + 12} y={0} w={W - 20} h={H} empty />
            <LockerTile id="natsuki" x={3 * W + 8} y={0} w={W - 20} h={H} empty />
            <AbsoluteFill style={{ opacity: 0.5 }}>
              <LockerTile id="miku" x={0} y={H + 26} w={W - 22} h={H - 30} />
              <LockerTile id="kafka" x={W + 16} y={H + 26} w={W - 22} h={H - 30} />
              <LockerTile id="perlica" x={2 * W + 32} y={H + 26} w={W - 22} h={H - 30} />
            </AbsoluteFill>
          </div>
        </div>
      )}
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* ================================================================== room */
export const Room: React.FC = () => {
  const frame = useTimelineFrame();
  const fadeIn = prog(frame, 0, 50, easeInOut);
  const scale = interpolate(frame, [0, 540], [1.0, 1.12]);
  const flicker = 0.94 + 0.06 * Math.sin(frame / 7) * Math.sin(frame / 13);
  const end = prog(frame, 500, 40);
  const twinkles: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const left = i % 2 === 0;
    const x = left ? rnd(`tw${i}`, 10, 300) : rnd(`tw${i}`, 1440, 1570);
    const y = rnd(`twy${i}`, 320, 600);
    const a = 0.5 + 0.5 * Math.sin(frame / rnd(`tws${i}`, 5, 14) + i);
    twinkles.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: a * 0.8, boxShadow: "0 0 8px #fff" }} />);
  }
  const g = frame >= 300 && frame < 304 ? 0.35 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fadeIn * (1 - end * 0.6) }}>
        <Glitch amount={g} frame={frame} seed="room">
          <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "47% 36%" }}>
            <Img src={staticFile(ext07Path("classroom.webp") ?? "img/classroom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${flicker}) saturate(1.05)` }} />
            {twinkles}
          </AbsoluteFill>
        </Glitch>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,150,80,0.08), rgba(80,20,40,0.25))", mixBlendMode: "multiply" }} />
        <Particles frame={frame} kind="dust" count={50} seed="room" />
      </AbsoluteFill>
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

/* ========================================================== just monika */
const ENTRIES = jmEntries();

export const JustMonika: React.FC = () => {
  const frame = useTimelineFrame();
  const final = frame >= JM.final;
  if (final) {
    const t = frame - JM.final;
    const beat = 1 + 0.06 * Math.max(0, Math.sin(t / 6)) * clamp01((t - 30) / 10);
    return (
      <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: F.hand, fontSize: 200, color: "#fff4f8", textShadow: "0 0 30px rgba(255,120,180,0.45)", opacity: fade(frame, JM.final, 6), transform: `scale(${beat})` }}>
          Just Monika.
        </div>
        <svg width={60} height={60} viewBox="0 0 24 24" style={{ marginTop: 10, opacity: fade(frame, JM.final + 34, 12), transform: `scale(${beat})` }}>
          <path d="M12 21 C5 15 1.5 11.5 1.5 7.5 A5 5 0 0 1 12 5.5 A5 5 0 0 1 22.5 7.5 C22.5 11.5 19 15 12 21 Z" fill="#ff5fae" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (frame >= JM.fillEnd) return <AbsoluteFill style={{ background: "#000" }} />;
  const colW = 1920 / JM_COLS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ENTRIES.filter((e) => frame >= e.frame).map((e, i) => {
        const age = frame - e.frame;
        const chars = Math.min(12, Math.floor(age * 2.4) + 1);
        const jit = rnd(`jm${i}${stepped(frame, 3)}`) > 0.93 ? rnd(`jmx${i}${stepped(frame, 3)}`, -10, 10) : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: e.col * colW + 70 + jit,
              top: 34 + e.row * 57,
              fontFamily: F.mono,
              fontSize: 38,
              color: e.red ? "#ff3b55" : "#f3e9ee",
              textShadow: e.red ? splitShadow(2) : "none",
              whiteSpace: "pre",
            }}
          >
            {"Just Monika.".slice(0, chars)}
          </div>
        );
      })}
      <Scanlines frame={frame} opacity={0.2} />
    </AbsoluteFill>
  );
};

/* ============================================================== credits */
const Polaroid: React.FC<{ src: string; w: number; h: number; x: number; y: number; rot: number; caption: string; at: number; frame: number; fit?: "cover" | "contain"; pos?: string }> = ({
  src,
  w,
  h,
  x,
  y,
  rot,
  caption,
  at,
  frame,
  fit = "cover",
  pos = "50% 50%",
}) => {
  const p = prog(frame, at, 16, (t) => t);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        padding: "16px 16px 64px",
        background: "#fdfbf7",
        boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
        transform: `translateY(${(1 - easeOut(p)) * 160}px) rotate(${rot * backOut(p)}deg)`,
        opacity: clamp01(p * 2),
      }}
    >
      <Img src={staticFile(src)} style={{ width: w, height: h, objectFit: fit, objectPosition: pos, display: "block", background: "#111" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: F.vn, fontSize: 30, color: "#3a2a36" }}>{caption}</div>
    </div>
  );
};

export const Credits: React.FC = () => {
  const frame = useTimelineFrame();
  const card = fade(frame, 0, 16, CREDITS.polaroids - 10, 14);
  const pol = fade(frame, CREDITS.polaroids, 10, CREDITS.stinger - 2, 6);
  const sting = frame >= CREDITS.stinger && frame < CREDITS.stinger + CREDITS.stingerLen;
  const outro = frame >= CREDITS.stinger + CREDITS.stingerLen;
  const endFade = prog(frame, 340, 20);
  const classroom = ext07Path("classroom.webp") ?? "img/classroom.jpg";
  const clubPhoto = ext07Path("club-photo.webp");

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1a0a12,#0c0508)" }}>
      {card > 0 && (
        <AbsoluteFill style={{ opacity: card, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: F.cute, fontSize: 120, color: "#fff", WebkitTextStroke: "7px #ff6fb0", paintOrder: "stroke fill" }}>心跳退款部！</div>
          <div style={{ fontFamily: F.hand, fontSize: 84, color: "#ffb8d6", marginTop: 6 }}>END — Just Monika</div>
          <div style={{ marginTop: 30, fontFamily: F.ui, fontSize: 34, color: "#d9bccb", letterSpacing: 4, display: "flex", gap: 30, alignItems: "center" }}>
            <span>实付 ¥91.87</span>
            <span style={{ opacity: 0.4 }}>|</span>
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
              余额 <VBuck size={34} /> 2,600
            </span>
            <span style={{ opacity: 0.4 }}>|</span>
            <span>剩余部员：1</span>
          </div>
        </AbsoluteFill>
      )}
      {pol > 0 && (
        <AbsoluteFill style={{ opacity: pol }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 46, textAlign: "center", fontFamily: F.vn, fontSize: 48, color: "#ffe2ee", letterSpacing: 6 }}>那天，文学部到齐过。</div>
          <Polaroid src={ext07Path("shop-zh.jpg") ?? "img/shop_full.jpg"} w={490} h={190} x={65} y={240} rot={-5} caption="堡垒之夜商城" at={CREDITS.polaroids + 6} frame={frame} />
          <Polaroid src={clubPhoto ?? classroom} w={481} h={270} x={544} y={420} rot={4} caption={clubPhoto ? "文学部合照" : "教室里的莫妮卡"} at={CREDITS.polaroids + 18} frame={frame} />
          <Polaroid src={ext07Path("poster-portrait.jpg") ?? "img/poster.jpg"} w={280} h={420} x={1080} y={165} rot={-3} caption="事后做的海报" at={CREDITS.polaroids + 30} frame={frame} />
          {clubPhoto && <Polaroid src={classroom} w={420} h={236} x={1380} y={410} rot={5} caption="教室里的莫妮卡" at={CREDITS.polaroids + 42} frame={frame} />}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center", fontFamily: F.ui, fontSize: 24, color: "rgba(255,220,235,0.55)", letterSpacing: 2 }}>
            非官方同人二创 ｜ Doki Doki Literature Club! © Team Salvato ｜ Fortnite © Epic Games
          </div>
        </AbsoluteFill>
      )}
      {sting && (
        <Glitch amount={0.4 + 0.4 * (Math.floor(frame) % 5 === 0 ? 1 : 0)} frame={frame} seed="sting">
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2a050b 0%, #0b0204 70%)" }}>
            <ErrorDialog frame={frame} message="UE::IoStore::SignatureError: [EIoErrorCode::JustMonika, (You are valid ♥)]" split={3} />
            <PixelBlocks frame={frame} amount={0.6} seed="st" />
          </AbsoluteFill>
        </Glitch>
      )}
      {outro && (
        <AbsoluteFill style={{ opacity: 1 - endFade }}>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #3a1424 0%, #12060b 70%)" }} />
          <Particles frame={frame} kind="hearts" count={12} seed="out" opacity={0.35} />
          <div style={{ position: "absolute", left: 0, right: 0, top: -30, display: "flex", justifyContent: "center" }}>
            <LineBust
              who="monika"
              height={1000}
              frame={frame}
              draw={prog(frame, CREDITS.stinger + CREDITS.stingerLen, 40, (t) => t)}
              expr={frame > 320 ? "closed" : "smile"}
              ink="#ffe3ec"
              paper="#1e0a12"
            />
          </div>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(12,4,8,0.92) 80%)" }} />
        </AbsoluteFill>
      )}
      {outro && endFade > 0 && <AbsoluteFill style={{ background: "#000", opacity: endFade }} />}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const _u = { C, easeInOut };
