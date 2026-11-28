/**
 * Single source of truth for timing.
 *
 * Both the Remotion scenes (src/scenes/*) and the soundtrack generator
 * (scripts/build-audio.ts) import this file, so dialogue, typewriter blips,
 * UI clicks and music stay frame-accurate with each other.
 *
 * All `at` values are frames relative to the start of their scene (30 fps).
 */

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export type Speaker = "me" | "monika" | "unknown";
export type BoxStyle = "normal" | "glitch" | "monika";

export interface Line {
  at: number;
  text: string;
  speaker: Speaker;
  style?: BoxStyle;
  /** characters per second for the typewriter (default 18) */
  cps?: number;
  /** frame (scene-relative) at which the box hides; defaults to next line / scene end */
  until?: number;
  /** the name tag flickers between 我 and Monika before settling */
  nameGlitch?: boolean;
}

export type SfxName =
  | "keytick"
  | "click"
  | "hover"
  | "whoosh"
  | "pop"
  | "coin"
  | "coinDull"
  | "stamp"
  | "chime"
  | "sparkle"
  | "notify"
  | "pen"
  | "spinner"
  | "errorHit"
  | "glitchShort"
  | "glitchLong"
  | "subliminal"
  | "scanTick"
  | "verifyDone"
  | "buzz"
  | "strike"
  | "delete"
  | "heartbeat"
  | "launch"
  | "thud"
  | "musicBoxNote"
  | "softChord";

export interface Cue {
  at: number;
  sfx: SfxName;
  gain?: number;
  /** semitone offset for pitched one-shots */
  pitch?: number;
  pan?: number;
}

export interface Chapter {
  at: number;
  num: string;
  title: string;
  glitch?: boolean;
}

export interface SceneDef {
  id: SceneId;
  duration: number;
  lines: Line[];
  cues: Cue[];
  chapter?: Chapter;
}

export type SceneId =
  | "coldOpen"
  | "title"
  | "shop"
  | "purchase"
  | "regret"
  | "error"
  | "verify"
  | "struggle"
  | "deletion"
  | "aftermath"
  | "room"
  | "justMonika"
  | "credits";

/* ------------------------------------------------------------------ beats */
/* Scene-internal moments that both the picture and the sound need.        */

export const COLD = {
  line1: 18,
  line2: 70,
  fadeOut: 160,
  flash: 188,
  flashLen: 4,
};

export const TITLE = {
  dropIn: 10,
  subtitle: 52,
  glitch: 128,
  glitchLen: 4,
  wipe: 160,
};

export const SHOP = {
  cardsIn: 6,
  focusMonika: 112,
  calcChip: 150,
  focusBundle: 228,
  reunite: 340,
};

export const PURCHASE = {
  modalIn: 6,
  cursorToPay: 80,
  payClick: 104,
  success: 146,
  walletUp: 152,
  modalOut: 196,
  buyMonika: 236,
  buyBundle: 292,
  allOwned: 334,
  happyEnd: 372,
};

export const REGRET = {
  desat: 0,
  notify: 48,
  ledgerIn: 118,
  row1: 134,
  row2: 196,
  row3: 258,
  row4: 326,
  circle: 396,
  ledgerOut: 446,
  launcherIn: 452,
  launchClick: 512,
};

export const ERROR = {
  loading: 0,
  hit: 56,
  spike1: 150,
  spike2: 238,
  spike3: 318,
};

export const VERIFY = {
  panelIn: 0,
  scanStart: 44,
  scanEnd: 234,
  chrLine: 0.71, // progress fraction at which monika.chr scrolls by
  done: 238,
  dim: 372,
};

export const STRUGGLE = {
  stamp: 64,
  menuIn: 150,
  hover1: 190,
  cons1: 210,
  strike1: 250,
  hover2: 268,
  cons2: 286,
  strike2: 326,
  driftStart: 350,
  driftEnd: 432,
  pick: 446,
};

export const DELETION = {
  confirmClick: 54,
  lockerIn: 76,
  del: [118, 200, 282] as const,
  refund: 352,
};

export const AFTER = {
  rows: [24, 64, 104, 144] as const,
  locker: 170,
};

export const ROOM = {
  fadeIn: 0,
};

export const JM = {
  fillEnd: 186,
  final: 192,
};

export const CREDITS = {
  card: 0,
  polaroids: 70,
  stinger: 236,
  stingerLen: 40,
};

/* ----------------------------------------------------------------- scenes */

export const SCENES: SceneDef[] = [
  {
    id: "coldOpen",
    duration: 210,
    lines: [],
    cues: [{ at: COLD.flash, sfx: "subliminal", gain: 0.9 }],
  },
  {
    id: "title",
    duration: 180,
    lines: [],
    cues: [
      { at: TITLE.dropIn + 6, sfx: "sparkle", gain: 0.6 },
      { at: TITLE.glitch, sfx: "glitchShort", gain: 0.55 },
      { at: TITLE.wipe, sfx: "whoosh", gain: 0.6 },
    ],
  },
  {
    id: "shop",
    duration: 450,
    chapter: { at: 14, num: "ACT 1", title: "全员团圆" },
    lines: [
      { at: 24, speaker: "me", text: "账户里还躺着 1400 V币。" },
      { at: SHOP.focusMonika, speaker: "me", text: "单买莫妮卡只要 1200——一分钱都不用花。" },
      { at: SHOP.focusBundle, speaker: "me", text: "……可是，把文学部拆开，总觉得不太好。" },
      { at: SHOP.reunite, speaker: "me", text: "大家明明是一起的嘛。" },
    ],
    cues: [
      { at: SHOP.cardsIn, sfx: "whoosh", gain: 0.45 },
      { at: SHOP.cardsIn + 10, sfx: "pop", gain: 0.5 },
      { at: SHOP.focusMonika, sfx: "hover", gain: 0.6 },
      { at: SHOP.calcChip, sfx: "pop", gain: 0.55, pitch: 5 },
      { at: SHOP.focusBundle, sfx: "hover", gain: 0.6, pitch: -3 },
      { at: SHOP.reunite + 10, sfx: "sparkle", gain: 0.55 },
    ],
  },
  {
    id: "purchase",
    duration: 450,
    lines: [
      { at: 12, speaker: "me", text: "四个人一共 3000，还差 1600……充！", until: 150 },
      { at: PURCHASE.buyMonika - 6, speaker: "me", text: "莫妮卡，入部！" },
      { at: PURCHASE.buyBundle - 4, speaker: "me", text: "纱世里、优里、夏树，也欢迎回来！" },
      { at: PURCHASE.allOwned + 8, speaker: "me", text: "文学部，全员到齐！♪" },
    ],
    cues: [
      { at: PURCHASE.modalIn, sfx: "whoosh", gain: 0.5 },
      { at: PURCHASE.cursorToPay + 10, sfx: "hover", gain: 0.5 },
      { at: PURCHASE.payClick, sfx: "click", gain: 0.8 },
      { at: PURCHASE.payClick + 4, sfx: "spinner", gain: 0.35 },
      { at: PURCHASE.success, sfx: "chime", gain: 0.7 },
      { at: PURCHASE.walletUp, sfx: "coin", gain: 0.8 },
      { at: PURCHASE.modalOut, sfx: "whoosh", gain: 0.4 },
      { at: PURCHASE.buyMonika, sfx: "click", gain: 0.8 },
      { at: PURCHASE.buyMonika + 6, sfx: "stamp", gain: 0.8 },
      { at: PURCHASE.buyMonika + 8, sfx: "coin", gain: 0.5, pitch: -2 },
      { at: PURCHASE.buyBundle, sfx: "click", gain: 0.8 },
      { at: PURCHASE.buyBundle + 6, sfx: "stamp", gain: 0.8 },
      { at: PURCHASE.buyBundle + 8, sfx: "coin", gain: 0.5, pitch: 1 },
      { at: PURCHASE.allOwned, sfx: "sparkle", gain: 0.8 },
      { at: PURCHASE.happyEnd, sfx: "chime", gain: 0.55, pitch: 5 },
    ],
  },
  {
    id: "regret",
    duration: 560,
    chapter: { at: 70, num: "ACT 2", title: "理智回笼" },
    lines: [
      { at: 14, speaker: "me", text: "……等一下。", cps: 10, until: 110 },
      { at: REGRET.row1, speaker: "me", text: "本来，是可以零元购的。" },
      { at: REGRET.row3 - 4, speaker: "me", text: "九十多块，是我下周的生活费啊。" },
      { at: REGRET.row4 + 6, speaker: "me", text: "商城天天轮换，根本没必要现在凑齐。" },
      { at: REGRET.ledgerOut, speaker: "me", text: "——不要了。进游戏，把三人同捆包退掉。" },
    ],
    cues: [
      { at: REGRET.notify, sfx: "notify", gain: 0.75 },
      { at: REGRET.ledgerIn, sfx: "whoosh", gain: 0.35 },
      { at: REGRET.row1, sfx: "pen", gain: 0.5 },
      { at: REGRET.row2, sfx: "pen", gain: 0.5 },
      { at: REGRET.row3, sfx: "pen", gain: 0.5 },
      { at: REGRET.row4, sfx: "pen", gain: 0.5 },
      { at: REGRET.circle, sfx: "pen", gain: 0.8, pitch: -4 },
      { at: REGRET.launcherIn, sfx: "whoosh", gain: 0.4 },
      { at: REGRET.launchClick - 14, sfx: "hover", gain: 0.5 },
      { at: REGRET.launchClick, sfx: "click", gain: 0.9 },
      { at: REGRET.launchClick + 2, sfx: "launch", gain: 0.6 },
    ],
  },
  {
    id: "error",
    duration: 400,
    chapter: { at: ERROR.hit + 70, num: "ACT 3", title: "莫妮卡的警告", glitch: true },
    lines: [
      { at: ERROR.hit + 44, speaker: "me", style: "glitch", text: "……诶？", cps: 9 },
      { at: ERROR.hit + 120, speaker: "me", style: "glitch", text: "我还什么都没做啊。" },
      { at: ERROR.hit + 214, speaker: "me", style: "glitch", text: "偏偏是在我想退款的这一秒。" },
    ],
    cues: [
      { at: ERROR.hit, sfx: "errorHit", gain: 1 },
      { at: ERROR.spike1, sfx: "glitchShort", gain: 0.6 },
      { at: ERROR.spike2, sfx: "glitchShort", gain: 0.5, pitch: -5 },
      { at: ERROR.spike3, sfx: "glitchLong", gain: 0.55 },
    ],
  },
  {
    id: "verify",
    duration: 570,
    lines: [
      { at: 10, speaker: "me", style: "glitch", text: "去启动器里验证一下文件……", until: 200 },
      { at: VERIFY.done + 4, speaker: "me", style: "glitch", text: "验证完成：未发现任何问题。" },
      { at: VERIFY.done + 76, speaker: "me", style: "glitch", text: "文件没坏。可它，就是打不开。" },
      {
        at: VERIFY.dim + 8,
        speaker: "monika",
        style: "monika",
        nameGlitch: true,
        cps: 13,
        text: "嗯，我检查过了哦。文件都好好的。",
      },
      { at: VERIFY.dim + 104, speaker: "monika", style: "monika", cps: 12, text: "只是……你刚刚，是想退掉谁呢？" },
    ],
    cues: [
      { at: VERIFY.panelIn, sfx: "whoosh", gain: 0.35 },
      { at: VERIFY.scanStart, sfx: "click", gain: 0.6 },
      { at: VERIFY.done, sfx: "verifyDone", gain: 0.7 },
      { at: VERIFY.dim, sfx: "glitchShort", gain: 0.35, pitch: -7 },
    ],
  },
  {
    id: "struggle",
    duration: 500,
    chapter: { at: 12, num: "ACT 4", title: "亲手删除" },
    lines: [
      { at: 14, speaker: "me", text: "Epic 的规矩比 Steam 严多了：V币，不退现金。" },
      { at: STRUGGLE.menuIn, speaker: "me", text: "……那还有什么办法？" },
      { at: STRUGGLE.hover1 + 14, speaker: "me", text: "冻结银行卡？预授权失败，钱就不扣了吧……" },
      { at: STRUGGLE.hover2 + 10, speaker: "me", text: "或者，用跨区账单去申诉？" },
      { at: STRUGGLE.driftStart, speaker: "me", text: "……只剩这一个选项了。", cps: 14 },
    ],
    cues: [
      { at: 4, sfx: "whoosh", gain: 0.35 },
      { at: STRUGGLE.stamp, sfx: "stamp", gain: 0.9, pitch: -5 },
      { at: STRUGGLE.menuIn, sfx: "pop", gain: 0.45, pitch: -2 },
      { at: STRUGGLE.hover1, sfx: "hover", gain: 0.55 },
      { at: STRUGGLE.cons1, sfx: "buzz", gain: 0.6 },
      { at: STRUGGLE.cons1 + 9, sfx: "buzz", gain: 0.55, pitch: -2 },
      { at: STRUGGLE.strike1, sfx: "strike", gain: 0.7 },
      { at: STRUGGLE.hover2, sfx: "hover", gain: 0.55, pitch: 2 },
      { at: STRUGGLE.cons2, sfx: "buzz", gain: 0.6, pitch: 1 },
      { at: STRUGGLE.cons2 + 9, sfx: "buzz", gain: 0.55, pitch: -1 },
      { at: STRUGGLE.strike2, sfx: "strike", gain: 0.7, pitch: -2 },
      { at: STRUGGLE.pick, sfx: "click", gain: 0.9 },
    ],
  },
  {
    id: "deletion",
    duration: 430,
    lines: [
      { at: 4, speaker: "me", text: "取消购买。", until: 70 },
      { at: DELETION.del[0], speaker: "me", text: "纱世里。", cps: 8 },
      { at: DELETION.del[1], speaker: "me", text: "优里。", cps: 8 },
      { at: DELETION.del[2], speaker: "me", text: "夏树。", cps: 8 },
      { at: DELETION.refund - 2, speaker: "me", text: "……对不起。", cps: 9 },
    ],
    cues: [
      { at: DELETION.confirmClick - 16, sfx: "hover", gain: 0.5 },
      { at: DELETION.confirmClick, sfx: "click", gain: 0.9 },
      { at: DELETION.lockerIn, sfx: "whoosh", gain: 0.35 },
      { at: DELETION.del[0], sfx: "delete", gain: 0.85 },
      { at: DELETION.del[1], sfx: "delete", gain: 0.85, pitch: -2 },
      { at: DELETION.del[2], sfx: "delete", gain: 0.85, pitch: -4 },
      { at: DELETION.refund, sfx: "coinDull", gain: 0.7 },
    ],
  },
  {
    id: "aftermath",
    duration: 330,
    chapter: { at: 10, num: "ACT 5", title: "Just Monika" },
    lines: [
      { at: 30, speaker: "me", text: "钱没退成，文件坏过一次，三位部员被我亲手删掉了。" },
      { at: AFTER.locker + 10, speaker: "me", text: "仓库里，只剩她安安静静地留到了最后。" },
    ],
    cues: [
      { at: AFTER.rows[0], sfx: "thud", gain: 0.5 },
      { at: AFTER.rows[1], sfx: "thud", gain: 0.5 },
      { at: AFTER.rows[2], sfx: "thud", gain: 0.5 },
      { at: AFTER.rows[3], sfx: "thud", gain: 0.6 },
    ],
  },
  {
    id: "room",
    duration: 540,
    lines: [
      { at: 54, speaker: "monika", style: "monika", cps: 12, text: "只剩我们两个了呢。" },
      { at: 136, speaker: "monika", style: "monika", cps: 13, text: "那九十一块八毛七……就当是你为我花的吧。" },
      { at: 246, speaker: "monika", style: "monika", cps: 12, text: "放心，我哪儿也不会去的。" },
      { at: 334, speaker: "me", style: "monika", text: "原来我买的，根本不是什么联动皮肤——" },
      { at: 428, speaker: "me", style: "monika", text: "而是一张 Just Monika 结局的门票。" },
    ],
    cues: [],
  },
  {
    id: "justMonika",
    duration: 270,
    lines: [],
    cues: [{ at: JM.final, sfx: "thud", gain: 0.8 }],
  },
  {
    id: "credits",
    duration: 360,
    lines: [
      {
        at: CREDITS.stinger + CREDITS.stingerLen + 6,
        speaker: "monika",
        style: "monika",
        cps: 13,
        text: "下次想退款之前，记得先问问我哦。♥",
      },
    ],
    cues: [
      { at: CREDITS.polaroids, sfx: "whoosh", gain: 0.35 },
      { at: CREDITS.polaroids + 12, sfx: "pop", gain: 0.35 },
      { at: CREDITS.polaroids + 24, sfx: "pop", gain: 0.35, pitch: 2 },
      { at: CREDITS.polaroids + 36, sfx: "pop", gain: 0.35, pitch: 4 },
      { at: CREDITS.stinger, sfx: "errorHit", gain: 0.55 },
    ],
  },
];

/* ---------------------------------------------------------------- derived */

export const SCENE_START: Record<SceneId, number> = (() => {
  const out = {} as Record<SceneId, number>;
  let t = 0;
  for (const s of SCENES) {
    out[s.id] = t;
    t += s.duration;
  }
  return out;
})();

export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.duration, 0);

export const sceneById = (id: SceneId): SceneDef => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`unknown scene ${id}`);
  return s;
};

/** Absolute frame of a scene-relative frame. */
export const abs = (id: SceneId, at: number) => SCENE_START[id] + at;

const PAUSE_AFTER: Record<string, number> = {
  "，": 5,
  ",": 5,
  "、": 4,
  "：": 6,
  "。": 9,
  "！": 9,
  "？": 9,
  "!": 9,
  "?": 9,
  "…": 3,
  "—": 2,
};

/** Frame offset (from line start) at which each character appears. */
export function revealSchedule(text: string, cps = 18): number[] {
  const chars = Array.from(text);
  const step = FPS / cps;
  const out: number[] = [];
  let t = 0;
  for (const c of chars) {
    out.push(t);
    t += step + (PAUSE_AFTER[c] ?? 0);
  }
  return out;
}

export const isSilentChar = (c: string) => /[\s，,、：。！？!?…—\-·♪♥（）()“”"']/u.test(c);

export interface ResolvedLine extends Line {
  scene: SceneId;
  start: number; // absolute frame
  end: number; // absolute frame
  index: number;
}

/** Every line with absolute start / end frames. */
export const ALL_LINES: ResolvedLine[] = (() => {
  const out: ResolvedLine[] = [];
  for (const s of SCENES) {
    s.lines.forEach((l, i) => {
      const next = s.lines[i + 1];
      const endLocal = l.until ?? (next ? next.at : s.duration);
      out.push({
        ...l,
        scene: s.id,
        start: SCENE_START[s.id] + l.at,
        end: SCENE_START[s.id] + endLocal,
        index: out.length,
      });
    });
  }
  return out;
})();

/** Absolute frames where a typewriter blip should sound. */
export function blipFrames(line: ResolvedLine): { frame: number; char: string; i: number }[] {
  const sched = revealSchedule(line.text, line.cps ?? 18);
  const chars = Array.from(line.text);
  const out: { frame: number; char: string; i: number }[] = [];
  let n = 0;
  chars.forEach((c, i) => {
    if (isSilentChar(c)) return;
    if (n % 2 === 0) out.push({ frame: line.start + sched[i], char: c, i });
    n++;
  });
  return out;
}

export const ALL_CUES = SCENES.flatMap((s) =>
  s.cues.map((c) => ({ ...c, frame: SCENE_START[s.id] + c.at, scene: s.id })),
);

export const SPEAKER_NAME: Record<Speaker, string> = {
  me: "我",
  monika: "Monika",
  unknown: "???",
};

/* ------------------------------------------------- non-textbox typing */

/** Cold-open captions typed on screen (also drive key ticks in the audio). */
export const COLD_TYPED = [
  { at: COLD.line1, text: "本片根据真实事件改编", cps: 12 },
  { at: COLD.line2, text: "所有金额、报错与余额变化，均真实发生。", cps: 15 },
];

export const JM_COLS = 4;
export const JM_ROWS = 18;

/** The "Just Monika." wall: entries appear faster and faster. */
export function jmEntries(): { frame: number; col: number; row: number; red: boolean }[] {
  const n = JM_COLS * JM_ROWS;
  const out: { frame: number; col: number; row: number; red: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const t = Math.pow(i / n, 0.5);
    out.push({
      frame: Math.round(8 + (JM.fillEnd - 26) * t),
      col: i % JM_COLS,
      row: Math.floor(i / JM_COLS),
      red: i % 23 === 17,
    });
  }
  return out;
}

/** Full-frame crimson flashes (absolute frames are derived via SCENE_START). */
export const FLASHES: { scene: SceneId; at: number; len: number }[] = [
  { scene: "coldOpen", at: COLD.flash, len: COLD.flashLen },
  { scene: "title", at: TITLE.glitch, len: TITLE.glitchLen },
  { scene: "error", at: ERROR.hit, len: 3 },
  { scene: "error", at: ERROR.spike2, len: 4 },
  { scene: "verify", at: VERIFY.dim, len: 3 },
  { scene: "struggle", at: STRUGGLE.pick, len: 3 },
  { scene: "deletion", at: DELETION.del[0], len: 2 },
  { scene: "deletion", at: DELETION.del[1], len: 2 },
  { scene: "deletion", at: DELETION.del[2], len: 2 },
  { scene: "aftermath", at: 300, len: 3 },
  { scene: "credits", at: CREDITS.stinger, len: 3 },
];
