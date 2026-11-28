/** Tiny offline synth toolkit: everything returns mono Float32Arrays at SR. */

export const SR = 48000;

let seed = 1234567;
export const rand = () => {
  // deterministic xorshift so every build sounds identical
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return ((seed >>> 0) % 1_000_000) / 1_000_000;
};
export const rrange = (a: number, b: number) => a + (b - a) * rand();

export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const len = (sec: number) => Math.max(1, Math.round(sec * SR));

export function env(n: number, a: number, d: number, sustain = 0, release = 0): Float32Array {
  // attack (s), exponential decay time-constant (s), optional sustain level + linear release at the end
  const out = new Float32Array(n);
  const an = len(a);
  const rn = len(release);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = i < an ? i / an : sustain + (1 - sustain) * Math.exp(-(t - a) / d);
    if (release > 0 && i > n - rn) v *= (n - i) / rn;
    out[i] = v;
  }
  return out;
}

export function osc(type: "sine" | "tri" | "saw" | "square", freq: number | ((t: number) => number), n: number, duty = 0.5, phase0 = 0): Float32Array {
  const out = new Float32Array(n);
  let ph = phase0;
  for (let i = 0; i < n; i++) {
    const f = typeof freq === "number" ? freq : freq(i / SR);
    ph += f / SR;
    ph -= Math.floor(ph);
    switch (type) {
      case "sine":
        out[i] = Math.sin(2 * Math.PI * ph);
        break;
      case "tri":
        out[i] = 1 - 4 * Math.abs(ph - 0.5);
        break;
      case "saw":
        out[i] = 2 * ph - 1;
        break;
      case "square":
        out[i] = ph < duty ? 1 : -1;
        break;
    }
  }
  return out;
}

export function noise(n: number): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = rand() * 2 - 1;
  return out;
}

export function mul(a: Float32Array, b: Float32Array | number): Float32Array {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] * (typeof b === "number" ? b : b[i] ?? 0);
  return out;
}

export function mix(...parts: [Float32Array, number][]): Float32Array {
  const n = Math.max(...parts.map(([p]) => p.length));
  const out = new Float32Array(n);
  for (const [p, g] of parts) for (let i = 0; i < p.length; i++) out[i] += p[i] * g;
  return out;
}

/** one-pole low-pass; cutoff may vary over time */
export function lp(a: Float32Array, cutoff: number | ((t: number) => number)): Float32Array {
  const out = new Float32Array(a.length);
  let y = 0;
  for (let i = 0; i < a.length; i++) {
    const fc = typeof cutoff === "number" ? cutoff : cutoff(i / SR);
    const k = 1 - Math.exp((-2 * Math.PI * Math.min(fc, SR * 0.45)) / SR);
    y += k * (a[i] - y);
    out[i] = y;
  }
  return out;
}

export function hp(a: Float32Array, cutoff: number): Float32Array {
  const low = lp(a, cutoff);
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] - low[i];
  return out;
}

export const bp = (a: Float32Array, lo: number, hi: number) => lp(hp(a, lo), hi);

export function crush(a: Float32Array, bits: number, hold: number): Float32Array {
  const out = new Float32Array(a.length);
  const q = Math.pow(2, bits - 1);
  let v = 0;
  for (let i = 0; i < a.length; i++) {
    if (i % hold === 0) v = Math.round(a[i] * q) / q;
    out[i] = v;
  }
  return out;
}

export function clip(a: Float32Array, drive: number): Float32Array {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = Math.tanh(a[i] * drive) / Math.tanh(drive);
  return out;
}

export function reverse(a: Float32Array): Float32Array {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[a.length - 1 - i];
  return out;
}

export function concat(...parts: Float32Array[]): Float32Array {
  const n = parts.reduce((s, p) => s + p.length, 0);
  const out = new Float32Array(n);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

export function fadeOut(a: Float32Array, sec: number): Float32Array {
  const out = a.slice();
  const n = Math.min(len(sec), a.length);
  for (let i = 0; i < n; i++) out[a.length - 1 - i] *= i / n;
  return out;
}

/* ------------------------------------------------------------ instruments */

export function pluck(freq: number, dur: number, bright = 1): Float32Array {
  const n = len(dur + 0.4);
  const tone = mix([osc("square", freq, n, 0.25), 0.5], [osc("tri", freq, n), 0.6], [osc("sine", freq * 2, n), 0.15]);
  const filtered = lp(tone, (t) => 900 + 5200 * bright * Math.exp(-t / 0.12));
  return mul(filtered, env(n, 0.003, 0.2, 0, 0.05));
}

export function bell(freq: number, dur = 1.6, gain = 1): Float32Array {
  const n = len(dur);
  const partials: [number, number, number][] = [
    [1, 1, 1.4],
    [2.0, 0.45, 0.8],
    [3.0, 0.22, 0.5],
    [4.16, 0.12, 0.35],
    [5.43, 0.06, 0.25],
  ];
  const out = new Float32Array(n);
  for (const [r, a, d] of partials) {
    const o = osc("sine", freq * r * (1 + rrange(-0.0006, 0.0006)), n);
    const e = env(n, 0.002, d * (dur / 1.6));
    for (let i = 0; i < n; i++) out[i] += o[i] * e[i] * a * gain;
  }
  return fadeOut(out, 0.05);
}

export function musicBox(freq: number, dur = 1.8, wobble = 0): Float32Array {
  const n = len(dur);
  const f = (t: number) => freq * (1 + wobble * Math.sin(2 * Math.PI * 0.7 * t) * Math.min(1, t * 2));
  const out = mix(
    [mul(osc("sine", f, n), env(n, 0.002, 1.1)), 1],
    [mul(osc("sine", (t) => f(t) * 2.0, n), env(n, 0.002, 0.35)), 0.28],
    [mul(osc("sine", (t) => f(t) * 4.98, n), env(n, 0.001, 0.12)), 0.16],
    [mul(osc("sine", (t) => f(t) * 8.1, n), env(n, 0.001, 0.05)), 0.07],
  );
  const click = mul(hp(noise(len(0.006)), 3000), 0.15);
  for (let i = 0; i < click.length; i++) out[i] += click[i];
  return fadeOut(out, 0.08);
}

export function piano(freq: number, dur = 2.2, vel = 1): Float32Array {
  const n = len(dur);
  const out = new Float32Array(n);
  for (let h = 1; h <= 7; h++) {
    const fr = freq * h * (1 + 0.0004 * h * h);
    const o = osc("sine", fr, n);
    const e = env(n, 0.004, (1.4 / Math.pow(h, 0.8)) * (dur / 2.2));
    const a = (1 / Math.pow(h, 1.25)) * (h === 1 ? 1 : 0.8);
    for (let i = 0; i < n; i++) out[i] += o[i] * e[i] * a * vel;
  }
  return fadeOut(lp(out, 4200), 0.1);
}

export function bass(freq: number, dur: number): Float32Array {
  const n = len(dur + 0.1);
  return mul(mix([osc("tri", freq, n), 0.8], [osc("sine", freq / 2, n), 0.5]), env(n, 0.004, 0.28, 0.25, 0.06));
}

export function pad(freqs: number[], dur: number, cutoff = 1400, attack = 0.6, release = 0.9): Float32Array {
  const n = len(dur + release);
  const out = new Float32Array(n);
  for (const f of freqs) {
    for (const det of [-0.004, 0, 0.004]) {
      const o = osc("saw", f * (1 + det), n, 0.5, rand());
      for (let i = 0; i < n; i++) out[i] += o[i] / (freqs.length * 3);
    }
  }
  const e = new Float32Array(n);
  const an = len(attack);
  const rn = len(release);
  for (let i = 0; i < n; i++) e[i] = Math.min(1, i / an) * (i > n - rn ? (n - i) / rn : 1);
  return mul(lp(lp(out, cutoff), cutoff * 1.4), e);
}

export function kick(): Float32Array {
  const n = len(0.4);
  const body = mul(osc("sine", (t) => 45 + 110 * Math.exp(-t / 0.03), n), env(n, 0.001, 0.16));
  const click = mul(hp(noise(len(0.01)), 2000), 0.3);
  return mix([body, 1], [click, 1]);
}

export function snare(): Float32Array {
  const n = len(0.25);
  return mix([mul(bp(noise(n), 900, 7000), env(n, 0.001, 0.07)), 0.7], [mul(osc("tri", 190, n), env(n, 0.001, 0.05)), 0.5]);
}

export function hat(open = false): Float32Array {
  const n = len(open ? 0.25 : 0.06);
  return mul(hp(noise(n), 7000), env(n, 0.001, open ? 0.09 : 0.018));
}

/* ------------------------------------------------------------------- sfx */

export function sfx(name: string, pitch = 0): Float32Array {
  const p = Math.pow(2, pitch / 12);
  switch (name) {
    case "keytick": {
      const n = len(0.03);
      return mix([mul(bp(noise(n), 1500, 6000), env(n, 0.0005, 0.004)), 0.8], [mul(osc("sine", 140, n), env(n, 0.001, 0.008)), 0.5]);
    }
    case "click": {
      const n = len(0.06);
      return mix([mul(osc("sine", 1900 * p, n), env(n, 0.0005, 0.008)), 0.6], [mul(hp(noise(n), 3000), env(n, 0.0005, 0.004)), 0.5], [mul(osc("sine", 420 * p, n), env(n, 0.001, 0.02)), 0.4]);
    }
    case "hover": {
      const n = len(0.09);
      return mul(osc("sine", (t) => 1100 * p * (1 + t * 3), n), env(n, 0.003, 0.03));
    }
    case "whoosh": {
      const n = len(0.55);
      const e = new Float32Array(n);
      for (let i = 0; i < n; i++) e[i] = Math.sin((Math.PI * i) / n) ** 2;
      return mul(lp(noise(n), (t) => 500 + 3800 * Math.sin((Math.PI * t) / 0.55)), mul(e, 0.7));
    }
    case "pop": {
      const n = len(0.1);
      return mul(osc("sine", (t) => (900 - 4000 * t) * p, n), env(n, 0.002, 0.04));
    }
    case "coin": {
      const a = mul(mix([osc("square", 988 * p, len(0.08), 0.5), 0.3], [osc("sine", 988 * p, len(0.08)), 0.6]), env(len(0.08), 0.001, 0.2));
      const nb = len(0.5);
      const b = mul(mix([osc("square", 1319 * p, nb, 0.5), 0.25], [osc("sine", 1319 * p, nb), 0.7]), env(nb, 0.001, 0.14));
      return lp(concat(a, b), 6000);
    }
    case "coinDull": {
      const a = mul(osc("tri", 659 * p, len(0.1)), env(len(0.1), 0.001, 0.1));
      const b = mul(osc("tri", 494 * p, len(0.6)), env(len(0.6), 0.001, 0.2));
      return lp(concat(a, b), 1600);
    }
    case "stamp": {
      const n = len(0.35);
      return mix([mul(osc("sine", (t) => (60 + 120 * Math.exp(-t / 0.02)) * p, n), env(n, 0.001, 0.09)), 1], [mul(lp(noise(n), 1800), env(n, 0.001, 0.03)), 0.7]);
    }
    case "chime": {
      const notes = [84, 88, 91, 96];
      const out = new Float32Array(len(1.6));
      notes.forEach((m, i) => {
        const b = bell(mtof(m + pitch), 1.2, 0.5);
        const o = len(0.07 * i);
        for (let j = 0; j < b.length && o + j < out.length; j++) out[o + j] += b[j];
      });
      return out;
    }
    case "verifyDone": {
      const notes = [84, 88.35, 91];
      const out = new Float32Array(len(1.8));
      notes.forEach((m, i) => {
        const b = bell(mtof(m), 1.5, 0.5);
        const b2 = bell(mtof(m + 0.22), 1.5, 0.35);
        const o = len(0.09 * i);
        for (let j = 0; j < b.length && o + j < out.length; j++) out[o + j] += b[j] + b2[j];
      });
      return out;
    }
    case "sparkle": {
      const out = new Float32Array(len(1.2));
      const scale = [84, 86, 88, 91, 93, 96, 98, 100];
      for (let i = 0; i < 8; i++) {
        const b = bell(mtof(scale[Math.floor(rand() * scale.length)] + pitch), 0.7, 0.28);
        const o = len(i * 0.055);
        for (let j = 0; j < b.length && o + j < out.length; j++) out[o + j] += b[j];
      }
      return out;
    }
    case "notify": {
      const a = bell(mtof(88), 0.25, 0.6).slice(0, len(0.12));
      const b = bell(mtof(93), 0.9, 0.6);
      return concat(a, b);
    }
    case "pen": {
      const n = len(0.38);
      const am = osc("sine", 22, n);
      const e = new Float32Array(n);
      for (let i = 0; i < n; i++) e[i] = (0.5 + 0.5 * am[i]) * Math.sin((Math.PI * i) / n);
      return mul(bp(noise(n), 1800 * p, 5200 * p), mul(e, 0.6));
    }
    case "spinner": {
      const n = len(1.3);
      return mul(osc("sine", (t) => 300 + 40 * Math.sin(t * 30), n), mul(env(n, 0.1, 9, 1, 0.3), 0.15));
    }
    case "launch": {
      const n = len(1.4);
      return mix([mul(lp(noise(n), (t) => 300 + 2000 * t), env(n, 1.0, 0.3)), 0.4], [mul(osc("sine", (t) => 80 + 60 * t, n), env(n, 0.6, 0.6)), 0.4]);
    }
    case "errorHit": {
      const n = len(1.3);
      const sub = mul(osc("sine", (t) => 35 + 110 * Math.exp(-t / 0.08), n), env(n, 0.001, 0.5));
      const nz = mul(crush(noise(n), 5, 7), env(n, 0.001, 0.12));
      const chord = mul(clip(mix([osc("square", 82.4, n), 0.4], [osc("square", 87.3, n), 0.4], [osc("saw", 123.5, n), 0.4]), 3), env(n, 0.001, 0.35));
      const stab = mul(crush(osc("square", (t) => 880 - 600 * t, n, 0.3), 4, 9), env(n, 0.001, 0.06));
      return mix([sub, 1], [nz, 0.55], [lp(chord, 2500), 0.5], [stab, 0.25]);
    }
    case "glitchShort":
    case "glitchLong":
    case "subliminal": {
      const total = name === "glitchLong" ? 0.75 : name === "subliminal" ? 0.18 : 0.26;
      const out: Float32Array[] = [];
      let t = 0;
      while (t < total) {
        const seg = rrange(0.015, 0.05);
        const n = len(seg);
        const kind = rand();
        let s: Float32Array;
        if (kind < 0.4) s = crush(noise(n), 4, Math.floor(rrange(3, 14)));
        else if (kind < 0.8) s = crush(osc("square", rrange(120, 1800) * p, n, 0.3), 3, 5);
        else s = new Float32Array(n);
        out.push(mul(s, rrange(0.4, 1)));
        t += seg;
      }
      let g = concat(...out);
      if (name === "subliminal") g = mix([g, 1], [mul(osc("saw", 55, g.length), 0.6), 1]);
      return clip(g, 1.5);
    }
    case "scanTick": {
      const n = len(0.012);
      return mul(osc("square", 3200 * p, n), env(n, 0.0005, 0.002));
    }
    case "buzz": {
      const n = len(0.22);
      return mul(lp(mix([osc("square", 110 * p, n), 0.5], [osc("square", 117 * p, n), 0.5]), 2200), env(n, 0.003, 0.5, 1, 0.03));
    }
    case "strike": {
      const n = len(0.24);
      return mul(lp(hp(noise(n), 600), (t) => 6000 - 22000 * t), env(n, 0.002, 0.08));
    }
    case "delete": {
      const n = len(1.1);
      const sweep = crush(osc("square", (t) => 900 * p * Math.exp(-t * 2.4), n, 0.35), 4, 6);
      const crackle = mul(crush(noise(n), 3, 23), 0.35);
      const e = env(n, 0.002, 0.45);
      const thump = mul(osc("sine", (t) => 50 + 80 * Math.exp(-t / 0.03), len(0.4)), env(len(0.4), 0.001, 0.12));
      const out = mix([mul(lp(sweep, 3500), e), 0.5], [mul(crackle, e), 1]);
      const o = len(0.75);
      for (let i = 0; i < thump.length && o + i < out.length; i++) out[o + i] += thump[i] * 0.8;
      return out;
    }
    case "heartbeat": {
      const one = (f: number) => {
        const n = len(0.22);
        return mul(osc("sine", (t) => f + 30 * Math.exp(-t / 0.02), n), env(n, 0.002, 0.07));
      };
      return concat(one(58), new Float32Array(len(0.12)), mul(one(52), 0.7));
    }
    case "thud": {
      return mix([piano(mtof(41 + pitch), 2.4, 0.9), 0.8], [piano(mtof(53 + pitch), 2.4, 0.5), 0.5]);
    }
    default:
      return new Float32Array(1);
  }
}
