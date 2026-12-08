// EVERY ID A GAG OF THE SHOP ASKS FOR HAS A SHIPPED FILE (the lead's B3601 (2), 8 December 2026): "a row red
// first in your file: every id a gag asks for has a shipped file (unknown 0), red by name on rocket.launch".
// Each gag of src/shop/gags.ts is played on the game's own engine for its own seconds (startNight of
// src/capture/worldtake with the gag's preset), and every play row of the sound log that is not a line is read
// against the game's list, public/audio/manifest.json: an id with no item there is one the live player counts
// as unknown and plays nothing for. No audio is made here and nobody in the build can hear: how a file sounds
// is UNKNOWN; this row reads only whether a file is listed.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { gagNames, presetOfGag, SHOP_GAGS } from "../src/shop/gags";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { kind: string; pieces: { file: string }[] }>; notShipped?: { row: string; take: number; why: string }[] };
const hz = config.clock.tickHz;

/** The ids of the sounds (no lines) each gag asks to play: id -> the gags that ask. */
const asked = () => {
  const by = new Map<string, Set<string>>();
  for (const name of gagNames()) {
    const night = startNight({ preset: presetOfGag(name) });
    const world = night.engine.world;
    for (let t = 0; t < SHOP_GAGS[name].seconds * hz; t++) night.engine.step(1);
    for (const e of world.sound.events) {
      if (e.action !== "play" || e.kind === "line") continue;
      if (!by.has(e.id)) by.set(e.id, new Set());
      by.get(e.id)!.add(name);
    }
  }
  return by;
};

describe("every id a gag of the shop asks for has a shipped file (B3601 (2))", () => {
  const by = asked();

  it("the gags ask for sounds, rocket.launch among them", () => {
    expect(gagNames().length).toBeGreaterThan(50);
    expect(by.size).toBeGreaterThan(30);
    expect([...(by.get("rocket.launch") ?? [])]).toContain("use.bottle_rocket.launch");
  });

  const unknown = [...by].filter(([id]) => !(list.items[id]?.pieces?.length > 0));

  // NOT MET by name: rocket.launch (the lead's B3628, Dec 8, 2026: "Nothing ships; rocket.launch stays NOT MET by
  // name; no fourth buy."). The row stands as it was written, red on rocket.launch, and is marked as one that is
  // known to fail: the day a file of the row ships it passes, vitest says so, and the mark comes off.
  it.fails("unknown 0: no gag asks for an id the game's list has no file for (NOT MET by name: rocket.launch, B3628)", () => {
    const words = unknown.map(([id, gags]) => `${id} (asked by ${[...gags].sort().join(", ")}; the list says: ${(list.notShipped ?? []).filter((x) => x.row === id).map((x) => x.why).join(" | ") || "nothing of it"})`);
    expect(words, `ids a gag asks for with no shipped file: ${words.join("; ")}`).toEqual([]);
  });

  it("the one id a gag asks for with no shipped file is rocket.launch, asked by two gags, and the list says why", () => {
    expect(unknown.map(([id]) => id)).toEqual(["rocket.launch"]);
    expect([...unknown[0][1]].sort()).toEqual(["use.bottle_rocket.launch", "use.bottle_rocket.spent"]);
    expect((list.notShipped ?? []).filter((x) => x.row === "rocket.launch").map((x) => x.take).sort()).toEqual([1, 2]);
  });
});
