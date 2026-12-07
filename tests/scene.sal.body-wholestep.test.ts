// SAL'S BODY DOES NOT MOVE BETWEEN ITS WHOLE STEPS, HIS FACE DRAWN SMOOTH (the lead's B2864, Dec 7, 2026:
// "B1298 (4) eased the mouth, lids, brows and laugh between the 15 Hz steps; it was not to move the body between
// its steps. ... the body's reads of the face (the shoulders' turn and the breath on the chest, and any other
// term of the face the body takes) are taken at the body's whole step whether the face is stepped or smooth; the
// face's own shapes stay eased. Row first, from your probe, on the page's own draw (stepped = false): Sal's left
// hold and right hold move 0 mm on every off-step tick of night.first seed 2 (bar 0.01 mm)").
//
// What it reads: the night as the engine alone plays it (autoplay) with the list read (its ticks are the page's),
// Sal joined from the rough files and drawn alone by his scene's own `drawAt` on EVERY TICK with his face drawn
// smooth (`stepped: false`, what src/scenes/sal/built/index.ts hands him on the page since e8f72fa8e). On each
// tick: his left hold and his right hold (body.holds.L, body.holds.R) in the room, against the tick before.
// An off-step tick: one that is not a whole number of puppet steps from the start of his action
// (src/scenes/men/lookhold.ts, `sinceBodyStep`).
// THE BAR, the lead's, said here and not tuned toward: on every off-step tick each hold goes no further than
// 0.01 mm from the tick before.
// THE TICKS THE TABLE'S MONEY MOVES HIS RIGHT HAND ON (the lead's B2877 (2), Dec 7, 2026), told apart BY MEASURE
// ONLY, never by a list of ticks: (i) the top of the money in his stacks' place (src/scenes/sal/built/man.ts,
// `moneyTopInSalsPlace`, the number his right hand is lifted clear of) differs from the tick before, and (ii) his
// right hold's move on that tick is no larger than that change plus 0.01 mm. Each such tick is printed with its
// line, the move, the top's change and the move's share along up, and counted; it is not barred. "Not (a) [the
// lift read at his body's whole step]: his hand would stand in the money for up to 3 ticks after a stack grows; a
// hand that rises on the tick the money lands is the lesser thing." Every other off-step tick stays at 0.01 mm,
// and his left hold on every one.
// THE LIFT IS NOT ONE TO ONE WITH THE TOP (a clearance curve, `liftBlendClearance`): MEASURED seed 2, the move
// against the top's change: 3.81 against 4.0 mm, 5.41, 4.76 and 5.50 against 6.0 mm. Both are printed.
// NOT what it reads: his head's turn, his eyes and his face's shapes (they are eased); Vince and Donnie; the table.
//
// MEASURED before the mend (the probe of 2:31 to 2:43 PM MT, Dec 7, on the scratch merge a684281f2, seed 2, the
// left hold alone): 429 off-step ticks over 5 mm, 5,384 from 1 to 5 mm, 47,067 under 1 mm, 660 still; the largest
// 17.53 mm at tick 8,642 ("gather the cards"); with his face drawn in its steps 0 of 53,540.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { moneyTopInSalsPlace, seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

/** The furthest a hold may go in one tick between two steps of his body, mm (the lead's B2864). */
const HOLD_MOST_MM = 0.01;
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** Seed, the least off-step ticks the night must give, the row's limit in ms (seed 2's was set with the row; never lengthened). */
const NIGHTS = [
  [2, 40_000, 300_000],
  [1987, 70_000, 480_000],
  [3, 60_000, 480_000],
] as const;

describe("Sal's body between its whole steps, his face drawn smooth (B2864)", () => {
  for (const [seed, least, limit] of NIGHTS) {
    it(
      `night.first seed ${seed}: on every off-step tick his left hold and his right hold go no further than ${HOLD_MOST_MM} mm, but for his right hold on a tick the money's top in his stacks' place changes, and there no further than that change`,
      async () => {
        await readTheList();
        const man = await joinFromDisk("rough", { stepped: false });
        seatSal(man, config);
        expect(man.stepped, "his face is drawn smooth, as on the page").toBe(false);
        const holds = [
          { side: "left", node: man.body.holds.L as THREE.Object3D },
          { side: "right", node: man.body.holds.R as THREE.Object3D },
        ];
        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world = night.engine.world;
        const was = holds.map(() => new THREE.Vector3());
        const at = new THREE.Vector3();
        const read = holds.map(() => ({ over: 0, over5: 0, mid: 0, most: 0, where: "", first: [] as string[] }));
        const byMoney: string[] = [];
        let topWas = 0;
        let has = false;
        let ticks = 0;
        let off = 0;
        while (!world.game.over) {
          night.engine.step(1);
          ticks++;
          const s = world.men.Sal;
          const offStep = sinceBodyStep(world.tick, s.actionSince, K) > 0;
          if (offStep) off++;
          const top = moneyTopInSalsPlace(world);
          const topMm = Math.abs(top - topWas) * 1000;
          man.drawAt(world, world.tick);
          for (let i = 0; i < holds.length; i++) {
            holds[i]!.node.getWorldPosition(at);
            if (has && offStep) {
              const mm = at.distanceTo(was[i]!) * 1000;
              const r = read[i]!;
              const where = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, line ${s.lineId ?? "none"}`;
              if (mm > HOLD_MOST_MM) {
                if (holds[i]!.side === "right" && topMm > 0 && mm <= topMm + HOLD_MOST_MM) {
                  byMoney.push(`tick ${world.tick}, line ${s.lineId ?? "none"}, "${s.action}": the move ${mm.toFixed(2)} mm, the top's change ${((top - topWas) * 1000).toFixed(2)} mm, the move's share along up ${((at.y - was[i]!.y) * 1000 / mm).toFixed(3)}`);
                } else {
                  r.over++;
                  if (mm > 5) r.over5++;
                  else if (mm >= 1) r.mid++;
                  if (r.first.length < 8) r.first.push(`${mm.toFixed(2)} mm at ${where} (the top's change ${((top - topWas) * 1000).toFixed(2)} mm)`);
                }
              }
              if (mm > r.most) {
                r.most = mm;
                r.where = where;
              }
            }
            was[i]!.copy(at);
          }
          topWas = top;
          has = true;
        }
        man.dispose();
        for (let i = 0; i < holds.length; i++) {
          const r = read[i]!;
          console.log(
            `BODY WHOLESTEP seed ${seed}, his ${holds[i]!.side} hold: ${ticks} ticks read, ${off} off-step; over ${HOLD_MOST_MM} mm and not the money's on ${r.over} of them (over 5 mm ${r.over5}, 1 to 5 mm ${r.mid}); the largest move of all ${r.most.toFixed(2)} mm at ${r.where}${r.first.length ? `; the first: ${r.first.join("; ")}` : ""}`,
          );
        }
        console.log(`BODY WHOLESTEP seed ${seed}, his right hold on the ticks the money's top in his stacks' place changes (the lift is a clearance curve, not one to one with the top): ${byMoney.length}${byMoney.length ? `: ${byMoney.join(" | ")}` : ""}`);
        expect(off, "off-step ticks read").toBeGreaterThan(least);
        for (let i = 0; i < holds.length; i++) {
          const r = read[i]!;
          expect(r.over, `his ${holds[i]!.side} hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the money's; the first: ${r.first.join("; ")}`).toBe(0);
        }
      },
      limit,
    );
  }
});
