// Optional AI-generated replacements for the code-drawn art.
// `npm run gen` processes assets/generated/* and rewrites the manifest;
// anything not listed keeps its code-drawn version.
import { staticFile } from "remotion";
import manifest from "./generated-manifest.json";

const M = manifest as Record<string, boolean>;

export const hasGen = (key: string) => Boolean(M[key]);
export const genSrc = (key: string) => staticFile(`img/gen/${key}.png`);
