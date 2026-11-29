// Optional AI-generated replacements for the code-drawn art.
// `npm run gen` processes assets/generated/* and rewrites the manifest;
// anything not listed keeps its code-drawn version.
import { getStaticFiles, staticFile } from "remotion";
import manifest from "./generated-manifest.json";

const M = manifest as Record<string, boolean>;

export const hasGen = (key: string) => Boolean(M[key]);
/** Find an optional EXT-07 asset in the render bundle's public directory. */
export const ext07Path = (name: string): string | undefined => {
  const path = "img/ext07/" + name;
  return getStaticFiles()?.some((file) => file.name === path) ? path : undefined;
};

export const genSrc = (key: string) => staticFile(`img/gen/${key}.png`);
