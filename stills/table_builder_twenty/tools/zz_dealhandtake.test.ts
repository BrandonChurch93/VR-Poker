// zz_dealhandtake: zz_dealseetake with the seed from ZZ_SEED and, for the ticks of ZZ_B="tick:card,...", a "b" take
// with that card said away (bar D8, the lead's B5814 (3)). Below, the words of zz_dealseetake:
// A reading tool of table_builder_twenty's, never committed to a code branch (the lead's B5699 (2): what the seat
// sees of a card on a way through the player's roll and through the ashtray). Made after zz_pothandtake: the night
// of bar D1's row (night.first, seed 3, mode capture, the player played by the game, the sound's list read first)
// is stepped tick by tick; on ticks 4,311 to 4,320 (card.50 dealt to the player's first place) and 5,194 to 5,203
// (card.50 gathered) the state is written down as a take of one state for the page to draw: "a" as the world has
// it, "b" the same with card.50 said away (not drawn), and on ticks 4,315 and 5,198 "c": card.50 and the thing
// (roll.You.0, the ashtray) both said away. The head is set at the seat's eye turned to the felt's middle.
// Printed for each tick: the card's and the thing's rows, for the reckoning of their outlines in the picture.
// ZZ_SCAN="4296-4380/2,5186-5330/3": only "a" takes of those ticks are written (named "scan"), to find by small
// drawings on which ticks the DRAWN card is where; ZZ_TICKS_ROLL / ZZ_TICKS_ASHTRAY="t,t,...": the ticks drawn
// for the count in place of the two runs above.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { TAKE_SLICES, startNight } from "../src/capture/worldtake";
import { eyesOf as playerEyes, TABLE } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

describe("zz dealsee take", () => {
  it("writes the takes", async () => {
    const read = await readTheList();
    console.log(`ZZS LINES TIMED: ${read.said}`);
    const DIR = process.env.ZZ_OUTDIR!;
    const TAG = process.env.ZZ_TAG!;
    const SEED = Number(process.env.ZZ_SEED ?? 3);
    const AWAY = new Map((process.env.ZZ_B ?? "").split(",").filter(Boolean).map((v) => { const [tk, c] = v.split(":"); return [Number(tk), c!] as const; }));
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const w = n.engine.world as unknown as Record<string, unknown> & { things: { list: Thing[] }; ui: { captionsOn: boolean }; tick: number; game: { over: boolean } };
    const mid = [0, TABLE.feltY, 0];
    const eye = [...playerEyes("You")] as number[];
    const norm = (v: number[]) => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return v.map((x) => x / l); };
    const cross = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const z = norm([eye[0] - mid[0], eye[1] - mid[1], eye[2] - mid[2]]);
    const x = norm(cross([0, 1, 0], z));
    const y = cross(z, x);
    const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
    const tr = m[0] + m[4] + m[8];
    let q: number[];
    if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); q = [(m[7] - m[5]) * s, (m[2] - m[6]) * s, (m[3] - m[1]) * s, 0.25 / s]; }
    else if (m[0] > m[4] && m[0] > m[8]) { const s = 2 * Math.sqrt(1 + m[0] - m[4] - m[8]); q = [0.25 * s, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
    else if (m[4] > m[8]) { const s = 2 * Math.sqrt(1 + m[4] - m[0] - m[8]); q = [(m[1] + m[3]) / s, 0.25 * s, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
    else { const s = 2 * Math.sqrt(1 + m[8] - m[0] - m[4]); q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, 0.25 * s, (m[3] - m[1]) / s]; }
    let CARD = "card.50";
    const write = (place: string, thingId: string, variant: "a" | "b" | "c") => {
      const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [[0, JSON.parse(JSON.stringify(w[s]))]]])) as Record<string, [number, Record<string, unknown>][]>;
      const hands = slices.hands![0]![1] as Record<string, unknown>;
      slices.hands![0]![1] = { ...hands, head: { ...(hands.head as object), p: eye, q } };
      const list = (slices.things![0]![1] as { list: (Thing | null)[] }).list;
      const away = variant === "a" ? [] : variant === "b" ? [CARD] : [CARD, thingId];
      for (const id of away) { const t = list.find((g) => g && g.id === id); if (!t) throw new Error(`no ${id}`); t.where = "away"; }
      const take = {
        format: "vr-poker-world-take", version: 1, preset: "night.first", seed: SEED, mode: "capture", startTick: w.tick, ticks: 0, clock: clockNumbers(), autoplay: false, cards: null, line: null,
        captions: w.ui.captionsOn, script: [], slices,
        sound: [], soundCount: [[0, 0]], disturbances: [], standIns: [`made by hand: night.first, seed ${SEED}, mode capture, the player played by the game, the list read, stepped to tick ${w.tick} by the probe zz_dealseetake${away.length ? `; said away and so not drawn: ${away.join(", ")}` : ""}; the head set at the seat's eye turned to the felt's middle`],
      };
      const text = JSON.stringify(take) + "\n";
      const out = `${DIR}/see.${place}.tick${w.tick}.${variant}.${TAG}.take.json`;
      writeFileSync(out, text);
      console.log(`ZZS TAKE ${place} ${variant}: tick ${w.tick}, ${out}, ${text.length} bytes, sha256 ${createHash("sha256").update(text).digest("hex")}`);
    };
    const row = (t: Thing) => `${t.id} kind ${t.kind} size ${kindOf(t.kind).size.join(" ")} where ${t.where} way ${t.data.path === true} p ${t.p.join(" ")} q ${t.q.join(" ")}`;
    const scan = new Set<number>();
    for (const part of (process.env.ZZ_SCAN ?? "").split(",").filter(Boolean)) { const m = /^(\d+)-(\d+)\/(\d+)$/.exec(part)!; for (let t = Number(m[1]); t <= Number(m[2]); t += Number(m[3])) scan.add(t); }
    const listOf = (v: string | undefined, a: number, b: number) => new Set(v ? v.split(",").map(Number) : Array.from({ length: b - a + 1 }, (_, k) => a + k));
    const rollTicks = scan.size ? new Set<number>() : listOf(process.env.ZZ_TICKS_ROLL, 4311, 4320);
    const ashTicks = scan.size ? new Set<number>() : listOf(process.env.ZZ_TICKS_ASHTRAY, 5194, 5203);
    const last = Math.max(...scan, ...rollTicks, ...ashTicks);
    for (let i = 0; i < last && !w.game.over; i++) {
      n.engine.step(1);
      const tick = w.tick;
      if (scan.has(tick)) { write("scan", "", "a"); if (AWAY.has(tick)) { CARD = AWAY.get(tick)!; write("scan", "", "b"); } continue; }
      const place = rollTicks.has(tick) ? "roll" : ashTicks.has(tick) ? "ashtray" : "";
      if (!place) continue;
      const thingId = place === "roll" ? "roll.You.0" : "ashtray";
      const card = w.things.list.find((t) => t && t.id === CARD)!;
      const thing = w.things.list.find((t) => t && t.id === thingId)!;
      console.log(`ZZS ROW ${place} tick ${tick} CARD ${row(card)}`);
      console.log(`ZZS ROW ${place} tick ${tick} THING ${row(thing)}`);
      write(place, thingId, "a");
      write(place, thingId, "b");
      if (process.env.ZZ_C === "1") write(place, thingId, "c");
    }
    console.log(`ZZS head p (${eye.join(", ")}), q (${q.map((v) => v.toFixed(6)).join(", ")}); captions on ${String(w.ui.captionsOn)}`);
  }, 300000);
});
