import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import { COLD, COLD_TYPED, RENDER_FPS, RENDER_FRAMES_PER_TICK, PURCHASE, SHOP, TITLE, revealSchedule } from "../timeline";
import { C, F } from "../theme";
import { backOut, clamp01, easeInOut, easeOut, fade, kf, kf2, prog, rnd, stepped, useTimelineFrame } from "../lib/anim";
import { Cursor, Particles, PixelBlocks, Vignette, VBuck, Wallet } from "../components/Basics";
import { Glitch, splitShadow } from "../components/Glitch";
import { LineBust } from "../components/LineArt";
import { ext07Path } from "../genAssets";
import { CARD, CLUB_MEMBERS, ClubLineup, Paper, ShopBackground, ShopCard, ShopHeader, Turntable } from "../components/Shared";

/* =============================================================== cold open */
const Typed: React.FC<{ text: string; at: number; cps: number; frame: number; style?: React.CSSProperties; caret?: boolean }> = ({
  text,
  at,
  cps,
  frame,
  style,
  caret,
}) => {
  const sched = revealSchedule(text, cps);
  const chars = Array.from(text);
  const shown = sched.filter((t) => t <= frame - at).length;
  if (frame < at) return null;
  return (
    <div style={style}>
      {chars.map((c, i) => (
        <span key={i} style={{ opacity: i < shown ? 1 : 0 }}>
          {c}
        </span>
      ))}
      {caret && <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, marginLeft: 4 }}>▌</span>}
    </div>
  );
};

export const ColdOpen: React.FC = () => {
  const frame = useTimelineFrame();
  const out = 1 - prog(frame, COLD.fadeOut, 20);
  const flash = frame >= COLD.flash && frame < COLD.flash + COLD.flashLen;
  return (
    <AbsoluteFill style={{ background: "#050304" }}>
      <AbsoluteFill style={{ opacity: out, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34 }}>
        <Typed
          text={COLD_TYPED[0].text}
          at={COLD_TYPED[0].at}
          cps={COLD_TYPED[0].cps}
          frame={frame}
          caret={frame < COLD_TYPED[1].at}
          style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 64, color: "#f6eef1", letterSpacing: 10 }}
        />
        <Typed
          text={COLD_TYPED[1].text}
          at={COLD_TYPED[1].at}
          cps={COLD_TYPED[1].cps}
          frame={frame}
          caret
          style={{ fontFamily: F.ui, fontSize: 38, color: "rgba(246,238,241,0.7)", letterSpacing: 4 }}
        />
      </AbsoluteFill>
      {flash && (
        <AbsoluteFill style={{ background: "#2a0006", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", opacity: 0.9, transform: `translateX(${rnd(`cof${Math.floor(frame)}`, -30, 30)}px)` }}>
            <LineBust who="monika" height={1100} expr="creepy" ink="#ffd6dc" paper="#2a0006" blink={false} />
          </div>
          <div style={{ fontFamily: F.hand, fontSize: 210, color: "#ff2a3d", textShadow: splitShadow(10), transform: "rotate(-4deg)" }}>Just Monika</div>
          <PixelBlocks frame={frame} amount={1} seed="cold" hold={1} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* =================================================================== title */
const TITLE_CHARS = Array.from("心跳退款部！");
const TITLE_CAST = [
  { who: "sayori", enters: 14 },
  { who: "monika", enters: 4 },
  { who: "yuri", enters: 24 },
  { who: "natsuki", enters: 34 },
];

export const Title: React.FC = () => {
  const frame = useTimelineFrame();
  const glitching = frame >= TITLE.glitch && frame < TITLE.glitch + TITLE.glitchLen;
  const wipe = prog(frame, TITLE.wipe, 20, easeInOut);
  const draw = (start: number) => prog(frame, start, 70, easeOut);
  const hasFullCast = TITLE_CAST.every(({ who }) => ext07Path(`title-${who}.png`));

  const content = (
    <AbsoluteFill>
      <Paper />
      <Particles frame={frame} kind="hearts" count={16} opacity={0.5} seed="title" />
      {hasFullCast ? <div style={{ position: "absolute", left: 48, right: 48, top: 387, bottom: 45, display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
        {TITLE_CAST.map(({ who, enters }, index) => {
          if (glitching && who !== "monika") return null;
          const arrival = draw(enters);
          return (
            <Img key={who} src={staticFile(`img/ext07/title-${who}.png`)} style={{
              gridColumn: index + 1, gridRow: 1, justifySelf: "center",
              width: "100%", height: 648, objectFit: "contain", objectPosition: "center bottom",
              opacity: clamp01(arrival * 1.6),
              transform: `translateY(${(1 - arrival) * 65}px)`,
              filter: glitching ? "brightness(0.73) saturate(1.15)" : undefined,
            }} />
          );
        })}
      </div> : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
          <ClubLineup
            frame={frame}
            height={700}
            draw={{ sayori: draw(14), monika: draw(4), yuri: draw(24), natsuki: draw(34) }}
            color={prog(frame, 60, 30)}
            hidden={glitching ? ["sayori", "yuri", "natsuki"] : []}
            expr={glitching ? { monika: "creepy" } : {}}
          />
        </div>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(251,246,241,0.95) 0%, rgba(251,246,241,0.7) 26%, rgba(251,246,241,0) 40%)" }} />
      {/* logo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, display: "flex", justifyContent: "center", gap: 6 }}>
        {(glitching ? Array.from("Just Monika") : TITLE_CHARS).map((ch, i) => {
          const sp = spring({ frame: (frame - TITLE.dropIn - i * 4) * RENDER_FRAMES_PER_TICK, fps: RENDER_FPS, config: { damping: 9, stiffness: 140 } });
          return (
            <span
              key={i}
              style={{
                fontFamily: glitching ? F.hand : F.cute,
                fontSize: glitching ? 170 : 168,
                color: glitching ? C.red : "#fff",
                WebkitTextStroke: glitching ? "0" : "10px #ff6fb0",
                paintOrder: "stroke fill",
                textShadow: glitching ? splitShadow(8) : "0 10px 0 #d9468f, 0 18px 30px rgba(160,30,90,0.35)",
                display: "inline-block",
                transform: glitching ? undefined : `translateY(${(1 - sp) * -260}px) rotate(${(i % 2 ? 1 : -1) * 4 * (1 - sp)}deg)`,
                opacity: glitching ? 1 : clamp01(sp * 2),
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 258,
          textAlign: "center",
          opacity: fade(frame, TITLE.subtitle, 14),
          transform: `translateY(${(1 - prog(frame, TITLE.subtitle, 16, easeOut)) * 20}px)`,
        }}
      >
        <span style={{ fontFamily: F.round, fontWeight: 700, fontSize: 40, color: "#e2589b", letterSpacing: 6 }}>DOKI DOKI REFUND CLUB!</span>
        <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 30, color: C.plum, letterSpacing: 6, opacity: 0.85 }}>现实版 DDLC · 一场被莫妮卡接管的退款事故</div>
      </div>
      {glitching && <PixelBlocks frame={frame} amount={0.9} seed="tg" hold={1} />}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Glitch amount={glitching ? 0.9 : 0} frame={frame} seed="title">
        {content}
      </Glitch>
      {/* diagonal striped wipe into the shop */}
      {wipe > 0 && (
        <AbsoluteFill
          style={{
            background: "repeating-linear-gradient(135deg, #ff8fc8 0 40px, #ffb6da 40px 80px)",
            clipPath: `polygon(${-30 + wipe * 160}% 0, ${-30 + wipe * 160 + 30}% 0, ${-30 + wipe * 160}% 100%, ${-30 + wipe * 160 - 30}% 100%)`,
          }}
        />
      )}
      {wipe > 0.5 && <AbsoluteFill style={{ background: "#ff8fc8", clipPath: `polygon(0 0, ${(wipe - 0.5) * 2 * 130 - 30}% 0, ${(wipe - 0.5) * 2 * 130 - 60}% 100%, 0 100%)` }} />}
    </AbsoluteFill>
  );
};

/* ==================================================================== shop */
export const Shop: React.FC = () => {
  const frame = useTimelineFrame();
  const inM = spring({ frame: (frame - SHOP.cardsIn) * RENDER_FRAMES_PER_TICK, fps: RENDER_FPS, config: { damping: 14 } });
  const inB = spring({ frame: (frame - SHOP.cardsIn - 6) * RENDER_FRAMES_PER_TICK, fps: RENDER_FPS, config: { damping: 14 } });
  const focusM = kf(frame, [[SHOP.focusMonika, 0], [SHOP.focusMonika + 10, 1], [SHOP.focusBundle, 1], [SHOP.focusBundle + 10, 0]]);
  const focusB = kf(frame, [[SHOP.focusBundle, 0], [SHOP.focusBundle + 10, 1], [SHOP.reunite, 1], [SHOP.reunite + 12, 0]]);
  const chip = fade(frame, SHOP.calcChip, 8, SHOP.focusBundle, 8);
  const crack = fade(frame, SHOP.focusBundle + 30, 10, SHOP.reunite, 12);
  const reunite = prog(frame, SHOP.reunite, 30, easeOut);
  const drift = interpolate(frame, [0, 450], [12, -12]);
  const unwipe = 1 - prog(frame, 0, 14, easeOut);

  return (
    <AbsoluteFill>
      <ShopBackground frame={frame} />
      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        <ShopHeader />
        <div
          style={{
            position: "absolute",
            left: 92,
            top: 118,
            fontFamily: F.round,
            fontWeight: 700,
            fontStyle: "italic",
            fontSize: 54,
            color: "#fff",
            letterSpacing: 2,
            textShadow: "0 4px 0 rgba(0,0,0,0.12)",
          }}
        >
          DOKI DOKI LITERATURE CLUB!
        </div>
        <ShopCard kind="monika" frame={frame} focus={focusM} dim={focusB * 0.8} style={{ transform: `translateY(${(1 - inM) * 700}px) scale(${1 + focusM * 0.025})` }} />
        <ShopCard kind="bundle" frame={frame} focus={focusB} dim={focusM * 0.8} style={{ transform: `translateY(${(1 - inB) * 700}px) scale(${1 + focusB * 0.02})` }} />
        {/* 1400 − 1200 chip */}
        {chip > 0 && (
          <div
            style={{
              position: "absolute",
              right: 60,
              top: 118 + (1 - chip) * 14,
              opacity: chip,
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#fff",
              borderRadius: 14,
              padding: "10px 20px",
              fontFamily: F.round,
              fontWeight: 700,
              fontSize: 32,
              color: C.plum,
              boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
            }}
          >
            <VBuck size={32} /> 1,400 − 1,200 = 200
            <span style={{ fontFamily: F.ui, fontWeight: 900, color: "#1aa34a", marginLeft: 6 }}>✓ 零元购</span>
          </div>
        )}
        {/* "splitting the club" crack between the cards, healed on reunite */}
        {crack > 0 && (
          <svg width={140} height={600} style={{ position: "absolute", left: CARD.bundle.x - 70, top: CARD.monika.y - 20, opacity: crack }}>
            <path d="M 70 0 L 56 90 L 84 170 L 52 260 L 88 350 L 58 440 L 80 520 L 70 600" stroke="#fff" strokeWidth={8} fill="none" strokeLinejoin="round" strokeDasharray="22 14" />
            <g transform="translate(70 300)">
              <path d="M 0 22 C -26 4, -34 -14, -22 -24 C -12 -32, -2 -26, 0 -18 L -6 -6 L 4 4 Z" fill="#ff5fae" stroke="#fff" strokeWidth={4} transform={`translate(${-8 * crack} 0) rotate(${-10 * crack})`} />
              <path d="M 0 22 C 26 4, 34 -14, 22 -24 C 12 -32, 2 -26, 0 -18 L -6 -6 L 4 4 Z" fill="#ff5fae" stroke="#fff" strokeWidth={4} transform={`translate(${8 * crack} 0) rotate(${10 * crack})`} />
            </g>
          </svg>
        )}
        {reunite > 0 && (
          <>
            <svg width={160} height={160} style={{ position: "absolute", left: CARD.bundle.x - 80, top: 400, transform: `scale(${backOut(Math.min(1, reunite * 1.4))})`, opacity: fade(frame, SHOP.reunite, 6, 430, 14) }}>
              <path d="M 80 140 C 30 100, 10 70, 10 46 A 34 34 0 0 1 80 34 A 34 34 0 0 1 150 46 C 150 70, 130 100, 80 140 Z" fill="#ff5fae" stroke="#fff" strokeWidth={8} />
            </svg>
            <Particles frame={frame - SHOP.reunite} kind="sparkles" count={26} opacity={fade(frame, SHOP.reunite, 8, 430, 14)} seed="reunite" />
          </>
        )}
      </AbsoluteFill>
      <Wallet frame={frame} keys={[[0, 1400]]} />
      <Vignette strength={0.25} />
      {unwipe > 0 && <AbsoluteFill style={{ background: "#ff8fc8", opacity: unwipe }} />}
    </AbsoluteFill>
  );
};

/* ================================================================ purchase */
const PayRow: React.FC<{ label: string; value: React.ReactNode; color?: string; big?: boolean }> = ({ label, value, color = "#2b2230", big }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: big ? "14px 0 4px" : "8px 0" }}>
    <span style={{ fontSize: big ? 34 : 28, color: "#6f6575", fontWeight: big ? 700 : 400 }}>{label}</span>
    <span style={{ fontSize: big ? 58 : 30, fontWeight: big ? 900 : 700, color, fontFamily: big ? F.round : F.ui }}>{value}</span>
  </div>
);

const CheckoutModal: React.FC<{ frame: number }> = ({ frame }) => {
  const processing = frame >= PURCHASE.payClick && frame < PURCHASE.success;
  const done = frame >= PURCHASE.success;
  const pressed = frame >= PURCHASE.payClick && frame < PURCHASE.payClick + 5;
  const hover = frame >= PURCHASE.cursorToPay + 14;
  return (
    <div
      style={{
        position: "absolute",
        left: 560,
        top: 96,
        width: 800,
        height: 660,
        borderRadius: 26,
        background: "#ffffff",
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
        fontFamily: F.ui,
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "26px 40px", background: "#f4f2f7", borderBottom: "1px solid #e4e0ea" }}>
        <svg width={30} height={30} viewBox="0 0 24 24">
          <rect x="4" y="10" width="16" height="11" rx="2.5" fill="#3b3f52" />
          <path d="M8 10 V7.5 A4 4 0 0 1 16 7.5 V10" stroke="#3b3f52" strokeWidth="2.4" fill="none" />
        </svg>
        <span style={{ fontWeight: 900, fontSize: 30, color: "#2b2230", letterSpacing: 1 }}>PayPro Global</span>
        <span style={{ marginLeft: "auto", fontSize: 24, color: "#1aa34a", fontWeight: 700 }}>安全支付</span>
      </div>
      {!done ? (
        <div style={{ padding: "26px 44px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <VBuck size={72} />
            <div>
              <div style={{ fontFamily: F.round, fontWeight: 700, fontSize: 52, color: "#2b2230" }}>2,400 V币</div>
              <div style={{ fontSize: 24, color: "#8a8190" }}>堡垒之夜 · V币</div>
            </div>
          </div>
          <PayRow label="原价" value="¥98.00" />
          <PayRow label="购物奖励抵扣" value="−¥6.13" color="#1aa34a" />
          <div style={{ height: 1, background: "#e6e1ea", margin: "8px 0" }} />
          <PayRow label="实付" value="¥91.87" big />
          <PayRow label="支付方式" value="借记卡 ••••" />
          <div
            style={{
              marginTop: 18,
              height: 92,
              borderRadius: 18,
              background: hover ? "#3f6bff" : "#2f5bea",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              fontWeight: 900,
              fontSize: 36,
              letterSpacing: 4,
              transform: `scale(${pressed ? 0.97 : hover ? 1.02 : 1})`,
              boxShadow: hover ? "0 10px 26px rgba(47,91,234,0.45)" : "none",
            }}
          >
            {processing ? (
              <>
                <svg width={44} height={44} viewBox="0 0 50 50" style={{ transform: `rotate(${frame * 18}deg)` }}>
                  <circle cx="25" cy="25" r="19" stroke="rgba(255,255,255,0.35)" strokeWidth="6" fill="none" />
                  <path d="M25 6 A19 19 0 0 1 44 25" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
                </svg>
                处理中…
              </>
            ) : (
              "确认支付 ¥91.87"
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 70 }}>
          <svg width={180} height={180} viewBox="0 0 24 24" style={{ transform: `scale(${backOut(prog(frame, PURCHASE.success, 12, (t) => t))})` }}>
            <circle cx="12" cy="12" r="11" fill={C.owned} />
            <path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ marginTop: 26, fontWeight: 900, fontSize: 56, color: "#2b2230", letterSpacing: 6 }}>支付成功</div>
          <div style={{ marginTop: 16, fontSize: 28, color: "#6f6575" }}>2,400 V币 · ¥91.87</div>
          <div style={{ marginTop: 10, fontSize: 24, color: "#6f6575" }}>交易画面重现</div>
        </div>
      )}
    </div>
  );
};

export const HappyEnd: React.FC<{ frame: number; t: number }> = ({ frame, t }) => {
  // t: local frame since PURCHASE.happyEnd (can be frozen by Act 2)
  const a = clamp01(t / 14);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,226,240,0.96), rgba(255,170,212,0.94))" }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.25) 0 18px, transparent 18px 44px)" }} />
      {CLUB_MEMBERS.map((who, index) => {
        const arrive = prog(t, index * 3, 16, easeOut);
        return (
          <div key={who} style={{
            position: "absolute", left: 226 + 368 * index, top: 243, width: 350, height: 568,
            border: "4px solid #fff5fb", borderRadius: 30, overflow: "hidden",
            background: "linear-gradient(165deg,#fff5f9,#f590c2)", boxShadow: "0 12px 24px rgba(116,41,85,0.22)",
            opacity: arrive, transform: `translateY(${(1 - arrive) * 32}px)`,
          }}>
            <Turntable who={who} frame={t} style={{ position: "absolute", left: -57, top: 8, width: 464, height: 600 }} />
            <div style={{ position: "absolute", bottom: 0, width: "100%", padding: "10px 0", textAlign: "center", background: "rgba(112,33,79,0.83)", color: "#fff", fontFamily: F.ui, fontSize: 30, fontWeight: 900 }}>
              {["莫妮卡", "纱世里", "优里", "夏树"][index]}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: F.cute, fontSize: 104, color: "#fff", WebkitTextStroke: "8px #ff5fae", paintOrder: "stroke fill", textShadow: "0 8px 0 #d9468f" }}>
        ～ 全员 Happy Ending ～
      </div>
      <Particles frame={frame} kind="hearts" count={22} seed="he" />
      <Particles frame={frame} kind="sparkles" count={18} seed="he2" />
    </AbsoluteFill>
  );
};

export const Purchase: React.FC = () => {
  const frame = useTimelineFrame();
  const modalIn = prog(frame, PURCHASE.modalIn, 16, easeOut);
  const modalOut = prog(frame, PURCHASE.modalOut, 16, easeInOut);
  const modalVis = modalIn * (1 - modalOut);
  const glow = fade(frame, PURCHASE.allOwned, 10, PURCHASE.happyEnd, 10);
  const [cx, cy] = kf2(frame, [
    [0, 1500, 900],
    [PURCHASE.cursorToPay, 1500, 900],
    [PURCHASE.cursorToPay + 20, 1010, 690],
    [PURCHASE.modalOut + 6, 1010, 690],
    [PURCHASE.buyMonika - 16, 300, 520],
    [PURCHASE.buyMonika + 10, 300, 520],
    [PURCHASE.buyBundle - 18, 1180, 520],
    [PURCHASE.allOwned, 1180, 520],
    [PURCHASE.allOwned + 20, 1700, 980],
  ]);

  return (
    <AbsoluteFill>
      <ShopBackground frame={frame + 450} />
      <AbsoluteFill style={{ filter: modalVis > 0.01 ? `blur(${modalVis * 8}px) brightness(${1 - modalVis * 0.35})` : undefined, transform: "translateX(-12px)" }}>
        <ShopHeader />
        <div style={{ position: "absolute", left: 92, top: 118, fontFamily: F.round, fontWeight: 700, fontStyle: "italic", fontSize: 54, color: "#fff", letterSpacing: 2 }}>DOKI DOKI LITERATURE CLUB!</div>
        <ShopCard kind="monika" frame={frame} ownedAt={PURCHASE.buyMonika + 6} focus={glow} />
        <ShopCard kind="bundle" frame={frame} ownedAt={PURCHASE.buyBundle + 6} focus={glow} />
        {glow > 0 && (
          <AbsoluteFill
            style={{
              background: `linear-gradient(100deg, transparent ${-30 + prog(frame, PURCHASE.allOwned, 30) * 140}%, rgba(160,255,190,0.45) ${-15 + prog(frame, PURCHASE.allOwned, 30) * 140}%, transparent ${prog(frame, PURCHASE.allOwned, 30) * 140}%)`,
              opacity: glow,
            }}
          />
        )}
      </AbsoluteFill>
      {modalVis > 0.01 && (
        <AbsoluteFill style={{ opacity: modalVis, transform: `translateY(${(1 - modalIn) * 80 + modalOut * 60}px)` }}>
          <CheckoutModal frame={frame} />
        </AbsoluteFill>
      )}
      <Wallet
        frame={frame}
        keys={[
          [0, 1400],
          [PURCHASE.walletUp, 1400],
          [PURCHASE.walletUp + 26, 3800],
          [PURCHASE.buyMonika + 6, 3800],
          [PURCHASE.buyMonika + 26, 2600],
          [PURCHASE.buyBundle + 6, 2600],
          [PURCHASE.buyBundle + 26, 800],
        ]}
      />
      {frame >= PURCHASE.walletUp && frame < PURCHASE.walletUp + 40 && (
        <div style={{ position: "absolute", right: 70, top: 120 - (frame - PURCHASE.walletUp) * 1.2, fontFamily: F.round, fontWeight: 700, fontSize: 44, color: "#b8ffc9", opacity: 1 - (frame - PURCHASE.walletUp) / 40, textShadow: "0 3px 10px rgba(0,0,0,0.4)" }}>
          +2,400
        </div>
      )}
      {frame < PURCHASE.happyEnd + 6 && <Cursor x={cx} y={cy} frame={frame} clicks={[PURCHASE.payClick, PURCHASE.buyMonika, PURCHASE.buyBundle]} />}
      {frame >= PURCHASE.allOwned && frame < PURCHASE.happyEnd + 10 && <Particles frame={frame - PURCHASE.allOwned} kind="hearts" count={24} seed="owned" />}
      {frame >= PURCHASE.happyEnd && <HappyEnd frame={frame} t={frame - PURCHASE.happyEnd} />}
      <Vignette strength={0.22} />
    </AbsoluteFill>
  );
};
