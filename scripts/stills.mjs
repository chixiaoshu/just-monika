// Render a batch of review stills:  node scripts/stills.mjs <outDir> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { withAudio: false };
const browserExecutable = process.env.REMOTION_BROWSER || null;
const composition = await selectComposition({ serveUrl, id: "Main", inputProps, browserExecutable });
for (const f of frames.map(Number)) {
  const output = path.join(outDir, `f${String(f).padStart(5, "0")}.jpg`);
  await renderStill({ composition, serveUrl, output, frame: f, inputProps, imageFormat: "jpeg", jpegQuality: 80, browserExecutable, scale: 0.5 });
  console.log("still", output);
}
