// THE HEAD'S STEP WHILE A SIP GIVES THE LOOK BACK (the lead's B2145 (3), B2163 (3), Dec 6, 2026): "the release is
// spread so that the head's step there is under 0.24 rad, row first on that tick".
//
// The tick: seed 1987, tick 111,320, Vince's sip.1 on step 43. A look at the player begun inside the sip (tick
// 111,288) is given back as the sip's share comes off (src/scenes/men/sip.ts, `sipShareAt`: 1.000, 0.926, 0.741,
// 0.500, 0.259, 0.074, 0 over steps 39 to 45), on top of the clip's own turn of the head's mount home. MEASURED by
// the holds' builder's probe: the head's step there is 0.1946 rad on agent/men-glass-holds-lookheld 3f1c8cd6, and
// 0.2940 rad with the faces' 6.0 degree eye cap c43292ee laid on it (scratch a1941b8c; the faces' owner's own
// reading too): the cap makes the head take 43.1 degrees of that look where 30.3 stood, and the share gives back
// 0.241 of it in the one step.
//
// What it reads, so that it still reads the fault when a night moves and the tick with it: whole nights of seeds
// 2, 1987 and 3 (the kept nights of tests/men.headturn), Vince and Donnie drawn by their own `drawAt` on every
// drawn step (4 ticks), rough files, silent lengths, lines from the disk. A step is read when the share the sip
// has taken off (`sipOff`) is smaller on it than on the drawn step before: the look is being given back. On each
// such step the head's step is the angle between the mount's turn in the room on it and on the step before, as
// tests/men.headturn reads it.
//
// The bar: Vince's head's step under 0.24 rad on every such step (the lead's number, said here and not tuned
// toward). Donnie's is printed and does not fail: the ruling names Vince's step, and Donnie's has no number yet.
// The tick 111,320 of seed 1987 is printed by name while that night still has a sip giving the look back there.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

const SEEDS = [2, 1987, 3] as const;
type Man = "Vince" | "Donnie";
const MEN: readonly Man[] = ["Vince", "Donnie"];
/** The bar for Vince, radians of the head's turn in one drawn step while a sip gives the look back (B2145 (3)). */
const UNDER_RAD = 0.24;
/** The tick the ruling names. */
const NAMED = { seed: 1987, tick: 111320 } as const;

const k = config.clock.tickHz / config.clock.puppetStepHz;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

interface Shown { drawn: { name: string; step: number }; sipOff: number }
interface Drawer { drawAt(world: World, tick: number): Shown; root: THREE.Object3D; body: { mount: THREE.Object3D } }
const men = async (): Promise<Record<Man, Drawer>> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  return { Vince: vince as unknown as Drawer, Donnie: donnie as unknown as Drawer };
};

interface Read { steps: number; most: number; at: string; notUnder: string[]; named: string | null }
const night = (seed: number, drawn: Record<Man, Drawer>): Record<Man, Read> => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const q = new THREE.Quaternion();
  const was = {} as Record<Man, { q: THREE.Quaternion; off: number } | null>;
  const read = {} as Record<Man, Read>;
  for (const m of MEN) { was[m] = null; read[m] = { steps: 0, most: 0, at: "none", notUnder: [], named: null }; }
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick >= 200000) break;
    played.engine.step(1);
    if (w.tick % k !== 0) continue;
    for (const m of MEN) {
      const man = drawn[m];
      const shown = man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      man.body.mount.getWorldQuaternion(q);
      const before = was[m];
      if (before === null) { was[m] = { q: q.clone(), off: shown.sipOff }; continue; }
      const rad = before.q.angleTo(q);
      const gaveBack = shown.sipOff < before.off;
      const where = `seed ${seed} ${m} tick ${w.tick} (${shown.drawn.name} step ${shown.drawn.step}): the head's step ${rad.toFixed(4)} rad; the share taken off ${before.off.toFixed(3)} to ${shown.sipOff.toFixed(3)}`;
      before.q.copy(q);
      before.off = shown.sipOff;
      if (!gaveBack) continue;
      const r = read[m];
      r.steps++;
      if (rad > r.most) { r.most = rad; r.at = where; }
      if (!(rad < UNDER_RAD)) r.notUnder.push(where);
      if (seed === NAMED.seed && w.tick === NAMED.tick) r.named = where;
    }
  }
  return read;
};

describe("the head's step while a sip gives the look back, over whole nights of seeds 2, 1987 and 3 (B2145 (3))", () => {
  it("a drawn step is 4 ticks", () => {
    expect(k).toBe(4);
  });

  it("Vince's head turns under 0.24 rad in every drawn step on which his sip's share comes off; Donnie's is printed", async () => {
    const drawn = await men();
    const notUnder: string[] = [];
    for (const seed of SEEDS) {
      const read = night(seed, drawn);
      for (const m of MEN) {
        const r = read[m];
        console.log(`MEASURED seed ${seed} ${m}: ${r.steps} drawn steps on which a sip gives the look back; ${r.notUnder.length} not under ${UNDER_RAD.toFixed(2)} rad; largest: ${r.at}`);
        if (seed === NAMED.seed && m === "Vince") console.log(`MEASURED the named tick: ${r.named ?? `no sip gives the look back at tick ${NAMED.tick} of seed ${NAMED.seed} in this night`}`);
        for (const o of r.notUnder) console.log(`NOT UNDER ${o}`);
        expect(r.steps).toBeGreaterThan(0);
        if (m === "Vince") notUnder.push(...r.notUnder);
      }
    }
    expect(notUnder).toEqual([]);
  }, 900_000);
});
