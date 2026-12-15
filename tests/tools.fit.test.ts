// tools/fit.mjs: a clip over repo.maxFileMb is made again under it, with the same frames and the same sound.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { fitPlan, FLOOR_KBPS } from "../tools/lib/fitplan.mjs";
// @ts-expect-error a plain module of the tools
import { fitFile } from "../tools/fit.mjs";
// @ts-expect-error a plain module of the tools
import { probe } from "../tools/lib/cli.mjs";

describe("the plan of a fit", () => {
  it("leaves alone a file under the limit", () => {
    expect(fitPlan({ bytes: 40e6, seconds: 114, audioBytes: 2e6, limitBytes: 50e6 }).needed).toBe(false);
    expect(fitPlan({ bytes: 50e6, seconds: 114, audioBytes: 2e6, limitBytes: 50e6 }).needed).toBe(false);
  });
  it("gives the picture what the limit leaves after the sound and the headroom", () => {
    const p = fitPlan({ bytes: 74e6, seconds: 114, audioBytes: 2e6, limitBytes: 50e6, headroom: 0.04 });
    expect(p.needed).toBe(true);
    expect(p.budgetBytes).toBe(48e6);
    // (48,000,000 - 2,000,000) bytes over 114 s
    expect(p.videoKbps).toBe(Math.floor((46e6 * 8) / 114 / 1000));
    expect((p.videoKbps * 1000 * 114) / 8 + 2e6).toBeLessThanOrEqual(48e6);
  });
  it("refuses a limit that leaves the picture under the floor", () => {
    expect(() => fitPlan({ bytes: 74e6, seconds: 3600, audioBytes: 2e6, limitBytes: 50e6 })).toThrow(/under the floor/);
    expect(FLOOR_KBPS).toBeGreaterThan(0);
  });
  it("refuses numbers that are no file", () => {
    expect(() => fitPlan({ bytes: 0, seconds: 10, limitBytes: 1 })).toThrow();
    expect(() => fitPlan({ bytes: 10, seconds: 0, limitBytes: 1 })).toThrow();
  });
});

describe("a clip made to fit", () => {
  const dir = mkdtempSync(join(tmpdir(), "vrpoker-fit-test-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const clip = join(dir, "noisy.mp4");
  // Four seconds of noise with a tone: a picture x264 cannot make small at a fixed quality.
  execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-y", "-f", "lavfi", "-i", "testsrc2=size=320x180:rate=30,noise=alls=40:allf=t", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000", "-t", "4", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", "-bf", "0", "-c:a", "aac", "-b:a", "96k", clip]);

  it("comes out under the limit with every frame and the same sound, and a record beside it", async () => {
    const bytes = statSync(clip).size;
    const limitMb = 0.4;
    expect(bytes).toBeGreaterThan(limitMb * 1e6);
    const out = join(dir, "fitted.mp4");
    const r = await fitFile({ from: clip, out, maxMb: limitMb });
    expect(r.fitted).toBe(true);
    expect(statSync(out).size).toBeLessThanOrEqual(limitMb * 1e6);
    const before = probe(clip);
    const after = probe(out);
    expect(after.video.frames).toBe(before.video.frames);
    expect(after.video.frames).toBe(120);
    expect(after.video.fps).toBe(30);
    expect([after.video.width, after.video.height]).toEqual([320, 180]);
    expect(after.audio.codec).toBe("aac");
    const record = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
    expect(record.what).toBe("fit");
    expect(record.soundCopied).toBe(true);
    expect(record.fromBytes).toBe(bytes);
    expect(record.frames).toBe(120);
  }, 120000);
  it("leaves a clip under the limit alone and makes nothing", async () => {
    const out = join(dir, "untouched.mp4");
    const r = await fitFile({ from: clip, out, maxMb: 50 });
    expect(r.fitted).toBe(false);
    expect(existsSync(out)).toBe(false);
  });
});
