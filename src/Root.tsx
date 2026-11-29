import React from "react";
import { Composition } from "remotion";
import { FPS, RENDER_FPS, RENDER_FRAMES_PER_TICK, HEIGHT, TOTAL_FRAMES, WIDTH } from "./timeline";
import { Main } from "./Main";
import { Lab } from "./Lab";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={Main} defaultProps={{ withAudio: true }} durationInFrames={TOTAL_FRAMES * RENDER_FRAMES_PER_TICK} fps={RENDER_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Lab" component={Lab} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
