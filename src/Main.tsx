import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile } from "remotion";
import "./fonts";
import { useTimelineFrame } from "./lib/anim";
import { FLASHES, SCENES, SCENE_START, SceneId, TOTAL_FRAMES, RENDER_FRAMES_PER_TICK } from "./timeline";
import { GlitchDefs } from "./components/Glitch";
import { Grain } from "./components/Basics";
import { ChapterTags, TextBox } from "./components/TextBox";
import { CrimsonFlash, flashAmount } from "./components/Shared";
import { ColdOpen, Purchase, Shop, Title } from "./scenes/Act1";
import { Regret } from "./scenes/Act2";
import { ErrorScene, Verify } from "./scenes/Act3";
import { Deletion, Struggle } from "./scenes/Act4";
import { Aftermath, Credits, JustMonika, Room } from "./scenes/Act5";

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  coldOpen: ColdOpen,
  title: Title,
  shop: Shop,
  purchase: Purchase,
  regret: Regret,
  error: ErrorScene,
  verify: Verify,
  struggle: Struggle,
  deletion: Deletion,
  aftermath: Aftermath,
  room: Room,
  justMonika: JustMonika,
  credits: Credits,
};

export const Main: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useTimelineFrame();
  const flash = Math.max(0, ...FLASHES.map((f) => flashAmount(frame, SCENE_START[f.scene] + f.at, f.len)));
  const endFade = interpolate(frame, [TOTAL_FRAMES - 20, TOTAL_FRAMES - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <GlitchDefs />
      {SCENES.map((s) => {
        const C = SCENE_COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={SCENE_START[s.id] * RENDER_FRAMES_PER_TICK} durationInFrames={s.duration * RENDER_FRAMES_PER_TICK} name={s.id}>
            <C />
          </Sequence>
        );
      })}
      <ChapterTags />
      <TextBox />
      <CrimsonFlash amount={flash * 0.85} frame={frame} />
      <Grain frame={frame} opacity={0.06} />
      {endFade > 0 && <AbsoluteFill style={{ background: "#000", opacity: endFade }} />}
      {withAudio && <Html5Audio src={staticFile("audio/soundtrack.wav")} />}
    </AbsoluteFill>
  );
};
