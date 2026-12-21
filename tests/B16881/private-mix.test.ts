import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "../../src/core/config";
import { makeWorldTake, worldAt, type WorldTake } from "../../src/capture/worldtake";
import { readTheList } from "../../src/sound/testing/listread";
import type { Acceptance } from "../../src/sound/wordless";
import { actFileOf } from "../../src/faces/acts";
// @ts-expect-error command modules
import { mixTake, mixerInputOf, gainDbOf } from "../../tools/mix.mjs";
// @ts-expect-error command modules
import { levelOf, renderMix } from "../../tools/lib/mixer.mjs";

// No runtime argument to grant access. Default calls still go to the real
// registry. Observe the actual voice bus before its ordinary convolution.
const test = vi.hoisted(() => ({ selected: undefined as Acceptance[] | undefined, feeds: [] as Float32Array[] }));
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original<typeof import("../../src/sound/gesture-approval")>();
  return { ...real, allowedGestures: (...[list, accepted]: Parameters<typeof real.allowedGestures>) =>
    real.allowedGestures(list, accepted ?? test.selected) };
});
vi.mock("../../src/sound/room", async original => {
  const real = await original<typeof import("../../src/sound/room")>();
  return { ...real, roomFold: (...args: Parameters<typeof real.roomFold>) => {
    test.feeds.push(Float32Array.from(args[0]));
    return real.roomFold(...args);
  } };
});
afterEach(() => { test.selected = undefined; test.feeds.length = 0; });

const id = "F1.43", cut = "a1a72476aacf0821550421b02c8e50790b9b0011847bf09961dbb5f39513cf74";
const grant: Acceptance = { id, man: "Donnie", role: "wordless", cut };
const flat = (events: unknown[]) => ({ format: "vr-poker-take", clock: { tickHz: 60 }, ticks: 70, events });
const fake = { tick: 1, id, kind: "line", key: "gesture:Donnie", source: "Donnie.mouth" };
const pcm = (m: { left: Float32Array; right: Float32Array }) =>
  createHash("sha256").update(m.left).update(m.right).digest("hex");
const hash = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const legacy = flat([{ id: "F1.03", key: "line:Sal", kind: "line", tick: 1 },
  { id: "F1.03", key: "line:Sal", kind: "line", tick: 44, action: "stop" }]);

it("a flat log has no authority; similar ordinary identifiers are not a prefix blacklist", () => {
  const m = mixTake(flat([fake, { ...fake, key: null }, { ...fake, key: null, id: id + "." + cut },
    { ...fake, id: "F1.03" }, { ...fake, id: "F1.030", key: null }]), config, { reverb: false });
  expect(m.stats.events).toBe(1);
  expect(Object.keys(m.missing)).toEqual(["line|F1.030|0"]);
});

describe.skipIf(!process.env.B16881_ROOT)("pinned private stage (offline only)", () => {
  let base: string, take: WorldTake;
  const start = 1312 * 800, stop = 1324 * 800;
  const run = (shipped: boolean, reverb: boolean, t = take, root = base) => {
    test.feeds.length = 0;
    return mixTake(t, config, { base: root, reverb, shipped });
  };
  beforeAll(async () => {
    base = realpathSync(process.env.B16881_ROOT!);
    expect(base.startsWith(realpathSync("out/work") + "/")).toBe(true);
    const receipt = join(base, "receipt.json");
    expect(hash(receipt)).toBe("a73228d5d1e6109c0f36112b593794d7e7b04a1a79eca411111fc53e6f804ed1");
    const r = JSON.parse(readFileSync(receipt, "utf8"));
    expect(r.proposal).toEqual(grant);
    for (const [path, digest] of Object.entries(r.output)) expect(hash(join(base, path))).toBe(digest);
    expect(hash(join(base, "public/audio/opus/voice/B1.11.ogg"))).toBe("6a868629ed353c6a109db515b8a9f792b3da0501dcf05889e20fd451f65f49e5");
    expect(hash(join(base, "audio/voice/cuts/B1.11.wav"))).toBe("b0f2fc872f1ad0328d7698a1bb2fd9f866035ac1768e21e2f8bf2ad5c3ea2399");
    await readTheList();
    take = makeWorldTake({ preset: "night.later", autoplay: false, seed: 3, ticks: 1380, script: [
      { tick: 290, moves: [{ do: "push_stacks", stacks: 1 }] },
      { tick: 1312, moves: [{ do: "push_stacks", stacks: 2 }] },
    ] });
    const w = worldAt(take, 1313);
    expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "move", seat: "You", move: "raise", raisedWhose: "Donnie" }));
    expect(w.men.Donnie.witness).toEqual({ id, since: 1313 });
    expect(worldAt(take, 1325).talk.started).toContainEqual(expect.objectContaining({ lineId: "B1.11", startTick: 1324 }));
    expect(take.sound.some(r => r.id === id)).toBe(false);
  }, 30000);

  // Baseline PCM hashes recorded on e6cb947 before any mixer edits.
  it.each([
    { shipped: true, dry: "62368565cea8e7b05db1a80776e3b77f5e0fecd0cdf2381cbf6ca19b072b0a44",
      wet: "cb410054e0db4225a77a27582d5377cb93da46a2dcdf593b44f28830f63c5ace",
      old: "567179a7da938f3a273c2f4720bf1d0abf444751eaa5167bd1b747bc1638b4e5" },
    { shipped: false, dry: "599fbf60900fbe646c44fa29c8f8b5d5944245ea5ef987086eac2408f86d37de",
      wet: "06f7316d8c686ce2ca21d65169e4a3a434dc3fe04daa2b7b5a5cbd96e92d6831",
      old: "c73d9b4f624ec80c9f3b873f3a731c7b0fa50872d57ceecf495d5e07d984b0c2" },
  ])("real raise and reply, shipped=$shipped", ({ shipped, dry, wet, old }) => {
    const before = JSON.stringify(take.sound), previous = actFileOf(id);
    expect(pcm(run(shipped, false))).toBe(dry);
    const control = run(shipped, true);
    expect(pcm(control)).toBe(wet);
    expect(Object.keys(control.used)).toEqual(["line|B1.11|0"]);
    const speech = test.feeds[0];
    test.selected = [grant];
    expect(pcm(mixTake(legacy, config, { base, shipped, reverb: false }))).toBe(old);
    const result = run(shipped, true), combined = test.feeds[0];
    expect(result.played).toContainEqual(expect.objectContaining({ id, tick: 1312, seconds: .205, key: "gesture:Donnie" }));
    expect(result.played.find((r: { id: string }) => r.id === "B1.11")).toEqual(control.played[0]);
    const { samples, c } = mixerInputOf({ ...fake, take: 0 }, config, { base, shipped });
    const { gain } = levelOf("voice", c.listed, () => samples, config.mix, gainDbOf);
    let error = 0, after = 0;
    for (let i = 0; i < speech.length; i++) {
      const expected = i < start || i >= stop + 240 ? 0 :
        samples[i - start] * gain * Math.min(1, (i - start) / 240, (stop + 240 - i) / 240);
      const delta = combined[i] - speech[i];
      error = Math.max(error, Math.abs(delta - expected));
      if (i >= stop + 240) after = Math.max(after, Math.abs(delta));
    }
    expect(speech.some(x => x !== 0)).toBe(true);
    expect(error).toBeLessThan(2e-7);
    expect(after).toBe(0);
    expect(actFileOf(id)).toBe(previous);
    expect(JSON.stringify(take.sound)).toBe(before);
    const combinedDry = run(shipped, false);
    expect(pcm(combinedDry)).not.toBe(dry);
    const clip = mixTake(take, config, { base, shipped, reverb: false, fromTick: 1317, ticks: 30 });
    for (const side of ["left", "right"]) {
      // The normal cut edge is 480 samples. The rest must not restart.
      const inside = clip[side].slice(480, -480);
      expect(inside.some((x: number) => x !== 0)).toBe(true);
      expect(Buffer.compare(Buffer.from(inside.buffer),
        Buffer.from(combinedDry[side].slice(1317 * 800 + 480, 1347 * 800 - 480).buffer))).toBe(0);
    }
    console.log({ shipped, error, after, seconds: .205, defaultDry: dry, defaultRoom: wet, legacy: old });
  }, 60000);

  it("ends the private dry feed immediately when the seat closes; the shared room keeps its tail", () => {
    // Explicit boundary control on a copy, not evidence of a natural leave.
    test.selected = [grant];
    const t = { ...take, slices: { ...take.slices, ui: [...take.slices.ui.filter(([tick]) => tick < 1319),
      [1319, { ...worldAt(take, 1319).ui, screen: "page" }]] } } as WorldTake;
    const result = run(true, true, t), at = 1318 * 800, feed = test.feeds[0];
    expect(result.played).toContainEqual(expect.objectContaining({ id, seconds: .1 }));
    expect(feed.slice(start, at).some(x => x !== 0)).toBe(true);
    expect(feed.slice(at, stop).every(x => x === 0)).toBe(true);
    expect(result.left.slice(at, stop).some((x: number) => Math.abs(x) > 1e-5)).toBe(true);
  }, 30000);

  it("denies a foreign grant, first-seen act, absent face, changed source and copied private rows", () => {
    test.selected = [{ ...grant, man: "Sal" }];
    expect(run(true, false).used["line|F1.43|0"]).toBeUndefined();
    test.selected = [grant, grant];
    expect(run(true, false).used["line|F1.43|0"]).toBeUndefined();
    test.selected = [grant];
    const incomplete = { ...take, soundCount: take.soundCount.slice(0, -1) };
    expect(run(true, false, incomplete).used["line|F1.43|0"]).toBeUndefined();
    const contaminated = { ...take, sound: take.sound.map((r, i) =>
      i === 0 ? { ...r, ...fake, tick: 0, kind: "line" as const } : r) };
    expect(run(true, false, contaminated).used["line|F1.43|0"]).toBeUndefined();
    const first = worldAt(take, 1313);
    const short = { ...take, startTick: 1313, ticks: 8, sound: first.sound.events, soundCount: [[0, first.sound.events.length]],
      slices: Object.fromEntries(Object.keys(take.slices).map(s => [s, [[0, first[s as keyof WorldTake["slices"]]]]])) } as WorldTake;
    expect(run(true, false, short).used["line|F1.43|0"]).toBeUndefined();
    expect(mixTake(flat([fake]), config, { base, shipped: true }).stats.played).toBe(0);
    const temp = mkdtempSync(join(realpathSync("out/work"), "b16881-"));
    try {
      cpSync(base, temp, { recursive: true });
      const pulse = "public/faces/" + id + "." + cut + ".json";
      unlinkSync(join(temp, pulse));
      expect(run(true, false, take, temp).used["line|F1.43|0"]).toBeUndefined();
      cpSync(join(base, pulse), join(temp, pulse));
      const encoded = join(temp, "public/audio/opus/voice/" + id + "." + cut + ".ogg");
      const bytes = readFileSync(encoded);
      bytes[bytes.length - 1] ^= 1;
      writeFileSync(encoded, bytes);
      expect(run(true, false, take, temp).used["line|F1.43|0"]).toBeUndefined();
      cpSync(join(base, "public/audio/opus/voice/" + id + "." + cut + ".ogg"), encoded);
      cpSync(join(base, "audio/voice/cuts/B1.11.wav"), join(temp, "audio/voice/cuts/F1.43.wav"));
      for (const shipped of [true, false]) expect(run(shipped, false, take, temp).used["line|F1.43|0"]).toBeUndefined();
    } finally { rmSync(temp, { recursive: true, force: true }); }
  }, 60000);

  it.each([32, 64, 240])("ramps to EOF with %i private frames left (arithmetic check on cut samples only)", remaining => {
    const row = { ...fake, tick: 0, take: 0, loop: false, offsetTicks: 0, gain: 1, rate: 1, at: null };
    const samples = mixerInputOf(row, config, { base, shipped: true }).samples.slice(0, 9600 + remaining);
    const v = { row, startTick: 0, endTick: 12, releaseFrames: 240, fadeOutTicks: 0, changes: [{ tick: 0, at: null, gain: 1 }] };
    const m = renderMix({ events: [], gestures: [v], ticks: 20, tickHz: 60, mix: config.mix, reverb: false,
      load: () => samples, leastFadeSeconds: .05 });
    const scale = m.left[9599] / samples[9599];
    expect(Math.abs(scale)).toBeGreaterThan(0);
    for (let j = 0; j < remaining; j++) expect(m.left[9600 + j]).toBeCloseTo(samples[9600 + j] * scale * (1 - j / remaining), 6);
    expect(m.left.slice(9600 + remaining).every((x: number) => x === 0)).toBe(true);
  });
});
