// B8843 REPLAY HARNESS, not a gate and not for a join (kept on agent/ui-placer-runtime-harness only): the captions of two nights tick by tick, and placeCaption on seeded made-up inputs, written out to compare two trees.
import { beforeAll, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { eyesView, placeCaption, type PlacerInput } from "../src/ui/placer";
import { faceBox } from "../src/ui/system";
import { config } from "../src/core/config";

// EQ_OUT: where the three dumps go (a prefix under out/); CASES: how many made-up placer inputs (6000).
const OUT = process.env.EQ_OUT ?? "out/eq/x";
mkdirSync(dirname(OUT), { recursive: true });
type V3 = [number, number, number];
type Q = [number, number, number, number];
const qmul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
beforeAll(async () => { await readTheList(); });

describe("equality dump", () => {
  it("nights", () => {
    for (const seed of [2, 1987]) {
      const n = startNight({ preset: "night.first", seed, captions: true, autoplay: true, mode: "capture" });
      const h = createHash("sha256");
      const rows: string[] = [];
      let shown = 0, placed = 0;
      for (let i = 0; i < 7200 && !n.engine.world.game.over; i++) {
        n.engine.step(1);
        const u = n.engine.world.ui as unknown as Record<string, unknown>;
        const caps = JSON.stringify(u.captions);
        h.update(`${i}|${caps}|${JSON.stringify(u.refusalPlace ?? null)}|${JSON.stringify(u.refusalLine ?? null)}\n`);
        if (caps !== "[]") { rows.push(`${i} ${caps}`); shown++; }
        placed += (u.captions as { place: unknown }[]).filter((x) => x.place).length;
      }
      writeFileSync(`${OUT}.night${seed}.txt`, rows.join("\n") + "\n");
      console.log(`EQ night seed ${seed}: ticks with captions ${shown}, placed caption-ticks ${placed}, sha ${h.digest("hex").slice(0, 16)}`);
      expect(shown).toBeGreaterThan(0);
    }
  }, 120_000);

  it("placer on made-up inputs", () => {
    const c = config;
    const n = startNight({ preset: "night.first", seed: 5, captions: true, autoplay: true, mode: "capture" });
    const r = rng(8843);
    const h = createHash("sha256");
    const rows: string[] = [];
    const base = eyesView({ p: [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] }, c);
    const MENS = ["Sal", "Vince", "Donnie"] as const;
    const box = (p: V3, hx: number, hy: number, hz: number) => ({ min: [p[0] - hx, p[1] - hy, p[2] - hz] as V3, max: [p[0] + hx, p[1] + hy, p[2] + hz] as V3 });
    const tableY = c.seat.tableHeightM;
    const rndBox = (near: boolean) => {
      const p: V3 = near ? [(r() - 0.5) * 0.9, tableY + r() * 0.35, 0.25 + r() * 0.6] : [(r() - 0.5) * 2.2, tableY + r() * 0.7, (r() - 0.5) * 1.6];
      return box(p, 0.02 + r() * 0.1, 0.02 + r() * 0.1, 0.02 + r() * 0.1);
    };
    const some = (most: number, near: boolean) => Array.from({ length: Math.floor(r() * (most + 1)) }, () => rndBox(near));
    let forced = 0, edge = 0;
    const CASES = Number(process.env.CASES ?? 6000);
    for (let k = 0; k < CASES; k++) {
      if (k % 40 === 0) n.engine.step(37);
      const w = n.engine.world;
      const yaw = (r() - 0.5) * (r() < 0.2 ? 3.0 : 1.4);
      const pitch = r() < 0.3 ? -0.3 - r() * 0.7 : (r() - 0.6) * 0.6;
      const qy: Q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
      const qx: Q = [Math.sin(pitch / 2), 0, 0, Math.cos(pitch / 2)];
      const q = qmul(qmul(qy, base.q as Q), qx);
      const eye: V3 = [(r() - 0.5) * 0.3, c.seat.eyeHeightM + (r() - 0.5) * 0.2, c.seat.tableDiameterM / 2 + 0.3 + (r() - 0.5) * 0.3];
      const view = r() < 0.15 ? { eye, q, fovXDegrees: 80 + r() * 30, fovYDegrees: 70 + r() * 30, minDepthM: 0.3 + r() * 0.3 } : { ...base, eye, q };
      const faces = MENS.map((m) => faceBox(w, m, c));
      const cards = r() < 0.6 ? box([(r() - 0.5) * 0.3, tableY + 0.05 + r() * 0.25, 0.45 + r() * 0.3], 0.12, 0.06, 0.05) : null;
      const input: PlacerInput = {
        view,
        speaker: faces[Math.floor(r() * 3)]!,
        faces,
        obstacles: some(8, false),
        tableObstacles: r() < 0.6 ? some(6, false) : undefined,
        softObstacles: r() < 0.7 ? some(4, true) : undefined,
        cardsHandObstacles: r() < 0.6 ? some(24, true) : undefined,
        reachObstacles: r() < 0.4 ? some(4, true) : undefined,
        exactObstacles: r() < 0.5 ? some(6, false) : undefined,
        exactCardsHand: r() < 0.4 ? some(6, true) : undefined,
        taken: r() < 0.3 ? some(2, false) : undefined,
        cards,
        widthCaps: 4 + r() * 24,
        heightCaps: 1.4 + Math.floor(r() * 3) * 1.3,
        textScale: r() < 0.15 ? 0.8 : undefined,
        distanceM: r() < 0.1 ? 0.4 + r() * 0.5 : undefined,
        bottomMarginDegrees: r() < 0.1 ? 2 + r() * 6 : undefined,
        ignoreHeldMargin: r() < 0.1 ? true : undefined,
        headRoomDegrees: r() < 0.1 ? 0.5 : undefined,
        guide: r() < 0.15 ? { x0: -0.5 + r() * 0.6, y0: -0.6 + r() * 0.5, x1: 0.2 + r() * 0.3, y1: 0.0 + r() * 0.3 } : r() < 0.5 ? null : undefined,
        lastPlace: r() < 0.5 ? { p: [(r() - 0.5) * 1.2, tableY + 0.2 + r() * 0.6, (r() - 0.5) * 0.8] } : r() < 0.5 ? null : undefined,
      };
      const out = placeCaption(input, c);
      if (out.forced) forced++;
      if (out.atEdge) edge++;
      const line = JSON.stringify(out);
      h.update(line + "\n");
      rows.push(line);
    }
    writeFileSync(`${OUT}.placer.txt`, rows.join("\n") + "\n");
    console.log(`EQ placer: ${CASES} cases, forced ${forced}, at edge ${edge}, sha ${h.digest("hex").slice(0, 16)}`);
    expect(rows.length).toBe(CASES);
  }, 120_000);
});
