// THE NOD OF A SPOKEN LINE IN THE SUM OF SAL'S DRAWN HEAD (the lead's B3208 (2), Dec 7, 2026: "the 3 degree pitch
// (6.32 to 9.33 degrees in 12 ticks while idle with the sum left at 6.32): find what in the drawer makes it").
//
// WHAT MAKES IT (MEASURED by a print of each part's share, 11:40 PM MT, Dec 7, 2026, night.later seed 1987, the
// clippers bought on tick 30, ticks 612 to 634): the nod of the line he says. public/faces/A1.10.json holds
// ["nod", frame 32, 3 degrees, rise 5, fall 9]; he says A1.10 from tick 596, and the drawer's face pitches from
// -3.67 degrees to -0.67 at tick 628 and back, while the sum's turn stays at -3.67: the sum's face player was
// asked with no file of the line (./headdrawn.ts `turnOf`), so src/faces/face.ts laid no accent. The pose gives
// none of it (idle-at-the-table.1 step 0 held, look 1.000, no mix). The sum given the drawer's own face stood 0.1
// mm from the drawn middle on all 23 ticks; the sum as it was, 10.7 mm at tick 628.
//
// THE ROW (night.later, ticks 1 to 3,000, seeds 1987, 2 and 3, both tiers, the game's draw): on every tick the
// turn the read gives (world.men.Sal.headDrawn.q) stands within THE BAR of the turn of the drawn bone `head`.
// THE BAR is read by the row, not set beside it: half the smallest nod or lift any of Sal's files in
// public/faces holds, so a nod left out of the sum is over it at its peak.
// Read beside it, no bar: the breath's chest and depth the sum's face player gives against the drawer's face
// (a line's beats deepen his breath, and his breath lifts his chest), and how far world.men.Sal.headDrawn.p
// stands from the middle of the drawn skin's box.
//
// SEEN RED on e91cbc36 at 11:52 PM MT, Dec 7, 2026, 6 of 6: the read's turn 3.01 degrees from the drawn bone's at
// the most (ticks 139, 156), over the bar on 35 (seed 1987), 42 (seed 2) and 42 (seed 3) ticks, the same on both
// tiers; p 11.6 mm rough and 10.7 mm film from the drawn middle; the breath's depth 0.6 off on seeds 2 and 3.
// MEASURED with the line's made numbers in the sum (11:54 PM MT): 6 of 6; the turn at the most 0.33 degrees
// (seed 1987, tick 323), 0.05 (seed 2), 0.02 (seed 3); p at the most 7.2 mm (seed 1987, tick 323), 4.0 mm, 1.2
// mm; the breath's chest and depth 0.0000 off on every tick.
//
// SEEN RED AGAIN on the merge with the join's b932b68c (52ab43ac, 12:38 AM MT, Dec 8, 2026), 0 of 6, with no
// nod in it: 3.09 degrees (seed 1987, tick 2699, no line said), 3.09 (seed 2), 1.85 (seed 3), over the bar on 34,
// 31 and 25 ticks; p 7.4 mm. The wrist's 9fd54abbe (the lead's B2864) has the drawer take the shoulders' turn
// and the breath of his face as it stood on his body's last step, and the sum still turned his shoulders on
// every tick. The sum now does as the drawer (headdrawn.ts, "HIS BODY READS HIS FACE AT ITS OWN WHOLE STEP");
// the breath read beside the row is the one the sum lifts his chest by (`stepBreathAt` between two steps).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { headTurnAt, stepBreathAt } from "../src/scenes/sal/built/headdrawn";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { seatSal } from "../src/scenes/sal/built/man";
import {
  builtOnDisk,
  joinFromDisk,
  repoPath,
} from "../src/scenes/sal/built/testing";

const TICKS = 3000;
const SEEDS = [1987, 2, 3] as const;
const DEG = 180 / Math.PI;
const mm = (m: number): string => (m * 1000).toFixed(1);

/** The nods and lifts of Sal's files: how many files, how many accents, the smallest, degrees. */
const nodsOnDisk = (): { files: number; nods: number; least: number } => {
  const dir = repoPath("public", "faces");
  let files = 0;
  let nods = 0;
  let least = Infinity;
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    const d = JSON.parse(readFileSync(`${dir}/${name}`, "utf8")) as {
      man?: string;
      accents?: [string, number, number, number, number][];
    };
    if (d.man !== "Sal" || !Array.isArray(d.accents)) continue;
    const mine = d.accents.filter((a) => a[0] === "nod" || a[0] === "lift");
    if (!mine.length) continue;
    files++;
    nods += mine.length;
    for (const a of mine) least = Math.min(least, Math.abs(a[2]));
  }
  return { files, nods, least };
};

interface Most {
  far: number;
  tick: number;
}
const most = (): Most => ({ far: 0, tick: -1 });
const take = (m: Most, v: number, tick: number): void => {
  if (v > m.far) [m.far, m.tick] = [v, tick];
};

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B3208 (2): the sum of Sal's drawn head holds the nod of the line he says (night.later, ticks 1 to 3,000, the game's draw)",
  () => {
    const disk = nodsOnDisk();
    const BAR_DEG = disk.least / 2;
    for (const tier of ["rough", "film"] as const) {
      for (const seed of SEEDS) {
        it(`${tier}, seed ${seed}: the read's turn stands within half the smallest nod of the drawn bone's on every tick`, async () => {
          expect(disk.nods, "nods and lifts in Sal's files").toBeGreaterThan(0);
          await readTheList();
          const man = await joinFromDisk(tier);
          try {
            // The game's draw.
            man.stepped = false;
            const box = headBoxOf(man);
            man.root.updateMatrixWorld(true);
            const own = man.head.root.worldToLocal(
              new THREE.Vector3(...box.middleOwn).applyMatrix4(
                man.body.head.matrixWorld,
              ),
            );
            seatSal(man, config);
            const night = startNight({ preset: "night.later", seed });
            const world = night.engine.world as World;
            const turned = most();
            const chest = most();
            const depth = most();
            const place = most();
            const drawn = new THREE.Vector3();
            const bone = new THREE.Quaternion();
            const read = new THREE.Quaternion();
            let over = 0;
            let saying = 0;
            let unread = 0;
            const lines = new Set<string>();
            for (let i = 1; i <= TICKS; i++) {
              night.engine.step(1);
              const t = world.tick;
              const shown = man.drawAt(world as never, t);
              man.root.updateMatrixWorld(true);
              const turn = headTurnAt(world as never, t, config, {
                stepped: false,
              });
              // The breath the sum lifts his chest by: his body's last step's between two of its steps (B2864).
              const held = stepBreathAt(world as never, t, config, {
                stepped: false,
              });
              take(
                chest,
                Math.abs((held?.chest ?? turn[4]) - shown.face.breath.chest),
                t,
              );
              take(
                depth,
                Math.abs((held?.depth ?? turn[5]) - shown.face.breath.depth),
                t,
              );
              const s = world.men.Sal;
              if (s.lineId) {
                saying++;
                lines.add(s.lineId);
              }
              const h = world.men.Sal.headDrawn;
              if (!h) {
                unread++;
                continue;
              }
              man.body.head.getWorldQuaternion(bone);
              read.set(h.q[0], h.q[1], h.q[2], h.q[3]);
              const off = bone.angleTo(read) * DEG;
              take(turned, off, t);
              if (off > BAR_DEG) over++;
              drawn.copy(own).applyMatrix4(man.head.root.matrixWorld);
              take(
                place,
                Math.hypot(
                  h.p[0] - drawn.x,
                  h.p[1] - drawn.y,
                  h.p[2] - drawn.z,
                ),
                t,
              );
            }
            console.log(
              `B3208 (2) nod ${tier} seed ${seed}: THE BAR ${BAR_DEG.toFixed(2)} deg (half the smallest of ${disk.nods} nods and lifts in ${disk.files} of Sal's files, ${disk.least.toFixed(2)} deg); ${TICKS} ticks, he says a line on ${saying} (${lines.size} lines). world.men.Sal.headDrawn.q from the drawn bone's turn: most ${turned.far.toFixed(2)} deg (tick ${turned.tick}), over the bar on ${over} ticks; headDrawn.p from the drawn skin's middle: most ${mm(place.far)} mm (tick ${place.tick}); not read on ${unread} ticks. The sum's breath from the drawer's face: chest ${chest.far.toFixed(4)} (tick ${chest.tick}), depth ${depth.far.toFixed(4)} (tick ${depth.tick})`,
            );
            expect(saying, "ticks he says a line").toBeGreaterThan(0);
            expect(unread, "ticks the head was not read").toBe(0);
            expect(
              over,
              `${tier} seed ${seed}: ticks the read's turn is over ${BAR_DEG.toFixed(2)} deg from the drawn bone's (most ${turned.far.toFixed(2)} deg on tick ${turned.tick})`,
            ).toBe(0);
          } finally {
            man.dispose();
          }
        }, 300_000);
      }
    }
  },
);
