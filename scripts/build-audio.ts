/**
 * Builds public/audio/soundtrack.wav — an original score + sound design,
 * synthesised offline and locked to the frame timeline in src/timeline.ts.
 *
 *   npx tsx scripts/build-audio.ts
 */
import fs from "node:fs";
import path from "node:path";
import {
  ALL_CUES,
  ALL_LINES,
  COLD_TYPED,
  CREDITS,
  DELETION,
  ERROR,
  FPS,
  JM,
  PURCHASE,
  REGRET,
  SCENE_START,
  STRUGGLE,
  TOTAL_FRAMES,
  VERIFY,
  blipFrames,
  isSilentChar,
  jmEntries,
  revealSchedule,
} from "../src/timeline";
import {
  SR,
  bass,
  bell,
  clip,
  concat,
  crush,
  env,
  hat,
  kick,
  len,
  lp,
  mix,
  mtof,
  mul,
  musicBox,
  noise,
  osc,
  pad,
  piano,
  pluck,
  rrange,
  sfx,
  snare,
} from "./audio/synth";

const N = len(TOTAL_FRAMES / FPS + 2);
const sec = (frame: number) => frame / FPS;
const at = (id: keyof typeof SCENE_START, local: number) => sec(SCENE_START[id] + local);

/* ------------------------------------------------------------------ buses */
class Bus {
  L = new Float32Array(N);
  R = new Float32Array(N);
  add(t: number, data: Float32Array, gain = 1, pan = 0) {
    const o = Math.round(t * SR);
    const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < data.length; i++) {
      const j = o + i;
      if (j < 0 || j >= N) continue;
      this.L[j] += data[i] * gl;
      this.R[j] += data[i] * gr;
    }
  }
}

const music1 = new Bus(); // act-1 music, gets the tape stop
const music = new Bus(); // everything else musical
const fx = new Bus();
const voice = new Bus();
const verbSend = new Bus();

const send = (t: number, data: Float32Array, gain: number, pan = 0, wet = 0.3) => {
  verbSend.add(t, data, gain * wet, pan);
};

/* ============================================================ ACT 1 music */
// Original theme in F major, 120 BPM (one eighth = 0.25 s). Not taken from any game.
const E8 = 0.25;
type Note = [number | null, number];
const MELODY: Note[][] = [
  [[72, 2], [69, 1], [72, 1], [77, 2], [76, 1], [77, 1]],
  [[74, 2], [69, 1], [74, 1], [77, 2], [76, 1], [74, 1]],
  [[74, 2], [70, 1], [74, 1], [77, 2], [79, 1], [77, 1]],
  [[76, 2], [72, 1], [76, 1], [79, 4]],
  [[81, 2], [79, 1], [77, 1], [72, 2], [69, 1], [72, 1]],
  [[76, 2], [74, 1], [72, 1], [69, 2], [72, 1], [76, 1]],
  [[74, 2], [77, 2], [76, 2], [79, 2]],
  [[77, 4], [72, 1], [69, 1], [65, 2]],
];
const CHORDS: number[][][] = [
  [[65, 69, 72]],
  [[62, 65, 69]],
  [[58, 62, 65]],
  [[60, 64, 67]],
  [[65, 69, 72]],
  [[57, 60, 64]],
  [[58, 62, 65], [60, 64, 67]],
  [[65, 69, 72]],
];
const ROOTS: number[][] = [[41], [38], [34], [36], [41], [33], [34, 36], [41]];

const T0 = at("title", 0);
const TAPE = at("regret", 0);
const BAR = 2.0;

for (let bar = 0; bar < 18; bar++) {
  const tb = T0 + bar * BAR;
  if (tb >= TAPE) break;
  const intro = bar < 3; // title card
  const idx = intro ? bar : (bar - 3) % 8;
  const chords = CHORDS[idx];
  // bell arpeggio (intro) / offbeat chord stabs (main)
  chords.forEach((ch, ci) => {
    const tc = tb + ci * (BAR / chords.length);
    const span = BAR / chords.length;
    if (intro) {
      for (let k = 0; k < 8 / chords.length; k++) {
        const m = ch[k % 3] + 12 * (k >= 3 ? 1 : 0) + 12;
        const b = bell(mtof(m), 1.2, 0.15);
        music1.add(tc + k * E8, b, 1, k % 2 ? 0.3 : -0.3);
        send(tc + k * E8, b, 1, 0, 0.5);
      }
      const pd = pad(ch.map(mtof), span, 1100, 0.5, 0.6);
      music1.add(tc, pd, 0.22);
    } else {
      for (let k = 1; k < 4 / chords.length; k += 2) {
        for (const m of ch) music1.add(tc + k * 0.5, pluck(mtof(m + 12), 0.12, 0.5), 0.06, 0.2);
      }
      const pd = pad(ch.map(mtof), span, 900, 0.2, 0.4);
      music1.add(tc, pd, 0.1);
    }
  });
  if (!intro) {
    // melody
    let t = tb;
    for (const [m, l] of MELODY[idx]) {
      if (m !== null) {
        const p = pluck(mtof(m), l * E8, 1);
        music1.add(t, p, 0.2, -0.1);
        send(t, p, 0.2, 0, 0.25);
      }
      t += l * E8;
    }
    // bass
    ROOTS[idx].forEach((r, ri) => {
      const span = BAR / ROOTS[idx].length;
      for (let k = 0; k < span / 0.5; k++) {
        music1.add(tb + ri * span + k * 0.5, bass(mtof(k % 2 ? r + 12 : r), 0.4), 0.28);
      }
    });
    // drums
    for (let beat = 0; beat < 4; beat++) {
      const tt = tb + beat * 0.5;
      if (beat % 2 === 0) music1.add(tt, kick(), 0.42);
      else music1.add(tt, snare(), 0.22, 0.05);
      music1.add(tt, hat(), 0.07, 0.35);
      music1.add(tt + 0.25, hat(), 0.05, 0.35);
    }
  }
}
// "ta-da" on the happy end
{
  const t = at("purchase", PURCHASE.happyEnd);
  for (const m of [77, 81, 84, 89]) {
    const b = bell(mtof(m), 2.4, 0.14);
    music1.add(t, b, 1);
    send(t, b, 1, 0, 0.6);
  }
}

/* tape stop: re-read the act-1 bus with a decaying playback rate */
function tapeStop(bus: Bus, t: number, dur: number) {
  const s0 = Math.round(t * SR);
  const n = len(dur);
  for (const ch of [bus.L, bus.R]) {
    const src = ch.slice(s0, s0 + n + 10);
    let pos = 0;
    for (let i = 0; i < n; i++) {
      const r = Math.pow(1 - i / n, 1.6);
      const k = Math.floor(pos);
      const f = pos - k;
      ch[s0 + i] = ((src[k] ?? 0) * (1 - f) + (src[k + 1] ?? 0) * f) * Math.min(1, (n - i) / (SR * 0.15));
      pos += r;
    }
    for (let i = s0 + n; i < N; i++) ch[i] = 0;
  }
}
tapeStop(music1, TAPE, 1.3);
// Also stop the reverb tail of act 1 from smearing over the freeze
{
  const s0 = Math.round((TAPE + 0.6) * SR);
  for (let i = s0; i < Math.min(N, s0 + SR * 2); i++) {
    const g = Math.max(0, 1 - (i - s0) / (SR * 0.8));
    verbSend.L[i] *= g;
    verbSend.R[i] *= g;
  }
}

/* ============================================================ ACT 2 music */
{
  // sparse piano in F minor, one note per second, with a soft pad
  const t0 = at("regret", 70);
  const line: [number, number][] = [
    [72, 0], [68, 1], [72, 2], [77, 3], [75, 4.5], [73, 5.5], [72, 7], [68, 8], [70, 9], [72, 10.5], [65, 12],
  ];
  for (const [m, dt] of line) {
    const p = piano(mtof(m), 2.6, 0.55);
    music.add(t0 + dt, p, 0.32, -0.15);
    send(t0 + dt, p, 0.32, 0, 0.45);
  }
  const chords = [[53, 56, 60], [49, 53, 56], [46, 49, 53], [48, 52, 55]];
  chords.forEach((c, i) => music.add(t0 + i * 3.4, pad(c.map(mtof), 3.4, 700, 1.2, 1.4), 0.16));
  // a clock while doing the maths
  for (let s = 0; s < 10; s++) {
    const tt = at("regret", REGRET.ledgerIn) + s;
    fx.add(tt, sfx("keytick"), 0.18, 0.6);
  }
}

/* ============================================================ ACT 3 sound */
function drone(t: number, dur: number, gain: number) {
  const n = len(dur);
  const base = mix([osc("saw", 55, n), 0.4], [osc("saw", 55.45, n), 0.4], [osc("saw", 81.7, n), 0.25], [lp(noise(n), 300), 0.15]);
  const filtered = lp(base, (tt) => 260 + 140 * Math.sin(tt * 0.6));
  const e = new Float32Array(n);
  for (let i = 0; i < n; i++) e[i] = Math.min(1, i / (SR * 1.5)) * Math.min(1, (n - i) / (SR * 0.6));
  music.add(t, mul(filtered, e), gain);
  send(t, mul(filtered, e), gain, 0, 0.3);
}
{
  // launching: a faint hum
  const n = len(sec(ERROR.hit));
  music.add(at("error", 0), mul(mix([osc("sine", 60, n), 0.6], [osc("sine", 120, n), 0.2]), env(n, 1.2, 9, 1, 0.05)), 0.12);
  drone(at("error", ERROR.hit + 4), sec(SCENE_START.verify + VERIFY.dim - SCENE_START.error - ERROR.hit), 0.3);
  // file scan ticks
  for (let f = VERIFY.scanStart; f < VERIFY.scanEnd; f += 3) fx.add(at("verify", f), sfx("scanTick", rrange(-2, 2)), 0.1, rrange(-0.3, 0.3));
  // the monika.chr line scrolls by: one wrong music-box note
  const chrT = at("verify", VERIFY.scanStart + (VERIFY.scanEnd - VERIFY.scanStart) * VERIFY.chrLine);
  const mb = musicBox(mtof(84.4), 2.4, 0.01);
  music.add(chrT, mb, 0.18);
  send(chrT, mb, 0.18, 0, 0.8);
  // Monika speaks: the theme returns on a music box, slow and slightly out of tune
  const t0 = at("verify", VERIFY.dim + 10);
  let t = t0;
  for (const bar of [MELODY[0], MELODY[1], MELODY[2], MELODY[3]]) {
    for (const [m, l] of bar) {
      if (m !== null && t < at("struggle", 0) - 0.5) {
        const b = musicBox(mtof(m - 0.35), 2.2, 0.006);
        music.add(t, b, 0.2, 0.15);
        send(t, b, 0.2, 0, 0.9);
      }
      t += l * 0.5;
    }
  }
}

/* ============================================================ ACT 4 sound */
{
  // heartbeat through the struggle, slowly
  for (let tt = at("struggle", 20); tt < at("deletion", DELETION.del[0]); tt += 1.05) fx.add(tt, sfx("heartbeat"), 0.5);
  // the cursor moving on its own: a thin rising whine
  const n = len(sec(STRUGGLE.pick - STRUGGLE.driftStart));
  const whine = mul(osc("sine", (t) => 700 + 300 * (t / (n / SR)) + 6 * Math.sin(t * 40), n), env(n, 1.2, 9, 1, 0.05));
  music.add(at("struggle", STRUGGLE.driftStart), whine, 0.05);
  // low pad under the apology
  const tA = at("deletion", DELETION.refund - 4);
  music.add(tA, pad([41, 44, 48].map(mtof), 2.6, 600, 0.8, 1.2), 0.18);
}

/* ============================================================ ACT 5 music */
{
  // aftermath: soft descending piano with the result rows
  const tA = at("aftermath", 0);
  music.add(tA, pad([53, 57, 60].map(mtof), 10, 700, 2, 2), 0.1);
  // classroom: the theme as a lullaby on music box (F major, slower)
  const t0 = at("room", 30);
  const e8 = 0.36;
  let t = t0;
  for (let b = 0; b < 6; b++) {
    MELODY[b].forEach(([m, l]) => {
      if (m !== null) {
        const late = b >= 5;
        const mb = musicBox(mtof(m - (late ? (t - (t0 + 5 * 8 * e8)) * 0.25 : 0)), 2.4, late ? 0.01 : 0.002);
        music.add(t, mb, 0.24, b % 2 ? 0.15 : -0.15);
        send(t, mb, 0.24, 0, 0.7);
      }
      t += l * e8;
    });
    CHORDS[b].forEach((ch, ci) => {
      const span = (8 * e8) / CHORDS[b].length;
      music.add(t0 + b * 8 * e8 + ci * span, pad(ch.map((m) => mtof(m - 12)), span, 800, 0.6, 0.8), 0.1);
    });
  }
  // Just Monika wall: low swell, then nothing
  const jm0 = at("justMonika", 0);
  const nS = len(sec(JM.fillEnd));
  const swell = mix([lp(noise(nS), (tt) => 200 + 2500 * (tt / (nS / SR)) ** 2), 0.5], [osc("saw", 55, nS), 0.25], [osc("saw", 55.6, nS), 0.25]);
  const ramp = new Float32Array(nS);
  for (let i = 0; i < nS; i++) ramp[i] = (i / nS) ** 1.8;
  music.add(jm0, mul(lp(swell, 3000), ramp), 0.35);
  // final card: one long, warm chord
  const tf = at("justMonika", JM.final);
  for (const m of [53, 60, 65, 69, 72, 79]) {
    const b = bell(mtof(m), 5, 0.1);
    music.add(tf, b, 1);
    send(tf, b, 1, 0, 0.9);
  }
  // credits: a few music-box notes, then the stinger, then a last phrase
  const tc = at("credits", 4);
  [[77, 0], [72, 0.6], [69, 1.2], [72, 1.8], [65, 2.6], [69, 3.6], [72, 4.2], [77, 5.0]].forEach(([m, dt]) => {
    const b = musicBox(mtof(m), 2.2);
    music.add(tc + dt, b, 0.16);
    send(tc + dt, b, 0.16, 0, 0.7);
  });
  const tEnd = at("credits", CREDITS.stinger + CREDITS.stingerLen + 4);
  [[72, 0], [69, 0.5], [65, 1.0], [69, 1.5], [72, 2.2], [77, 3.2]].forEach(([m, dt]) => {
    const b = musicBox(mtof(m), 2.6);
    music.add(tEnd + dt, b, 0.17);
    send(tEnd + dt, b, 0.17, 0, 0.8);
  });
}

/* ================================================================ cues */
for (const c of ALL_CUES) {
  const s = sfx(c.sfx, c.pitch ?? 0);
  const g = c.gain ?? 0.7;
  fx.add(sec(c.frame), s, g * 0.8, c.pan ?? 0);
  if (["chime", "sparkle", "verifyDone", "notify", "thud", "errorHit", "delete"].includes(c.sfx)) send(sec(c.frame), s, g * 0.8, 0, 0.35);
}

/* cold-open key ticks */
for (const tl of COLD_TYPED) {
  const sched = revealSchedule(tl.text, tl.cps);
  Array.from(tl.text).forEach((ch, i) => {
    if (isSilentChar(ch)) return;
    fx.add(at("coldOpen", tl.at + sched[i]), sfx("keytick"), 0.32, rrange(-0.2, 0.2));
  });
}
/* Just Monika wall ticks */
for (const e of jmEntries()) fx.add(at("justMonika", e.frame), sfx("keytick"), 0.22, (e.col - 1.5) * 0.3);

/* ================================================================ voice blips */
for (const line of ALL_LINES) {
  const style = line.style ?? "normal";
  for (const b of blipFrames(line)) {
    const t = sec(b.frame);
    let s: Float32Array;
    if (line.speaker === "monika") {
      const n = len(0.07);
      s = mul(mix([osc("sine", 820 * rrange(0.97, 1.03), n), 0.7], [osc("tri", 1640, n), 0.15]), env(n, 0.004, 0.025));
      voice.add(t, s, 0.14, 0.05);
      send(t, s, 0.14, 0, 0.5);
    } else if (style === "glitch") {
      const n = len(0.045);
      s = crush(mul(osc("square", rrange(320, 820), n, 0.4), env(n, 0.002, 0.016)), 4, 4);
      voice.add(t, s, 0.07, rrange(-0.2, 0.2));
    } else {
      const n = len(0.045);
      s = lp(mul(osc("square", 600 * rrange(0.95, 1.05), n, 0.4), env(n, 0.002, 0.014)), 3500);
      voice.add(t, s, 0.075, -0.05);
    }
  }
}

/* ================================================================ reverb */
function freeverb(inp: Float32Array, spread: number): Float32Array {
  const scale = SR / 44100;
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => Math.round((d + spread) * scale));
  const aps = [556, 441, 341, 225].map((d) => Math.round((d + spread) * scale));
  const out = new Float32Array(inp.length);
  const fb = 0.86;
  const damp = 0.25;
  for (const d of combs) {
    const buf = new Float32Array(d);
    let idx = 0;
    let store = 0;
    for (let i = 0; i < inp.length; i++) {
      const y = buf[idx];
      store = y * (1 - damp) + store * damp;
      buf[idx] = inp[i] * 0.015 + store * fb;
      out[i] += y;
      idx = (idx + 1) % d;
    }
  }
  for (const d of aps) {
    const buf = new Float32Array(d);
    let idx = 0;
    for (let i = 0; i < out.length; i++) {
      const b = buf[idx];
      const x = out[i];
      buf[idx] = x + b * 0.5;
      out[i] = b - x;
      idx = (idx + 1) % d;
    }
  }
  return out;
}
const wetL = freeverb(verbSend.L, 0);
const wetR = freeverb(verbSend.R, 23);

/* ================================================================ mixdown */
const L = new Float32Array(N);
const R = new Float32Array(N);
for (let i = 0; i < N; i++) {
  L[i] = music1.L[i] * 0.9 + music.L[i] + fx.L[i] + voice.L[i] + wetL[i] * 2.2;
  R[i] = music1.R[i] * 0.9 + music.R[i] + fx.R[i] + voice.R[i] + wetR[i] * 2.2;
}
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const norm = 0.89 / Math.max(peak, 1e-6);
const gain = Math.min(norm, 1.6);
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(L[i] * gain * 1.05) * 0.97;
  R[i] = Math.tanh(R[i] * gain * 1.05) * 0.97;
}

/* ================================================================ write */
function writeWav(file: string, l: Float32Array, r: Float32Array) {
  const n = l.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i])) * 32767), 46 + i * 4);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
}

const outFile = path.resolve("public/audio/soundtrack.wav");
writeWav(outFile, L, R);
console.log(`wrote ${outFile}  ${(N / SR).toFixed(1)} s  peak-gain ${gain.toFixed(2)}`);

// keep imports referenced for type-checkers
void [clip, concat, ERROR];
