// zz_resttake: a reading tool of table_builder_twenty's, never committed to a code branch (the lead's B5880 (2) and
// (3)). Made after zz_dealhandtake: the night night.first of ZZ_SEED (mode capture, the player played by the game, the
// sound's list read first) is stepped to the first tick on which the player's five dealt cards rest in his row, and
// that state is written as takes of one state for the page to draw:
//   seat.a  as the world has it, the head at the seat's eye turned to the felt's middle
//   seat.b  the same, the five cards of the row said away
//   seat.c  the same as a, the player's roll and his glass said away
//   v1.a    as the world has it, the head at the seat's eye turned as the room's fit of picture V1 (FITTED.V1)
//   side.a, side.c  as a and c, the head at ZZ_SIDE "x,y,z" (m) turned to ZZ_LOOK "x,y,z"
// Printed: the tick, the five cards with their places, the roll's and the glass's rows.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { TAKE_SLICES, startNight } from "../src/capture/worldtake";
import { eyesOf as playerEyes, TABLE, rowPlace } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table";
import { FITTED } from "../src/scenes/room/fit";
import { readTheList } from "../src/sound/testing/listread";

describe("zz rest take", () => {
  it("writes the takes", async () => {
    const read = await readTheList();
    console.log(`ZZS LINES TIMED: ${read.said}`);
    const DIR = process.env.ZZ_OUTDIR!;
    const TAG = process.env.ZZ_TAG!;
    const SEED = Number(process.env.ZZ_SEED ?? 3);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const w = n.engine.world as unknown as Record<string, unknown> & { things: { list: Thing[] }; ui: { captionsOn: boolean }; tick: number; game: { over: boolean } };
    const norm = (v: number[]) => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return v.map((x) => x / l); };
    const cross = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const turned = (eye: number[], mid: number[]): number[] => {
      const z = norm([eye[0] - mid[0], eye[1] - mid[1], eye[2] - mid[2]]);
      const x = norm(cross([0, 1, 0], z));
      const y = cross(z, x);
      const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const tr = m[0] + m[4] + m[8];
      if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); return [(m[7] - m[5]) * s, (m[2] - m[6]) * s, (m[3] - m[1]) * s, 0.25 / s]; }
      if (m[0] > m[4] && m[0] > m[8]) { const s = 2 * Math.sqrt(1 + m[0] - m[4] - m[8]); return [0.25 * s, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
      if (m[4] > m[8]) { const s = 2 * Math.sqrt(1 + m[4] - m[0] - m[8]); return [(m[1] + m[3]) / s, 0.25 * s, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
      const s = 2 * Math.sqrt(1 + m[8] - m[0] - m[4]); return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, 0.25 * s, (m[3] - m[1]) / s];
    };
    const seatEye = [...playerEyes("You")] as number[];
    const sideEye = (process.env.ZZ_SIDE ?? "-0.50,0.86,0.33").split(",").map(Number);
    const sideLook = (process.env.ZZ_LOOK ?? "0.03,0.78,0.31").split(",").map(Number);
    const v1 = { yaw: (FITTED.V1.yaw * Math.PI) / 180, pitch: (FITTED.V1.pitch * Math.PI) / 180 };
    const v1Look = [seatEye[0]! - Math.sin(v1.yaw) * Math.cos(v1.pitch), seatEye[1]! + Math.sin(v1.pitch), seatEye[2]! - Math.cos(v1.yaw) * Math.cos(v1.pitch)];
    const VIEWS: Record<string, { p: number[]; q: number[] }> = { seat: { p: seatEye, q: turned(seatEye, [0, TABLE.feltY, 0]) }, side: { p: sideEye, q: turned(sideEye, sideLook) }, v1: { p: seatEye, q: turned(seatEye, v1Look) } };
    const write = (view: string, variant: string, away: string[]) => {
      const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [[0, JSON.parse(JSON.stringify(w[s]))]]])) as Record<string, [number, Record<string, unknown>][]>;
      const hands = slices.hands![0]![1] as Record<string, unknown>;
      slices.hands![0]![1] = { ...hands, head: { ...(hands.head as object), p: VIEWS[view]!.p, q: VIEWS[view]!.q } };
      const list = (slices.things![0]![1] as { list: (Thing | null)[] }).list;
      for (const id of away) { const t = list.find((g) => g && g.id === id); if (!t) throw new Error(`no ${id}`); t.where = "away"; }
      const take = {
        format: "vr-poker-world-take", version: 1, preset: "night.first", seed: SEED, mode: "capture", startTick: w.tick, ticks: 0, clock: clockNumbers(), autoplay: false, cards: null, line: null,
        captions: w.ui.captionsOn, script: [], slices,
        sound: [], soundCount: [[0, 0]], disturbances: [], standIns: [`made by hand: night.first, seed ${SEED}, mode capture, the player played by the game, the list read, stepped to tick ${w.tick} by the probe zz_resttake${away.length ? `, said away: ${away.join(", ")}` : ""}; the head set by the probe (${view})`],
      };
      const text = JSON.stringify(take) + "\n";
      const out = `${DIR}/see.rest.tick${w.tick}.${view}.${variant}.${TAG}.take.json`;
      writeFileSync(out, text);
      console.log(`ZZS TAKE ${view} ${variant}: tick ${w.tick}, ${out}, ${text.length} bytes, sha256 ${createHash("sha256").update(text).digest("hex")}`);
    };
    const row = (t: Thing) => `${t.id} kind ${t.kind} size ${kindOf(t.kind).size.join(" ")} where ${t.where} p ${t.p.join(" ")} q ${t.q.join(" ")}`;
    const places = [0, 1, 2, 3, 4].map((slot) => rowPlace("You", slot));
    let cards: Thing[] = [];
    while (w.tick < 5200 && !w.game.over) {
      n.engine.step(1);
      const lying = w.things.list.filter((t) => t && t.kind === "card" && t.where === "table" && t.heldBy === null && drawnOnMove(n.engine.world, t, w.tick) === null);
      cards = places.map((at) => lying.find((t) => Math.abs(t.p[0] - at[0]) < 1e-9 && Math.abs(t.p[2] - at[1]) < 1e-9)).filter((t): t is Thing => Boolean(t));
      if (cards.length === 5) break;
    }
    if (cards.length !== 5) throw new Error(`no five cards at rest in the row by tick ${w.tick}`);
    for (let i = 0; i < Number(process.env.ZZ_MORE ?? 2); i++) n.engine.step(1);
    console.log(`ZZS REST tick ${w.tick}`);
    for (const c of cards) console.log(`ZZS ROW CARD ${row(c)}`);
    for (const id of ["roll.You.0", "glass.You"]) console.log(`ZZS ROW THING ${row(w.things.list.find((t) => t && t.id === id)!)}`);
    const ids = cards.map((c) => c.id);
    write("seat", "a", []);
    write("seat", "b", ids);
    write("seat", "c", ["roll.You.0", "glass.You"]);
    write("v1", "a", []);
    write("side", "a", []);
    write("side", "c", ["roll.You.0", "glass.You"]);
    // The pick-up (the lead's B5880 (2), a read, no bar): the first tick on which a hand of the player holds his fan.
    const hs = (w as unknown as { hands: Record<string, { holds: string | null; wrist: { p: number[]; q: number[] } }> }).hands;
    const mm = (v: number[]) => v.map((x) => (x * 1000).toFixed(2)).join(", ");
    for (const side of ["left", "right"]) console.log(`ZZS HAND AT REST tick ${w.tick} ${side}: holds ${hs[side]!.holds}, wrist p (${mm(hs[side]!.wrist.p)}) mm, q (${hs[side]!.wrist.q.map((x) => x.toFixed(6)).join(", ")})`);
    let took = "";
    while (w.tick < 5600 && !w.game.over && !took) { n.engine.step(1); for (const side of ["left", "right"]) if (hs[side]!.holds === "fan.You") took = side; }
    if (!took) console.log(`ZZS PICK-UP: no hand holds fan.You by tick ${w.tick}`);
    else {
      console.log(`ZZS PICK-UP tick ${w.tick}: the ${took} hand holds fan.You, wrist p (${mm(hs[took]!.wrist.p)}) mm, q (${hs[took]!.wrist.q.map((x) => x.toFixed(6)).join(", ")})`);
      for (const c of cards) { const t = w.things.list.find((g) => g && g.id === c.id)!; console.log(`ZZS PICK-UP CARD ${t.id}: where ${t.where}, heldBy ${JSON.stringify(t.heldBy)}, p (${mm(t.p)}) mm, way ${t.data.path ? "going" : "none"}`); }
    }
    for (const [k, v] of Object.entries(VIEWS)) console.log(`ZZS head ${k} p (${v.p.join(", ")}), q (${v.q.map((x) => x.toFixed(6)).join(", ")})`);
  }, 300000);
});
