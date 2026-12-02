// A video of plain cards with a soundtrack: what the samplers and the test talking are made of
// (kit/12-SOUND.md, section 9; kit/11-TALK.md, section 8). The cards are drawn by tools/lib/cards.py as PNG
// files and handed to ffmpeg as raw RGB, frame by frame, so the number of frames is exact and no JPEG is
// ever a source (kit/PROGRESS.md, Workspace record: a JPEG source makes ffmpeg write full-range colour).
// The colour range is converted to the narrow range all the same, and named in the file.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { probe, rawRgb } from "./cli.mjs";

const here = dirname(fileURLToPath(import.meta.url));

/** Draws the cards of `spec` ({ width, height, cards: [{ out, ... }] }); returns what cards.py printed. */
export const drawCards = (spec, specFile) => {
  mkdirSync(dirname(specFile), { recursive: true });
  writeFileSync(specFile, JSON.stringify(spec, null, 1) + "\n");
  const text = execFileSync("python3", [join(here, "cards.py"), specFile], { encoding: "utf8", maxBuffer: 1 << 26 });
  return JSON.parse(text.trim().split("\n").pop());
};

/**
 * Writes the video: `cards` is [{ png, frames }] in order, `wav` the soundtrack, `out` the MP4.
 * H.264 (yuv420p, narrow range, BT.709) with AAC. Returns what ffprobe says of the file written.
 */
export const encodeCards = async ({ cards, wav, out, width, height, fps, audioKbps = 192 }) => {
  mkdirSync(dirname(out), { recursive: true });
  const args = [
    "-v", "error", "-nostdin", "-y",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-video_size", `${width}x${height}`, "-framerate", String(fps), "-i", "pipe:0",
    "-i", wav,
    "-map", "0:v:0", "-map", "1:a:0",
    "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", String(fps * 2),
    "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", `${audioKbps}k`, "-ar", "48000", "-ac", "2",
    "-movflags", "+faststart", "-shortest", out,
  ];
  const child = spawn("ffmpeg", args, { stdio: ["pipe", "ignore", "pipe"] });
  let err = "";
  child.stderr.on("data", (d) => (err += d));
  const done = new Promise((res, rej) => {
    child.on("error", rej);
    child.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ended with ${code}: ${err.trim().split("\n").pop() ?? ""}`))));
  });
  child.stdin.on("error", () => {}); // a broken pipe is reported by ffmpeg's own exit code
  let frames = 0;
  for (const card of cards) {
    const rgb = rawRgb(card.png);
    if (rgb.width !== width || rgb.height !== height) throw new Error(`${card.png} is ${rgb.width}x${rgb.height}, not ${width}x${height}.`);
    for (let n = 0; n < card.frames; n++) {
      if (!child.stdin.write(rgb.data)) await new Promise((res) => child.stdin.once("drain", res));
      frames++;
    }
  }
  child.stdin.end();
  await done;
  return { frames, probe: probe(out) };
};
