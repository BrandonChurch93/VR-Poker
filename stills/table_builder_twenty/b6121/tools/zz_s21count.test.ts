// PROBE (the lead's B6097 (4)(b)), not a row, the world alone: every stamp the table writes on a man's move
// (src/scenes/table/handsteps.ts, stampMen), by the move's kind and the action written: whether it was written at
// once by line 432 (the action began on the move's first tick less one, or later) or after a wait, and whether it
// was then cut. ZZ_PRESET hand.whole (one hand) or night.first (the whole night); ZZ_SEEDS.
import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { readTheList } from "../src/sound/testing/listread";

const PRESET = (process.env.ZZ_PRESET ?? "hand.whole") as "hand.whole" | "night.first";
const SEEDS = (process.env.ZZ_SEEDS ?? "21").split(",").map(Number);
const NAMED = new Set(["gather", "pot"]);
interface Rec { seed: number; id: string; seat: string; kind: string; action: string; variant: number; since: number; first: number; known: number; cut: number | null; nth: number; of: number }
const all: Rec[] = [];

describe(`ZZ stamps, ${PRESET}`, () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      if (process.env.ZZ_LIST === "read") await readTheList();
      const night = PRESET === "night.first" ? startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }) : startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world = night.engine.world;
      const ticks = PRESET === "night.first" ? 400_000 : Math.round(gamePresets["hand.whole"].seconds * clockNumbers().tickHz);
      const open = new Map<string, Rec>();
      for (let n = 0; n < ticks && !(PRESET === "night.first" && world.game.over); n++) {
        night.engine.step(1);
        for (const t of world.things.list as Thing[]) {
          if (!t || !t.data || typeof t.data.mvSeat !== "string" || typeof t.data.mvSince !== "number") continue;
          const key = `${t.id}|${t.data.mvFirst}`;
          let r = open.get(key);
          if (!r) {
            r = { seed, id: t.id, seat: String(t.data.mvSeat), kind: String(t.data.mvKind), action: String(t.data.mvAction), variant: Number(t.data.mvVariant), since: Number(t.data.mvSince), first: Number(t.data.mvFirst), known: Number(t.data.mvKnown), cut: null, nth: Number(t.data.mvNth), of: Number(t.data.mvOf) };
            open.set(key, r);
            all.push(r);
          }
          if (r.cut === null && typeof t.data.mvCut === "number") r.cut = t.data.mvCut;
        }
      }
      const mine = all.filter((r) => r.seed === seed);
      const at432 = mine.filter((r) => !NAMED.has(r.kind) && r.since >= r.first - 1);
      console.log(`ZZC ${PRESET} seed ${seed}, to tick ${world.tick}: stamps written ${mine.length}; by name (a gather, a pot) ${mine.filter((r) => NAMED.has(r.kind)).length}; at once by line 432 ${at432.length} (action began on first less one ${at432.filter((r) => r.since === r.first - 1).length}, on first or later ${at432.filter((r) => r.since >= r.first).length}), then cut ${at432.filter((r) => r.cut !== null).length}; after a wait ${mine.filter((r) => !NAMED.has(r.kind) && r.since < r.first - 1).length}`);
    }, 240000);
  }
  it("the sum", () => {
    const rows = new Map<string, { things: number; moves: Set<string>; cut: number; cutSoon: number; cutMoves: Set<string>; eg: string }>();
    for (const r of all) {
      const how = NAMED.has(r.kind) ? "by name" : r.since === r.first - 1 ? "at once, began on first less one" : r.since >= r.first ? "at once, began on first or later" : "after a wait, began before first less one";
      const key = `${r.kind} | ${r.seat} | "${r.action}" | ${how}`;
      let x = rows.get(key);
      if (!x) { x = { things: 0, moves: new Set(), cut: 0, cutSoon: 0, cutMoves: new Set(), eg: "" }; rows.set(key, x); }
      const move = `${r.seed}|${r.seat}|${r.kind}|${r.first}`;
      x.things += 1;
      x.moves.add(move);
      if (r.cut !== null) {
        x.cut += 1;
        x.cutMoves.add(move);
        if (r.cut - r.first <= 8) { x.cutSoon += 1; if (!x.eg) x.eg = `seed ${r.seed} ${r.id} first ${r.first} since ${r.since} cut ${r.cut}`; }
      }
    }
    for (const [key, x] of [...rows.entries()].sort()) console.log(`ZZS ${PRESET} | ${key} | things ${x.things} | moves ${x.moves.size} | things then cut ${x.cut} | moves then cut ${x.cutMoves.size} | things cut within 8 ticks of first ${x.cutSoon}${x.eg ? ` | e.g. ${x.eg}` : ""}`);
    if (process.env.ZZ_DUMP) writeFileSync(process.env.ZZ_DUMP, all.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.log(`ZZS ${PRESET} ALL: seeds ${SEEDS.join(",")}; stamps ${all.length}`);
  });
});
