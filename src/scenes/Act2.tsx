import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { PURCHASE, REGRET } from "../timeline";
import { F } from "../theme";
import { clamp01, easeInOut, easeOut, fade, kf2, prog, useTimelineFrame } from "../lib/anim";
import { Cursor, Vignette, Wallet } from "../components/Basics";
import { HappyEnd } from "./Act1";

const LAUNCHER_LEFT = 410;
const LAUNCHER_TOP = 230;
const LAUNCH_BUTTON = { left: 411, top: 289, width: 330, height: 96 };

const LedgerRow: React.FC<{ frame: number; at: number; children: React.ReactNode; y: number; size?: number; color?: string }> = ({ frame, at, children, y, size = 46, color = "#2a2230" }) => {
  const p = prog(frame, at, 22, (t) => t);
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        top: y,
        fontFamily: F.vn,
        fontSize: size,
        color,
        whiteSpace: "nowrap",
        clipPath: `inset(-20px ${100 - p * 100}% -20px -20px)`,
      }}
    >
      {children}
    </div>
  );
};

const Week: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const days = ["一", "二", "三", "四", "五", "六", "日"];
  return (
    <div style={{ display: "flex", gap: 10 }}>
      {days.map((d, i) => {
        const x = prog(frame, at + 10 + i * 5, 6);
        return (
          <div
            key={d}
            style={{
              position: "relative",
              width: 54,
              height: 54,
              borderRadius: 10,
              border: "3px solid #2a2230",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.vn,
              fontSize: 30,
              opacity: fade(frame, at, 8),
            }}
          >
            {d}
            <svg width={54} height={54} style={{ position: "absolute", left: -3, top: -3 }}>
              <path d="M 10 10 L 44 44 M 44 10 L 10 44" stroke="#e0263a" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - x} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export const Regret: React.FC = () => {
  const frame = useTimelineFrame();
  // freeze the happy end and drain it
  const drain = prog(frame, 0, 34, easeInOut);
  const freezeOut = 1 - prog(frame, 40, 30, easeInOut);
  const notifIn = prog(frame, REGRET.notify, 16, easeOut);
  const notifOut = prog(frame, REGRET.ledgerOut, 16, easeInOut);
  const ledgerIn = prog(frame, REGRET.ledgerIn, 20, easeOut);
  const ledgerOut = prog(frame, REGRET.ledgerOut, 18, easeInOut);
  const launcherIn = prog(frame, REGRET.launcherIn, 18, easeOut);
  const circle = prog(frame, REGRET.circle, 18, (t) => t);
  const [cx, cy] = kf2(frame, [
    [REGRET.launcherIn, 1500, 980],
    [REGRET.launchHover - 18, 1500, 980],
    [REGRET.launchHover, LAUNCHER_LEFT + LAUNCH_BUTTON.left + LAUNCH_BUTTON.width * 0.72, LAUNCHER_TOP + LAUNCH_BUTTON.top + LAUNCH_BUTTON.height / 2],
  ]);
  const launching = frame >= REGRET.launchClick;

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #17151c 0%, #221e28 100%)" }}>
      {/* monitor glow */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(120,140,200,0.18), transparent 60%)" }} />
      {freezeOut > 0 && (
        <AbsoluteFill style={{ opacity: freezeOut, filter: `saturate(${1 - drain}) brightness(${1 - drain * 0.55}) contrast(${1 + drain * 0.1})`, transform: `scale(${1 + drain * 0.04})` }}>
          <HappyEnd frame={PURCHASE.happyEnd + 70} t={70} />
        </AbsoluteFill>
      )}

      {/* bank notification */}
      {notifIn > 0 && (
        <div
          style={{
            position: "absolute",
            right: 60,
            top: 40 + (1 - notifIn) * -160 - notifOut * 200,
            width: 720,
            borderRadius: 28,
            background: "rgba(245,245,250,0.94)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            padding: "22px 28px",
            display: "flex",
            gap: 20,
            fontFamily: F.ui,
            opacity: 1 - notifOut,
          }}
        >
          <div style={{ width: 70, height: 70, borderRadius: 16, background: "linear-gradient(135deg,#d6243a,#a3132a)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
            <svg width={42} height={42} viewBox="0 0 24 24">
              <rect x="2" y="5" width="20" height="14" rx="2.5" fill="none" stroke="#fff" strokeWidth="2" />
              <path d="M2 10 H22" stroke="#fff" strokeWidth="2.4" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#6d6873" }}>
              <span style={{ fontWeight: 700, color: "#2a2730" }}>银行卡支出提醒</span>
              <span>刚刚</span>
            </div>
            <div style={{ marginTop: 6, fontSize: 30, color: "#2a2730" }}>
              尾号 •••• 借记卡消费 <b style={{ color: "#d6243a" }}>¥91.87</b>
            </div>
            <div style={{ fontSize: 24, color: "#6d6873", letterSpacing: 1 }}>商户：PAYPRO GLOBAL</div>
          </div>
        </div>
      )}

      {/* the little ledger */}
      {ledgerIn > 0 && (
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 170,
            width: 1100,
            height: 600,
            borderRadius: 10,
            background: "#fbf6ec",
            boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
            transform: `translateY(${(1 - ledgerIn) * 60 + ledgerOut * 80}px) rotate(${-1.6 + ledgerOut * -4}deg)`,
            opacity: ledgerIn * (1 - ledgerOut),
            overflow: "hidden",
            backgroundImage: "repeating-linear-gradient(180deg, transparent 0 66px, rgba(120,150,200,0.35) 66px 68px)",
          }}
        >
          <div style={{ position: "absolute", left: 80, top: 0, bottom: 0, width: 3, background: "rgba(230,90,110,0.5)" }} />
          <div style={{ position: "absolute", left: 110, top: 22, fontFamily: F.vn, fontWeight: 700, fontSize: 40, color: "#5a4a58" }}>小账本 · 今晚</div>
          <LedgerRow frame={frame} at={REGRET.row1} y={118}>
            原计划：1,400 V币 ≥ 1,200 → 花费 <b>¥0</b>
          </LedgerRow>
          <LedgerRow frame={frame} at={REGRET.row2} y={198}>
            实际：<span style={{ position: "relative", fontWeight: 700, color: "#c81e34" }}>¥91.87
              <svg width={230} height={110} style={{ position: "absolute", left: -46, top: -22, overflow: "visible" }}>
                <path d="M 20 60 C 10 20, 90 6, 160 14 C 220 22, 222 80, 150 92 C 90 102, 20 92, 26 50 C 30 30, 60 18, 96 16" stroke="#e0263a" strokeWidth={5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circle} />
              </svg>
            </span>
          </LedgerRow>
          <LedgerRow frame={frame} at={REGRET.row3} y={278}>
            ≈ 下周一整周的生活费
          </LedgerRow>
          <div style={{ position: "absolute", left: 110, top: 360 }}>
            <Week frame={frame} at={REGRET.row3 + 10} />
          </div>
          <LedgerRow frame={frame} at={REGRET.row4} y={466} color="#5a4a58">
            商城天天轮换，何必现在凑齐？
          </LedgerRow>
        </div>
      )}

      {/* launcher library card */}
      {launcherIn > 0 && (
        <div
          style={{
            position: "absolute",
            left: LAUNCHER_LEFT,
            top: LAUNCHER_TOP + (1 - launcherIn) * 50,
            width: 1100,
            height: 460,
            borderRadius: 24,
            background: "#18181c",
            border: "1px solid #2e2e36",
            boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
            opacity: launcherIn,
            display: "flex",
            overflow: "hidden",
            fontFamily: F.ui,
          }}
        >
          <div style={{ width: 360, background: "linear-gradient(160deg,#3b5bdb,#7b2ff7 60%,#ff5fae)", position: "relative" }}>
            <div style={{ position: "absolute", left: 30, bottom: 30, color: "#fff", fontWeight: 900, fontSize: 54, lineHeight: 1.05, fontStyle: "italic", textShadow: "0 4px 0 rgba(0,0,0,0.25)" }}>
              堡垒
              <br />
              之夜
            </div>
          </div>
          <div style={{ flex: 1, padding: "46px 50px", color: "#eee" }}>
            <div style={{ fontSize: 26, color: "#8d8d99", letterSpacing: 3 }}>库</div>
            <div style={{ fontWeight: 900, fontSize: 58, marginTop: 6 }}>堡垒之夜</div>
            <div style={{ fontSize: 26, color: "#8d8d99", marginTop: 8 }}>已安装 · 最新版本</div>
            <div
              style={{
                position: "absolute",
                ...LAUNCH_BUTTON,
                borderRadius: 14,
                background: launching ? "#25466e" : "#2f6ff0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: 38,
                letterSpacing: 8,
                transform: `scale(${frame >= REGRET.launchClick && frame < REGRET.launchClick + 5 ? 0.96 : 1})`,
              }}
            >
              {launching ? "启动中…" : "启动"}
            </div>
          </div>
        </div>
      )}
      {launcherIn > 0 && <Cursor x={cx} y={cy} frame={frame} clicks={[REGRET.launchClick]} />}
      <Wallet frame={frame} keys={[[0, 800]]} dark style={{ opacity: clamp01(interpolate(frame, [30, 60], [0, 1])) * (1 - notifIn * (1 - notifOut)) }} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};
