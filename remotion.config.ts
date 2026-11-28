import { Config } from "@remotion/cli/config";

// Output: H.264 MP4, high quality.
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(17);
Config.setPixelFormat("yuv420p");
Config.setAudioBitrate("256k");
Config.setOverwriteOutput(true);

// Optional: point Remotion at an existing Chrome Headless Shell instead of letting it
// download one, e.g.  REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
