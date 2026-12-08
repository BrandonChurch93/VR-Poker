// world.men.Vince.headDrawn AND world.men.Donnie.headDrawn HELD AGAINST THEIR HEADS AS DRAWN (the lead's B2948 and
// B2972 (2) and (4), Dec 7, 2026: "B2948's rows for Vince's and Donnie's slices"). Written by Sal's scene's second
// builder, who wrote the form for Sal (src/scenes/sal/built/headdrawn.ts, src/scenes/sal/puppet/drawnhead.ts,
// tests/scene.sal.head-slice.test.ts); the two men's sums are the men's builder's. RED until a man's system
// writes the slice: "no headDrawn on 3000 of 3000 ticks".
//
// THE FORM (B2948): headDrawn = { p, q, halfM, radiusM, next? { p, q } }. p: the middle of the box of the drawn
// head's skin in the head's own axes, in the room, metres. q: the drawn head's turn in the room (+z his forward,
// +y up, +x his left). halfM: the box's three half sizes along q's axes. radiusM: the least of the three. next
// (B2972 (2)): p and q as the head is drawn on the tick after, summed from the state the men's step leaves; the
// hands and the things step before the men and read it.
//
// THE ROWS, both tiers, night.later of seeds 2, 1987 and 3, the face smooth as the game's page draws it:
//   1. every tick 1..3000: the slice is written; p within 15 mm of the drawn box's middle (B2948);
//   2. every tick 1..3000: next of the tick before within 15 mm of the head drawn on the tick, 20 mm on the ticks
//      a new action starts (B2972 (2)); how many such ticks is printed;
//   3. the largest one-tick move of p no more than the drawn head's own (B2948), to the 0.17 mm a move between
//      two places written to 0.1 mm an axis is known to;
//   4. ticks 0, 58, 124, 324: the ellipsoid's surface within 20 mm of the drawn skin at the crown, both temples,
//      the brow and the nape (B2948; the five places and the measure: tests/scene.sal.head-form.helpers.ts).
// THE DRAWN BOX: the mesh of the head's file that carries the shapes (the first of the head's `skins`), in the
// axes of the mount it hangs on, the mount's scale left out; read once, on tick 0's draw, and carried by the
// mount after. NO SKIRT is left out here (Sal's head leaves out its neck's skirt below a height its file names;
// UNKNOWN to this file's writer whether these two heads carry one: the men's builder names it in `SKIRT_BELOW_Y`).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";
import { existsSync } from "node:fs";
import { inRoomOf, ownBoxOf, placesReadOf, type DrawnHead } from "./scene.sal.head-form.helpers";

type Man = "Vince" | "Donnie";
type Tier = "rough" | "film";
const MEN: readonly Man[] = ["Vince", "Donnie"];
const TIERS: readonly Tier[] = ["rough", "film"];
const NIGHTS = [2, 1987, 3] as const;
const LONG = 3000;
const FORM_TICKS = [0, 58, 124, 324] as const;
const WITHIN_M = 0.015;
const NEW_ACTION_WITHIN_M = 0.02;
const FORM_WITHIN_M = 0.02;
/** A slice's place is written to 0.1 mm an axis (`tidy`): a move between two of them is known to this and no nearer. */
const MOVE_ROUND_M = Math.sqrt(3) * 1e-4;
/** The height of the skin's own below which its points are the neck's skirt; none named. */
const SKIRT_BELOW_Y: Record<Man, number> = { Vince: -Infinity, Donnie: -Infinity };
const mm = (m: number): string => (m * 1000).toFixed(1);
const file = (man: Man, part: string, tier: Tier): string => repoPath("public", "assets", "men", `${man.toLowerCase()}-${part}.${tier}.glb`);
const onDisk = (man: Man, tier: Tier): boolean => existsSync(file(man, "body", tier)) && existsSync(file(man, "head", tier));

interface Drawn {
  root: THREE.Object3D;
  body: { mount: THREE.Object3D };
  head: { skins: { mesh: THREE.Mesh }[] } | null;
  stepped: boolean;
  drawAt(world: Readonly<World>, tick: number): unknown;
  dispose(): void;
}
const join = async (man: Man, tier: Tier): Promise<Drawn> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const b = await parseGlb(file(man, "body", tier));
  const h = await parseGlb(file(man, "head", tier));
  if (man === "Vince") {
    const vince = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
    seatVince(vince, config);
    return vince as unknown as Drawn;
  }
  const donnie = joinDonnie({ config, body: b.scene, animations: b.animations, tier, head: headOf("Donnie", tier, h.scene), lines } as never);
  seatDonnie(donnie, config);
  return donnie as unknown as Drawn;
};
const far = (p: readonly number[] | undefined, at: THREE.Vector3): number | undefined => (p ? Math.hypot(p[0]! - at.x, p[1]! - at.y, p[2]! - at.z) : undefined);
interface Tally { most: number; tick: number; over: number }
const put = (r: Tally, d: number, t: number, bar: number): void => {
  if (d > bar) r.over++;
  if (d > r.most) [r.most, r.tick] = [d, t];
};

for (const man of MEN)
  describe.skipIf(!TIERS.every((tier) => onDisk(man, tier)))(`B2948 and B2972 (2): world.men.${man}.headDrawn stands where his head is drawn`, () => {
    for (const tier of TIERS)
      for (const seed of NIGHTS)
        it(`${man}, ${tier}, night.later seed ${seed}: p and next within 15 mm on ticks 1 to ${LONG} (next 20 mm where a new action starts); p's largest move no more than the drawn head's; the ellipsoid within 20 mm of the skin at five places on ticks ${FORM_TICKS.join(", ")}`, { timeout: 180_000 }, async () => {
          await readTheList();
          const take = makeWorldTake({ preset: "night.later", seed, ticks: LONG + 2 });
          const drawn = await join(man, tier);
          try {
            drawn.stepped = false;
            expect(drawn.head, "the man was joined without his head").not.toBeNull();
            const head: DrawnHead = { root: drawn.root, skin: drawn.head!.skins[0]!.mesh, axes: drawn.body.mount, skirtBelowY: SKIRT_BELOW_Y[man] };
            let before = worldAt(take, 0);
            drawn.drawAt(before, 0);
            const box = ownBoxOf(head);
            const at = inRoomOf(head, box.middle);
            const was = at.clone();
            const own: Tally = { most: 0, tick: 0, over: 0 };
            const next: Tally = { most: 0, tick: 0, over: 0 };
            const nextNew: Tally = { most: 0, tick: 0, over: 0 };
            const moves = { p: { most: 0, tick: 0 }, drawn: { most: 0, tick: 0 } };
            let unwritten = 0;
            let nextUnwritten = 0;
            let starts = 0;
            const places: string[] = [];
            const formAt = (world: Readonly<World>, t: number): void => {
              const slice = world.men[man].headDrawn;
              if (!slice) return void places.push(`tick ${t}: no headDrawn`);
              const now = ownBoxOf(head);
              const reads = placesReadOf(head, slice);
              console.log(
                `B2948 ${man} ${tier}, seed ${seed}, tick ${t} (${world.men[man].action}): p ${mm(far(slice.p, inRoomOf(head, now.middle))!)} mm from the middle of the tick's own skin's box (half sizes ${mm(now.half.x)}, ${mm(now.half.y)}, ${mm(now.half.z)} mm against halfM ${slice.halfM.map(mm).join(", ")}); the ellipsoid beyond the skin: ` +
                  reads.map((r) => `${r.name} ${r.offM === null ? "NO SKIN MET" : mm(r.offM)}`).join("; ") + " mm",
              );
              for (const r of reads) if (r.offM === null || Math.abs(r.offM) > FORM_WITHIN_M) places.push(`tick ${t} ${r.name} ${r.offM === null ? "no skin met" : mm(r.offM) + " mm"}`);
            };
            formAt(before, 0);
            for (let t = 1; t <= LONG; t++) {
              const world = worldAt(take, t);
              drawn.drawAt(world, t);
              inRoomOf(head, box.middle, at);
              const drawnMove = at.distanceTo(was);
              if (drawnMove > moves.drawn.most) moves.drawn = { most: drawnMove, tick: t };
              was.copy(at);
              const sWas = before.men[man];
              const sNow = world.men[man];
              const started = sNow.action !== sWas.action || sNow.actionSince !== sWas.actionSince;
              if (started) starts++;
              const dOwn = far(sNow.headDrawn?.p, at);
              if (dOwn === undefined) unwritten++;
              else put(own, dOwn, t, WITHIN_M);
              const dNext = far(sWas.headDrawn?.next?.p, at);
              if (dNext === undefined) nextUnwritten++;
              else if (started) put(nextNew, dNext, t, NEW_ACTION_WITHIN_M);
              else put(next, dNext, t, WITHIN_M);
              const pWas = sWas.headDrawn?.p;
              const pNow = sNow.headDrawn?.p;
              if (pWas && pNow) {
                const pMove = Math.hypot(pNow[0] - pWas[0], pNow[1] - pWas[1], pNow[2] - pWas[2]);
                if (pMove > moves.p.most) moves.p = { most: pMove, tick: t };
              }
              if ((FORM_TICKS as readonly number[]).includes(t)) formAt(world, t);
              before = world;
            }
            console.log(
              `B2948, B2972 (2) ${man} ${tier}, night.later seed ${seed}, ticks 1..${LONG}: no headDrawn on ${unwritten} ticks, no next on ${nextUnwritten}; a new action starts on ${starts} ticks; ` +
                `p on its own tick: most ${mm(own.most)} mm (tick ${own.tick}), over 15 mm on ${own.over}; next of the tick before, the other ticks: most ${mm(next.most)} mm (tick ${next.tick}), over 15 mm on ${next.over}; ` +
                `the ticks a new action starts: most ${mm(nextNew.most)} mm (tick ${nextNew.tick}), over 20 mm on ${nextNew.over}; ` +
                `the largest move of p in one tick ${mm(moves.p.most)} mm (tick ${moves.p.tick}), the drawn head's own ${mm(moves.drawn.most)} mm (tick ${moves.drawn.tick}); ` +
                `the drawn box read on tick 0: half sizes ${mm(box.half.x)}, ${mm(box.half.y)}, ${mm(box.half.z)} mm`,
            );
            expect(unwritten, `ticks of ${LONG} on which world.men.${man} holds no headDrawn`).toBe(0);
            expect(own.over, `ticks on which p stands over 15 mm from the drawn box's middle (most ${mm(own.most)} mm at tick ${own.tick})`).toBe(0);
            expect(nextUnwritten, `ticks of ${LONG} on which the world of the tick before holds no headDrawn.next`).toBe(0);
            expect(next.over, `ticks with no new action on which next stands over 15 mm from the drawn head (most ${mm(next.most)} mm at tick ${next.tick})`).toBe(0);
            expect(nextNew.over, `ticks a new action starts on which next stands over 20 mm from the drawn head (most ${mm(nextNew.most)} mm at tick ${nextNew.tick})`).toBe(0);
            expect(moves.p.most, `the largest one-tick move of p (${mm(moves.p.most)} mm at tick ${moves.p.tick}) against the drawn head's own (${mm(moves.drawn.most)} mm at tick ${moves.drawn.tick})`).toBeLessThanOrEqual(moves.drawn.most + MOVE_ROUND_M);
            expect(places, "places where the ellipsoid's surface stands over 20 mm from the drawn skin").toEqual([]);
          } finally {
            drawn.dispose();
          }
        });
  });
