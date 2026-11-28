/**
 * Code-drawn chibi versions of the four club members (fan art, SVG only).
 * Reference: the in-game shop renders in assets/source/shop_screenshot.jpg —
 * grey blazer, red neck ribbon, orange knit vest, navy pleated skirt.
 *
 * Horror stays T-rated: the "creepy" expression is just a hair shadow over the
 * eyes, tiny pupils with a soft green glow, and a smile that never changes.
 */
import React from "react";
import { Img } from "remotion";
import { genSrc, hasGen } from "../genAssets";

export type CharId = "monika" | "sayori" | "yuri" | "natsuki";
export type Expr = "smile" | "open" | "pout" | "shy" | "creepy" | "closed" | "wink" | "sad";
export type Pose = "default" | "wave" | "hips" | "clasp" | "point";

const OUT = "#3b2026";
const SKIN = "#ffe9dc";
const SKIN_SH = "#f6cdb9";

const HAIR: Record<CharId, [string, string, string]> = {
  monika: ["#d0704a", "#a24a2c", "#f3a27e"],
  sayori: ["#f6b398", "#df8b6e", "#ffd6c4"],
  yuri: ["#6a3c9c", "#452271", "#9a6cca"],
  natsuki: ["#f8a8c9", "#de7aa5", "#ffd3e5"],
};
const EYES: Record<CharId, [string, string]> = {
  monika: ["#17663a", "#63d77f"],
  sayori: ["#1c5aa6", "#6dbcff"],
  yuri: ["#4f2a8c", "#b994f2"],
  natsuki: ["#962566", "#f27fbc"],
};
const LEGS: Record<CharId, { sock: string; top: number }> = {
  monika: { sock: "#1f1a24", top: 292 },
  sayori: { sock: "#ffffff", top: 314 },
  yuri: { sock: "#2b2333", top: 292 },
  natsuki: { sock: "#ffffff", top: 312 },
};

const DEFAULT_POSE: Record<CharId, Pose> = { monika: "point", sayori: "wave", yuri: "clasp", natsuki: "hips" };
const DEFAULT_EXPR: Record<CharId, Expr> = { monika: "smile", sayori: "open", yuri: "shy", natsuki: "pout" };

const EYE_Y = 143;
const EYE_L = 94;
const EYE_R = 146;

/* ------------------------------------------------------------------ eyes */
const OpenEye: React.FC<{ cx: number; who: CharId; creepy?: boolean; look?: number }> = ({ cx, who, creepy, look = 0 }) => {
  const cy = EYE_Y;
  const [dark, light] = EYES[who];
  const id = `iris-${who}-${creepy ? "c" : "n"}`;
  const px = cx + look;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="0.55" stopColor={light} />
          <stop offset="1" stopColor={creepy ? "#c8ffd6" : "#ffffff"} stopOpacity={creepy ? 1 : 0.9} />
        </linearGradient>
      </defs>
      {/* sclera hint */}
      <ellipse cx={cx} cy={cy + 3} rx={14.5} ry={16.5} fill={creepy ? "#bfa9b2" : "#fff"} />
      <ellipse
        cx={px}
        cy={cy + 3}
        rx={12}
        ry={15}
        fill={`url(#${id})`}
        style={creepy ? { filter: `drop-shadow(0 0 5px ${light})` } : undefined}
      />
      {creepy ? (
        <ellipse cx={px} cy={cy + 4} rx={2.2} ry={5} fill="#06140a" />
      ) : (
        <ellipse cx={px} cy={cy + 5} rx={5.5} ry={8} fill={dark} opacity={0.95} />
      )}
      <circle cx={px - 4.5} cy={cy - 3} r={creepy ? 2.2 : 4.4} fill="#fff" />
      {!creepy && <circle cx={px + 5} cy={cy + 10} r={2} fill="#fff" opacity={0.9} />}
      {/* upper lash (thick crescent) */}
      <path
        d={`M ${cx - 17} ${cy - 6} Q ${cx - 2} ${cy - 22} ${cx + 17} ${cy - 11} L ${cx + 19} ${cy - 6} Q ${cx} ${cy - 15} ${cx - 15} ${cy - 2} Z`}
        fill={OUT}
      />
      <path d={`M ${cx - 6} ${cy + 20} Q ${cx} ${cy + 21.5} ${cx + 6} ${cy + 20}`} stroke={OUT} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
};

const ClosedEye: React.FC<{ cx: number; happy?: boolean }> = ({ cx, happy = true }) => (
  <path
    d={happy ? `M ${cx - 14} ${EYE_Y + 6} Q ${cx} ${EYE_Y - 9} ${cx + 14} ${EYE_Y + 6}` : `M ${cx - 14} ${EYE_Y + 2} Q ${cx} ${EYE_Y + 10} ${cx + 14} ${EYE_Y + 2}`}
    stroke={OUT}
    strokeWidth={4}
    fill="none"
    strokeLinecap="round"
  />
);

/* ----------------------------------------------------------------- mouth */
const Mouth: React.FC<{ expr: Expr; who: CharId }> = ({ expr, who }) => {
  switch (expr) {
    case "open":
      return (
        <g>
          <path d="M 108 160 Q 120 180 132 160 Z" fill="#b8323f" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
          <path d="M 113 169 Q 120 176 127 169 Q 120 166 113 169 Z" fill="#ff8f95" />
        </g>
      );
    case "pout":
      return (
        <g>
          <path d="M 112 166 Q 120 160 128 166" stroke={OUT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          {who === "natsuki" && <path d="M 124 163.5 L 126.5 169 L 128 164.5 Z" fill="#fff" stroke={OUT} strokeWidth={0.8} />}
        </g>
      );
    case "shy":
      return <path d="M 112 164 Q 116 167.5 120 164 Q 124 167.5 128 164" stroke={OUT} strokeWidth={2.2} fill="none" strokeLinecap="round" />;
    case "sad":
      return <path d="M 113 168 Q 120 162 127 168" stroke={OUT} strokeWidth={2.2} fill="none" strokeLinecap="round" />;
    case "creepy":
      return <path d="M 106 161 Q 120 171 134 161" stroke={OUT} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
    default:
      return <path d="M 111 162 Q 120 170 129 162" stroke={OUT} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
  }
};

/* ------------------------------------------------------------------ hair */
const FACE_PATH = "M 56 116 C 56 156, 84 184, 120 188 C 156 184, 184 156, 184 116 C 184 70, 56 70, 56 116 Z";

const HairBack: React.FC<{ who: CharId; sway: number }> = ({ who, sway }) => {
  const [base, shade, hi] = HAIR[who];
  if (who === "monika") {
    return (
      <g>
        {/* ribbon tails */}
        <path d={`M 158 52 C 196 92, ${208 + sway} 150, ${204 + sway} 206 L ${194 + sway} 204 C ${198 + sway} 150, 186 100, 150 60 Z`} fill="#fbf4ee" stroke={OUT} strokeWidth={2} />
        {/* big bow loops (behind the head) */}
        <g transform="translate(152 26) scale(1.25) translate(-156 -40)">
          <path d="M 156 40 C 170 2, 222 6, 208 42 C 200 62, 172 58, 156 40 Z" fill="#fffaf5" stroke={OUT} strokeWidth={2} />
          <path d="M 156 40 C 140 2, 100 4, 110 34 C 118 54, 144 54, 156 40 Z" fill="#fffaf5" stroke={OUT} strokeWidth={2} />
          <path d="M 168 26 C 184 20, 198 26, 200 38 M 144 26 C 130 18, 118 22, 116 32" stroke="#e6d6cc" strokeWidth={3} fill="none" strokeLinecap="round" />
          <ellipse cx={156} cy={41} rx={8} ry={7} fill="#f3e9e2" stroke={OUT} strokeWidth={2} />
        </g>
        {/* very long ponytail */}
        <path
          d={`M 146 56 C 206 62, ${222 + sway} 150, ${204 + sway} 232 C ${194 + sway} 280, ${200 + sway * 1.4} 312, ${184 + sway * 1.6} 338 C ${172 + sway} 304, ${160 + sway} 262, ${170 + sway * 0.5} 212 C 178 152, 166 104, 136 76 Z`}
          fill={base}
          stroke={OUT}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path d={`M 166 90 C 196 130, ${200 + sway} 200, ${188 + sway} 270`} stroke={shade} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d={`M 182 110 C 204 160, ${206 + sway} 220, ${196 + sway} 296`} stroke={hi} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.7} />
        <ellipse cx={120} cy={104} rx={72} ry={68} fill={base} stroke={OUT} strokeWidth={2.2} />
      </g>
    );
  }
  if (who === "yuri") {
    return (
      <g>
        <path
          d={`M 48 112 C 38 46, 202 46, 192 112 C 200 182, ${206 + sway} 262, ${190 + sway} 326 Q ${170 + sway} 338 ${150 + sway} 326 Q ${120 + sway} 342 ${90 + sway} 326 Q ${70 + sway} 338 ${50 + sway} 326 C ${34 + sway} 262, 40 182, 48 112 Z`}
          fill={base}
          stroke={OUT}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path d={`M 70 150 C 60 220, ${62 + sway} 280, ${64 + sway} 330`} stroke={shade} strokeWidth={3} fill="none" />
        <path d={`M 172 150 C 182 220, ${180 + sway} 280, ${178 + sway} 330`} stroke={shade} strokeWidth={3} fill="none" />
      </g>
    );
  }
  // short bobs
  const short = who === "natsuki" ? 170 : 178;
  return (
    <path
      d={`M 50 112 C 48 58, 192 58, 190 112 C 194 140, 192 ${short - 14}, 182 ${short} L 170 ${short - 10} L 160 ${short + 2} L 80 ${short + 2} L 70 ${short - 10} L 58 ${short} C 46 ${short - 16}, 46 140, 50 112 Z`}
      fill={base}
      stroke={OUT}
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
  );
};

const Bangs: React.FC<{ who: CharId }> = ({ who }) => {
  const [base, shade, hi] = HAIR[who];
  const paths: Record<CharId, string> = {
    monika:
      "M 50 120 C 44 50, 92 24, 124 26 C 168 28, 198 60, 190 120 L 180 100 L 172 124 L 158 90 L 148 118 L 132 86 L 120 120 L 106 88 L 94 118 L 82 94 L 68 124 Z",
    sayori:
      "M 50 120 C 44 52, 96 24, 124 26 C 166 28, 198 62, 190 122 L 182 104 L 174 128 L 162 96 L 150 120 L 138 92 L 128 118 L 114 90 L 102 120 L 90 96 L 78 122 L 68 104 Z",
    yuri:
      "M 50 124 C 44 52, 96 24, 124 26 C 166 28, 198 62, 190 124 L 180 110 L 172 126 L 160 104 L 150 124 L 136 102 L 126 126 L 112 102 L 100 124 L 88 106 L 78 128 L 66 110 Z",
    natsuki:
      "M 50 118 C 44 52, 96 24, 124 26 C 166 28, 198 62, 190 118 L 180 98 L 170 118 L 160 94 L 148 116 L 136 92 L 124 114 L 112 92 L 100 116 L 90 96 L 78 118 L 68 100 Z",
  };
  return (
    <g>
      <path d={paths[who]} fill={base} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round" transform="translate(0 -4)" />
      {/* strands + shine ring */}
      <path d="M 92 50 C 86 70, 84 90, 88 110" stroke={shade} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M 150 48 C 158 70, 160 90, 156 108" stroke={shade} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M 72 70 Q 120 48 168 70" stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} strokeDasharray="14 10" />
      {who === "monika" && <path d="M 118 28 C 108 6, 134 0, 130 18" stroke={OUT} strokeWidth={2.2} fill={base} />}
    </g>
  );
};

const SideLocks: React.FC<{ who: CharId; sway: number }> = ({ who, sway }) => {
  const [base, shade] = HAIR[who];
  if (who === "monika") {
    return (
      <g fill={base} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round">
        <path d={`M 60 104 C 48 150, 54 204, ${66 + sway * 0.3} 240 C 74 214, 76 168, 82 118 Z`} />
        <path d={`M 180 104 C 192 150, 186 204, ${174 + sway * 0.3} 240 C 166 214, 164 168, 158 118 Z`} />
      </g>
    );
  }
  if (who === "yuri") {
    return (
      <g fill={base} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round">
        <path d={`M 54 108 C 42 170, 48 232, ${58 + sway * 0.3} 276 L 78 272 C 70 222, 72 160, 82 116 Z`} />
        <path d={`M 186 108 C 198 170, 192 232, ${182 + sway * 0.3} 276 L 162 272 C 170 222, 168 160, 158 116 Z`} />
        <path d="M 62 150 C 58 200, 62 240, 66 268" stroke={shade} strokeWidth={2} fill="none" />
        <path d="M 178 150 C 182 200, 178 240, 174 268" stroke={shade} strokeWidth={2} fill="none" />
      </g>
    );
  }
  if (who === "natsuki") {
    return (
      <g>
        <g fill={base} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round">
          <path d="M 56 112 C 48 136, 50 156, 58 170 L 66 162 C 64 146, 66 128, 72 114 Z" />
          <path d="M 184 112 C 192 136, 190 156, 182 170 L 174 162 C 176 146, 174 128, 168 114 Z" />
        </g>
        {/* little red ribbons on the side tufts */}
        {[58, 182].map((x) => (
          <g key={x} transform={`translate(${x} 150)`}>
            <path d="M 0 0 L -9 -6 L -9 6 Z M 0 0 L 9 -6 L 9 6 Z" fill="#e2263a" stroke={OUT} strokeWidth={1.4} strokeLinejoin="round" />
            <circle r={3} fill="#c41a2e" stroke={OUT} strokeWidth={1.2} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g fill={base} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round">
      <path d="M 56 112 C 50 142, 54 162, 64 174 C 70 154, 72 132, 74 114 Z" />
      <path d="M 184 112 C 190 142, 186 162, 176 174 C 170 154, 168 132, 166 114 Z" />
    </g>
  );
};

const Accessories: React.FC<{ who: CharId }> = ({ who }) => {
  if (who === "sayori") {
    return (
      <g transform="translate(74 48) rotate(-18)">
        <path d="M 0 0 C -24 -30, -46 -8, -32 12 C -24 22, -10 14, 0 0 Z" fill="#e3283a" stroke={OUT} strokeWidth={2} />
        <path d="M 0 0 C 10 -32, 42 -22, 32 4 C 26 18, 10 14, 0 0 Z" fill="#e3283a" stroke={OUT} strokeWidth={2} />
        <path d="M -24 -6 C -18 -10, -10 -8, -6 -2" stroke="#ff7b86" strokeWidth={3} fill="none" strokeLinecap="round" />
        <circle r={7} fill="#c51d2f" stroke={OUT} strokeWidth={2} />
      </g>
    );
  }
  if (who === "yuri") {
    return (
      <g fill="#c49cff" stroke={OUT} strokeWidth={1.6}>
        <rect x={60} y={96} width={14} height={7} rx={2} transform="rotate(-35 67 99)" />
        <rect x={166} y={96} width={14} height={7} rx={2} transform="rotate(35 173 99)" />
      </g>
    );
  }
  if (who === "natsuki") {
    return (
      <g fill="#e2263a" stroke={OUT} strokeWidth={1.6}>
        <rect x={150} y={62} width={26} height={7} rx={2} transform="rotate(40 163 65)" />
        <rect x={150} y={62} width={26} height={7} rx={2} transform="rotate(-40 163 65)" />
      </g>
    );
  }
  return null;
};

/* ------------------------------------------------------------------ body */
const Arms: React.FC<{ pose: Pose; frame: number }> = ({ pose, frame }) => {
  const sleeve = { fill: "#968b85", stroke: OUT, strokeWidth: 2.2, strokeLinejoin: "round" as const };
  const hand = { fill: SKIN, stroke: OUT, strokeWidth: 2 };
  const leftDown = (
    <g>
      <path d="M 84 202 C 72 214, 68 236, 70 252 L 84 254 C 84 238, 88 222, 94 210 Z" {...sleeve} />
      <circle cx={76} cy={258} r={8} {...hand} />
    </g>
  );
  const rightDown = (
    <g>
      <path d="M 156 202 C 168 214, 172 236, 170 252 L 156 254 C 156 238, 152 222, 146 210 Z" {...sleeve} />
      <circle cx={164} cy={258} r={8} {...hand} />
    </g>
  );
  switch (pose) {
    case "wave": {
      const a = Math.sin(frame / 4) * 12;
      return (
        <g>
          {leftDown}
          <g transform={`rotate(${a} 156 206)`}>
            <path d="M 152 204 C 166 192, 178 172, 184 152 L 196 160 C 190 182, 176 204, 160 216 Z" {...sleeve} />
            <circle cx={192} cy={146} r={9} {...hand} />
            <path d="M 184 136 L 186 128 M 192 134 L 193 125 M 200 136 L 202 128" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
          </g>
        </g>
      );
    }
    case "hips":
      return (
        <g>
          <path d="M 84 202 C 66 210, 58 226, 64 240 C 70 250, 80 252, 88 250 L 90 240 C 84 240, 76 236, 78 228 C 80 220, 88 214, 94 210 Z" {...sleeve} />
          <path d="M 156 202 C 174 210, 182 226, 176 240 C 170 250, 160 252, 152 250 L 150 240 C 156 240, 164 236, 162 228 C 160 220, 152 214, 146 210 Z" {...sleeve} />
          <circle cx={90} cy={248} r={7.5} {...hand} />
          <circle cx={150} cy={248} r={7.5} {...hand} />
        </g>
      );
    case "clasp":
      return (
        <g>
          <path d="M 84 202 C 74 220, 80 244, 104 256 L 112 246 C 96 238, 92 224, 94 210 Z" {...sleeve} />
          <path d="M 156 202 C 166 220, 160 244, 136 256 L 128 246 C 144 238, 148 224, 146 210 Z" {...sleeve} />
          <ellipse cx={120} cy={256} rx={14} ry={9} {...hand} />
        </g>
      );
    case "point":
      return (
        <g>
          {leftDown}
          <path d="M 154 204 C 174 202, 190 190, 198 174 L 210 180 C 202 198, 184 214, 160 216 Z" {...sleeve} />
          <circle cx={205} cy={170} r={8.5} {...hand} />
          <path d="M 204 164 L 203 147" stroke={OUT} strokeWidth={7} strokeLinecap="round" />
          <path d="M 204 164 L 203 147" stroke={SKIN} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          {leftDown}
          {rightDown}
        </g>
      );
  }
};

const Body: React.FC<{ who: CharId; pose: Pose; frame: number }> = ({ who, pose, frame }) => {
  const legs = LEGS[who];
  return (
    <g>
      {/* legs */}
      {[100, 126].map((x) => (
        <g key={x}>
          <rect x={x} y={290} width={14} height={38} rx={5} fill={SKIN} stroke={OUT} strokeWidth={2} />
          <rect x={x} y={legs.top} width={14} height={328 - legs.top} rx={4} fill={legs.sock} stroke={OUT} strokeWidth={2} />
          <ellipse cx={x + 7} cy={330} rx={11} ry={6.5} fill="#5b3a2f" stroke={OUT} strokeWidth={2} />
        </g>
      ))}
      {/* skirt */}
      <path d="M 82 254 L 158 254 L 174 298 Q 120 308 66 298 Z" fill="#4f6fb6" stroke={OUT} strokeWidth={2.2} strokeLinejoin="round" />
      <g stroke="#38549a" strokeWidth={2} strokeLinecap="round">
        <path d="M 96 258 L 86 300" />
        <path d="M 110 258 L 106 304" />
        <path d="M 130 258 L 134 304" />
        <path d="M 144 258 L 154 300" />
      </g>
      {/* neck */}
      <rect x={110} y={178} width={20} height={26} fill={SKIN_SH} stroke={OUT} strokeWidth={2} />
      {/* blazer */}
      <path d="M 80 202 Q 120 190 160 202 L 164 262 Q 120 268 76 262 Z" fill="#9b908a" stroke={OUT} strokeWidth={2.2} strokeLinejoin="round" />
      {/* vest + shirt in the V */}
      <path d="M 104 200 L 120 240 L 136 200 Z" fill="#c9673c" stroke={OUT} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M 110 212 L 120 222 L 130 212 M 113 222 L 120 230 L 127 222" stroke="#a24f2b" strokeWidth={1.6} fill="none" />
      <path d="M 104 198 L 116 212 L 120 200 Z M 136 198 L 124 212 L 120 200 Z" fill="#fff" stroke={OUT} strokeWidth={1.8} strokeLinejoin="round" />
      {/* lapels */}
      <path d="M 102 202 L 116 238 M 138 202 L 124 238" stroke={OUT} strokeWidth={2} />
      <path d="M 120 240 L 120 264" stroke={OUT} strokeWidth={1.6} />
      <circle cx={126} cy={248} r={2.4} fill="#6b5a52" />
      <circle cx={126} cy={258} r={2.4} fill="#6b5a52" />
      {/* neck ribbon */}
      <g transform="translate(120 206)">
        <path d="M 0 0 L -13 -7 L -12 7 Z M 0 0 L 13 -7 L 12 7 Z" fill="#c41e30" stroke={OUT} strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M -2 2 L -7 20 M 2 2 L 7 20" stroke="#c41e30" strokeWidth={3.5} strokeLinecap="round" />
        <circle r={3.4} fill="#a3172a" />
      </g>
      <Arms pose={pose} frame={frame} />
    </g>
  );
};

/* ------------------------------------------------------------- composite */
export const Chibi: React.FC<{
  who: CharId;
  height?: number;
  frame?: number;
  expr?: Expr;
  pose?: Pose;
  /** blink every ~3s (creepy never blinks) */
  blink?: boolean;
  /** horizontal eye direction in px (-4..4) */
  look?: number;
  style?: React.CSSProperties;
}> = ({ who, height = 340, frame = 0, expr, pose, blink = true, look = 0, style }) => {
  const e = expr ?? DEFAULT_EXPR[who];
  const p = pose ?? DEFAULT_POSE[who];
  const seedOff = { monika: 0, sayori: 23, yuri: 47, natsuki: 71 }[who];
  const bob = Math.sin((frame + seedOff) / 9) * 2.5;
  if (hasGen(`chibi_${who}`)) {
    return (
      <Img
        src={genSrc(`chibi_${who}`)}
        style={{ width: (height * 240) / 340, height, objectFit: "contain", objectPosition: "50% 100%", transform: `translateY(${bob}px)`, ...style }}
      />
    );
  }
  const sway = Math.sin((frame + seedOff) / 14) * 4;
  const creepy = e === "creepy";
  const blinking = blink && !creepy && (frame + seedOff * 3) % 96 < 4;

  const eye = (cx: number, right: boolean) => {
    if (e === "closed" || blinking) return <ClosedEye cx={cx} />;
    if (e === "wink" && right) return <ClosedEye cx={cx} />;
    if (creepy) return null;
    return <OpenEye cx={cx} who={who} creepy={creepy} look={look} />;
  };

  const blushOp = e === "shy" ? 0.85 : creepy ? 0.25 : 0.5;

  return (
    <svg width={(height * 240) / 340} height={height} viewBox="0 0 240 340" style={{ overflow: "visible", ...style }}>
      <defs>
        <clipPath id={`face-${who}`}>
          <path d={FACE_PATH} />
        </clipPath>
        <linearGradient id="creep-shadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0010" stopOpacity={0.85} />
          <stop offset="0.62" stopColor="#2a0018" stopOpacity={0.5} />
          <stop offset="1" stopColor="#2a0018" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`translate(0 ${bob * 0.4})`}>
        <HairBack who={who} sway={sway} />
      </g>
      <Body who={who} pose={p} frame={frame} />
      <g transform={`translate(0 ${bob})`}>
        <path d={FACE_PATH} fill={SKIN} stroke={OUT} strokeWidth={2.2} />
        <ellipse cx={80} cy={163} rx={12} ry={5.5} fill="#ff8fa8" opacity={blushOp} />
        <ellipse cx={160} cy={163} rx={12} ry={5.5} fill="#ff8fa8" opacity={blushOp} />
        {e === "sad" && (
          <g stroke={OUT} strokeWidth={2.2} strokeLinecap="round">
            <path d="M 82 112 L 102 106" />
            <path d="M 158 112 L 138 106" />
          </g>
        )}
        {eye(EYE_L, false)}
        {eye(EYE_R, true)}
        <g transform="translate(0 5)">
          <Mouth expr={e} who={who} />
        </g>
        {creepy && <rect x={50} y={60} width={140} height={104} fill="url(#creep-shadow)" clipPath={`url(#face-${who})`} />}
        {creepy && (
          <g>
            <OpenEye cx={EYE_L} who={who} creepy look={look} />
            <OpenEye cx={EYE_R} who={who} creepy look={look} />
          </g>
        )}
        <SideLocks who={who} sway={sway} />
        <Bangs who={who} />
        <Accessories who={who} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------- eyes in the darkness */
export const DarkEyes: React.FC<{ open: number; frame: number; width?: number; glow?: number }> = ({ open, frame, width = 760, glow = 1 }) => {
  // slow blink every 4s
  const b = frame % 120;
  const blink = b < 5 ? 1 - Math.abs(2.5 - b) / 2.5 : 0;
  const o = Math.max(0, open * (1 - blink));
  const eye = (cx: number, flip: boolean) => {
    const ry = 46 * o;
    return (
      <g transform={flip ? `translate(${cx * 2} 0) scale(-1 1)` : undefined}>
        <defs>
          <clipPath id={`lid-${cx}`}>
            <ellipse cx={cx} cy={100} rx={92} ry={Math.max(0.01, ry)} />
          </clipPath>
          <radialGradient id={`gi-${cx}`} cx="0.5" cy="0.38" r="0.6">
            <stop offset="0" stopColor="#e6ffe9" />
            <stop offset="0.35" stopColor="#62e07e" />
            <stop offset="1" stopColor="#0b4a22" />
          </radialGradient>
        </defs>
        <g clipPath={`url(#lid-${cx})`}>
          <ellipse cx={cx} cy={100} rx={92} ry={46} fill="#1b0c10" />
          <circle cx={cx} cy={102} r={40} fill={`url(#gi-${cx})`} style={{ filter: `drop-shadow(0 0 ${18 * glow}px #4dff7a)` }} />
          <ellipse cx={cx} cy={104} rx={6} ry={20} fill="#031008" />
          <circle cx={cx - 13} cy={88} r={7} fill="#fff" opacity={0.9} />
        </g>
        {/* lash line */}
        <path
          d={`M ${cx - 100} ${100 - ry * 0.2} Q ${cx} ${100 - ry - 18} ${cx + 100} ${100 - ry * 0.6} L ${cx + 104} ${96 - ry * 0.5} Q ${cx} ${100 - ry - 30} ${cx - 104} ${96 - ry * 0.1} Z`}
          fill="#0a0406"
          stroke="#3a0d1a"
          strokeWidth={2}
        />
      </g>
    );
  };
  return (
    <svg width={width} height={(width * 200) / 760} viewBox="0 0 760 200" style={{ overflow: "visible" }}>
      {eye(190, false)}
      {eye(570, true)}
    </svg>
  );
};
