import React from "react";
import { useCurrentFrame } from "remotion";
import { ALL_LINES, BoxStyle, ResolvedLine, SPEAKER_NAME, SCENES, SCENE_START, revealSchedule } from "../timeline";
import { C, F } from "../theme";
import { clamp01, rnd, stepped } from "../lib/anim";
import { splitShadow } from "./Glitch";

const BOX_W = 1380;
const BOX_H = 196;
const BOX_BOTTOM = 42;

const contiguousBefore = (l: ResolvedLine) => ALL_LINES.some((o) => o.end === l.start && o.index !== l.index);
const contiguousAfter = (l: ResolvedLine) => ALL_LINES.some((o) => o.start === l.end && o.index !== l.index);

const boxTheme = (style: BoxStyle) => {
  switch (style) {
    case "glitch":
      return {
        bg: "linear-gradient(180deg, rgba(22,4,8,0.93), rgba(10,2,4,0.95))",
        border: `3px solid ${C.red}`,
        shadow: "0 0 30px rgba(255,30,60,0.35), inset 0 0 40px rgba(255,0,30,0.12)",
        text: "#ffe1e4",
        tagBg: C.red,
        tagText: "#fff",
        tagBorder: "#2a0006",
        arrow: C.red,
      };
    case "monika":
      return {
        bg: "linear-gradient(180deg, rgba(40,14,28,0.80), rgba(18,6,14,0.86))",
        border: "3px solid rgba(255,176,210,0.95)",
        shadow: "0 0 34px rgba(255,120,180,0.32), inset 0 0 30px rgba(255,140,190,0.10)",
        text: "#fff1f7",
        tagBg: "#2b0f1e",
        tagText: "#ffb8d6",
        tagBorder: "#ffb0d0",
        arrow: "#ffb0d0",
      };
    default:
      return {
        bg: "linear-gradient(180deg, rgba(255,251,253,0.96), rgba(255,229,243,0.96))",
        border: "4px solid #ff9fcf",
        shadow: "0 10px 30px rgba(120,20,70,0.25), inset 0 0 0 3px rgba(255,255,255,0.95)",
        text: C.plum,
        tagBg: "#ff8fc8",
        tagText: "#fff",
        tagBorder: "#fff",
        arrow: "#ff7dbf",
      };
  }
};

export const TextBox: React.FC = () => {
  const frame = useCurrentFrame();
  const line = ALL_LINES.find((l) => frame >= l.start && frame < l.end);
  if (!line) return null;

  const style: BoxStyle = line.style ?? "normal";
  const th = boxTheme(style);
  const local = frame - line.start;
  const toEnd = line.end - frame;

  const fin = contiguousBefore(line) ? 1 : clamp01(local / 7);
  const fout = contiguousAfter(line) ? 1 : clamp01(toEnd / 7);
  const op = Math.min(fin, fout);
  const rise = (1 - fin) * 26;

  const chars = Array.from(line.text);
  const sched = revealSchedule(line.text, line.cps ?? 18);
  const shown = sched.filter((t) => t <= local).length;
  const done = shown >= chars.length;

  // glitch jitter
  let jx = 0;
  let jy = 0;
  let split = 0;
  if (style === "glitch") {
    const s = stepped(frame, 2);
    const spike = rnd(`tbsp${s}`) > 0.86;
    jx = spike ? rnd(`tbx${s}`, -10, 10) : rnd(`tbx${s}`, -1.5, 1.5);
    jy = spike ? rnd(`tby${s}`, -4, 4) : 0;
    split = spike ? 4 : 1.2;
  }

  // name tag (with optional 我 / Monika flicker)
  let name = SPEAKER_NAME[line.speaker];
  let nameSplit = 0;
  if (line.nameGlitch && local < 30) {
    const s = stepped(frame, 2);
    name = rnd(`ng${s}`) > 0.5 ? "我" : rnd(`ng2${s}`) > 0.5 ? "Monika" : "M̷o̶n̸i̵k̷a";
    nameSplit = 4;
  }

  const left = (1920 - BOX_W) / 2;
  const top = 1080 - BOX_BOTTOM - BOX_H;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: op, transform: `translate(${jx}px, ${jy + rise}px)` }}>
      {/* box */}
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: BOX_W,
          height: BOX_H,
          borderRadius: 20,
          background: th.bg,
          border: th.border,
          boxShadow: th.shadow,
          overflow: "hidden",
        }}
      >
        {style === "normal" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "repeating-linear-gradient(135deg, rgba(255,160,205,0.10) 0 14px, transparent 14px 28px)",
            }}
          />
        )}
        {style === "glitch" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "repeating-linear-gradient(0deg, rgba(255,40,60,0.07) 0 1px, transparent 1px 4px)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 70,
            top: 44,
            fontFamily: F.vn,
            fontSize: 46,
            lineHeight: 1.5,
            color: th.text,
            letterSpacing: 1.5,
            textShadow: style === "glitch" ? splitShadow(split) : style === "monika" ? "0 0 14px rgba(255,150,200,0.35)" : "none",
          }}
        >
          {chars.map((c, i) => (
            <span key={i} style={{ opacity: i < shown ? 1 : 0 }}>
              {c}
            </span>
          ))}
        </div>
        {done && (
          <div
            style={{
              position: "absolute",
              right: 38,
              bottom: 22 + Math.abs(Math.sin(frame / 6)) * 8,
              width: 0,
              height: 0,
              borderLeft: "13px solid transparent",
              borderRight: "13px solid transparent",
              borderTop: `18px solid ${th.arrow}`,
              opacity: 0.9,
            }}
          />
        )}
      </div>
      {/* name tag */}
      <div
        style={{
          position: "absolute",
          left: left + 38,
          top: top - 30,
          minWidth: 120,
          height: 58,
          padding: "0 30px",
          borderRadius: 16,
          background: th.tagBg,
          border: `3px solid ${th.tagBorder}`,
          color: th.tagText,
          fontFamily: line.speaker === "me" ? F.ui : F.round,
          fontWeight: 700,
          fontSize: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          letterSpacing: 2,
          boxShadow: "0 6px 16px rgba(0,0,0,0.2)",
          textShadow: splitShadow(nameSplit),
          transform: nameSplit ? `translateX(${rnd(`ngx${stepped(frame, 2)}`, -6, 6)}px)` : undefined,
        }}
      >
        {name}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ Chapter tag */
const CHAPTER_COLORS: Record<string, { bg: string; fg: string; accent: string }> = {
  "ACT 1": { bg: "rgba(255,255,255,0.92)", fg: C.plum, accent: "#ff6fb5" },
  "ACT 2": { bg: "rgba(40,40,46,0.88)", fg: "#e6e6ea", accent: "#9aa0ad" },
  "ACT 3": { bg: "rgba(12,0,3,0.9)", fg: "#ffd7db", accent: C.red },
  "ACT 4": { bg: "rgba(30,8,22,0.9)", fg: "#ffd3e6", accent: "#ff4f9a" },
  "ACT 5": { bg: "rgba(36,14,20,0.82)", fg: "#ffe2ee", accent: "#ffb0d0" },
};

export const ChapterTags: React.FC = () => {
  const frame = useCurrentFrame();
  const items = SCENES.filter((s) => s.chapter).map((s) => ({ ...s.chapter!, start: SCENE_START[s.id] + s.chapter!.at }));
  const ch = items.find((c) => frame >= c.start && frame < c.start + 130);
  if (!ch) return null;
  const t = frame - ch.start;
  const inP = clamp01(t / 14);
  const outP = clamp01((130 - t) / 14);
  const reveal = Math.min(inP, outP);
  const col = CHAPTER_COLORS[ch.num] ?? CHAPTER_COLORS["ACT 1"];
  const s = stepped(frame, 2);
  const flick = ch.glitch && rnd(`chf${s}`) > 0.8;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 52,
        display: "flex",
        alignItems: "stretch",
        clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
        transform: flick ? `translateX(${rnd(`chx${s}`, -14, 14)}px)` : undefined,
        opacity: flick ? 0.6 : 1,
        zIndex: 40,
      }}
    >
      <div
        style={{
          background: col.accent,
          color: "#fff",
          fontFamily: F.round,
          fontWeight: 700,
          fontSize: 28,
          padding: "10px 18px",
          letterSpacing: 3,
          display: "flex",
          alignItems: "center",
          borderRadius: "12px 0 0 12px",
          textShadow: ch.glitch ? splitShadow(2) : "none",
        }}
      >
        {ch.num}
      </div>
      <div
        style={{
          background: col.bg,
          color: col.fg,
          fontFamily: ch.title === "Just Monika" ? F.hand : F.ui,
          fontWeight: 900,
          fontSize: ch.title === "Just Monika" ? 40 : 32,
          padding: "8px 26px",
          letterSpacing: ch.title === "Just Monika" ? 1 : 6,
          borderRadius: "0 12px 12px 0",
          display: "flex",
          alignItems: "center",
          textShadow: ch.glitch ? splitShadow(flick ? 5 : 1.5) : "none",
        }}
      >
        {ch.title}
      </div>
    </div>
  );
};
