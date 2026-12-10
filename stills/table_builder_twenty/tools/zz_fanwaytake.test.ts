// A reading tool of table_builder_twenty's, never committed to a code branch (the lead's B5699 (3): how far the
// world's place of a man's card stands from the drawn one on the ticks between his row and his hand). The night
// (night.first, seed ZZ_SEED, mode capture, the player played by the game, the sound's list read first) is
// stepped tick by tick to its end or to tick ZZ_LAST. A man's card is "between his row and his hand" on a tick
// when it is Sal's, Vince's or Donnie's, on no path, not away, in no hand of the player's, and either in his fan
// with a share of its way under 1 or in his row with a share over 0 (cards.ts, fanUpOf). For each such card-tick
// a row is printed (the world's place and turn, the share), with what else the world has on that tick that could
// read the card's place: things in free flight, what the player's two hands hold, the keys' row. On every
// ZZ_EVERY-th such tick the state is written as a take of one state for the page to draw (the seat's eye).
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { TAKE_SLICES, startNight } from "../src/capture/worldtake";
import { eyesOf as playerEyes, TABLE } from "../src/scenes/table/layout";
import { fanUpOf, spotOf } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

describe("zz fanway take", () => {
  it("writes the takes", { timeout: 600_000 }, async () => {
    await readTheList();
    const DIR = process.env.ZZ_OUTDIR!;
    const SEED = Number(process.env.ZZ_SEED);
    const EVERY = Number(process.env.ZZ_EVERY ?? 4);
    const LAST = Number(process.env.ZZ_LAST ?? 100000);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const w = n.engine.world as unknown as Record<string, unknown> & { things: { list: Thing[] }; ui: { captionsOn: boolean }; tick: number; game: { over: boolean }; hands: { left: { holds: string | null }; right: { holds: string | null } } };
    const mid = [0, TABLE.feltY, 0];
    const eye = [...playerEyes("You")] as number[];
    const norm = (v: number[]) => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return v.map((x) => x / l); };
    const cross = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const z = norm([eye[0] - mid[0], eye[1] - mid[1], eye[2] - mid[2]]);
    const x = norm(cross([0, 1, 0], z));
    const y = cross(z, x);
    const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
    const s0 = 0.5 / Math.sqrt(m[0] + m[4] + m[8] + 1);
    const q = [(m[7] - m[5]) * s0, (m[2] - m[6]) * s0, (m[3] - m[1]) * s0, 0.25 / s0];
    const write = () => {
      const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [[0, JSON.parse(JSON.stringify(w[s]))]]])) as Record<string, [number, Record<string, unknown>][]>;
      const hands = slices.hands![0]![1] as Record<string, unknown>;
      slices.hands![0]![1] = { ...hands, head: { ...(hands.head as object), p: eye, q } };
      const take = {
        format: "vr-poker-world-take", version: 1, preset: "night.first", seed: SEED, mode: "capture", startTick: w.tick, ticks: 0, clock: clockNumbers(), autoplay: false, cards: null, line: null,
        captions: w.ui.captionsOn, script: [], slices,
        sound: [], soundCount: [[0, 0]], disturbances: [], standIns: [`made by hand: night.first, seed ${SEED}, mode capture, the player played by the game, the list read, stepped to tick ${w.tick} by the probe zz_fanwaytake; the head put at the seat's eye`],
      };
      const text = JSON.stringify(take) + "\n";
      const out = `${DIR}/fanway.seed${SEED}.tick${w.tick}.a.take.json`;
      writeFileSync(out, text);
      console.log(`ZZF TAKE seed ${SEED} tick ${w.tick}: ${out}, ${text.length} bytes, sha256 ${createHash("sha256").update(text).digest("hex").slice(0, 16)}`);
    };
    let onWayTicks = 0, takes = 0, rows = 0;
    for (let i = 0; i < LAST && !w.game.over; i++) {
      n.engine.step(1);
      const list = w.things.list;
      const on = list.filter((t) => t && t.kind === "card" && (t.data.seat === "Sal" || t.data.seat === "Vince" || t.data.seat === "Donnie") && !t.data.path && t.where !== "away" && t.heldBy === null
        && ((spotOf(t) === "fan" && fanUpOf(t) < 1) || (spotOf(t) === "row" && fanUpOf(t) > 0)));
      if (on.length === 0) continue;
      onWayTicks++;
      const flying = list.filter((t) => t && t.where === "air" && !t.data.path && t.heldBy === null && t.kind !== "card").map((t) => t.id);
      const keys = list.find((t) => t && t.id === "keys");
      const wrote = onWayTicks % EVERY === 0;
      for (const t of on) { rows++; console.log(`ZZF ROW seed ${SEED} tick ${w.tick} ${t.id} seat ${String(t.data.seat)} spot ${spotOf(t)} share ${fanUpOf(t).toFixed(4)} p ${t.p.join(" ")} q ${t.q.join(" ")} take ${wrote}`); }
      console.log(`ZZF TICK seed ${SEED} tick ${w.tick}: cards ${on.length}; flying [${flying.join(",")}]; the player's hands hold ${String(w.hands.left.holds)} and ${String(w.hands.right.holds)}; keys where ${keys ? keys.where : "none"} way ${keys ? keys.data.path === true : false} heldBy ${keys ? String(keys.heldBy) : ""}`);
      if (wrote) { write(); takes++; }
    }
    console.log(`ZZF END seed ${SEED}: last tick ${w.tick}, over ${w.game.over}; ticks with a man's card between his row and his hand ${onWayTicks}; card-ticks ${rows}; takes ${takes}`);
  });
});
