// WHAT PLAYS EACH SOUND OF THE SHOP AND EACH PIECE OF MUSIC (the lead's B8034 (4), Dec 15, 2026):
// src/sound/PLAYED-SHOP-MUSIC.md is made by `npm run sound:played -- --shop-music`
// (src/sound/testing/playedshop.mjs), never by hand. Every row of the group `shop` and every piece of music
// is in it once, with the two proofs of B8034: the file is real, and a line of the code plays it.
// Nothing here sleeps, reads the time or asks the network.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import soundsRaw from "../sound/sounds.json";
// @ts-expect-error a plain script of node, with no types of its own
import { OUT_SHOP_MUSIC, readShopMusic, shopHooks, shopMusicTable, shopMusicText, VERDICTS } from "../src/sound/testing/playedshop.mjs";
// @ts-expect-error a plain script of node, with no types of its own
import { playedTable, readTree } from "../src/sound/testing/played.mjs";

const list = soundsRaw as { sounds: { id: string; group: string }[]; music: { pieces: { id: string }[] } };
const shop = list.sounds.filter((r) => r.group === "shop");
const file = readFileSync(OUT_SHOP_MUSIC, "utf8");
const tableRows = file.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| sound |")).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));

// A made-up tree: the shop's engine with its road's end, the page's systems, the radio's writer, and hooks of each kind.
const ENGINE = `export class ShopEngine {
  syncWorld(world) {
    for (let i = from; i < this.sounds.length; i++) {
      const s = this.sounds[i];
      addSound(world, { id: s.id });
    }
  }
  relay(effect) { for (const s of effect.sounds) this.sounds.push(s); }
  end() { this.sounds.push({ id: "loop.one", tick: 1, source: "x", action: "stop", key: "k" }); }
}`;
const ITEMS = `export const use = (action, sounds, c) => {
  sounds.push({ id: "one.shot", tick, source: "x" });
  // sounds.push({ id: "in.a.comment", tick, source: "x" });
  const id =
    action.surface === "floor"
      ? "ball.floor"
      : "ball.wall";
  sounds.push({ id, tick, source: action.surface });
  sounds.push({ id: "loop.one", tick, source: "x", key: "k", loop: true });
  sounds.push({ id: action.caught ? "own.catch" : "one.other", tick, source: "x" });
  sounds.push({
    id: c.music.tape.id,
    tick,
    kind: "music",
  });
  sounds.push({ id: c.music.tape.id, tick, kind: "music", action: "stop" });
  sounds.push({ id: action.soundId, tick });
  return { events: [], sounds: [] };
};
export const KEY = "only.named";
export const menu = () => ({ sounds: ["menu.one"] });
export const spill = (man) => { const sounds: ShopSoundHook[] = [{ id: "spill.one", tick, source: man }]; return sounds; };`;
const tree: [string, string][] = [
  ["src/shop/engine.ts", ENGINE],
  ["src/shop/items.ts", ITEMS],
  ["src/core/systems.ts", `const shop = shopSystem({ config });`],
  ["src/sound/system.ts", `if (wanted) {\n  addSound(world, { id: wanted, kind: "music", source: RADIO_KEY });\n}`],
  ["src/hands/grab.ts", `sounding(world, ctx, "own.writer", at);\nsounds.push({ id: "not.the.shops.file", tick });`],
];
const ids = ["one.shot", "ball.floor", "ball.wall", "loop.one", "one.other", "menu.one", "spill.one", "only.named", "in.a.comment", "never.named", "not.the.shops.file", "own.writer"];
const rows = ids.map((id) => ({ id, group: "shop", source: "a thing", when: "then" }));
const music = [{ id: "radio.a", title: "A", when: "the radio" }, { id: "tape.t", title: "T", when: "the tape" }, { id: "radio.gone", title: "G", when: "nowhere" }];
const configText = `{\n "music": {\n  "radio": [\n   { "id": "radio.a" }\n  ],\n  "tape": { "id": "tape.t" }\n }\n}`;
const config = { text: configText, music: JSON.parse(configText).music };
const onDisk = new Set(["one.shot", "ball.floor", "loop.one", "only.named", "radio.a", "tape.t", "menu.one"]);
const shipped = (id: string) => (id === "ball.wall" ? { pieces: 2, missing: ["public/audio/opus/sfx/ball.wall.2.ogg"] } : onDisk.has(id) ? { pieces: 1, missing: [] } : null);
const own = [{ id: "own.catch", group: "hands", source: "the man", when: "" }, { id: "own.writer", group: "hands", source: "", when: "" }];
const t = shopMusicTable(rows.filter((r) => r.id !== "own.writer"), music, tree, config, shipped, own);
const row = (id: string) => t.rows.find((r: { id: string }) => r.id === id);
const lines = (list: { file: string; line: number }[]) => list.map((p) => `${p.file}:${p.line}`);

describe("the table of the shop's sounds and the music, on a made-up tree", () => {
  it("a hook with the id as a string plays it, a hook in a comment does not, and a name is followed to its const just above", () => {
    expect(lines(row("one.shot").plays)).toEqual(["src/shop/items.ts:2"]);
    expect(row("in.a.comment").plays).toEqual([]);
    expect(lines(row("ball.floor").plays)).toEqual(["src/shop/items.ts:6"]);
    expect(lines(row("ball.wall").plays)).toEqual(["src/shop/items.ts:7"]);
    expect(lines(row("one.other").plays)).toEqual(["src/shop/items.ts:10"]);
    expect(lines(row("menu.one").plays)).toEqual(["src/shop/items.ts:21"]);
    expect(lines(row("spill.one").plays)).toEqual(["src/shop/items.ts:22"]);
    expect(row("one.shot").plays[0].how).toContain("src/shop/engine.ts:5");
  });

  it("a hook that says stop is no play and stands apart; a line that only names the id plays nothing", () => {
    expect(lines(row("loop.one").plays)).toEqual(["src/shop/items.ts:9"]);
    expect(lines(row("loop.one").stops)).toEqual(["src/shop/engine.ts:9"]);
    expect(row("only.named").plays).toEqual([]);
    expect(lines(row("only.named").named)).toEqual(["src/shop/items.ts:20"]);
    // A list `sounds` outside the shop's folder is no hook of the shop.
    expect(row("not.the.shops.file").plays).toEqual([]);
  });

  it("the verdict is the two proofs together: the file real, and a line that plays it", () => {
    expect(VERDICTS).toEqual(["PLAYED", "MADE, NOT PLAYED", "PLAYED BY THE CODE, NO FILE", "NOT MADE, NOT PLAYED"]);
    expect(row("one.shot").verdict).toBe("PLAYED");
    expect(row("only.named").verdict).toBe("MADE, NOT PLAYED");
    expect(row("one.other").verdict).toBe("PLAYED BY THE CODE, NO FILE");
    expect(row("never.named").verdict).toBe("NOT MADE, NOT PLAYED");
    // An item with a piece that is not on disk is not a real file: the row is not PLAYED.
    expect(row("ball.wall").verdict).toBe("PLAYED BY THE CODE, NO FILE");
    expect(row("ball.wall").file.missing).toEqual(["public/audio/opus/sfx/ball.wall.2.ogg"]);
    const sum = VERDICTS.reduce((n: number, v: string) => n + t.counts[v].all, 0);
    expect(sum).toBe(t.rows.length);
  });

  it("the radio's piece counts by the config's list and the radio's writer; the tape by the hook of music.tape.id; a piece in neither is not played", () => {
    expect(lines(row("radio.a").plays)).toEqual(["src/sound/system.ts:2"]);
    expect(row("radio.a").plays[0].how).toContain("config/showcase.json:4");
    expect(row("radio.a").verdict).toBe("PLAYED");
    expect(lines(row("tape.t").plays)).toEqual(["src/shop/items.ts:12"]);
    expect(lines(row("tape.t").stops)).toEqual(["src/shop/items.ts:16"]);
    expect(row("tape.t").verdict).toBe("PLAYED");
    expect(row("radio.gone").plays).toEqual([]);
    expect(row("radio.gone").verdict).toBe("NOT MADE, NOT PLAYED");
  });

  it("a hook the tool reads no id from is told, and a sound of the game's own that a hook plays is named apart", () => {
    expect(t.relays.map((r: { file: string; line: number }) => `${r.file}:${r.line}`)).toEqual(["src/shop/engine.ts:8", "src/shop/items.ts:17"]);
    expect(t.ownHooked.map((r: { id: string; byAWriterToo: boolean }) => [r.id, r.byAWriterToo])).toEqual([["own.catch", false]]);
    expect(shopHooks(tree, new Set(["own.catch"])).plays.get("own.catch").length).toBe(1);
  });

  it("the table of the game's own (played.mjs) counts a hook of the shop as a play, names the road's end in its words, and stops when a hook plays a row and the road's end is gone", () => {
    const own = [{ id: "own.catch", group: "small", source: "a hand", when: "then" }, { id: "own.writer", group: "small", source: "a hand", when: "then" }, { id: "never.named", group: "small", source: "a hand", when: "then" }];
    const with_ = playedTable(own, tree);
    expect(with_.played).toEqual(["own.catch", "own.writer"]);
    expect(with_.rows[0].plays.map((p: { file: string; line: number }) => `${p.file}:${p.line}`)).toEqual(["src/shop/items.ts:10"]);
    expect(with_.rows[0].plays[0].how).toContain("ShopEngine hands every hook of `this.sounds` to `addSound` (src/shop/engine.ts:5)");
    // (The made-up tree holds none of the three roads of the game's own; they are named missing in every case here.)
    const shopsRoad = (t: { missingRoads: { file: string }[] }) => t.missingRoads.map((r) => r.file).filter((f) => f.startsWith("src/shop/") || f === "src/core/systems.ts");
    expect(shopsRoad(with_)).toEqual([]);
    // Without the shop's road the row is unplayed, as the table read it before Dec 15, 2026.
    expect(playedTable(own, tree, null, null, { shop: false }).played).toEqual(["own.writer"]);
    // The road's end gone: nothing of the shop is counted and the tool is told to stop.
    const cut = playedTable(own, tree.map(([p, x]) => (p === "src/shop/engine.ts" ? [p, x.replace("addSound(world, {", "keep(world, {")] : [p, x])));
    expect(cut.played).toEqual(["own.writer"]);
    expect(shopsRoad(cut)).toEqual(["src/shop/engine.ts"]);
    // No hook names a row of the list: the road is not asked for.
    expect(shopsRoad(playedTable([own[1], own[2]], tree.filter(([p]) => p !== "src/shop/engine.ts")))).toEqual([]);
  });

  it("the road's end, the page's systems and the radio's writer must be found, or the tool fails and writes nothing", () => {
    expect(t.faults).toEqual([]);
    const without = (path: string) => shopMusicTable(rows, music, tree.filter(([p]) => p !== path), config, shipped).faults;
    expect(without("src/shop/engine.ts")[0]).toContain("the road's end is not found");
    expect(without("src/core/systems.ts")[0]).toContain("no hook of the shop reaches the page");
    expect(without("src/sound/system.ts")[0]).toContain("the radio's writer is not found");
  });
});

describe("a hook whose id is handed to its method (the shop's heardNoise, Dec 15, 2026)", () => {
  const engine = `export class ShopEngine {
  heard(id: Heard["id"], source: string): void {
    this.sounds.push({ id, tick: this.tick, source });
  }
  other(id: string): void {
    this.sounds.push({ id, tick: 1, source: "x" });
  }
}`;
  const hears = `export interface Heard { readonly id: "can.floor" | "can.shake" }
export const heardNow = (world) => {
  const out = [];
  if (world.a) out.push({ id: "can.floor", source: "can" });
  const id = world.b ? "can.shake" : null;
  if (id) out.push({ id, source: "can" });
  return out;
};
export const KEY = "can.named";`;
  const system = `export const step = (world, engine) => {
  for (const noise of heardNow(world)) engine.heard(noise.id, noise.source);
};`;
  const made: [string, string][] = [["src/shop/engine.ts", engine], ["src/shop/hears.ts", hears], ["src/shop/system.ts", system]];
  const want = new Set(["can.floor", "can.shake", "can.named"]);
  const at = (list: { file: string; line: number }[] | undefined) => (list ?? []).map((p) => `${p.file}:${p.line}`);

  it("counts the ids of the function whose rows a caller hands to the method, at their own lines, and says the road", () => {
    const h = shopHooks(made, want);
    expect(at(h.plays.get("can.floor"))).toEqual(["src/shop/hears.ts:4"]);
    expect(at(h.plays.get("can.shake"))).toEqual(["src/shop/hears.ts:5"]);
    expect(h.plays.get("can.floor")[0].how).toBe("returned by `heardNow`; src/shop/system.ts:2 hands each to `heard`, a hook pushed to the shop's `sounds` (src/shop/engine.ts:3)");
    // An id named outside the function's body (the type's list, a constant) is no play.
    expect(h.plays.has("can.named")).toBe(false);
    // The method nobody hands rows to is still told as a hook with no id read.
    expect(at(h.relays)).toEqual(["src/shop/engine.ts:6"]);
  });

  it("counts nothing when no caller hands the method a row's id, when the function is gone, or when the hook stands outside the method", () => {
    const swap = (path: string, text: string): [string, string][] => made.map(([p, x]) => (p === path ? [p, text] : [p, x]));
    const noCaller = shopHooks(swap("src/shop/system.ts", `export const step = (world, engine) => { for (const noise of heardNow(world)) keep(noise.id); };`), want);
    expect(noCaller.plays.size).toBe(0);
    expect(at(noCaller.relays)).toEqual(["src/shop/engine.ts:3", "src/shop/engine.ts:6"]);
    const noFunction = shopHooks(swap("src/shop/hears.ts", `export const KEY = "can.floor";`), want);
    expect(noFunction.plays.size).toBe(0);
    const outside = shopHooks(swap("src/shop/engine.ts", `export class ShopEngine {\n  heard(id: string): void {}\n  later(): void {\n    this.sounds.push({ id, tick: 1 });\n  }\n}`), want);
    expect(outside.plays.size).toBe(0);
    expect(at(outside.relays)).toEqual(["src/shop/engine.ts:4"]);
  });
});

describe("src/sound/PLAYED-SHOP-MUSIC.md", () => {
  it("holds every row of the shop and every piece of music once, and no other row", () => {
    expect(shop.length).toBe(44);
    expect(list.music.pieces.length).toBe(5);
    const want = [...shop.map((r) => r.id), ...list.music.pieces.map((p) => p.id)];
    expect(tableRows.map((r) => r[0])).toEqual(want);
    for (const r of tableRows) expect(VERDICTS, r[0]).toContain(r[2]);
    // A row that is PLAYED names the line that plays it and its files; one that is not played names none.
    for (const [id, , verdict, plays, , , real] of tableRows) {
      if (verdict === "PLAYED") {
        expect(plays, id).toMatch(/^src\/[\w./-]+\.ts:\d+ \(/);
        expect(real, id).toMatch(/^an item of \d+ pieces?, each on disk in both sets$/);
      }
      if (verdict === "MADE, NOT PLAYED" || verdict === "NOT MADE, NOT PLAYED") expect(plays, id).toBe("nothing");
    }
  });

  it("is what the tool writes now", () => {
    const r = readShopMusic();
    const now = shopMusicTable(r.rows, r.music, readTree(), r.config, r.shipped, r.gameOwn);
    expect(now.faults).toEqual([]);
    expect(file).toBe(shopMusicText(now));
  });
});
