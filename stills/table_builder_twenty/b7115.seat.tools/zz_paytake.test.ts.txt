// zz_paytake: a reading tool of table_builder_twenty's (the lead's B6759 step 5 and B6785 (4)), made after
// zz_dealseetake. The night (night.first, seed ZZ_SEED, mode capture, the player played by the game, the sound's
// list read first) is stepped tick by tick; on each tick of ZZ_TICKS the state is written down as a take of one
// state for the page to draw, the head set at the seat's eye turned to the felt's middle. Printed a tick: the
// rows of ZZ_MAN's stacks that are on a way or stamped for a push. No bar is read.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { TAKE_SLICES, startNight } from "../src/capture/worldtake";
import { eyesOf as playerEyes, TABLE } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.ZZ_SEED ?? 1987);
const MAN = String(process.env.ZZ_MAN ?? "Donnie");

describe("zz pay take", () => {
  it("writes the takes", async () => {
    const read = await readTheList();
    console.log(`ZZS LINES TIMED: ${read.said}`);
    const DIR = process.env.ZZ_OUTDIR!;
    const TAG = process.env.ZZ_TAG!;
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
    const write = () => {
      const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [[0, JSON.parse(JSON.stringify(w[s]))]]])) as Record<string, [number, Record<string, unknown>][]>;
      const hands = slices.hands![0]![1] as Record<string, unknown>;
      slices.hands![0]![1] = { ...hands, head: { ...(hands.head as object), p: eye, q } };
      const take = {
        format: "vr-poker-world-take", version: 1, preset: "night.first", seed: SEED, mode: "capture", startTick: w.tick, ticks: 0, clock: clockNumbers(), autoplay: false, cards: null, line: null,
        captions: w.ui.captionsOn, script: [], slices,
        sound: [], soundCount: [[0, 0]], disturbances: [], standIns: [`made by hand: night.first, seed ${SEED}, mode capture, the player played by the game, the list read, stepped to tick ${w.tick} by the probe zz_paytake`],
      };
      const text = JSON.stringify(take) + "\n";
      const out = `${DIR}/pay.tick${w.tick}.${TAG}.take.json`;
      writeFileSync(out, text);
      console.log(`ZZP TAKE tick ${w.tick}, ${out}, ${text.length} bytes, sha256 ${createHash("sha256").update(text).digest("hex")}`);
    };
    const row = (t: Thing) => `${t.id} where ${t.where} way ${t.data.path === true} spot ${String(t.data.spot)} mv ${String(t.data.mvKind)} first ${String(t.data.mvFirst)} by ${String(t.data.mvAction)} since ${String(t.data.mvSince)} cut ${String(t.data.mvCut)} p ${t.p.map((v) => v.toFixed(4)).join(" ")}`;
    const ticks = new Set(String(process.env.ZZ_TICKS ?? "").split(",").filter(Boolean).map(Number));
    const last = Math.max(...ticks);
    const men = (w as unknown as { men: Record<string, { action: string; actionSince: number; actionUntil: number }> }).men;
    for (let i = 0; i < last && !w.game.over; i++) {
      n.engine.step(1);
      if (!ticks.has(w.tick)) continue;
      const m = men[MAN]!;
      console.log(`ZZP MAN tick ${w.tick} ${MAN} "${m.action}" since ${m.actionSince} until ${m.actionUntil}`);
      for (const t of w.things.list) if (t && t.kind === "stack" && t.owner === MAN && (t.data.path === true || ["ante", "bet", "call", "raise"].includes(String(t.data.mvKind)))) console.log(`ZZP ROW tick ${w.tick} ${row(t)}`);
      write();
    }
    console.log(`ZZP head p (${eye.join(", ")}), q (${q.map((v) => v.toFixed(6)).join(", ")}); captions on ${String(w.ui.captionsOn)}`);
  }, 120000);
});
