// The join of a picture drawn in parts (tools/joinparts.mjs, the lead's B8440): the plan, the comparison of the
// frames two parts both hold, and the one sound laid whole. The pictures here are made by ffmpeg (a moving test
// pattern, coded as the clip tool codes a chunk): nothing of the game is drawn.
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error plain JavaScript helper of the tools
import { JOIN, joinPlanOf, sameMakeFaults, pictureDiff, overlapFaultsOf, soundHolesOf } from "../tools/lib/joinparts-plan.mjs";
// @ts-expect-error plain JavaScript tool
import { joinParts } from "../tools/joinparts.mjs";
// @ts-expect-error plain JavaScript helper of the tools
import { diskFaultOf, needDisk, MEMORY_TREE } from "../tools/lib/cli.mjs";
// @ts-expect-error plain JavaScript helper of the tools
import { RATE } from "../tools/lib/mixer.mjs";

describe("the plan of a join", () => {
  it("keeps each part's own frames and counts what runs into the next", () => {
    const plan = joinPlanOf({ cuts: [0, 1050, 2100, 3150], frames: 4170, has: [1053, 1053, 1053, 1020] });
    expect(plan.faults).toEqual([]);
    expect(plan.rows.map((r: { from: number; keep: number; overlap: number; last: boolean }) => [r.from, r.keep, r.overlap, r.last])).toEqual([[0, 1050, 3, false], [1050, 1050, 3, false], [2100, 1050, 3, false], [3150, 1020, 0, true]]);
    expect(plan.rows.reduce((n: number, r: { keep: number }) => n + r.keep, 0)).toBe(4170);
  });

  it("names a part too short, a part with too few frames to compare, and a last part too long", () => {
    expect(joinPlanOf({ cuts: [0, 30], frames: 60, has: [29, 30] }).faults).toEqual(["part 1 holds 29 frames, where frames 0 to 29 are 30"]);
    expect(joinPlanOf({ cuts: [0, 30], frames: 60, has: [31, 30] }).faults).toEqual([`part 1 runs 1 frames into part 2, where at least ${JOIN.minOverlap} are compared before they are dropped`]);
    expect(joinPlanOf({ cuts: [0, 30], frames: 60, has: [33, 31] }).faults).toEqual(["the last part holds 31 frames, where the whole ends after 30 of them"]);
    expect(joinPlanOf({ cuts: [5, 30], frames: 60, has: [33, 30] }).faults[0]).toBe("the first part begins at frame 0");
    expect(joinPlanOf({ cuts: [0, 30], frames: 60, has: [33] }).faults[0]).toBe("2 cuts and 1 parts");
  });

  it("asks the same coding of every part", () => {
    const v = { codec: "h264", width: 1280, height: 720, pixFmt: "yuv420p", fps: 30 };
    expect(sameMakeFaults([v, { ...v }])).toEqual([]);
    expect(sameMakeFaults([v, { ...v, width: 1920, height: 1080 }])).toEqual(["part 2 is h264 1920x1080 yuv420p 30, part 1 is h264 1280x720 yuv420p 30"]);
    expect(sameMakeFaults([v, null])).toEqual(["part 2 has no picture"]);
  });

  it("measures two pictures and finds a part begun a frame late", () => {
    const a = Uint8Array.from([10, 20, 30, 40]);
    expect(pictureDiff(a, a)).toMatchObject({ same: true, most: 0, mean: 0 });
    expect(pictureDiff(a, Uint8Array.from([10, 20, 30, 44]))).toMatchObject({ same: false, most: 4, mean: 1 });
    const d = (psnrDb: number) => ({ psnrDb, mean: 0, most: 0, same: false });
    expect(overlapFaultsOf(30, [[d(60), d(25)], [d(25), d(58)]])).toEqual([]);
    expect(overlapFaultsOf(30, [[d(25), d(22)], [d(60), d(25)]])).toEqual([
      `cut 30: frame 30 reads 25.0 dB between the two parts, under ${JOIN.minPsnrDb}`,
      `cut 30: frame 31 reads 25.0 dB between the two parts, under ${JOIN.minPsnrDb}`,
      "cut 30: frame 31 of the earlier part is nearer to frame 30 of the later (60.0 dB) than to its own (25.0 dB)",
    ]);
  });

  it("finds a hole in the sound: silence in the clip where the mix sounds", () => {
    const tone = Float32Array.from({ length: 4800 }, (_, i) => 0.25 * Math.sin((2 * Math.PI * 440 * i) / 48000));
    const holed = Float32Array.from(tone);
    holed.fill(0, 960, 1920);
    expect(soundHolesOf(tone, tone, 48000)).toEqual([]);
    expect(soundHolesOf(tone, holed, 48000)).toEqual([0.02, 0.03]);
    expect(soundHolesOf(new Float32Array(4800), new Float32Array(4800), 48000)).toEqual([]);
  });
});

describe("the join of made parts", () => {
  let dir = "";
  const fps = 30;
  // A moving pattern, frames `from` to `to`, coded as the clip tool codes a chunk.
  const part = (name: string, from: number, to: number) => {
    const file = join(dir, name);
    execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-y", "-f", "lavfi", "-i", `testsrc2=size=320x180:rate=${fps}`, "-vf", `trim=start_frame=${from}:end_frame=${to},setpts=PTS-STARTPTS`, "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-bf", "0", "-g", String(fps), "-r", String(fps), "-video_track_timescale", String(fps * 512), "-an", file]);
    return file;
  };
  const tone = (frames: number) => {
    const n = (frames * RATE) / fps;
    const left = Float32Array.from({ length: n }, (_, i) => 0.2 * Math.sin((2 * Math.PI * 330 * i) / RATE));
    return { left, right: Float32Array.from(left) };
  };
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "joinparts-"));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("joins two parts at the cut: the shared frames read the same, the count is whole, one sound with no hole", () => {
    const a = part("a.mp4", 0, 33);
    const b = part("b.mp4", 30, 60);
    const out = join(dir, "whole.mp4");
    const r = joinParts({ parts: [a, b], cuts: [0, 30], frames: 60, sound: tone(60), out, work: join(dir, "w1"), peakMaxDb: -1 });
    expect(r.faults).toEqual([]);
    expect(r.cuts).toHaveLength(1);
    expect(r.cuts[0]).toMatchObject({ cut: 30, compared: 3 });
    for (const f of r.cuts[0].frames) expect(typeof f.psnrDb === "string" || f.psnrDb >= JOIN.minPsnrDb).toBe(true);
    expect(r.made).toMatchObject({ frames: 60, width: 320, height: 180, fps: 30 });
    expect(r.sound).toMatchObject({ holes: 0, parts: 1, seconds: 2 });
    expect(existsSync(out)).toBe(true);
  }, 60_000);

  it("refuses a part begun a frame late, and leaves no clip", () => {
    const a = part("a2.mp4", 0, 33);
    const late = part("late.mp4", 31, 61);
    const out = join(dir, "bad.mp4");
    const r = joinParts({ parts: [a, late], cuts: [0, 30], frames: 60, sound: tone(60), out, work: join(dir, "w2"), peakMaxDb: null });
    expect(r.faults.length).toBeGreaterThan(0);
    expect(r.faults.some((f: string) => f.includes("nearer to frame") || f.includes(`under ${JOIN.minPsnrDb}`))).toBe(true);
    expect(existsSync(out)).toBe(false);
  }, 60_000);

  it("refuses a part with nothing to compare", () => {
    const a = part("a3.mp4", 0, 30);
    const b = part("b3.mp4", 30, 60);
    const r = joinParts({ parts: [a, b], cuts: [0, 30], frames: 60, out: join(dir, "none.mp4"), work: join(dir, "w3") });
    expect(r.faults).toEqual([`part 1 runs 0 frames into part 2, where at least ${JOIN.minOverlap} are compared before they are dropped`]);
  }, 60_000);
});

describe("the room left for a capture, with a tree in memory (B8451)", () => {
  it("a tree on a disk is measured on its own disk, whatever is named", () => {
    expect(diskFaultOf({ floorGb: 5, treeFreeGb: 5.2 })).toBeNull();
    expect(diskFaultOf({ floorGb: 5, treeFreeGb: 4.9 })).toBe("Only 4.9 GB of disk is free; work.freeDiskGb asks for 5.");
    expect(diskFaultOf({ floorGb: 5, treeFreeGb: 4.9, treeInMemory: false, floorAt: "/", floorAtFreeGb: 50 })).toBe("Only 4.9 GB of disk is free; work.freeDiskGb asks for 5.");
  });

  it("a tree in memory with no disk named is refused under the same floor", () => {
    expect(diskFaultOf({ floorGb: 5, treeFreeGb: 3.9, treeInMemory: true })).toBe("Only 3.9 GB of disk is free; work.freeDiskGb asks for 5.");
  });

  it("a tree in memory keeps the named disk's floor unchanged, and the stop rule of the memory it stands in", () => {
    const at = { floorGb: 5, treeInMemory: true, floorAt: "/" };
    expect(diskFaultOf({ ...at, treeFreeGb: 3.9, floorAtFreeGb: 5.11, memAvailableMb: 6000 })).toBeNull();
    expect(diskFaultOf({ ...at, treeFreeGb: 3.9, floorAtFreeGb: 4.99, memAvailableMb: 6000 })).toBe("Only 5.0 GB is free on the disk of /; work.freeDiskGb asks for 5.");
    expect(diskFaultOf({ ...at, treeFreeGb: 0.9, floorAtFreeGb: 5.11, memAvailableMb: 6000 })).toBe(`The tree stands in memory with 922 MB free there; a run stops under ${MEMORY_TREE.stopMb} MB.`);
    expect(diskFaultOf({ ...at, treeFreeGb: 3.9, floorAtFreeGb: 5.11, memAvailableMb: 800 })).toBe(`800 MB of memory is free; a run stops under ${MEMORY_TREE.stopMb} MB.`);
  });

  it("on this machine's disk the named folder changes nothing", () => {
    const before = process.env[MEMORY_TREE.env];
    let plain: unknown;
    let named: unknown;
    const read = () => {
      try {
        return Math.round(needDisk({ work: { freeDiskGb: 0 } }) * 8);
      } catch (e) {
        return String(e);
      }
    };
    try {
      delete process.env[MEMORY_TREE.env];
      plain = read();
      process.env[MEMORY_TREE.env] = "/dev/shm";
      named = read();
    } finally {
      if (before === undefined) delete process.env[MEMORY_TREE.env];
      else process.env[MEMORY_TREE.env] = before;
    }
    expect(named).toBe(plain);
  });
});
