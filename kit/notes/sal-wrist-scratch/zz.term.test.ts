// SCRATCH, never committed (B2976 (1)): on how many drawn steps of the three nights the B2798 term's share stands
// under 1, and on how many of those the pose (wrists, holds) differs by 0.1 mm or more from the term off.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

it("zz term", async () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const g = globalThis as unknown as { __sipShare?: number | null };
  let all = 0, mixed = 0, under1 = 0, moved01 = 0, movedAny = 0, sips = 0, sipsMixed = 0, most = 0, mostAt = "", movedOutside = 0;
  const said: string[] = [];
  for (const seed of [2, 1987, 3]) {
    const off = await joinFromDisk("rough");
    const on = await joinFromDisk("rough");
    seatSal(off, config);
    seatSal(on, config);
    const names = ["hand_R", "hand_L"];
    const nodes = (m: typeof on): THREE.Object3D[] => [...names.map((n) => m.root.getObjectByName(n)!), m.body.holds.L as THREE.Object3D, m.body.holds.R as THREE.Object3D];
    const nOff = nodes(off), nOn = nodes(on);
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    await readTheList();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    let lastSince = -1, lastAction = "", thisSipMixed = false;
    while (!world.game.over) {
      night.engine.step(k);
      const s = world.men.Sal;
      if (s.action !== lastAction || s.actionSince !== lastSince) {
        if (s.action === "sip") sips++;
        lastAction = s.action; lastSince = s.actionSince; thisSipMixed = false;
      }
      all++;
      off.drawAt(world, world.tick, { sipGuardByShare: false });
      g.__sipShare = null;
      on.drawAt(world, world.tick, {});
      const share = g.__sipShare;
      let d = 0;
      for (let i = 0; i < nOn.length; i++) d = Math.max(d, nOn[i]!.getWorldPosition(a).distanceTo(nOff[i]!.getWorldPosition(b)) * 1000);
      if (share !== null && share !== undefined) {
        mixed++;
        if (!thisSipMixed) { thisSipMixed = true; sipsMixed++; }
        if (share < 1) {
          under1++;
          if (d > 0) movedAny++;
          if (d >= 0.1) { moved01++; if (said.length < 12) said.push(`seed ${seed} tick ${world.tick}, sip since ${s.actionSince} step ${(world.tick - s.actionSince) / k}, share ${share.toFixed(3)}, ${d.toFixed(2)} mm`); }
          if (d > most) { most = d; mostAt = `seed ${seed} tick ${world.tick}, step ${(world.tick - s.actionSince) / k}, share ${share.toFixed(3)}`; }
        }
      } else if (d > 0) movedOutside++;
    }
    off.dispose(); on.dispose();
  }
  console.log(`ZZ TERM: ${all} drawn steps of seeds 2, 1987, 3; ${sips} sips, ${sipsMixed} with the term on in some step; steps the term is on (a sip out of an idle, mixed, nothing cut) ${mixed}; its share under 1 on ${under1}; of those the wrists or holds differ from the term off at all on ${movedAny}, by 0.1 mm or more on ${moved01}; the largest ${most.toFixed(2)} mm at ${mostAt}; steps the two bodies differ with the term not on: ${movedOutside}. ${said.join(" | ")}`);
  expect(all).toBeGreaterThan(0);
}, 900_000);
