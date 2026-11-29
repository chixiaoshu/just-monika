import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { RENDER_FRAMES_PER_TICK } from "../timeline";

/** Composition frames expressed as fractional ticks on the authored 30 Hz timeline. */
export const useTimelineFrame = () => useCurrentFrame() / RENDER_FRAMES_PER_TICK;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** 0→1 progress of `frame` across [start, start+dur], eased. */
export const prog = (frame: number, start: number, dur: number, ease: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  ease(clamp01((frame - start) / Math.max(1, dur)));

export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
export const backOut = Easing.out(Easing.back(1.7));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Piece-wise keyframes: [[frame, value], ...] with easing between keys. */
export function kf(frame: number, keys: [number, number][], ease: (t: number) => number = easeInOut): number {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (frame <= f1) return lerp(v0, v1, ease(clamp01((frame - f0) / Math.max(1, f1 - f0))));
  }
  return keys[keys.length - 1][1];
}

/** 2D keyframes for things like the mouse cursor. */
export function kf2(frame: number, keys: [number, number, number][], ease: (t: number) => number = easeInOut): [number, number] {
  const xs = keys.map(([f, x]) => [f, x] as [number, number]);
  const ys = keys.map(([f, , y]) => [f, y] as [number, number]);
  return [kf(frame, xs, ease), kf(frame, ys, ease)];
}

/** Deterministic random in [a, b). */
export const rnd = (seed: string | number, a = 0, b = 1) => a + random(seed) * (b - a);

/** Value that changes only every `hold` frames (for jittery glitch looks). */
export const stepped = (frame: number, hold: number) => Math.floor(frame / hold);

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export const fade = (frame: number, inStart: number, inDur: number, outStart?: number, outDur = 10) => {
  const a = interpolate(frame, [inStart, inStart + inDur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (outStart === undefined) return a;
  const b = interpolate(frame, [outStart, outStart + outDur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return Math.min(a, b);
};
