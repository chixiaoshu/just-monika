import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { DELETION, STRUGGLE } from "../timeline";
import { C, F } from "../theme";
import { backOut, clamp01, easeInOut, easeOut, fade, kf2, prog, rnd, stepped, useTimelineFrame } from "../lib/anim";
import { Cursor, Scanlines, Vignette, Wallet } from "../components/Basics";
import { splitShadow } from "../components/Glitch";
import { ext07Path } from "../genAssets";
import { Chibi } from "../components/Chibi";
import { LineBust } from "../components/LineArt";
import { ClubMember, LockerTile } from "../components/Shared";

/* ============================================================== struggle */
const RefundCard: React.FC<{ x: number; title: string; sub: string; lines: string[]; frame: number; stampAt?: number }> = ({ x, title, sub, lines, frame, stampAt }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 190,
      width: 640,
      height: 500,
      borderRadius: 24,
      background: stampAt === undefined ? "linear-gradient(160deg,#1e2a3a,#152030)" : "linear-gradient(160deg,#2a1622,#1b0e16)",
      border: `2px solid ${stampAt === undefined ? "#3d5a7a" : "#6a2a44"}`,
      padding: "40px 46px",
      fontFamily: F.ui,
      color: "#eee",
      boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
      overflow: "hidden",
    }}
  >
    <div style={{ fontWeight: 900, fontSize: 54 }}>{title}</div>
    <div style={{ fontSize: 26, color: "#9aa", marginTop: 4 }}>{sub}</div>
    <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18 }}>
      {lines.map((l) => (
        <div key={l} style={{ fontSize: 36 }}>{l}</div>
      ))}
    </div>
    {stampAt !== undefined && frame >= stampAt && (
      <div
        style={{
          position: "absolute",
          right: 34,
          bottom: 50,
          border: `8px solid ${C.red}`,
          color: C.red,
          fontWeight: 900,
          fontSize: 76,
          padding: "6px 26px",
          letterSpacing: 10,
          borderRadius: 14,
          transform: `rotate(-12deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], { extrapolateRight: "clamp" })})`,
          opacity: clamp01((frame - stampAt) / 5),
          background: "rgba(255,30,60,0.08)",
        }}
      >
        想退款
      </div>
    )}
  </div>
);

const Choice: React.FC<{ y: number; text: string; hover: boolean; struck: number; collapse: number; picked?: boolean; frame: number }> = ({
  y,
  text,
  hover,
  struck,
  collapse,
  picked,
  frame,
}) => {
  if (collapse >= 1) return null;
  const j = collapse > 0 ? rnd(`cj${stepped(frame, 2)}${y}`, -14, 14) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 460 + j,
        top: y,
        width: 1000,
        height: 100 * (1 - collapse),
        opacity: 1 - collapse,
        borderRadius: 18,
        background: picked ? "linear-gradient(180deg,#ffd0e6,#ff9ccc)" : hover ? "linear-gradient(180deg,#fff,#ffe1ef)" : "linear-gradient(180deg,#fff7fb,#ffe9f4)",
        border: `4px solid ${hover || picked ? "#ff6fb5" : "#ffb3d6"}`,
        boxShadow: hover || picked ? "0 0 30px rgba(255,111,181,0.55)" : "0 8px 20px rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: F.vn,
        fontSize: 44,
        color: C.plum,
        overflow: "hidden",
        transform: `scale(${hover ? 1.02 : 1})`,
        textShadow: collapse > 0 ? splitShadow(4) : "none",
      }}
    >
      <span style={{ position: "relative" }}>
        {text}
        {struck > 0 && <span style={{ position: "absolute", left: -10, top: "52%", height: 6, width: `${struck * 104}%`, background: C.red, borderRadius: 3 }} />}
      </span>
    </div>
  );
};

const Thought: React.FC<{ y: number; at: number; frame: number; text: string; out: number; detail?: string }> = ({ y, at, frame, text, out, detail }) => {
  if (frame < at) return null;
  const s = backOut(prog(frame, at, 10, (t) => t));
  return (
    <div
      style={{
        position: "absolute",
        left: 1490,
        top: y,
        width: 350,
        padding: "12px 22px",
        borderRadius: 12,
        background: "rgba(60,0,10,0.92)",
        border: `2px solid ${C.red}`,
        color: "#ffd9de",
        fontFamily: F.ui,
        fontWeight: 900,
        fontSize: 30,
        transform: `scale(${s}) translateX(${(1 - s) * 30}px)`,
        transformOrigin: "left center",
        opacity: 1 - out,
        boxShadow: "0 0 24px rgba(255,30,60,0.4)",
      }}
    >
      {text}
      {detail && <div style={{ fontSize: 25, marginTop: 5, color: "#d8a6b8" }}>{detail}</div>}
    </div>
  );
};

export const Struggle: React.FC = () => {
  const frame = useTimelineFrame();
  const S = STRUGGLE;
  const opening = fade(frame, 0, 14, S.menuIn - 20, 18);
  const menu = fade(frame, S.menuIn, 14);
  const c1 = prog(frame, S.strike1 + 10, 14);
  const c2 = prog(frame, S.strike2 + 10, 14);
  const y3 = interpolate(prog(frame, S.strike2 + 14, 16, easeInOut), [0, 1], [490, 360]);
  const y2 = interpolate(c1, [0, 1], [360, 230]);
  const drift = frame >= S.driftStart;
  const wob = drift && frame < S.driftEnd ? Math.sin(frame / 3.2) * 6 * (1 - prog(frame, S.driftStart, S.driftEnd - S.driftStart)) : 0;
  const [cx, cy] = kf2(frame, [
    [S.menuIn, 1560, 920],
    [S.hover1 - 4, 1300, 282],
    [S.strike1 + 6, 1300, 282],
    [S.hover2 - 4, 1250, 282],
    [S.strike2 + 4, 1250, 282],
    [S.driftStart - 2, 1470, 660],
    [S.driftEnd, 985, 412],
  ]);
  const ghost = fade(frame, S.driftStart - 10, 40) * 0.16 * (1 - prog(frame, S.pick + 20, 20));

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1a0914 0%,#2a0f22 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,120,180,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,120,180,0.05) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      {ghost > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: -120, display: "flex", justifyContent: "center", opacity: ghost }}>
          <LineBust who="monika" height={1300} frame={frame} ink="#ff9fc0" paper="rgba(0,0,0,0)" color={1} />
        </div>
      )}
      {opening > 0 && (
        <AbsoluteFill style={{ opacity: opening, transform: `translateY(${(1 - opening) * -30}px)` }}>
          <RefundCard x={260} title="现金实付" sub="本次充值" lines={["购入 2,400 V币", "支出 ¥91.87"]} frame={frame} />
          <RefundCard x={1020} title="怎么办？" sub="我当时的念头" lines={["想把这笔充值退掉"]} frame={frame} stampAt={S.stamp} />
        </AbsoluteFill>
      )}
      {menu > 0 && (
        <AbsoluteFill style={{ opacity: menu }}>
          <div style={{ position: "absolute", left: 460, top: 136, color: "#f4c5db", fontFamily: F.vn, fontSize: 30 }}>我当时想到的办法</div>
          <Choice y={230} text="冻结银行卡" hover={frame >= S.hover1 && frame < S.strike1 + 10} struck={prog(frame, S.strike1, 8)} collapse={c1} frame={frame} />
          <Choice y={y2} text="发邮件问退款" hover={frame >= S.hover2 && frame < S.strike2 + 10} struck={prog(frame, S.strike2, 8)} collapse={c2} frame={frame} />
          <Choice y={y3} text="取消三人同捆包" hover={frame >= S.driftEnd - 6} picked={frame >= S.pick} struck={0} collapse={0} frame={frame} />
          <Thought y={248} at={S.cons1} frame={frame} text="这笔已经预付" out={c1} />
          <Thought y={234} at={S.cons2} frame={frame} text="就算能退……" detail={frame >= S.strike2 ? "邮件没发" : undefined} out={c2} />
          <Cursor
            x={cx + wob}
            y={cy + wob * 0.6}
            frame={frame}
            clicks={[S.pick]}
          />
          {drift && frame < S.pick + 20 && (
            <div style={{ position: "absolute", left: cx + 40, top: cy + 40, fontFamily: F.round, fontSize: 30, color: "#ff8fc0", opacity: fade(frame, S.driftStart + 20, 20) * 0.8 }}>♥</div>
          )}
        </AbsoluteFill>
      )}
      <Scanlines frame={frame} opacity={0.12} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================== deletion */
const TILE_W = 250;
const TILE_H = 300;
const ROW1 = 168;
const ROW2 = 498;
const COLX = [150, 430, 710, 990];
const CONFIRM_DIALOG = { left: 460, top: 170, width: 1000, height: 560 };
const CONFIRM_ACTIONS = { right: 56, top: 416 };
const CONFIRM_BUTTON = { width: 300, height: 84 };
const DOOMED: ClubMember[] = ["sayori", "yuri", "natsuki"];
const PALETTE: Record<ClubMember, string[]> = {
  monika: ["#d0704a", "#ffe9dc", "#9b908a", "#4f6fb6"],
  sayori: ["#f6b398", "#e3283a", "#ffe9dc", "#9b908a", "#4f6fb6", "#6dbcff"],
  yuri: ["#6a3c9c", "#9a6cca", "#ffe9dc", "#9b908a", "#4f6fb6", "#c49cff"],
  natsuki: ["#f8a8c9", "#e2263a", "#ffe9dc", "#9b908a", "#4f6fb6", "#f27fbc"],
};

/** A tile that glitches, shows the member as a chibi "file", then breaks into pixels. */
const DoomedSlot: React.FC<{ who: ClubMember; x: number; at: number; frame: number }> = ({ who, x, at, frame }) => {
  const t = frame - at;
  const chibi = ext07Path(`chibi-${who}.png`);
  if (t < 0) {
    return <LockerTile id={who} x={x} y={ROW1} w={TILE_W} h={TILE_H} />;
  }
  if (t < 10) {
    const s = stepped(frame, 1);
    return (
      <LockerTile
        id={who}
        x={x + rnd(`dj${s}${who}`, -12, 12)}
        y={ROW1}
        w={TILE_W}
        h={TILE_H}
        style={{ filter: `hue-rotate(${rnd(`dh${s}`, -40, 40)}deg) saturate(1.6)`, boxShadow: `${rnd(`ds${s}`, -10, 10)}px 0 0 rgba(255,30,60,0.8), 0 0 30px rgba(255,30,60,0.6)` }}
      >
        <AbsoluteFill style={{ background: "rgba(255,20,50,0.25)", mixBlendMode: "screen" }} />
      </LockerTile>
    );
  }
  const COLS = 10;
  const ROWS = 12;
  const cw = TILE_W / COLS;
  const ch = TILE_H / ROWS;
  const eatStart = 22;
  const cover: React.ReactNode[] = [];
  const debris: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = `${who}-${r}-${c}`;
      // erase roughly top-down with noise
      const te = eatStart + (r / ROWS) * 18 + rnd(k, 0, 16);
      if (t >= te) {
        cover.push(<div key={k} style={{ position: "absolute", left: c * cw, top: r * ch, width: cw + 0.5, height: ch + 0.5, background: "#141829" }} />);
        const age = t - te;
        if (age < 34) {
          const col = PALETTE[who][Math.floor(rnd(k + "c", 0, PALETTE[who].length))];
          const dx = rnd(k + "dx", 40, 260) * (age / 34);
          const dy = -rnd(k + "dy", 60, 300) * (age / 34) + 0.12 * age * age;
          debris.push(
            <div
              key={k + "d"}
              style={{
                position: "absolute",
                left: x + c * cw + dx,
                top: ROW1 + r * ch + dy,
                width: cw * 0.8,
                height: cw * 0.8,
                background: col,
                opacity: 1 - age / 34,
                transform: `rotate(${age * rnd(k + "r", -12, 12)}deg)`,
                boxShadow: `0 0 6px ${col}`,
              }}
            />,
          );
        }
      }
    }
  }
  const gone = t >= eatStart + 36;
  return (
    <>
      {gone ? (
        <LockerTile id={who} x={x} y={ROW1} w={TILE_W} h={TILE_H} empty style={{ opacity: fade(frame, at + eatStart + 30, 10) }} />
      ) : (
        <div
          style={{
            position: "absolute",
            left: x,
            top: ROW1,
            width: TILE_W,
            height: TILE_H,
            borderRadius: 16,
            overflow: "hidden",
            background: "#141829",
            backgroundImage: "linear-gradient(rgba(120,160,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(120,160,255,0.12) 1px, transparent 1px)",
            backgroundSize: "25px 25px",
            border: `2px solid ${C.red}`,
          }}
        >
          {chibi ? (
            <Img src={staticFile(chibi)} style={{
              position: "absolute", left: 21, top: 8, width: TILE_W - 42, height: TILE_H - 43,
              objectFit: "contain", objectPosition: "center bottom",
              transform: `translateY(${Math.sin((t - 10) * 0.2) * 3}px)`,
            }} />
          ) : (
            <div style={{ position: "absolute", left: 16, top: 10 }}>
              <Chibi who={who} height={280} frame={frame} />
            </div>
          )}
          <div style={{ position: "absolute", left: 0, right: 0, top: ((t - 10) * 22) % TILE_H, height: 4, background: "rgba(255,60,90,0.8)", boxShadow: "0 0 12px #ff3c5a" }} />
          <div style={{ position: "absolute", left: 10, bottom: 8, fontFamily: F.mono, fontSize: 20, color: "#ff9aaa" }}>{who}.chr</div>
          {cover}
        </div>
      )}
      {debris}
    </>
  );
};

export const Deletion: React.FC = () => {
  const frame = useTimelineFrame();
  const confirm = fade(frame, 0, 10, DELETION.lockerIn - 14, 12);
  const locker = fade(frame, DELETION.lockerIn, 14);
  const [cx, cy] = kf2(frame, [
    [0, 1400, 900],
    [
      DELETION.confirmHover,
      CONFIRM_DIALOG.left + CONFIRM_DIALOG.width - CONFIRM_ACTIONS.right - CONFIRM_BUTTON.width * 0.24,
      CONFIRM_DIALOG.top + CONFIRM_ACTIONS.top + CONFIRM_BUTTON.height / 2,
    ],
  ]);
  const toast = fade(frame, DELETION.refund, 10, DELETION.refund + 70, 12);

  const logLines: { at: number; text: string; color?: string }[] = [];
  DOOMED.forEach((w, i) => {
    logLines.push({ at: DELETION.del[i], text: `> rm ${w}.chr` });
    logLines.push({ at: DELETION.del[i] + 46, text: `  ${w}.chr ……… 已删除`, color: "#ff8a9a" });
  });
  logLines.push({ at: DELETION.refund, text: "> refund +1,800 V币", color: "#9effb4" });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0f1324 0%,#1b2140 100%)" }}>
      {locker > 0 && (
        <AbsoluteFill style={{ opacity: locker }}>
          <div style={{ position: "absolute", left: 150, top: 60, fontFamily: F.ui, fontWeight: 900, fontSize: 52, color: "#fff", letterSpacing: 4 }}>
            储物柜 <span style={{ fontSize: 34, color: "#8a93b8", fontWeight: 700 }}>· 服装</span>
          </div>
          <LockerTile id="monika" x={COLX[0]} y={ROW1} w={TILE_W} h={TILE_H} />
          {DOOMED.map((w, i) => (
            <DoomedSlot key={w} who={w} x={COLX[i + 1]} at={DELETION.del[i]} frame={frame} />
          ))}
          <AbsoluteFill style={{ opacity: 0.56 - fade(frame, DELETION.del[0], 18) * 0.14 }}>
            <LockerTile id="miku" x={COLX[0]} y={ROW2} w={TILE_W - 36} h={TILE_H - 50} />
            <LockerTile id="kafka" x={COLX[1]} y={ROW2} w={TILE_W - 36} h={TILE_H - 50} />
            <LockerTile id="perlica" x={COLX[2]} y={ROW2} w={TILE_W - 36} h={TILE_H - 50} />
          </AbsoluteFill>
          {/* deletion log */}
          <div
            style={{
              position: "absolute",
              left: 1310,
              top: 168,
              width: 540,
              height: 420,
              borderRadius: 14,
              background: "rgba(5,6,12,0.85)",
              border: "1px solid #2c3355",
              fontFamily: F.mono,
              fontSize: 24,
              color: "#c7cbe0",
              padding: "16px 22px",
              overflow: "hidden",
            }}
          >
            <div style={{ color: "#9fa8cb", fontSize: 20, marginBottom: 12 }}>● ● ●  删除日志 · 剧情演绎</div>
            {logLines
              .filter((l) => frame >= l.at)
              .map((l, i) => (
                <div key={i} style={{ color: l.color ?? "#c7cbe0", lineHeight: "40px" }}>
                  {l.text}
                </div>
              ))}
            <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>▌</span>
          </div>
        </AbsoluteFill>
      )}
      {confirm > 0 && (
        <AbsoluteFill style={{ opacity: confirm, background: "rgba(0,0,0,0.5)" }}>
          <div
            style={{
              position: "absolute",
              ...CONFIRM_DIALOG,
              borderRadius: 24,
              background: "#1a1d2e",
              border: "2px solid #39406a",
              boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
              fontFamily: F.ui,
              color: "#eee",
              padding: "44px 56px",
              transform: `scale(${0.94 + 0.06 * easeOut(clamp01(frame / 12))})`,
            }}
          >
            <div style={{ fontWeight: 900, fontSize: 58 }}>取消购买？</div>
            <div style={{ display: "flex", gap: 30, marginTop: 30, alignItems: "center" }}>
              <div style={{ width: 300, height: 131, borderRadius: 14, overflow: "hidden", flex: "none" }}>
                <Img src={staticFile(ext07Path("card-bundle.jpg") ?? "img/card_bundle.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 8%" }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 36 }}>心跳文学部！三人同捆包</div>
                <div style={{ marginTop: 10, fontSize: 28, color: "#a7acc8", lineHeight: 1.5 }}>
                  将退还 1,800 V币。
                  <br />
                  纱世里、优里、夏树将从你的储物柜中移除。
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", ...CONFIRM_ACTIONS, display: "flex", gap: 24 }}>
              <div style={{ width: 220, height: 84, borderRadius: 14, border: "2px solid #4a5280", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>返回</div>
              <div
                style={{
                  ...CONFIRM_BUTTON,
                  borderRadius: 14,
                  background: frame >= DELETION.confirmHover ? "#ff3b55" : "#d9283f",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 32,
                  fontWeight: 900,
                  transform: `scale(${frame >= DELETION.confirmClick && frame < DELETION.confirmClick + 5 ? 0.96 : 1})`,
                }}
              >
                确认取消
              </div>
            </div>
          </div>
          <Cursor x={cx} y={cy} frame={frame} clicks={[DELETION.confirmClick]} />
        </AbsoluteFill>
      )}
      {toast > 0 && (
        <div
          style={{
            position: "absolute",
            left: 760,
            top: 40 + (1 - toast) * -40,
            padding: "16px 34px",
            borderRadius: 16,
            background: "rgba(16,40,26,0.92)",
            border: `2px solid ${C.owned}`,
            color: "#c9ffd8",
            fontFamily: F.ui,
            fontWeight: 900,
            fontSize: 34,
            opacity: toast,
          }}
        >
          已退还 1,800 V币
        </div>
      )}
      <Wallet frame={frame} keys={[[0, 800], [DELETION.refund, 800], [DELETION.refund + 26, 2600]]} dark />
      <Scanlines frame={frame} opacity={0.1} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const _unused = { easeInOut };
