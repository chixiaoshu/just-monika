// Character sheet for the code-drawn art (not part of the film):  npx remotion still src/index.ts Lab
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LineBust } from "./components/LineArt";
import { Chibi } from "./components/Chibi";
import "./fonts";

export const Lab: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#fbf6f1" }}>
      <div style={{ position: "absolute", left: 0, top: 10, display: "flex" }}>
        {(["monika", "sayori", "yuri", "natsuki"] as const).map((w) => (
          <LineBust key={w} who={w} height={540} frame={frame} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: 560, display: "flex", alignItems: "flex-end" }}>
        <div style={{ background: "#1a0309" }}>
          <LineBust who="monika" height={500} frame={frame} expr="creepy" ink="#ffdfe5" paper="#1a0309" />
        </div>
        {(["monika", "sayori", "yuri", "natsuki"] as const).map((w) => (
          <Chibi key={w} who={w} height={360} frame={frame} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
