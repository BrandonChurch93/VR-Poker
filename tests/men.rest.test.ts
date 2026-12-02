// THE MEN'S POINTS AT REST (the lead's ruling B205; src/scenes/sal/puppet/rest.ts): the others look at a man's
// pinned eye point where one is pinned, each line sounds from the pinned or rest mouth of its speaker, and
// neither changes with the built files being on the machine. Sal's pinned file is his scene's places.json;
// a MADE-UP file of the same shape shows that the file's two points are what is read.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { CHARACTERS, MEN, mouthsAtRest } from "../src/scenes/sal/puppet/api";
import { plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { PINNED, pinnedOf, seatedHead, soundPlaces, standInRest, type Pinned } from "../src/scenes/sal/puppet/rest";
import { lookPointOf } from "../src/scenes/sal/puppet/system";
import { placeOf } from "../src/sound";

// A made-up file of the pinned file's shape (src/scenes/sal/built/places.json): more fields than the two that are read, and numbers no man gives.
const MADE_UP_FILE = { about: "made up", eyes: [-0.011, 1.301, -0.61], mouth: [0.014, 1.193, -0.585], head: { centre: [0, 1.29, -0.76], radiusM: 0.11 }, grip: { L: [-0.2, 0.8, -0.5], R: [0.2, 0.8, -0.5] } };
const MADE_UP: Pinned = { Sal: pinnedOf(MADE_UP_FILE) };

const tidy = (p: readonly number[]): Vec3 => [Number(p[0]!.toFixed(4)), Number(p[1]!.toFixed(4)), Number(p[2]!.toFixed(4))];

/** A made-up night from tick 0: every look at a man and every line's row, as text. */
const nightOf = (ticks: number, seed = 2) => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const looks: string[] = [];
  const counts = { looksAtAMan: 0, looksAtSal: 0, wrongLooks: 0 };
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    const world = night.engine.world as World;
    for (const man of MEN) {
      const s = world.men[man];
      const at = s.lookAt;
      if (at !== "Sal" && at !== "Vince" && at !== "Donnie") continue;
      counts.looksAtAMan++;
      if (at === "Sal") counts.looksAtSal++;
      if (JSON.stringify(s.lookPoint) !== JSON.stringify(tidy(seatedHead(at)))) counts.wrongLooks++;
      if (s.lookSince === world.tick - 1) looks.push(`${world.tick - 1} ${man} at ${at} ${JSON.stringify(s.lookPoint)}`);
    }
  }
  const world = night.engine.world as World;
  const lines = world.sound.events.filter((e) => e.kind === "line" && e.action === "play");
  return { counts, looks, lines, world };
};

describe("the men's points at rest: where the others look and where a line sounds from (B205)", () => {
  it("with a pinned file the look point for Sal is the file's eye point, and Sal's mouth for the sound is the file's mouth; Vince and Donnie stay as they were", () => {
    expect(seatedHead("Sal", config, MADE_UP)).toEqual(MADE_UP_FILE.eyes);
    expect(soundPlaces(config, MADE_UP)["Sal.mouth"]).toEqual(MADE_UP_FILE.mouth);
    for (const man of ["Vince", "Donnie"] as const) {
      expect(seatedHead(man, config, MADE_UP)).toEqual(tidy(plainSeatedHead(man)));
      expect(seatedHead(man)).toEqual(tidy(plainSeatedHead(man)));
      expect(soundPlaces(config, MADE_UP)[`${man}.mouth`]).toEqual(mouthsAtRest()[`${man}.mouth`]);
    }
    // nothing of the file is handed out to be changed
    expect(seatedHead("Sal", config, MADE_UP)).not.toBe(MADE_UP.Sal!.eyes);
    expect(Object.keys(soundPlaces(config, MADE_UP)).sort()).toEqual(["Donnie.mouth", "Sal.mouth", "Vince.mouth"]);
  });

  it("the repository's own pinned points are Sal's scene's file, number for number; with no file Sal's would be the stand-in's own at rest", () => {
    const file = JSON.parse(readFileSync("src/scenes/sal/built/places.json", "utf8")) as { eyes: number[]; mouth: number[] };
    expect(Object.keys(PINNED)).toEqual(["Sal"]);
    expect(PINNED.Sal).toEqual({ eyes: file.eyes, mouth: file.mouth });
    expect(seatedHead("Sal")).toEqual(file.eyes);
    expect(soundPlaces()["Sal.mouth"]).toEqual(file.mouth);
    expect(seatedHead("Sal", config, {})).toEqual(standInRest("Sal").eyes);
    expect(soundPlaces(config, {})).toEqual(mouthsAtRest());
    const rest = standInRest("Sal");
    const apart = (a: readonly number[], b: readonly number[]) => Math.round(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000);
    console.log(`MEASURED Sal: pinned eye point ${JSON.stringify(file.eyes)}, pinned mouth ${JSON.stringify(file.mouth)}; the stand-in at rest: eye point ${JSON.stringify(rest.eyes)} (${apart(rest.eyes, file.eyes)} mm from the pinned), mouth ${JSON.stringify(rest.mouth)} (${apart(rest.mouth, file.mouth)} mm); the look at Vince ${JSON.stringify(seatedHead("Vince"))}, at Donnie ${JSON.stringify(seatedHead("Donnie"))}`);
  });

  it("the look point a man is given for Sal is that point, whoever looks", () => {
    const world = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true }).engine.world as World;
    for (const man of ["Vince", "Donnie"] as const) expect(lookPointOf("Sal", CHARACTERS[man], world.men[man], world, { config })).toEqual(seatedHead("Sal"));
  });

  it("in a night every look at a man goes to his point, and every line's `at` is the pinned or rest mouth of its speaker", () => {
    const n = nightOf(20000);
    const mouths = soundPlaces();
    let wrongLines = 0;
    const speakers = new Set<string>();
    for (const e of n.lines) {
      speakers.add(String(e.source));
      if (!e.source || JSON.stringify(e.at) !== JSON.stringify(mouths[e.source])) wrongLines++;
    }
    console.log(`MEASURED a made-up night, seed 2, 20000 ticks: ${n.counts.looksAtAMan} man-ticks of a look at a man (${n.counts.looksAtSal} at Sal), ${n.counts.wrongLooks} not at his point; ${n.lines.length} lines, ${wrongLines} not at the speaker's mouth; mouths ${JSON.stringify(mouths)}`);
    expect(n.counts.looksAtSal).toBeGreaterThan(0);
    expect(n.counts.wrongLooks).toBe(0);
    expect(n.lines.length).toBeGreaterThan(50);
    expect([...speakers].sort()).toEqual(["Donnie.mouth", "Sal.mouth", "Vince.mouth"]);
    expect(wrongLines).toBe(0);
    // and the sound's own reader of a place gives the same, with no world asked
    for (const man of MEN) expect(placeOf(`${man}.mouth`, n.world, config)).toEqual(mouths[`${man}.mouth`]);
  }, 120_000);

  it("the numbers are the same with and without the built files on the machine", () => {
    // The built Sal's four files are looked for by their paths from the working folder (public/assets/men/).
    // The same night is played from a folder that has four files of those names and from the repository's own.
    const home = process.cwd();
    const without = nightOf(4000);
    const withFiles = mkdtempSync(join(tmpdir(), "vr-poker-built-"));
    let there;
    try {
      mkdirSync(join(withFiles, "public/assets/men"), { recursive: true });
      for (const f of ["sal-body.film.glb", "sal-body.rough.glb", "sal-head.film.glb", "sal-head.rough.glb"]) writeFileSync(join(withFiles, "public/assets/men", f), "made up");
      process.chdir(withFiles);
      there = nightOf(4000);
    } finally {
      process.chdir(home);
      rmSync(withFiles, { recursive: true, force: true });
    }
    expect(there.looks.length).toBeGreaterThan(0);
    expect(there.looks).toEqual(without.looks);
    expect(there.lines.length).toBeGreaterThan(0);
    expect(JSON.stringify(there.lines)).toBe(JSON.stringify(without.lines));
    console.log(`MEASURED 4000 ticks, seed 2, with four made-up files at public/assets/men/ of the working folder and without: ${there.looks.length} looks at a man and ${there.lines.length} lines, the same text both times`);
    // And by the source: the points read no disk, no address and nothing of the built man's folder but a pinned file of numbers.
    const source = readFileSync("src/scenes/sal/puppet/rest.ts", "utf8");
    const imports = [...source.matchAll(/^import .* from "(.*)";$/gm)].map((m) => m[1]!);
    for (const from of imports) {
      expect(from.startsWith("node:"), from).toBe(false);
      if (from.includes("built")) expect(from.endsWith(".json"), from).toBe(true);
    }
    expect(source).not.toMatch(/fetch\(|existsSync|readFileSync|import\(/);
  }, 120_000);
});
