// A PEANUT ON A MAN'S HEAD (the manager's call M60; the lead's ruling B267; src/sound/peanut.ts).
// The manager's words: "On a head with hair a peanut sounds as it does on a jacket: the row
// peanut.leather, its piece drawn as that row's pieces are drawn, played at the head's place 6 dB
// under the row's level (a starting number). No row, word or sound is added, and nothing is bought."
// These tests say what row is written. Nobody here can hear, and none of them says how it sounds.
import { describe, expect, it } from "vitest";
import raw from "../config/showcase.json";
import { config } from "../src/core/config";
import { emptyWorld, type Mode, type Vec3 } from "../src/core/world";
import soundsRaw from "../sound/sounds.json";
import { PEANUT_ON_HAIR, PEANUT_ON_SCALP, peanutOnHead, SOUND, sounding } from "../src/sound/index";
import { peanutOnHairUnderDb } from "../src/sound/levels";
import { ctxOf } from "../src/sound/testing/night";
// @ts-expect-error a plain script of node, with no types of its own
import { playedTable, readTree, WAITING } from "../src/sound/testing/played.mjs";

const AT: Vec3 = [0.31, 1.27, -0.84];
const dbOf = (a: number, b: number) => 20 * Math.log10(a / b);
const fresh = (seed: number, mode: Mode = "capture") => ({ world: emptyWorld(config, seed, mode), ctx: ctxOf(seed) });

describe("the number (config mix.peanutOnHairDb)", () => {
  it("is -6, and the mix block's note names M60 and calls it a starting number", () => {
    expect(config.mix.peanutOnHairDb).toBe(-6);
    expect(raw.mix.note).toContain("peanutOnHairDb");
    expect(raw.mix.note).toContain("M60");
    expect(raw.mix.note).toContain("a starting number");
  });
  it("is read as decibels UNDER the row's level, and never lifts a row", () => {
    expect(peanutOnHairUnderDb(config.mix)).toBe(6);
    expect(peanutOnHairUnderDb({ peanutOnHairDb: -3 })).toBe(3);
    expect(peanutOnHairUnderDb({ peanutOnHairDb: 4 })).toBe(0);
    expect(peanutOnHairUnderDb({ peanutOnHairDb: Number.NaN })).toBe(0);
    expect(peanutOnHairUnderDb({})).toBe(0);
    expect(peanutOnHairUnderDb(undefined)).toBe(0);
  });
});

describe("peanutOnHead: no row, word or sound is added", () => {
  it("the two rows it writes are rows of the list, and the list has no row for a peanut on hair", () => {
    expect(PEANUT_ON_SCALP).toBe("peanut.head");
    expect(PEANUT_ON_HAIR).toBe("peanut.leather");
    expect(SOUND.has(PEANUT_ON_SCALP)).toBe(true);
    expect(SOUND.has(PEANUT_ON_HAIR)).toBe(true);
    const peanuts = (soundsRaw as { sounds: { id: string }[] }).sounds.map((r) => r.id).filter((id) => id.startsWith("peanut."));
    expect(peanuts.some((id) => /hair/.test(id))).toBe(false);
  });
});

describe("peanutOnHead on bare scalp", () => {
  it("writes the row peanut.head at the point of the hit, as `sounding` would", () => {
    for (const man of ["Sal", "Vince", "Donnie"]) {
      const a = fresh(11);
      const b = fresh(11);
      const row = peanutOnHead(a.world, a.ctx, { man, at: AT, hair: false, force: 0.7 });
      const plain = sounding(b.world, b.ctx, { id: "peanut.head", at: AT, force: 0.7 });
      expect(row?.id).toBe("peanut.head");
      expect(row?.at).toEqual(AT);
      expect(JSON.stringify(a.world.sound.events)).toBe(JSON.stringify(b.world.sound.events));
      expect(plain).not.toBeNull();
    }
  });
});

describe("peanutOnHead on a head with hair", () => {
  it("writes the row peanut.leather at the head's place: the point of the hit, with no named source, no key and no loop", () => {
    const { world, ctx } = fresh(11);
    const row = peanutOnHead(world, ctx, { man: "Donnie", at: AT, hair: true, force: 0.7 });
    expect(world.sound.events).toHaveLength(1);
    expect(row?.id).toBe("peanut.leather");
    expect(row?.kind).toBe("sound");
    expect(row?.action).toBe("play");
    expect(row?.at).toEqual(AT);
    expect(row?.source).toBeNull();
    expect(row?.key).toBeNull();
    expect(row?.loop).toBe(false);
  });
  it("stands 6 dB under a plain peanut.leather row of the same force, inside the log's six places", () => {
    for (const force of [0, 0.2, 0.5, 0.7, 1]) {
      for (const seed of [1, 2, 3, 1987]) {
        const a = fresh(seed);
        const b = fresh(seed);
        const onHair = peanutOnHead(a.world, a.ctx, { man: "Vince", at: AT, hair: true, force });
        const onJacket = sounding(b.world, b.ctx, { id: "peanut.leather", at: AT, force });
        expect(onJacket?.gain).toBeGreaterThan(0);
        // A gain is kept to six places: at the lowest gain here that is under 0.0001 dB.
        expect(Math.abs(dbOf(onHair?.gain as number, onJacket?.gain as number) - config.mix.peanutOnHairDb)).toBeLessThan(0.0001);
        expect(onHair?.gain).toBe(Math.round((onHair?.gain as number) * 1e6) / 1e6);
      }
    }
  });
  it("draws its piece as peanut.leather's pieces are drawn: the same stream and the same memory of the last piece", () => {
    // Ten hits on hair against ten plain peanut.leather rows of the same forces, on the same seed.
    const forces = [0.1, 0.9, 0.5, 0.5, 0.3, 0.8, 0.2, 0.7, 0.6, 0.4];
    for (const seed of [5, 1987]) {
      const a = fresh(seed);
      const b = fresh(seed);
      const hair = forces.map((force) => peanutOnHead(a.world, a.ctx, { man: "Donnie", at: AT, hair: true, force })?.take);
      const jacket = forces.map((force) => sounding(b.world, b.ctx, { id: "peanut.leather", at: AT, force })?.take);
      expect(hair).toEqual(jacket);
      expect(new Set(hair).size).toBeGreaterThan(1); // more than one piece was drawn
    }
    // And one stream for both: a hit on hair moves on the piece of the next peanut on a jacket.
    const c = fresh(5);
    const d = fresh(5);
    peanutOnHead(c.world, c.ctx, { man: "Donnie", at: AT, hair: true, force: 0.5 });
    const afterHair = sounding(c.world, c.ctx, { id: "peanut.leather", at: AT, force: 0.5 })?.take;
    sounding(d.world, d.ctx, { id: "peanut.leather", at: AT, force: 0.5 });
    const afterJacket = sounding(d.world, d.ctx, { id: "peanut.leather", at: AT, force: 0.5 })?.take;
    expect(afterHair).toBe(afterJacket);
  });
  it("never draws from peanut.head's stream: the next peanut on bare scalp is the same with and without it", () => {
    const a = fresh(9);
    const b = fresh(9);
    peanutOnHead(a.world, a.ctx, { man: "Donnie", at: AT, hair: true, force: 0.5 });
    const after = peanutOnHead(a.world, a.ctx, { man: "Sal", at: AT, hair: false, force: 0.5 });
    const alone = peanutOnHead(b.world, b.ctx, { man: "Sal", at: AT, hair: false, force: 0.5 });
    expect({ ...after, tick: 0 }).toEqual({ ...alone, tick: 0 });
  });
});

describe("peanutOnHead and the log", () => {
  it("gives the same rows in live play and in capture, twice over", () => {
    const run = (mode: Mode) => {
      const { world, ctx } = fresh(1987, mode);
      peanutOnHead(world, ctx, { man: "Sal", at: AT, hair: false, speed: 2 });
      peanutOnHead(world, ctx, { man: "Vince", at: AT, hair: true, speed: 2 });
      peanutOnHead(world, ctx, { man: "Donnie", at: [0.9, 1.2, 0.1], hair: true });
      return JSON.stringify(world.sound.events);
    };
    expect(run("capture")).toBe(run("capture"));
    expect(run("live")).toBe(run("capture"));
    expect(JSON.parse(run("live"))).toHaveLength(3);
  });
  it("a name that is no man's writes nothing", () => {
    const { world, ctx } = fresh(3);
    expect(peanutOnHead(world, ctx, { man: "You", at: AT, hair: true })).toBeNull();
    expect(peanutOnHead(world, ctx, { man: "sal", at: AT, hair: false })).toBeNull();
    expect(world.sound.events).toEqual([]);
  });
});

describe("`underDb` of `sounding`, the one new field", () => {
  it("left out, 0, under 0 or no number: the row is as it was", () => {
    const gain = (underDb?: number) => {
      const { world, ctx } = fresh(4);
      return sounding(world, ctx, { id: "cards.deal", at: AT, force: 0.6, underDb })?.gain;
    };
    const plain = gain();
    for (const v of [0, -6, Number.NaN, Number.POSITIVE_INFINITY]) expect(gain(v)).toBe(plain);
    expect(dbOf(gain(6) as number, plain as number)).toBeCloseTo(-6, 3);
  });
});

describe("what plays it today (npm run sound:played)", () => {
  it("src/sound/peanutman.ts calls peanutOnHead (Dec 15, 2026), so both rows are played and the function waits no more; without that file it waits and both stay unplayed", () => {
    const rows = (soundsRaw as { sounds: { id: string; group: string }[] }).sounds.filter((r) => r.group !== "shop");
    const t = playedTable(rows, readTree());
    expect(WAITING.map((w: { name: string }) => w.name)).toContain("peanutOnHead");
    expect(t.waiting).toEqual([]);
    for (const id of ["peanut.head", "peanut.leather"]) expect(t.played, id).toContain(id);
    // As it was until then: take the caller out of the files read and the function waits.
    const without = readTree().filter(([p, text]: [string, string]) => p === "src/sound/peanut.ts" || !/(?<![\w$.])peanutOnHead\(/.test(text));
    const before = playedTable(rows, without);
    expect(before.waiting.map((w: { name: string }) => w.name)).toEqual(["peanutOnHead"]);
    expect(before.played).not.toContain("peanut.head");
  });
  it("the day a unit calls it, both rows count as played by its lines", () => {
    const rows = [{ id: "peanut.head", group: "small" }, { id: "peanut.leather", group: "small" }];
    const files = readTree().filter(([p]: [string]) => p === "src/sound/peanut.ts");
    const caller: [string, string] = ["src/scenes/table/peanuts.ts", 'import { peanutOnHead } from "../../sound/index";\nexport const hit = (w: never, c: never) => peanutOnHead(w, c, { man: "Sal", at: [0, 0, 0], hair: false });\n'];
    const t = playedTable(rows, [...files, caller]);
    expect(t.waiting).toEqual([]);
    expect(t.played.sort()).toEqual(["peanut.head", "peanut.leather"]);
  });
});
