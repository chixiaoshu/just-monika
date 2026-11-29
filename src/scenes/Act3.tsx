import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { ERROR, VERIFY } from "../timeline";
import { C, F } from "../theme";
import { clamp01, easeOut, fade, prog, rnd, stepped, useTimelineFrame } from "../lib/anim";
import { Particles, PixelBlocks, Scanlines, Vignette } from "../components/Basics";
import { Glitch, splitShadow } from "../components/Glitch";
import { ext07Path } from "../genAssets";
import { LineBust } from "../components/LineArt";

export const ERROR_TEXT = "UE::IoStore::SignatureError: [EIoErrorCode::SignatureError, (Pak is invalid)]";

/** The error dialog itself; `message` can be swapped for the post-credits gag. */
export const ErrorDialog: React.FC<{ frame: number; message?: string; split?: number }> = ({ frame, message = ERROR_TEXT, split = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 330,
      top: 150,
      width: 1260,
      height: 540,
      background: "#120e14",
      border: `2px solid ${C.red}`,
      boxShadow: `0 0 60px rgba(255,30,60,0.35), 0 30px 80px rgba(0,0,0,0.7)`,
      fontFamily: F.ui,
      overflow: "hidden",
    }}
  >
    <div style={{ height: 120, background: "linear-gradient(90deg,#e3172e,#b30c22)", display: "flex", alignItems: "center", gap: 22, paddingLeft: 44 }}>
      <svg width={58} height={58} viewBox="0 0 24 24">
        <path d="M12 2.5 L22.5 21 H1.5 Z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 9 V14.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="17.6" r="1.4" fill="#fff" />
      </svg>
      <span style={{ fontWeight: 900, fontSize: 72, color: "#fff", letterSpacing: 16, textShadow: splitShadow(split * 2) }}>错误</span>
    </div>
    <div
      style={{
        padding: "56px 54px 0",
        fontFamily: F.mono,
        fontSize: 40,
        lineHeight: 1.55,
        color: "#f3e7ea",
        textShadow: splitShadow(split),
        wordBreak: "break-all",
      }}
    >
      {message}
    </div>
    <div style={{ position: "absolute", left: 54, bottom: 46, fontSize: 24, color: "#c9a6ad" }}>
      {message === ERROR_TEXT ? "报错画面重现" : "片尾彩蛋"}
    </div>
    <div
      style={{
        position: "absolute",
        right: 46,
        bottom: 30,
        width: 200,
        height: 72,
        border: "2px solid #6d646f",
        color: "#e9e1e4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 32,
        fontWeight: 700,
        letterSpacing: 6,
      }}
    >
      确定
    </div>
  </div>
);

const CodeRain: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const rows: React.ReactNode[] = [];
  for (let i = 0; i < 22; i++) {
    const y = ((i * 52 + frame * 1.4) % 1150) - 60;
    const x = rnd(`cr${i}`, -200, 1500);
    rows.push(
      <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: F.mono, fontSize: 22, color: i % 5 === 0 ? "#ff6a7a" : "#ff2a3d", whiteSpace: "nowrap", opacity: rnd(`cro${i}`, 0.25, 0.7) }}>
        {i % 3 === 0 ? "UE::IoStore::SignatureError" : i % 3 === 1 ? "[EIoErrorCode::SignatureError]" : "(Pak is invalid)"}
      </div>,
    );
  }
  return <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>{rows}</AbsoluteFill>;
};

export const ErrorScene: React.FC = () => {
  const frame = useTimelineFrame();
  const hit = frame >= ERROR.hit;
  const since = frame - ERROR.hit;
  const spike = (at: number, len = 7) => (frame >= at && frame < at + len ? 1 - (frame - at) / len : 0);
  const g = hit ? Math.max(interpolate(since, [0, 26], [1, 0.07], { extrapolateRight: "clamp" }), spike(ERROR.spike1) * 0.75, spike(ERROR.spike2, 5) * 0.9, spike(ERROR.spike3, 14) * 0.7) : 0;
  const sublim = frame >= ERROR.spike2 && frame < ERROR.spike2 + 4;

  if (!hit) {
    // launching… the music has already stopped
    return (
      <AbsoluteFill style={{ background: "#07070a", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34 }}>
        <svg width={90} height={90} viewBox="0 0 50 50" style={{ transform: `rotate(${frame * 12}deg)` }}>
          <circle cx="25" cy="25" r="19" stroke="rgba(255,255,255,0.12)" strokeWidth="4" fill="none" />
          <path d="M25 6 A19 19 0 0 1 44 25" stroke="#d9d9e3" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: F.ui, fontSize: 34, color: "#a9a9b6", letterSpacing: 6 }}>正在启动堡垒之夜…</div>
      </AbsoluteFill>
    );
  }

  const scene = (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2a050b 0%, #0b0204 70%)" }}>
      <CodeRain frame={frame} opacity={0.28} />
      <Particles frame={frame} kind="embers" count={34} seed="err" opacity={0.8} />
      <div style={{ transform: `translateX(${g > 0.3 ? rnd(`ex${stepped(frame, 2)}`, -20, 20) : 0}px)` }}>
        <ErrorDialog frame={frame} split={1 + g * 6} />
      </div>
      {sublim && (
        <AbsoluteFill style={{ background: "rgba(40,0,6,0.85)", alignItems: "center", justifyContent: "flex-start" }}>
          <div style={{ marginTop: -40 }}>
            <LineBust who="monika" height={1200} expr="creepy" ink="#ffd2d8" paper="#2a0006" blink={false} />
          </div>
        </AbsoluteFill>
      )}
      <PixelBlocks frame={frame} amount={0.25 + g * 0.75} seed="errpb" />
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill>
      <Glitch amount={g} frame={frame} seed="err">
        {scene}
      </Glitch>
      <Scanlines frame={frame} opacity={0.35} />
      <Vignette strength={0.7} color="20,0,4" />
    </AbsoluteFill>
  );
};

/* ================================================================ verify */
const FILES = (() => {
  const out: string[] = [];
  const kinds = [".pak", ".sig", ".ucas", ".utoc"];
  for (let i = 0; i < 46; i++) {
    const n = i < 8 ? i : 10 + i * 3;
    out.push(`FortniteGame/Content/Paks/pakchunk${n}-WindowsClient${kinds[i % 4]}`);
  }
  return out;
})();
export const Verify: React.FC = () => {
  const frame = useTimelineFrame();
  const p = interpolate(frame, [VERIFY.scanStart, VERIFY.scanEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const done = frame >= VERIFY.done;
  const panelIn = prog(frame, 0, 18, easeOut);
  const dim = prog(frame, VERIFY.dim, 26);
  const idx = Math.floor(p * FILES.length);
  const visible = 9;
  const rows = FILES.slice(Math.max(0, idx - visible + 1), idx + 1);

  // Monika, drawn line by line out of the dark
  const mDraw = prog(frame, VERIFY.dim + 6, 80, (t) => t);
  const creepy = frame >= VERIFY.dim + 104;
  const portraitImage = ext07Path("monika-chair-style.png");
  const portrait = portraitImage ? prog(frame, VERIFY.dim + 100, 26) : 0;
  const g = 0.04 + (frame >= VERIFY.dim && frame < VERIFY.dim + 8 ? 0.7 : 0);

  const launcher = (
    <AbsoluteFill style={{ background: "#0d0d10" }}>
      <div
        style={{
          position: "absolute",
          left: 260,
          top: 90 + (1 - panelIn) * 40,
          width: 1400,
          height: 680,
          borderRadius: 20,
          background: "#18181c",
          border: "1px solid #2b2b33",
          display: "flex",
          overflow: "hidden",
          opacity: panelIn,
          fontFamily: F.ui,
        }}
      >
        <div style={{ width: 250, background: "#121215", padding: "40px 30px", display: "flex", flexDirection: "column", gap: 28, color: "#7d7d88", fontSize: 28 }}>
          <span>商城</span>
          <span style={{ color: "#fff", fontWeight: 700 }}>库</span>
          <span>好友</span>
          <span>设置</span>
        </div>
        <div style={{ flex: 1, padding: "40px 50px", color: "#eee" }}>
          <div style={{ fontSize: 26, color: "#a5a5b3" }}>堡垒之夜 › 管理　·　验证画面重现</div>
          <div style={{ fontWeight: 900, fontSize: 50, marginTop: 6 }}>{done ? "验证完成" : "正在验证文件…"}</div>
          <div style={{ marginTop: 24, height: 18, borderRadius: 9, background: "#2a2a31", overflow: "hidden" }}>
            <div style={{ width: `${p * 100}%`, height: "100%", background: done ? C.owned : "#2f6ff0" }} />
          </div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 26, color: "#9a9aa6" }}>{Math.round(p * 100)}%</div>
          <div style={{ marginTop: 16, height: 330, borderRadius: 12, background: "#0f0f12", border: "1px solid #26262d", padding: "14px 22px", overflow: "hidden" }}>
            {rows.map((r, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: F.mono,
                  fontSize: 22,
                  lineHeight: "34px",
                  color: "#8b8b97",
                }}
              >
                <span>{r}</span>
                <span style={{ color: "#3ddc6a" }}>✓ 正常</span>
              </div>
            ))}
          </div>
          {done && (
            <div
              style={{
                marginTop: 18,
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontSize: 32,
                fontWeight: 700,
                color: "#c9ffd8",
                opacity: fade(frame, VERIFY.done, 8),
              }}
            >
              <svg width={36} height={36} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="11" fill={C.owned} />
                <path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              验证完成 · 未发现任何问题
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 1 - dim }}>
        <Glitch amount={g} frame={frame} seed="ver">
          {launcher}
        </Glitch>
        <Scanlines frame={frame} opacity={0.18} />
      </AbsoluteFill>
      {dim > 0 && (
        <AbsoluteFill style={{ opacity: dim, background: "radial-gradient(ellipse at 50% 40%, #2c0610 0%, #0a0104 65%)" }}>
          <Particles frame={frame} kind="embers" count={20} seed="vm" opacity={0.5} />
          <div style={{ position: "absolute", left: 0, right: 0, top: -40, display: "flex", justifyContent: "center", opacity: 1 - portrait }}>
            <LineBust who="monika" height={1060} frame={frame} draw={mDraw} color={prog(frame, VERIFY.dim + 60, 30)} expr={creepy ? "creepy" : "smile"} ink="#ffdfe5" paper="#1a0309" />
          </div>
          {portraitImage && portrait > 0 && (
            <Img src={staticFile(portraitImage)} style={{
              position: "absolute", left: 565, top: 59, width: 790,
              opacity: portrait, transform: `scale(${1 + 0.042 * prog(frame, VERIFY.dim + 100, 100, (t) => t)})`,
              transformOrigin: "50% 39%",
            }} />
          )}
          {frame < VERIFY.dim + 39 && (
            <div style={{ position: "absolute", left: 120, top: 615, fontFamily: F.mono, color: "#ff9bb6", fontSize: 37, textShadow: splitShadow(4), opacity: fade(frame, VERIFY.dim, 5, VERIFY.dim + 31, 8) }}>
              &gt; monika.chr
            </div>
          )}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(10,1,4,0.9) 80%)" }} />
          <Scanlines frame={frame} opacity={0.22} />
        </AbsoluteFill>
      )}
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

export const verifyClamp = clamp01;
