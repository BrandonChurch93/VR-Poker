// VINCE'S AND DONNIE'S HANDS ARE NOT DRAWN IN THE TABLE (Dec 15, 2026; after the lead's B8024 (4)(i), "the hands
// under the table top at a top up", and B8039 (2), "Vince's resting hand ... under the top with his breath").
//
// The top up was not the only clip. MEASURED before this mend (src/scenes/men/handsunder.tool.ts, a whole night as
// drawn, seed 1987, rough, every 4th tick): a hand of Vince's under the table's top on 2,315 of 30,577 reads and of
// Donnie's on 1,431: Vince's check to 68.6 mm under the felt, Donnie showing his cards 67.1 mm, and Vince's resting
// hand under the rail with his breath on 1,967. The files' own poses hold it; the bodies are not made again here.
// What holds it now is src/scenes/men/tableguard.ts: a row of wrist moves for every clip whose hand is under the
// top (both hands), and a floor under a hand that lies near the top: it goes with the chest, down by its room and
// no further, and where the look's turn of the shoulders carries it onto the rail it is lifted to over the rail.
//
// What this file holds, by ticks and steps alone (no wall time is read):
//   1. every clip of the two files, both hands, every step, drawn at ticks through his breath: no point of a hand
//      under the top inside the table's edge. Not the right hand of a push clip: played bare it is where the file
//      has it, and in the game the reach lays it at his money (src/scenes/men/reach.ts; row 4 reads it there);
//   2. every row: as many steps as its clip, the first and the last where the file has them (or straight up from
//      there by under 5 mm where the file itself has an end under the top), and the moved wrist takes no step over
//      60 mm that the file does not take;
//   3. the floor: a hand with little room over the top goes along the top and up with the chest, sinks with it by
//      its room and no further, is lifted where it is carried to a place with no room, and a far one goes with the chest;
//   4. a whole night as drawn: no read of a hand of theirs under the top, but on a going-over of the reach's into
//      a push, which is printed with its depth (the reach's own: not this mend's).
// The table is read as the men's tests of record read it (tests/men.resthands.test.ts): the felt's top inside
// TABLE.feltRadius, the rail's top from there to TABLE.radius.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { seatThree, type Man, type SeatedMen, type Tier } from "../src/scenes/men/nightwrists.tool";
import { nightUnder, sayNight, sumOf } from "../src/scenes/men/handsunder.tool";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";
import { makeGuard, NEAR_OVER_M, type Guard, type GuardRow } from "../src/scenes/men/tableguard";
import { TABLE_NEAR_ROWS } from "../src/scenes/men/tableguard.near";
import { TABLE_GUARD_ROWS } from "../src/scenes/men/tableguard.rows";
import { readClipSteps } from "../src/scenes/men/topuphands.tool";

type Two = Exclude<Man, "Sal">;
const MEN: readonly Two[] = ["Vince", "Donnie"];
/** The bar of a wrist's step (tests/men.wriststeps.test.ts), metres. */
const BAR_M = 0.06;
/** Ticks through a breath of each: Vince's is lowest on tick 198 (4.4 s a breath, 60 ticks a second). */
const TICKS = [0, 101, 198] as const;

type Posed = { root: THREE.Object3D; pose(name: string, step: number): void; bones: readonly THREE.Object3D[] };

for (const tier of ["rough", "film"] as const satisfies readonly Tier[]) {
  describe(`the men's hands over the table's top, ${tier}`, () => {
    let seated: SeatedMen | null = null;
    const get = async (): Promise<SeatedMen> => (seated ??= await seatThree(tier));

    for (const m of MEN) {
      it(`${m}: no point of a hand is under the top on any step of any clip, as drawn through his breath`, async () => {
        const s = await get();
        const under: string[] = [];
        let read = 0, lowest = Infinity;
        for (const tick of TICKS) {
          for (const r of readClipSteps(s, m, "", 2, "drawn", tick)) {
            if (r.side === "R" && PUSH_STEPS[r.clip]) continue;
            read++;
            if (r.lowestMm !== null) lowest = Math.min(lowest, r.lowestMm);
            if (r.under > 0) under.push(`tick ${tick} ${r.clip} step ${r.step} ${r.side}: ${r.under} of ${r.of}, to ${r.lowestMm?.toFixed(1)} mm`);
          }
        }
        console.log(`${m} ${tier}, every clip drawn at ${TICKS.length} ticks of his breath: ${read} hand reads; the lowest point of a hand inside the table's edge ${lowest.toFixed(1)} mm over the top`);
        expect(read).toBeGreaterThan(3000);
        expect(under).toEqual([]);
      }, 900_000);

      it(`${m}: every row has its clip's steps, leaves an end where the file has it or straight over it, and takes no wrist step over 60 mm that the file does not take`, async () => {
        const s = await get();
        const man = s.men[m] as unknown as Posed;
        const guard = makeGuard(man, new Set(Object.keys(s.steps)))!;
        const prefix = `${m.toLowerCase()}.`;
        const clips = Object.keys(TABLE_GUARD_ROWS).filter((n) => n.startsWith(prefix));
        // As the made file has them (src/scenes/men/tableguard.tool.ts --write): 9 clips of Vince's, 25 of Donnie's.
        expect(clips.length).toBe(m === "Vince" ? 9 : 25);
        const over: string[] = [], endsUp: string[] = [];
        let longest = 0;
        for (const clip of clips) {
          expect(guard.clips).toContain(clip);
          const row = TABLE_GUARD_ROWS[clip]!;
          const both: GuardRow[] = row.other ? [row, row.other] : [row];
          if (row.other) expect(row.other.side).not.toBe(row.side);
          // The right hand of a push clip is the reach's: no row moves it.
          if (PUSH_STEPS[clip]) expect(both.map((r) => r.side)).toEqual(["L"]);
          const n = s.steps[clip]!;
          for (const r of both) {
            expect(r.steps.length, `${clip} ${r.side}`).toBe(n);
            // An end is where the file has it, or straight up from there by under 5 mm (an end the file itself
            // has under the top: Vince's check begins 2.4 mm under the rail's top).
            for (const end of [r.steps[0]!, r.steps[n - 1]!]) {
              expect([end[0], end[2]], `${clip} ${r.side}`).toEqual([0, 0]);
              expect(end[1], `${clip} ${r.side}`).toBeGreaterThanOrEqual(0);
              expect(end[1], `${clip} ${r.side}`).toBeLessThan(0.005);
              if (end[1] > 0) endsUp.push(`${clip} ${r.side} ${(end[1] * 1000).toFixed(1)} mm`);
            }
            const hand = man.bones.find((o) => o.name === `hand_${r.side}`)!;
            const file: THREE.Vector3[] = [], moved: THREE.Vector3[] = [];
            for (let step = 0; step < n; step++) {
              man.pose(clip, step);
              man.root.updateMatrixWorld(true);
              file.push(hand.getWorldPosition(new THREE.Vector3()));
              guard.apply({ name: clip, step, as: clip } as Parameters<typeof guard.apply>[0]);
              man.root.updateMatrixWorld(true);
              moved.push(hand.getWorldPosition(new THREE.Vector3()));
            }
            expect(Math.abs(moved[0]!.distanceTo(file[0]!) - r.steps[0]![1])).toBeLessThan(1e-5);
            expect(Math.abs(moved[n - 1]!.distanceTo(file[n - 1]!) - r.steps[n - 1]![1])).toBeLessThan(1e-5);
            for (let k = 1; k < n; k++) {
              const own = file[k]!.distanceTo(file[k - 1]!), now = moved[k]!.distanceTo(moved[k - 1]!);
              longest = Math.max(longest, now);
              if (now > Math.max(BAR_M, own) + 1e-4) over.push(`${clip} ${r.side} step ${k - 1} to ${k}: ${(now * 1000).toFixed(1)} mm (the file's ${(own * 1000).toFixed(1)} mm)`);
            }
          }
        }
        console.log(`${m} ${tier}: ${clips.length} clips with a row, ${clips.filter((c) => TABLE_GUARD_ROWS[c]!.other).length} of them for both hands; the moved wrist's longest step ${(longest * 1000).toFixed(1)} mm`);
        console.log(`${m} ${tier}: ends lifted straight up: ${endsUp.length ? endsUp.join("; ") : "none"}`);
        // The two top up rows are as the first mend made them: their ends are the file's.
        expect(endsUp.filter((e) => e.includes("top-up"))).toEqual([]);
        expect(over).toEqual([]);
      }, 300_000);

      it(`${m}: a hand with little room goes with the chest, sinks no further than its room and is lifted where it is carried to no room; a far one rides the chest`, async () => {
        const s = await get();
        const man = s.men[m] as unknown as Posed;
        const clip = `${m.toLowerCase()}.action.idle-at-the-table.1`;
        const at = (step: number) => ({ name: clip, step, as: clip }) as Parameters<Guard["apply"]>[0];
        // Rows of this test's own, [as it stands, carried]: the right hand has 9 mm of room on step 0 wherever it
        // is; 4 mm on step 1 and is 3 mm under the top where it is carried to; is far on step 2; the left has none.
        const guard = makeGuard(man, new Set(Object.keys(s.steps)), {}, { [clip]: { R: [[0.009, 0.009], [0.004, -0.003], null] } })!;
        // With no place marked the sink is the caller's word and the hand is not carried: the sink is taken by the
        // hand's room, or lifted off, and never by more than the sink.
        expect(guard.liftOf(at(0), "R", 0)).toBe(0);
        expect(guard.liftOf(at(0), "R", 0.008)).toBe(0);
        expect(guard.liftOf(at(0), "R", 0.03)).toBeCloseTo(0.03 - 0.009 + NEAR_OVER_M, 9);
        expect(guard.liftOf(at(0), "R", -0.03)).toBe(0);
        expect(guard.liftOf(at(1), "R", 0.003)).toBe(0);
        expect(guard.liftOf(at(1), "R", 0.03)).toBeCloseTo(0.03 - 0.004 + NEAR_OVER_M, 9);
        expect(guard.liftOf(at(2), "R", 0.03)).toBe(0);
        expect(guard.liftOf(at(0), "L", 0.03)).toBe(0);
        // Laid on the bones with the place marked, the chest turned by `turn` and sunk by `downM` under the hand.
        const hand = man.bones.find((o) => o.name === "hand_R")!;
        const chest = man.root.getObjectByName("chest")!;
        const gone = (step: number, downM: number, turn: number): { flat: number; up: number; chestFlat: number; chestUp: number } => {
          man.pose(clip, step);
          man.root.updateMatrixWorld(true);
          const before = hand.getWorldPosition(new THREE.Vector3());
          guard.mark(at(step));
          chest.rotateY(turn);
          // The sink as the men's breath lays it: straight down in the room, whatever the bone's own frame is.
          const down = chest.parent!.worldToLocal(chest.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -downM, 0)));
          chest.position.copy(down);
          man.root.updateMatrixWorld(true);
          const rode = hand.getWorldPosition(new THREE.Vector3());
          guard.apply(at(step), downM);
          man.root.updateMatrixWorld(true);
          const now = hand.getWorldPosition(new THREE.Vector3());
          return { flat: Math.hypot(now.x - rode.x, now.z - rode.z), up: now.y - before.y, chestFlat: Math.hypot(rode.x - before.x, rode.z - before.z), chestUp: rode.y - before.y };
        };
        // Not turned, sunk 10 mm: down by its room and no further (3.5 mm: NEAR_OVER_M is left), along the top where it was.
        const sunk = gone(1, 0.01, 0);
        expect(sunk.chestFlat).toBeLessThan(2e-4);
        expect(sunk.chestUp).toBeLessThan(-0.009);
        expect(sunk.up).toBeCloseTo(-(0.004 - NEAR_OVER_M), 4);
        // Turned: it goes along the top with the chest (no hold), and is lifted to NEAR_OVER_M over the top it has
        // no room over there (3 mm under: 3.5 mm up), sunk or not.
        const carried = gone(1, 0.01, 0.03);
        expect(carried.chestFlat).toBeGreaterThan(0.002);
        expect(carried.flat).toBeLessThan(2e-4);
        expect(carried.up).toBeCloseTo(0.003 + NEAR_OVER_M, 4);
        const turned = gone(1, 0, 0.03);
        expect(turned.flat).toBeLessThan(2e-4);
        expect(turned.up).toBeCloseTo(Math.max(turned.chestUp, 0.003 + NEAR_OVER_M), 4);
        // Risen: it goes up with the chest.
        const risen = gone(1, -0.01, 0.03);
        expect(risen.flat).toBeLessThan(2e-4);
        expect(risen.up).toBeCloseTo(risen.chestUp, 4);
        expect(risen.up).toBeGreaterThan(0.009);
        // Room wherever it is carried: turned and sunk it goes down by that room.
        const roomy = gone(0, 0.02, 0.03);
        expect(roomy.flat).toBeLessThan(2e-4);
        expect(roomy.up).toBeCloseTo(-(0.009 - NEAR_OVER_M), 4);
        // A far hand goes with the chest whole.
        const far = gone(2, 0.01, 0.03);
        expect(far.flat).toBeLessThan(1e-6);
        expect(far.up).toBeCloseTo(far.chestUp, 6);
        expect(far.up).toBeLessThan(-0.009);
        // The made rows hold his rest: the right hand of his idle's first step has a near row.
        expect(TABLE_NEAR_ROWS[clip]?.R?.[0] ?? null).not.toBeNull();
      }, 120_000);
    }

    if (tier === "rough") {
      it("a whole night as drawn, seed 1987: no hand of Vince's or Donnie's is read under the top, but on the reach's going-over into a push", async () => {
        const s = await get();
        const n = await nightUnder(1987, s, 4);
        for (const line of sayNight(n)) if (!line.startsWith("Sal") && !line.startsWith("SUM Sal")) console.log(line);
        const notReach: string[] = [], reach: string[] = [];
        for (const r of n.rows) {
          if (r.man === "Sal" || r.under === 0) continue;
          const clip = r.drawn.replace(/\+mix$/, "");
          const say = `${r.man} ${r.side} ${r.drawn}: ${r.under} of ${r.reads}, to ${(-r.deepestMm).toFixed(1)} mm (tick ${r.tick})`;
          if (r.side === "R" && PUSH_STEPS[clip] && r.drawn.endsWith("+mix")) reach.push(say);
          else notReach.push(say);
        }
        console.log(`MEASURE, the reach's going-over into a push (not this mend's): ${reach.length ? reach.join("; ") : "none"}`);
        expect(n.ticks).toBeGreaterThan(50_000);
        for (const m of MEN) expect(sumOf(n, m).reads).toBeGreaterThan(20_000);
        expect(notReach).toEqual([]);
      }, 1_200_000);
    }
  });
}
