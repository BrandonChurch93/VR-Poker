import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error The recorder is plain ESM.
import { chunksOf, muxClip } from "../tools/clip.mjs";
// @ts-expect-error The packet checker is plain ESM.
import { checkMedia } from "../tools/lib/clip-chunks.mjs";
// @ts-expect-error The mixer is plain ESM.
import { RATE } from "../tools/lib/mixer.mjs";

const fps = 30;
const contract = { binding: { width: 32, height: 32 }, plan: { fps } };

describe("recorder MP4 edit clock", () => {
  it.each([113, 5010])("keeps all video and AAC packets on time for %i frames", frames => {
    const base = join(process.cwd(), "out", "work");
    mkdirSync(base, { recursive: true });
    const dir = mkdtempSync(join(base, "clip-clock-"));
    const ff = (...args: string[]) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", ...args], { cwd: dir });
    try {
      // Reuse a single dummy half-second chunk plus the short slice's tail.
      const chunks: { count: number }[] = chunksOf(0, frames, 15);
      for (const count of new Set(chunks.map(c => c.count))) {
        ff("-f", "lavfi", "-i", "color=black:s=32x32:r=30", "-frames:v", String(count),
          "-c:v", "libx264", "-bf", "0", "-pix_fmt", "yuv420p", "-an", "-video_track_timescale", "15360", count + ".mp4");
      }
      writeFileSync(join(dir, "list"), chunks.map(c => "file '" + c.count + ".mp4'\n").join(""));
      const samples = frames * RATE / fps;
      const make = (n: number, name: string) => {
        ff("-f", "lavfi", "-i", "anullsrc=r=" + RATE + ":cl=stereo", "-af", "atrim=end_sample=" + n, name + ".wav");
        muxClip(dir, "list", name + ".wav", name + ".mp4");
        return join(dir, name + ".mp4");
      };
      // Checks the edit duration, zero start, priming, every PTS/DTS and
      // packet duration (including the partial last AAC packet), and count.
      checkMedia(make(samples, "exact"), contract, frames, true);
      if (frames === 113) {
        expect(() => checkMedia(make(samples - 32, "short"), contract, frames, true)).toThrow(/wrong audio clock/);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
