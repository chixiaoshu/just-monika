/**
 * Hand-authored SVG line art of the four club members (fan art).
 * Black ink on paper, with spot colour only on chosen parts:
 *   Monika – green eyes, red ribbon (white bow stays paper-white)
 *   Sayori – blue eyes, red bow
 *   Yuri   – violet eyes, violet hair clips
 *   Natsuki – pink eyes, red clips & ribbons
 *
 * `draw` (0..1) animates the strokes drawing themselves on;
 * `color` (0..1) fades the spot colours in.
 */
import React from "react";
import { Img } from "remotion";
import { genSrc, hasGen } from "../genAssets";

export type LineWho = "monika" | "sayori" | "yuri" | "natsuki";
export type LineExpr = "smile" | "open" | "shy" | "pout" | "closed" | "creepy";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const SPOT: Record<LineWho, { iris: [string, string]; accent: string }> = {
  monika: { iris: ["#0f6a33", "#63e08a"], accent: "#d41f38" },
  sayori: { iris: ["#1b5aa8", "#7cc4ff"], accent: "#e02638" },
  yuri: { iris: ["#4c268c", "#bf9cf5"], accent: "#9b6ae0" },
  natsuki: { iris: ["#9a1f68", "#ff8cc6"], accent: "#e02638" },
};

const DEFAULT_EXPR: Record<LineWho, LineExpr> = { monika: "smile", sayori: "open", yuri: "shy", natsuki: "pout" };

interface PenOpts {
  ink: string;
  paper: string;
  draw: number;
}

/** Creates a stroke helper whose paths draw on in `group` order. */
function makePen({ ink, paper, draw }: PenOpts) {
  const counters: Record<number, number> = {};
  const prog = (group: number) => {
    const i = (counters[group] = (counters[group] ?? 0) + 1);
    const t0 = Math.min(0.78, group + i * 0.008);
    return clamp01((draw - t0) / 0.22);
  };
  const line = (d: string, w: number, group: number, extra: React.SVGProps<SVGPathElement> = {}) => {
    const p = prog(group);
    if (p <= 0) return null;
    const dash = p < 1 ? { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - p } : {};
    return <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...dash} {...extra} />;
  };
  /** paper-filled occluder with an inked outline */
  const shape = (d: string, w: number, group: number, fill = paper) => {
    const p = prog(group);
    if (p <= 0) return null;
    const dash = p < 1 ? { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - p } : {};
    return (
      <g>
        <path d={d} fill={fill} opacity={Math.min(1, p * 1.6)} stroke="none" />
        <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...dash} />
      </g>
    );
  };
  return { line, shape, prog };
}

type Pen = ReturnType<typeof makePen>;

/* --------------------------------------------------------------- the face */
const FACE = "M 196 262 C 192 340, 204 402, 240 442 C 262 464, 282 476, 300 478 C 318 476, 338 464, 360 442 C 396 402, 408 340, 404 262 Z";
const FACE_OPEN = "M 196 262 C 192 340, 204 402, 240 442 C 262 464, 282 476, 300 478 C 318 476, 338 464, 360 442 C 396 402, 408 340, 404 262";

const EYE_WHITE = "M 274 344 C 260 331, 234 329, 212 340 C 216 362, 234 377, 250 377 C 264 375, 274 360, 274 344 Z";

const Eye: React.FC<{
  pen: Pen;
  side: "l" | "r";
  who: LineWho;
  color: number;
  expr: LineExpr;
  blink: boolean;
  ink: string;
  paper: string;
  look: number;
}> = ({ pen, side, who, color, expr, blink, ink, paper, look }) => {
  const mirror = side === "r" ? "translate(600 0) scale(-1 1)" : undefined;
  const cx = side === "l" ? 243 : 357;
  const [dark, light] = SPOT[who].iris;
  const creepy = expr === "creepy";
  const id = `lw-${who}-${side}-${creepy ? "c" : "n"}`;

  if (blink || expr === "closed") {
    return (
      <g transform={mirror}>
        {pen.line("M 212 346 C 228 358, 256 358, 274 346", 4.2, 0.1)}
        {pen.line("M 214 346 L 204 340", 2.4, 0.1)}
        {pen.line("M 210 300 C 228 290, 252 290, 270 297", 2.2, 0.1)}
      </g>
    );
  }
  const irisP = pen.prog(0.12);
  const lx = side === "l" ? look : -look;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={EYE_WHITE} transform={mirror} />
        </clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="0.6" stopColor={light} />
          <stop offset="1" stopColor={creepy ? "#d9ffe2" : "#ffffff"} />
        </linearGradient>
      </defs>
      <g transform={mirror}>
        <path d={EYE_WHITE} fill={paper} opacity={irisP} />
      </g>
      <g clipPath={`url(#${id}-clip)`} opacity={irisP}>
        {/* spot colour iris */}
        <ellipse
          cx={cx + lx}
          cy={355}
          rx={21}
          ry={26}
          fill={`url(#${id}-g)`}
          opacity={color}
          style={creepy ? { filter: `drop-shadow(0 0 8px ${light})` } : undefined}
        />
        <ellipse cx={cx + lx} cy={355} rx={21} ry={26} fill="none" stroke={ink} strokeWidth={2.2} />
        {creepy ? (
          <ellipse cx={cx + lx} cy={357} rx={3.2} ry={8} fill={ink} />
        ) : (
          <ellipse cx={cx + lx} cy={358} rx={9} ry={12.5} fill={ink} opacity={0.9} />
        )}
        <path d={`M ${cx + lx - 19} 344 C ${cx + lx - 8} 334, ${cx + lx + 8} 334, ${cx + lx + 19} 344`} stroke={ink} strokeWidth={5} fill="none" opacity={0.85} />
        <circle cx={cx + lx - 9} cy={345} r={creepy ? 3 : 6.5} fill="#fff" />
        {!creepy && <circle cx={cx + lx + 9} cy={366} r={3} fill="#fff" />}
      </g>
      <g transform={mirror}>
        {/* thick upper lash */}
        {pen.prog(0.1) > 0 && (
          <path
            d="M 276 344 C 266 322, 236 314, 212 328 C 206 332, 202 338, 197 347 L 210 342 C 232 329, 258 331, 276 344 Z"
            fill={ink}
            opacity={pen.prog(0.1)}
          />
        )}
        {pen.line("M 210 331 L 199 322", 2.2, 0.1)}
        {pen.line("M 220 325 L 213 314", 2, 0.1)}
        {pen.line("M 221 370 C 231 377, 246 379, 260 374", 2, 0.1)}
        {pen.line("M 214 318 C 234 306, 260 310, 276 326", 1.5, 0.1)}
        {pen.line(expr === "shy" ? "M 210 296 C 228 300, 252 296, 270 290" : "M 210 300 C 228 290, 252 290, 270 297", 2.2, 0.1)}
      </g>
    </g>
  );
};

const Mouth: React.FC<{ pen: Pen; expr: LineExpr; paper: string }> = ({ pen, expr, paper }) => {
  switch (expr) {
    case "open":
      return (
        <g>
          {pen.shape("M 278 430 C 286 456, 314 456, 322 430 C 310 436, 290 436, 278 430 Z", 2.4, 0.16, paper)}
          {pen.line("M 288 446 C 296 440, 304 440, 312 446", 1.6, 0.16)}
        </g>
      );
    case "shy":
      return pen.line("M 286 436 C 292 440, 296 440, 300 436 C 304 440, 308 440, 314 436", 2.2, 0.16);
    case "pout":
      return (
        <g>
          {pen.line("M 284 440 C 292 432, 308 432, 316 440", 2.4, 0.16)}
          {pen.line("M 306 436 L 309 444 L 312 437", 1.6, 0.16)}
        </g>
      );
    case "creepy":
      return pen.line("M 272 432 C 286 446, 314 446, 328 432", 2.6, 0.16);
    default:
      return (
        <g>
          {pen.line("M 278 434 C 290 444, 310 444, 322 434", 2.6, 0.16)}
          {pen.line("M 276 431 L 279 436", 1.6, 0.16)}
          {pen.line("M 324 431 L 321 436", 1.6, 0.16)}
        </g>
      );
  }
};

/* --------------------------------------------------------------- the body */
const Body: React.FC<{ pen: Pen; who: LineWho; color: number; accent: string }> = ({ pen, color, accent }) => (
  <g>
    {pen.shape(
      "M 266 532 C 236 546, 194 552, 158 568 C 122 586, 104 640, 98 700 L 92 800 L 508 800 L 502 700 C 496 640, 478 586, 442 568 C 406 552, 364 546, 334 532 Z",
      4.2,
      0.6,
    )}
    {pen.line("M 170 574 C 160 612, 156 652, 160 700", 2, 0.62)}
    {pen.line("M 430 574 C 440 612, 444 652, 440 700", 2, 0.62)}
    {/* vest V with knit diamonds */}
    {pen.shape("M 264 560 L 300 694 L 336 560 Z", 2.4, 0.63)}
    {pen.line("M 276 596 L 312 640 M 324 596 L 288 640 M 284 628 L 306 662 M 316 628 L 294 662 M 292 660 L 300 676 M 308 660 L 300 676", 1.2, 0.64)}
    {/* lapels */}
    {pen.line("M 252 552 L 228 594 L 242 602 L 222 614 L 294 726", 2.6, 0.65)}
    {pen.line("M 348 552 L 372 594 L 358 602 L 378 614 L 306 726", 2.6, 0.65)}
    {pen.line("M 300 726 L 300 800", 2, 0.66)}
    {pen.line("M 318 752 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0", 2, 0.66)}
    {pen.line("M 318 786 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0", 2, 0.66)}
    {/* neck */}
    {pen.shape("M 272 452 C 274 486, 272 512, 266 538 L 334 538 C 328 512, 326 486, 328 452 Z", 3, 0.58)}
    {pen.line("M 280 488 C 292 497, 308 497, 320 488", 1.4, 0.59)}
    {/* shirt collar */}
    {pen.shape("M 266 528 L 244 556 L 286 574 L 300 548 Z", 2.6, 0.6)}
    {pen.shape("M 334 528 L 356 556 L 314 574 L 300 548 Z", 2.6, 0.6)}
    {/* neck ribbon – spot colour */}
    <g>
      <path d="M 300 556 C 284 540, 262 542, 262 558 C 262 572, 284 570, 300 560 Z M 300 556 C 316 540, 338 542, 338 558 C 338 572, 316 570, 300 560 Z" fill={accent} opacity={color} />
      <path d="M 296 562 C 292 585, 288 602, 283 624 L 292 622 C 296 602, 298 584, 300 564 Z M 304 562 C 308 585, 312 602, 318 626 L 309 624 C 305 602, 302 584, 300 564 Z" fill={accent} opacity={color} />
    </g>
    {pen.line("M 300 556 C 284 540, 262 542, 262 558 C 262 572, 284 570, 300 560", 2.2, 0.67)}
    {pen.line("M 300 556 C 316 540, 338 542, 338 558 C 338 572, 316 570, 300 560", 2.2, 0.67)}
    {pen.line("M 296 562 C 292 585, 288 602, 283 624 L 292 622 C 296 602, 298 584, 300 564", 2, 0.68)}
    {pen.line("M 304 562 C 308 585, 312 602, 318 626 L 309 624 C 305 602, 302 584, 300 564", 2, 0.68)}
    {pen.shape("M 293 551 C 293 545, 307 545, 307 551 L 307 563 C 307 568, 293 568, 293 563 Z", 2, 0.69, accent)}
  </g>
);

/* ---------------------------------------------------------------- the hair */
const HairBack: React.FC<{ pen: Pen; who: LineWho; sway: number }> = ({ pen, who, sway }) => {
  const s = sway;
  if (who === "monika") {
    return (
      <g>
        {/* white bow loops + long ribbon tails behind the head */}
        <g transform="translate(0 40) translate(218 252) scale(0.78) rotate(-8) translate(-218 -252)">
        {pen.shape("M 218 244 C 186 214, 140 178, 110 184 C 88 188, 84 216, 96 234 C 110 256, 160 266, 218 258 Z", 3.4, 0.5)}
        {pen.line("M 214 250 C 178 238, 138 218, 100 204", 1.6, 0.52)}
        </g>
        <g transform="translate(0 44) translate(382 246) scale(0.78) rotate(8) translate(-382 -246)">
        {pen.shape("M 382 236 C 416 198, 466 158, 502 160 C 526 162, 534 192, 522 212 C 506 242, 446 258, 382 254 Z", 3.4, 0.5)}
        {pen.line("M 386 244 C 428 226, 472 202, 516 182", 1.6, 0.52)}
        </g>
        {pen.shape(`M 214 252 C 176 330, 150 440, ${128 + s * 0.4} 560 C ${124 + s * 0.5} 590, ${118 + s * 0.6} 620, ${112 + s * 0.7} 650 L ${128 + s * 0.7} 652 C ${140 + s * 0.6} 600, 152 540, 166 470 C 182 390, 204 320, 232 262 Z`, 3, 0.52)}
        {pen.shape(`M 388 252 C 430 330, 470 440, ${500 + s * 0.4} 560 C ${508 + s * 0.5} 600, ${520 + s * 0.6} 640, ${528 + s * 0.7} 680 L ${512 + s * 0.7} 684 C ${502 + s * 0.6} 640, 490 600, 480 560 C 456 450, 420 340, 372 262 Z`, 3, 0.52)}
        {/* long ponytail falling behind the right shoulder */}
        {pen.shape(`M 392 190 C 470 230, 500 360, 486 480 C 478 560, ${498 + s} 680, ${528 + s} 800 L ${420 + s * 0.6} 800 C 424 720, 432 640, 430 560 C 426 470, 420 380, 380 300 Z`, 4, 0.45)}
        {pen.line(`M 430 260 C 460 340, 470 440, 462 540 C 458 620, ${470 + s * 0.6} 720, ${486 + s} 800`, 1.6, 0.47)}
        {pen.line(`M 412 330 C 440 420, 446 520, 444 620 C 444 700, ${452 + s * 0.5} 760, ${456 + s * 0.7} 800`, 1.6, 0.47)}
        {/* back of the head */}
        {pen.shape("M 164 360 C 150 252, 198 148, 300 144 C 402 148, 450 252, 436 360 Z", 4, 0.4)}
      </g>
    );
  }
  if (who === "yuri") {
    return (
      <g>
        {pen.shape(`M 164 360 C 150 252, 198 148, 300 144 C 402 148, 450 252, 436 360 C 444 480, ${466 + s} 640, ${478 + s} 800 L ${122 + s} 800 C ${132 + s} 640, 160 480, 172 340 Z`, 4, 0.4)}
        {pen.line(`M 186 420 C 176 540, ${170 + s * 0.5} 660, ${166 + s} 800`, 1.6, 0.42)}
        {pen.line(`M 414 420 C 424 540, ${430 + s * 0.5} 660, ${434 + s} 800`, 1.6, 0.42)}
      </g>
    );
  }
  if (who === "sayori") {
    return pen.shape(
      "M 166 330 C 152 246, 198 148, 300 146 C 402 148, 448 246, 434 330 C 436 400, 420 450, 408 480 L 394 462 L 384 486 L 300 482 L 216 486 L 206 462 L 192 480 C 180 450, 176 400, 180 330 Z",
      4,
      0.4,
    );
  }
  // natsuki
  return pen.shape(
    "M 168 330 C 154 246, 198 148, 300 146 C 402 148, 446 246, 432 330 C 432 390, 418 430, 404 456 C 396 446, 390 440, 384 446 L 300 460 L 216 446 C 210 440, 204 446, 196 456 C 182 430, 178 390, 182 330 Z",
    4,
    0.4,
  );
};

type Pt = [number, number];
interface BangSpec {
  left: Pt;
  right: Pt;
  tips: Pt[];
  valleys: number[];
  crown: number;
}

const BANG_SPECS: Record<LineWho, BangSpec> = {
  monika: {
    left: [174, 356],
    right: [426, 352],
    tips: [[192, 362], [240, 330], [296, 374], [354, 330], [408, 356]],
    valleys: [300, 300, 290, 286, 292, 302],
    crown: 154,
  },
  sayori: {
    left: [174, 340],
    right: [426, 340],
    tips: [[194, 346], [242, 322], [300, 338], [356, 320], [406, 344]],
    valleys: [300, 296, 290, 290, 294, 300],
    crown: 156,
  },
  yuri: {
    left: [176, 364],
    right: [424, 364],
    tips: [[194, 368], [244, 334], [300, 352], [356, 334], [406, 368]],
    valleys: [300, 300, 292, 292, 300, 304],
    crown: 154,
  },
  natsuki: {
    left: [174, 330],
    right: [426, 330],
    tips: [[196, 330], [236, 320], [278, 326], [322, 318], [364, 326], [404, 328]],
    valleys: [300, 300, 302, 300, 302, 300, 302],
    crown: 156,
  },
};

function bangsPath(b: BangSpec): { d: string; hem: string; valleys: Pt[] } {
  const [lx, ly] = b.left;
  const [rx, ry] = b.right;
  let d = `M ${lx} ${ly}`;
  let px = lx;
  let py = ly;
  const vs: Pt[] = [];
  const pts: Pt[] = [...b.tips, [rx, ry]];
  pts.forEach((t, i) => {
    const vx = (px + t[0]) / 2 + 4;
    const vy = b.valleys[i + 1] ?? b.valleys[b.valleys.length - 1];
    const w = t[0] - px;
    vs.push([vx, vy]);
    // rising edge of the previous clump: bulges outward, ends in a soft notch
    d += ` C ${px + w * 0.08} ${py - (py - vy) * 0.55}, ${vx - w * 0.12} ${vy + 10}, ${vx} ${vy}`;
    // falling edge into the next tip: full belly, slight sweep to the left
    d += ` C ${vx - w * 0.02} ${vy + (t[1] - vy) * 0.5}, ${t[0] - w * 0.22} ${t[1] - (t[1] - vy) * 0.2}, ${t[0]} ${t[1]}`;
    px = t[0];
    py = t[1];
  });
  const hem = d;
  d += ` C ${rx + 22} 240, 392 ${b.crown}, 300 ${b.crown} C 208 ${b.crown}, ${lx - 22} 240, ${lx} ${ly} Z`;
  return { d, hem, valleys: vs.slice(0, -1) };
}

const BANGS = Object.fromEntries(
  (Object.keys(BANG_SPECS) as LineWho[]).map((k) => [k, bangsPath(BANG_SPECS[k])]),
) as Record<LineWho, { d: string; hem: string; valleys: Pt[] }>;

const SideLocks: React.FC<{ pen: Pen; who: LineWho; sway: number }> = ({ pen, who, sway }) => {
  const s = sway * 0.4;
  if (who === "monika") {
    return (
      <g>
        {pen.shape(`M 198 262 C 176 330, 174 420, 180 500 C 184 560, ${176 + s} 610, ${164 + s} 660 C ${186 + s} 628, 198 580, 202 520 C 206 440, 214 360, 236 286 Z`, 3.4, 0.3)}
        {pen.line("M 202 300 C 192 380, 192 460, 192 540", 1.4, 0.32)}
        {pen.shape(`M 402 262 C 424 330, 426 420, 420 500 C 416 560, ${424 + s} 610, ${436 + s} 660 C ${414 + s} 628, 402 580, 398 520 C 394 440, 386 360, 364 286 Z`, 3.4, 0.3)}
        {pen.line("M 398 300 C 408 380, 408 460, 408 540", 1.4, 0.32)}
      </g>
    );
  }
  if (who === "yuri") {
    return (
      <g>
        {pen.shape(`M 206 262 C 180 340, 170 460, 168 580 C 166 680, ${160 + s} 740, ${150 + s} 800 L ${192 + s} 800 C 196 720, 200 640, 204 560 C 208 440, 216 340, 238 282 Z`, 3.4, 0.3)}
        {pen.shape(`M 394 262 C 420 340, 430 460, 432 580 C 434 680, ${440 + s} 740, ${450 + s} 800 L ${408 + s} 800 C 404 720, 400 640, 396 560 C 392 440, 384 340, 362 282 Z`, 3.4, 0.3)}
        {pen.line("M 196 320 C 184 440, 182 580, 176 780", 1.4, 0.32)}
        {pen.line("M 404 320 C 416 440, 418 580, 424 780", 1.4, 0.32)}
      </g>
    );
  }
  if (who === "natsuki") {
    return (
      <g>
        {pen.shape("M 202 270 C 186 330, 184 390, 194 446 C 200 420, 210 370, 226 300 Z", 3.2, 0.3)}
        {pen.shape("M 398 270 C 414 330, 416 390, 406 446 C 400 420, 390 370, 374 300 Z", 3.2, 0.3)}
      </g>
    );
  }
  return (
    <g>
      {pen.shape("M 204 270 C 188 330, 186 400, 196 470 C 204 440, 212 380, 228 300 Z", 3.2, 0.3)}
      {pen.shape("M 396 270 C 412 330, 414 400, 404 470 C 396 440, 388 380, 372 300 Z", 3.2, 0.3)}
    </g>
  );
};

const Accessories: React.FC<{ pen: Pen; who: LineWho; color: number; accent: string }> = ({ pen, who, color, accent }) => {
  if (who === "monika") {
    return pen.line("M 300 136 C 288 96, 318 74, 328 102 C 318 92, 304 98, 306 134", 2.4, 0.28);
  }
  if (who === "sayori") {
    const bow =
      "M 214 166 C 172 112, 126 142, 150 190 C 164 214, 198 200, 214 166 Z M 214 166 C 234 106, 292 118, 276 170 C 266 200, 230 198, 214 166 Z";
    return (
      <g>
        <path d={bow} fill={accent} opacity={color} />
        {pen.line(bow, 3, 0.28)}
        {pen.line("M 190 160 C 176 150, 160 156, 158 172 M 238 150 C 252 140, 266 146, 266 160", 1.6, 0.29)}
        {pen.shape("M 204 158 C 204 150, 224 150, 224 158 L 224 174 C 224 180, 204 180, 204 174 Z", 2.4, 0.29, accent)}
      </g>
    );
  }
  if (who === "yuri") {
    const clip = (x: number, r: number) => (
      <g transform={`rotate(${r} ${x} 278)`}>
        <rect x={x - 18} y={272} width={36} height={12} rx={4} fill={accent} opacity={color} />
        <rect x={x - 18} y={272} width={36} height={12} rx={4} fill="none" stroke="#1d1418" strokeWidth={2} opacity={pen.prog(0.28)} />
      </g>
    );
    return (
      <g>
        {clip(214, -50)}
        {clip(386, 50)}
      </g>
    );
  }
  // natsuki: red X clip + ribbons on the side tufts
  const ribbon = (x: number) => (
    <g key={x}>
      <path d={`M ${x} 440 L ${x - 20} 428 L ${x - 20} 452 Z M ${x} 440 L ${x + 20} 428 L ${x + 20} 452 Z`} fill={accent} opacity={color} stroke="#1d1418" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={x} cy={440} r={5} fill={accent} stroke="#1d1418" strokeWidth={2} opacity={Math.max(color, 0.001)} />
    </g>
  );
  return (
    <g>
      <g transform="rotate(40 356 214)">
        <rect x={326} y={208} width={60} height={13} rx={4} fill={accent} opacity={color} stroke="#1d1418" strokeWidth={2} />
      </g>
      <g transform="rotate(-40 356 214)">
        <rect x={326} y={208} width={60} height={13} rx={4} fill={accent} opacity={color} stroke="#1d1418" strokeWidth={2} />
      </g>
      {ribbon(196)}
      {ribbon(404)}
    </g>
  );
};

/* ------------------------------------------- generated (raster) line art */
const MaskLayer: React.FC<{ src: string; color: string }> = ({ src, color }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: color,
      WebkitMaskImage: `url(${src})`,
      maskImage: `url(${src})`,
      WebkitMaskSize: "100% 100%",
      maskSize: "100% 100%",
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
    }}
  />
);

const HIDDEN: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1, height: 1, opacity: 0 };

/** Picks which generated image (if any) stands in for this pose/expression. */
function rasterName(who: LineWho, expr: LineExpr): string | null {
  if (who === "monika" && expr === "creepy") return hasGen("line_monika_creepy") ? "monika_creepy" : null;
  if (who === "monika" && expr === "closed" && hasGen("line_monika_closed")) return "monika_closed";
  return hasGen(`line_${who}`) ? who : null;
}

const RasterBust: React.FC<{
  name: string;
  height: number;
  draw: number;
  color: number;
  ink: string;
  paper: string;
  breathe: number;
  glow?: string;
  style?: React.CSSProperties;
}> = ({ name, height, draw, color, ink, paper, breathe, glow, style }) => {
  const line = genSrc(`line_${name}`);
  const fill = genSrc(`fill_${name}`);
  const reveal = draw >= 1 ? undefined : `linear-gradient(172deg, #000 ${draw * 135 - 35}%, transparent ${draw * 135 - 8}%)`;
  const transparentPaper = /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)|transparent/.test(paper);
  return (
    <div style={{ position: "relative", width: height * 0.75, height, ...style }}>
      {/* hidden <Img>s make Remotion wait until the mask images are loaded */}
      <Img src={line} style={HIDDEN} />
      <Img src={fill} style={HIDDEN} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${breathe}px)`, WebkitMaskImage: reveal, maskImage: reveal }}>
        {!transparentPaper && <MaskLayer src={fill} color={paper} />}
        <Img
          src={genSrc(`spot_${name}`)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: color, filter: glow ? `drop-shadow(0 0 10px ${glow})` : undefined }}
        />
        <MaskLayer src={line} color={ink} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- composite */
export const LineBust: React.FC<{
  who: LineWho;
  height?: number;
  frame?: number;
  draw?: number;
  color?: number;
  expr?: LineExpr;
  ink?: string;
  paper?: string;
  look?: number;
  blink?: boolean;
  style?: React.CSSProperties;
}> = ({ who, height = 800, frame = 0, draw = 1, color = 1, expr, ink = "#1d1418", paper = "#fbf6f1", look = 0, blink = true, style }) => {
  const e = expr ?? DEFAULT_EXPR[who];
  const pen = makePen({ ink, paper, draw });
  const seed = { monika: 0, sayori: 31, yuri: 57, natsuki: 83 }[who];
  const sway = Math.sin((frame + seed) / 22) * 6;
  const breathe = Math.sin((frame + seed) / 26) * 2.2;
  const isBlink = blink && e !== "creepy" && draw >= 1 && (frame + seed * 2) % 110 < 4;
  const accent = SPOT[who].accent;
  const creepy = e === "creepy";

  const raster = rasterName(who, e);
  if (raster) {
    // generated art: blink by swapping to the closed-eyes image when there is one
    const blinkName = isBlink && who === "monika" && raster === "monika" && hasGen("line_monika_closed") ? "monika_closed" : raster;
    return <RasterBust name={blinkName} height={height} draw={draw} color={color} ink={ink} paper={paper} breathe={breathe * 0.5} glow={creepy ? SPOT[who].iris[1] : undefined} style={style} />;
  }

  return (
    <svg width={(height * 600) / 800} height={height} viewBox="0 0 600 800" style={{ overflow: "visible", ...style }}>
      <defs>
        <clipPath id={`face-clip-${who}`}>
          <path d={FACE} />
        </clipPath>
      </defs>
      <g transform={`translate(0 ${breathe * 0.3})`}>
        <HairBack pen={pen} who={who} sway={sway} />
      </g>
      <Body pen={pen} who={who} color={color} accent="#d41f38" />
      <g transform={`translate(0 ${breathe})`}>
        <path d={FACE} fill={paper} opacity={pen.prog(0)} />
        {pen.line(FACE_OPEN, 4, 0)}
        {pen.line("M 198 330 C 184 326, 180 346, 186 362 C 190 374, 198 378, 204 376", 2.4, 0.02)}
        {pen.line("M 402 330 C 416 326, 420 346, 414 362 C 410 374, 402 378, 396 376", 2.4, 0.02)}
        {/* blush hatching – soft spot colour */}
        <g stroke="#ff8fb0" strokeWidth={2.2} strokeLinecap="round" opacity={color * (e === "shy" ? 1 : creepy ? 0.3 : 0.7)}>
          <path d="M 218 396 L 226 384 M 229 398 L 237 386 M 240 400 L 248 388" />
          <path d="M 352 388 L 360 400 M 363 386 L 371 398 M 374 384 L 382 396" />
        </g>
        <Eye pen={pen} side="l" who={who} color={color} expr={e} blink={isBlink} ink={ink} paper={paper} look={look} />
        <Eye pen={pen} side="r" who={who} color={color} expr={e} blink={isBlink} ink={ink} paper={paper} look={look} />
        {pen.line("M 300 398 C 302 402, 302 406, 297 409", 2, 0.14)}
        <Mouth pen={pen} expr={e} paper={paper} />
        {creepy && (
          <g clipPath={`url(#face-clip-${who})`} opacity={pen.prog(0.2)}>
            {/* manga hatching: a shadow falling over the eyes (no gore, just mood) */}
            {Array.from({ length: 30 }).map((_, i) => (
              <path key={i} d={`M ${170 + i * 9} 250 L ${130 + i * 9} 372`} stroke={ink} strokeWidth={1.3} opacity={0.75} />
            ))}
            <rect x={180} y={250} width={240} height={70} fill={ink} opacity={0.35} />
          </g>
        )}
        {creepy && (
          <g>
            {/* glowing irises sit above the hatching */}
            {[243, 357].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy={356} rx={15} ry={19} fill={SPOT[who].iris[1]} opacity={color * 0.9} style={{ filter: `drop-shadow(0 0 10px ${SPOT[who].iris[1]})` }} />
                <ellipse cx={cx} cy={357} rx={3} ry={8} fill={ink} />
              </g>
            ))}
          </g>
        )}
        <SideLocks pen={pen} who={who} sway={sway} />
        <path d={BANGS[who].d} fill={paper} opacity={pen.prog(0.25)} />
        {pen.line(BANGS[who].hem, 3.6, 0.25)}
        {BANGS[who].valleys.map(([vx, vy], i) => (
          <React.Fragment key={i}>
            {pen.line(`M ${300 + (vx - 300) * 0.35} ${BANG_SPECS[who].crown + 6} C ${300 + (vx - 300) * 0.6} ${BANG_SPECS[who].crown + 60}, ${vx} ${vy - 70}, ${vx} ${vy - 3}`, 1.5, 0.27)}
          </React.Fragment>
        ))}
        {/* manga hair shine: a broken band across the crown */}
        {pen.line(`M 214 ${BANG_SPECS[who].crown + 52} C 260 ${BANG_SPECS[who].crown + 30}, 340 ${BANG_SPECS[who].crown + 30}, 386 ${BANG_SPECS[who].crown + 52}`, 2, 0.29, { strokeDasharray: "16 9 6 12", opacity: 0.85 })}
        {pen.line(`M 222 ${BANG_SPECS[who].crown + 64} C 266 ${BANG_SPECS[who].crown + 44}, 334 ${BANG_SPECS[who].crown + 44}, 378 ${BANG_SPECS[who].crown + 64}`, 1.4, 0.29, { strokeDasharray: "8 14 18 10", opacity: 0.7 })}
        <Accessories pen={pen} who={who} color={color} accent={accent} />
      </g>
    </svg>
  );
};
