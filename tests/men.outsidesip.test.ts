// DONNIE'S HEAD OUTSIDE A SIP: NO DRAWN STEP OF 0.24 RAD OR MORE (the lead's ruling B5189, Dec 9, 2026, on the
// print of B5158 (3) (e): "(A) is taken as ONE TEST row over the whole nights of seeds 2, 1987 and 3 (outside a
// sip Donnie's head's drawn step stays under 0.24 rad), in a TEST commit of its own whose print names the
// 0.2377").
//
// WHAT IS HELD. The built Donnie (rough tier, the files in public/assets/men/) is drawn on every puppet step of
// the three whole nights, the sound's list read first so that the nights are the page's (B4861 (2)). The head
// is the body's mount node after `drawAt`, as in tests/men.headturn.test.ts; a step is the angle between the
// mount's facing in the world on one drawn step and on the next (a drawn step is 4 ticks). A drawn step is
// OUTSIDE A SIP when his action of that tick is not "sip" and no share of a sip is on (`sipOff` of what
// `drawAt` shows is 0): the sips' own steps are held by tests/men.siprelease.test.ts, under the same 0.24 rad.
//
// TODAY (MEASURED on 8fc1c990, the count of B5158 (3) (e), a print and not a proof: branch
// agent/men-glass-holds-prints, commit 815ca225, prints/idle-49652-8fc1c990/idlecount.P.txt): the largest such
// step of the three nights is 0.2377 rad, seed 3, tick 20,188 (idle.0, the drawn clip
// donnie.action.idle-at-the-table.1 step 0, held; his look at Sal changed 32 ticks before); the next 0.2331 rad,
// seed 1987, tick 49,652 (idle.0, the same clip step, his look at You changed 24 ticks before). 382 drawn steps
// outside a sip are over 0.20 rad, every one with the head's aim of the look on its way. The bar is 0.0023 rad
// above today's largest: the step itself is not held to be right, it stands on the faces' owner's NOT MET list
// (B5189); 0.20 rad stays the sip's bar alone (B5189: "(B) is not taken").
//
// No pin: the bar alone. The largest of each night is printed with its tick, action and drawn clip step.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [2, 1987, 3] as const;
/** The bar, radians a drawn step, outside a sip (B5189). A step of this size or more fails. */
const UNDER_RAD = 0.24;
const k = config.clock.tickHz / config.clock.puppetStepHz;

interface Shown { now: { name: string; step: number; as: string }; drawn: { name: string; step: number }; sipOff: number }
interface Drawer { drawAt(world: World, tick: number): Shown; root: THREE.Object3D; body: { mount: THREE.Object3D } }
interface Step { seed: number; tick: number; rad: number; action: string; clip: string }

const donnie = async (): Promise<Drawer> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const b = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb")), h = await parseGlb(repoPath("public", "assets", "men", "donnie-head.rough.glb"));
  const joined = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", "rough", h.scene), lines } as never);
  seatDonnie(joined, config);
  return joined as unknown as Drawer;
};

/** One whole night: the drawn steps outside a sip, their count, the largest, and every one at or over the bar. */
const night = (seed: number, man: Drawer): { drawn: number; outside: number; most: Step; over: Step[] } => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  let was: THREE.Quaternion | null = null, drawn = 0, outside = 0;
  let most: Step = { seed, tick: -1, rad: 0, action: "", clip: "" };
  const over: Step[] = [];
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick >= 200000) break;
    played.engine.step(1);
    if (w.tick % k !== 0) continue;
    const shown = man.drawAt(w, w.tick);
    man.root.updateMatrixWorld(true);
    const q = man.body.mount.getWorldQuaternion(new THREE.Quaternion());
    if (was !== null) {
      drawn += 1;
      const d = w.men.Donnie as unknown as { action: string; variant: number };
      if (d.action !== "sip" && !(shown.sipOff > 0)) {
        outside += 1;
        const step: Step = { seed, tick: w.tick, rad: was.angleTo(q), action: `${d.action}.${d.variant}`, clip: `${shown.drawn.name} step ${shown.drawn.step} (${shown.now.as})` };
        if (step.rad > most.rad) most = step;
        if (!(step.rad < UNDER_RAD)) over.push(step);
      }
    }
    was = q;
  }
  return { drawn, outside, most, over };
};

// The page's nights (the lead's B4861 (2)): the sound's list is read before any night of this file is played.
beforeAll(async () => { const read = await readTheList(); console.log(`LISTREAD ${read.said}`); });

describe("Donnie's built head outside a sip, whole nights of seeds 2, 1987 and 3, the list read first (B5189)", () => {
  it("a drawn step is 4 ticks", () => {
    expect(k).toBe(4);
  });

  it("outside a sip Donnie's head's drawn step stays under 0.24 rad", async () => {
    const man = await donnie();
    const over: string[] = [];
    let outside = 0;
    for (const seed of SEEDS) {
      const n = night(seed, man);
      outside += n.outside;
      console.log(`MEASURED seed ${seed} Donnie: ${n.drawn} drawn steps, ${n.outside} of them outside a sip; the largest head step outside a sip ${n.most.rad.toFixed(4)} rad at tick ${n.most.tick} (${n.most.action}, ${n.most.clip}); ${n.over.length} at or over the bar ${UNDER_RAD}`);
      for (const s of n.over) over.push(`seed ${s.seed} tick ${s.tick}: ${s.rad.toFixed(4)} rad (${s.action}, ${s.clip})`);
    }
    expect(outside).toBeGreaterThan(50000);
    expect(over).toEqual([]);
  }, 600_000);
});
