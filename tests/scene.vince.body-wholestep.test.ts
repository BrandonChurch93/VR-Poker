// VINCE'S BODY DOES NOT MOVE BETWEEN ITS WHOLE STEPS, HIS FACE DRAWN SMOOTH (the lead's B2864, Dec 7, 2026: "B1298
// (4) eased the mouth, lids, brows and laugh between the 15 Hz steps; it was not to move the body between its steps.
// ... the body's reads of the face (the shoulders' turn and the breath on the chest, and any other term of the face
// the body takes) are taken at the body's whole step whether the face is stepped or smooth; the face's own shapes
// stay eased. ... Then Vince and Donnie by the same row (their index.ts took the same line in e8f72fa8e)"; B2877
// (4): "those four files and no others. The two rows first, each seen failing. ... One commit per man"). Written
// from tests/scene.sal.body-wholestep.
//
// What it reads: night.first, seeds 2, 1987 and 3, as the engine alone plays it (autoplay) with the list read,
// Vince joined from the rough files of public/assets/men with his built head and his lines, seated, his reach
// registered as on the page, drawn alone by his scene's own `drawAt` on EVERY TICK with his face drawn smooth
// (`stepped` false, what src/scenes/vince/built/index.ts hands him on the page since e8f72fa8e). On each tick: his
// left hold and his right hold (body.holds.L, body.holds.R) in the room, against the tick before. An off-step
// tick: one that is not a whole number of puppet steps from the start of his action (src/scenes/men/lookhold.ts,
// `sinceBodyStep`).
// THE BAR, the lead's, said here and not tuned toward: on every off-step tick each hold goes no further than
// 0.01 mm from the tick before.
// TWO KINDS OF TICK ARE TOLD APART, BY MEASURE ONLY, never by a list of ticks; each is printed and counted in the
// whole-step rows and is held to 0 by a row of its own:
// (R) THE REACH'S. His right hold over 0.01 mm on an off-step tick on which the share of his reach to his money
//     (the draw's own `reached.share`, src/scenes/men/reach.ts) differs from the tick before's. MEASURED seed 2:
//     27 ticks, 34.75 to 47.01 mm (seed 1987: 52, 47.05 mm at the most; seed 3:
//     49, 49.75 mm at the most), each on the tick after an ante, a call, a push or a raise begins. reach.ts says why (`apply`,
//     "THE ACTION'S FIRST TICK: the table stamps his stacks with this action on the tick after it begins ... The
//     wrist is held where it was on the step before, for this tick alone; the way begins on the next"): the way's
//     first share is drawn one tick after his body's step (lines 793 to 806 of that file at b27bceff). Not his
//     face; not mended in his man.ts. NOT MET by the lead's word (B2994 (2)); whether the first share can wait
//     for the next whole step is the men's builder's to answer (B2995).
//     THE ROW'S READ (the lead's B4774, Dec 9, 2026). MEASURED on ff84d590, this file alone, with the count
//     below: the row reads NO tick. On seeds 2, 1987 and 3 the reach's share changes on 0 off-step ticks
//     (and on 232, 462 and 439 whole-step ticks), so the marked row passes on nothing and is red by its mark
//     ("Expect test to fail"). The mark is not moved here and the row is not called met: a row that reads no
//     tick says nothing of the hold. AN EMPTY READ IS RED BY A ROW OF ITS OWN ("the reach's row reads a
//     tick"), so it stays red whatever is done with the mark; what emptied the read is the lead's to hear by
//     name before any mark moves (B4774 (3)).
// (T) THE TALK'S. A hold over 0.01 mm on an off-step tick that stands (0.01 mm) when the tick is drawn again with
//     the world's talk as it stood the tick before: a line of another man's began or ended on that tick, and the
//     shoulders' turn of his last step is read from this tick's talk, not from that step's (the same cause as Sal's
//     seed 1987 tick 110,119, the lead's B2905 (C)). MEASURED: seed 2, 8 ticks, 0.23 to 0.48 mm on both holds (8,534; 25,494;
//     25,598; 26,434; 51,327; 62,946; 69,875; 70,307); seed 1987, 5 ticks, 0.67 mm at the most; seed 3, 11 ticks, 0.92 mm
//     at the most. NOT MET by the lead's word (B2994 (1)).
// NOT what it reads: his head's turn (it stays read at the tick, B2877 (3)), his eyes and his face's shapes (they
// are eased); the other two men; the table.
//
// MEASURED before the mend, seed 2, 53,724 off-step ticks: his left hold over 0.01 mm on 9,740 of them (7 over 5 mm, 7.12 mm at the most), his right on 9,550 (28 over
// 5 mm, 47.01 mm at the most); with the mend 8 and 35, every one the reach's or the talk's.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { registerReach } from "../src/scenes/men/reach";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

/** The furthest a hold may go in one tick between two steps of his body, mm (the lead's B2864). */
const HOLD_MOST_MM = 0.01;
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** Seed, the least off-step ticks the night must give, the rows' limit in ms (set with the row; never lengthened), the reach's row is NOT MET, the talk's row is NOT MET. */
const NIGHTS = [
  [2, 40_000, 300_000, true, true],
  [1987, 70_000, 480_000, true, true],
  [3, 60_000, 480_000, true, true],
] as const;

interface HoldRead { over: number; over5: number; mid: number; most: number; where: string; first: string[] }
interface NightRead {
  ticks: number;
  off: number;
  left: HoldRead;
  right: HoldRead;
  /** Off-step ticks on which the reach's share differs from the tick before's: the ticks the reach's row reads. */
  reachRead: number;
  /** Whole-step ticks on which the reach's share differs from the tick before's (printed; no row reads them). */
  reachOnStep: number;
  /** Right hold over the bar on an off-step tick the reach's share changed on: the move, mm, and where. */
  byReach: { mm: number; where: string }[];
  /** A hold over the bar on an off-step tick that stands with the talk of the tick before. */
  byTalk: string[];
}

/** One night read once for all its rows (the rows of a seed share it; each row run alone reads it within its own limit). */
const nights = new Map<number, Promise<NightRead>>();
const nightOf = (seed: number): Promise<NightRead> => {
  let read = nights.get(seed);
  if (!read) {
    read = readNight(seed);
    nights.set(seed, read);
  }
  return read;
};

const readNight = async (seed: number): Promise<NightRead> => {
  await readTheList();
  const file = (part: string): string => repoPath("public", "assets", "men", `vince-${part}.rough.glb`);
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const body = await parseGlb(file("body")), head = await parseGlb(file("head"));
  const man = joinVince({ config, body: body.scene, animations: body.animations, tier: "rough", head: headOf("Vince", "rough", head.scene), lines } as never);
  seatVince(man, config);
  man.stepped = false;
  const reach = reachVince(man, config);
  if (!reach) throw new Error("his reach was not made");
  const unregister = registerReach(reach);
  const left = man.body.holds.L as THREE.Object3D;
  const right = man.body.holds.R as THREE.Object3D;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const wasL = new THREE.Vector3(), wasR = new THREE.Vector3(), nowL = new THREE.Vector3(), nowR = new THREE.Vector3(), at = new THREE.Vector3();
  const blank = (): HoldRead => ({ over: 0, over5: 0, mid: 0, most: 0, where: "", first: [] });
  const out: NightRead = { ticks: 0, off: 0, left: blank(), right: blank(), reachRead: 0, reachOnStep: 0, byReach: [], byTalk: [] };
  const note = (r: HoldRead, mm: number, said: string): void => {
    r.over++;
    if (mm > 5) r.over5++;
    else if (mm >= 1) r.mid++;
    if (r.first.length < 8) r.first.push(said);
  };
  const talkNow = (): typeof world.talk => ({ ...world.talk, started: structuredClone(world.talk.started), speaking: structuredClone(world.talk.speaking), coming: structuredClone(world.talk.coming) });
  let talkWas = talkNow();
  let shareWas: number | null = null;
  let has = false;
  while (!world.game.over) {
    night.engine.step(1);
    out.ticks++;
    const s = world.men.Vince;
    const gone = sinceBodyStep(world.tick, s.actionSince, K);
    const offStep = gone > 0;
    if (offStep) out.off++;
    const shown = man.drawAt(world, world.tick) as { reached?: { share: number } | null };
    const share = shown.reached ? shown.reached.share : null;
    left.getWorldPosition(nowL);
    right.getWorldPosition(nowR);
    if (has && offStep) {
      const where = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, line ${s.lineId ?? "none"}`;
      const mmL = nowL.distanceTo(wasL) * 1000, mmR = nowR.distanceTo(wasR) * 1000;
      if (share !== shareWas) out.reachRead++;
      const reachs = mmR > HOLD_MOST_MM && share !== shareWas;
      if (reachs) out.byReach.push({ mm: mmR, where: `${where}; the reach's share ${shareWas === null ? "none" : shareWas.toFixed(3)} the tick before, ${share === null ? "none" : share.toFixed(3)} now` });
      const overL = mmL > HOLD_MOST_MM, overR = mmR > HOLD_MOST_MM && !reachs;
      if (overL || overR) {
        // The tick drawn again with the talk as it stood the tick before.
        man.drawAt({ ...world, talk: talkWas }, world.tick);
        const thenL = left.getWorldPosition(at).distanceTo(wasL) * 1000;
        const thenR = right.getWorldPosition(at).distanceTo(wasR) * 1000;
        const talks = (!overL || thenL <= HOLD_MOST_MM) && (!overR || thenR <= HOLD_MOST_MM);
        if (talks) {
          const parts = (["started", "speaking", "coming", "said"] as const).filter((key) => JSON.stringify(world.talk[key]) !== JSON.stringify(talkWas[key]));
          out.byTalk.push(`left ${mmL.toFixed(4)} mm, right ${mmR.toFixed(4)} mm at ${where}, ${gone} after his step; with the talk of the tick before ${thenL.toFixed(4)} and ${thenR.toFixed(4)} mm; of the talk changed on this tick: ${parts.join(", ") || "none of started, speaking, coming, said"}`);
        } else {
          if (overL) note(out.left, mmL, `${mmL.toFixed(2)} mm at ${where} (with the talk of the tick before ${thenL.toFixed(2)} mm)`);
          if (overR) note(out.right, mmR, `${mmR.toFixed(2)} mm at ${where} (with the talk of the tick before ${thenR.toFixed(2)} mm)`);
        }
      }
      if (mmL > out.left.most) {
        out.left.most = mmL;
        out.left.where = where;
      }
      if (mmR > out.right.most) {
        out.right.most = mmR;
        out.right.where = where;
      }
    }
    wasL.copy(nowL);
    wasR.copy(nowR);
    if (has && !offStep && share !== shareWas) out.reachOnStep++;
    shareWas = share;
    talkWas = talkNow();
    has = true;
  }
  unregister();
  man.dispose();
  for (const [side, r] of [["left", out.left], ["right", out.right]] as const) {
    console.log(
      `BODY WHOLESTEP Vince seed ${seed}, his ${side} hold: ${out.ticks} ticks read, ${out.off} off-step; over ${HOLD_MOST_MM} mm and not told apart on ${r.over} of them (over 5 mm ${r.over5}, 1 to 5 mm ${r.mid}); the largest move of all ${r.most.toFixed(2)} mm at ${r.where}${r.first.length ? `; the first: ${r.first.join("; ")}` : ""}`,
    );
  }
  const most = [...out.byReach].sort((a, b) => b.mm - a.mm)[0];
  console.log(`BODY WHOLESTEP Vince seed ${seed}, his right hold on the off-step ticks the reach's share changes (the reach's rows'): ${out.byReach.length} of the ${out.reachRead} off-step ticks his reach's share changes on (the ticks the row reads; on whole-step ticks it changes on ${out.reachOnStep})${most ? `; the largest ${most.mm.toFixed(2)} mm at ${most.where}; the first: ${out.byReach.slice(0, 4).map((m) => `${m.mm.toFixed(2)} mm at ${m.where}`).join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP Vince seed ${seed}, his holds on the off-step ticks they stand with the talk of the tick before (the talk rows'): ${out.byTalk.length}${out.byTalk.length ? `: ${out.byTalk.join(" | ")}` : ""}`);
  return out;
};

describe("Vince's body between its whole steps, his face drawn smooth (B2864)", () => {
  for (const [seed, least, limit, reachNotMet, talkNotMet] of NIGHTS) {
    it(
      `night.first seed ${seed}: on every off-step tick his left hold and his right hold go no further than ${HOLD_MOST_MM} mm, but for the ticks told apart by measure: the reach's (his right hold) and the talk's`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        expect(n.left.over, `his left hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the talk's; the first: ${n.left.first.join("; ")}`).toBe(0);
        expect(n.right.over, `his right hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the reach's or the talk's; the first: ${n.right.first.join("; ")}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: the reach's row reads a tick: his reach's share changes on at least one off-step tick (an empty read is red, B4774 (3))`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        expect(n.reachRead, `off-step ticks on which his reach's share changes (the ticks the reach's row reads); on whole-step ticks it changes on ${n.reachOnStep}`).toBeGreaterThan(0);
      },
      limit,
    );

    (reachNotMet ? it.fails : it)(
      `night.first seed ${seed}: his right hold stands on every off-step tick his reach's share changes on${reachNotMet ? ": NOT MET (B2994 (2)): the way's first share is drawn on the tick after his action begins (src/scenes/men/reach.ts lines 793 to 806, `apply`, THE ACTION'S FIRST TICK), one tick after his body's step; MEASURED 27, 52 and 49 ticks on seeds 2, 1987 and 3, 47.01, 47.05 and 49.75 mm at the most" : ""}`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        const most = [...n.byReach].sort((a, b) => b.mm - a.mm)[0];
        expect(n.byReach.length, `off-step ticks his right hold went over ${HOLD_MOST_MM} mm on with his reach's share changed; the largest: ${most ? `${most.mm.toFixed(2)} mm at ${most.where}` : "none"}`).toBe(0);
      },
      limit,
    );

    (talkNotMet ? it.fails : it)(
      `night.first seed ${seed}: his holds stand on every off-step tick whatever the talk does on it${talkNotMet ? ": NOT MET (B2994 (1), as Sal's B2905 (C)): the shoulders' turn of his last step is read from the talk of the tick drawn, not from the talk at that step; MEASURED 8, 5 and 11 ticks on seeds 2, 1987 and 3, 0.48, 0.67 and 0.92 mm at the most" : ""}`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        expect(n.byTalk.length, `off-step ticks a hold of his went over ${HOLD_MOST_MM} mm on that stand with the talk of the tick before: ${n.byTalk.join("; ")}`).toBe(0);
      },
      limit,
    );
  }
});
