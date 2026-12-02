// kit/addenda/005, road A (the lead's Decision B14): the first set's probe is decoded before the
// first sound is needed; if that fails, the second set's probe, and the second set is loaded in its
// place; if both fail the page takes the failed start, and no game runs without its sound and
// without a word about it. Which set was loaded shows in the stats line. The decoder is made up, and
// a test takes a format out of it to make the decode fail.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type FrameInfo } from "../src/core/world";
import { createSound, NoSoundError, SOUND_IS_SHIPPED } from "../src/sound/index";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite, type SiteOptions } from "../src/sound/testing/night";

const page = (decodes: string[], options: SiteOptions = {}, shipped = true) => {
  const site = madeUpSite(options);
  const audio = new FakeAudio();
  audio.decodes.clear();
  for (const d of decodes) audio.decodes.add(d);
  const said: string[] = [];
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: (t) => said.push(t) }, { shipped });
  return { site, audio, said, sound };
};
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const startNight = (sound: ReturnType<typeof createSound>, mode: "live" | "autopilot" | "capture" = "live") => {
  const world = emptyWorld(config, 1987, mode);
  sound.system.init(world, ctxOf(1987));
  return world;
};

describe("the start of the sound (addendum 005)", () => {
  it("loads the first set where its probe decodes, and asks for nothing of the second", async () => {
    const { site, sound } = page(["opus", "mp3"]);
    const start = await sound.prepare();
    await sound.parts().loader?.idle();
    expect(start.state).toBe("ready");
    expect(start.set).toBe("first");
    expect(start.probes).toEqual([{ set: "first", url: "audio/opus/probe.ogg", result: "decoded" }]);
    expect(sound.mustFail(start)).toBe(false);
    expect(site.asked.some((u) => u.startsWith("audio/mp3/"))).toBe(false);
    expect(sound.isLineLoaded("A1.01")).toBe(true);
    expect(sound.statsLine()).toContain("the first set (ogg");
  });
  it("with the first decode made to fail, loads the second set in its place", async () => {
    const { site, sound } = page(["mp3"]);
    const start = await sound.prepare();
    await sound.parts().loader?.idle();
    expect(start.state).toBe("ready");
    expect(start.set).toBe("second");
    expect(start.probes).toEqual([
      { set: "first", url: "audio/opus/probe.ogg", result: "not decoded" },
      { set: "second", url: "audio/mp3/probe.mp3", result: "decoded" },
    ]);
    expect(sound.mustFail(start)).toBe(false);
    // The first probe was tried first; after it, every file asked for is of the second set.
    expect(site.asked.slice(0, 3)).toEqual(["audio/manifest.json", "audio/opus/probe.ogg", "audio/mp3/probe.mp3"]);
    expect(site.asked.slice(3).length).toBeGreaterThan(5);
    expect(site.asked.slice(3).every((u) => u.startsWith("audio/mp3/") && u.endsWith(".mp3"))).toBe(true);
    const loader = sound.parts().loader;
    expect(loader?.stats().missing).toBe(0);
    expect(loader?.stats().undecodable).toBe(0);
    expect(sound.isLineLoaded("A1.01")).toBe(true);
    expect((loader?.buffer("A1.01") as unknown as { format: string }).format).toBe("mp3");
    // Which set was loaded shows in the line for ?stats=1 and ?mode=probe.
    expect(sound.statsLine()).toContain("the second set (mp3");
    // The game runs, with its sound.
    expect(() => startNight(sound)).not.toThrow();
    expect(sound.sitDown()).toBe(true);
    await settle();
    expect(sound.parts().audio?.state).toBe("running");
  });
  it("with both decodes made to fail, takes the failed start: no game runs, and it says why", async () => {
    const { site, audio, sound, said } = page([]);
    const start = await sound.prepare();
    await settle();
    expect(start.state).toBe("cannot-decode");
    expect(start.set).toBeNull();
    expect(start.probes.map((p) => p.result)).toEqual(["not decoded", "not decoded"]);
    expect(sound.mustFail(start)).toBe(true);
    // Not one file of the game was fetched.
    expect(site.asked).toEqual(["audio/manifest.json", "audio/opus/probe.ogg", "audio/mp3/probe.mp3"]);
    // The press does nothing, and no night starts in live play or in autopilot.
    expect(sound.sitDown()).toBe(false);
    await settle();
    expect(audio.state).toBe("suspended");
    expect(audio.resumes).toBe(0);
    expect(() => startNight(sound, "live")).toThrow(NoSoundError);
    expect(() => startNight(sound, "autopilot")).toThrow(NoSoundError);
    expect(sound.parts().player).toBeNull();
    // A word about it: once in the console, and in the stats line.
    expect(said.filter((t) => t.includes("cannot decode")).length).toBe(1);
    expect(sound.statsLine()).toContain("sound: NONE (cannot-decode)");
    expect(sound.statsLine()).toContain("audio/opus/probe.ogg not decoded");
    expect(sound.statsLine()).toContain("audio/mp3/probe.mp3 not decoded");
  });
  it("takes the failed start where the browser gives no audio context at all", async () => {
    const site = madeUpSite();
    const sound = createSound({ makeAudio: () => null, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    const start = await sound.prepare();
    expect(start.state).toBe("cannot-decode");
    expect(sound.mustFail()).toBe(true);
    expect(sound.sitDown()).toBe(false);
    expect(() => startNight(sound)).toThrow(NoSoundError);
    expect(site.asked).toEqual([]);
  });
  it("falls to the second set where the first set's probe is not on the site", async () => {
    const { sound } = page(["opus", "mp3"], { without: ["audio/opus/probe.ogg"] });
    const start = await sound.prepare();
    expect(start.set).toBe("second");
    expect(start.probes[0].result).toBe("not on the site");
  });
  it("answers the same when asked twice, and decodes each probe once", async () => {
    const { site, sound } = page(["mp3"]);
    const [a, b] = await Promise.all([sound.prepare(), sound.prepare()]);
    expect(b).toBe(a);
    expect(site.asked.filter((u) => u.includes("probe")).length).toBe(2);
  });
  it("lets a capture run in a browser that decodes nothing: nothing plays in a capture", async () => {
    const { sound } = page([]);
    await sound.prepare();
    const world = startNight(sound, "capture");
    expect(world.sound.events.length).toBeGreaterThan(0);
  });
});

describe("a site with no sound on it", () => {
  it("is a failed start once the sound has shipped: a fault of the build never reaches a player", async () => {
    for (const options of [{ noList: true }, { without: ["audio/opus/probe.ogg", "audio/mp3/probe.mp3"] }]) {
      const { sound } = page(["opus", "mp3"], options, true);
      const start = await sound.prepare();
      expect(start.state).toBe("nothing-shipped");
      expect(sound.mustFail(start)).toBe(true);
      expect(sound.sitDown()).toBe(false);
      expect(() => startNight(sound)).toThrow(NoSoundError);
      expect(sound.statsLine()).toContain("sound: NONE (nothing-shipped)");
    }
  });
  it("runs silent and says so until the sound has shipped", async () => {
    const { sound, said } = page(["opus", "mp3"], { noList: true }, false);
    const start = await sound.prepare();
    expect(start.state).toBe("nothing-shipped");
    expect(sound.mustFail(start)).toBe(false);
    expect(sound.sitDown()).toBe(true);
    const world = startNight(sound);
    expect(() => sound.system.draw?.(world, live)).not.toThrow();
    expect(said.length).toBe(1);
    expect(sound.statsLine()).toContain("the game runs silent");
  });
  it("has its switch set as the repo stands: SOUND_IS_SHIPPED is true exactly when public/audio/manifest.json is there", () => {
    // The lead, Dec 2, 2026, 1:07 AM MT: from the commit that puts the list on main, a site without
    // it is a failed start. That commit sets SOUND_IS_SHIPPED in src/sound/tuning.ts to true.
    const there = fs.existsSync(path.resolve(__dirname, "../public/audio/manifest.json"));
    expect(SOUND_IS_SHIPPED).toBe(there);
  });
});

describe("before the page has asked", () => {
  it("says so in the stats line, and nothing was made or fetched", () => {
    const { site, sound } = page(["opus"]);
    expect(sound.statsLine()).toBe("sound: not started");
    expect(sound.parts().audio).toBeNull();
    expect(site.asked).toEqual([]);
    expect(sound.mustFail()).toBe(true);
  });
});
