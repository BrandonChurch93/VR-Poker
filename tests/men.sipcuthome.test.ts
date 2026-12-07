// A SIP CUT AT ANY OF ITS STEPS GOES TO REST BY THE CLIP'S OWN STEPS (the lead's rulings B1027 (4), "the clips'
// own steps home", and B1123 (1), Dec 5, 2026: "a test holds it: a sip cut at each of its steps goes home with
// no wrist step over 60 mm").
//
// What it reads: each built man on both tiers, every sip of his file, cut after each of its steps by his rest
// (the puppet's "idle", what a line of his own leaves him in). The slice is written as the puppet writes it at
// a cut (`before`, `befores`, `cutOf`); the man is drawn by his own `drawAt` on every puppet step from the step
// before the cut until he is at rest, and the wrist (the bone hand_R) is read in the room.
//
// The bar is 60 mm a drawn step (B843 (2): the bar's own number, not tuned toward). It fails on the code before
// in two ways: with the rows of clipsteps.tool not made again after a clip's steps changed (0e2de940: the way
// home began from another step, one wrist step of 152.8 mm, seed 9 tick 70264 of a night with the list read),
// and with the going-over straight from the glass's place to rest (a fifth of the gap a step: 63.3 mm for Vince).
// A third way, Dec 7, 2026 (7c614335, not pushed): the pace of the look's turn of his shoulders began, after a cut
// sip, at the turn of the END of the sip's own steps home (`enteredAt`'s `before`) and not at the turn of the
// sip's step the cut found him on (`from`): MEASURED Vince 13 wrist steps over 60 mm, the longest 64.8 mm
// (vince.action.sip.1 cut after step 44, drawn step 1 of the way; his shoulders 4.8 degrees in that step).
// The one night it starts is stepped 4 ticks, for a world to draw in; the sound's list is read first (B810).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { longestWayToRest, type SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

type Man = "Vince" | "Donnie";
type Tier = "rough" | "film";
const k = config.clock.tickHz / config.clock.puppetStepHz;
/** The bar: mm of the wrist in one drawn step. */
const BAR_MM = 60;

interface Built {
  drawAt(world: World, tick: number): { now: { name: string; step: number } };
  root: THREE.Object3D;
  bones: readonly THREE.Object3D[];
  sips: ReadonlyMap<string, SipRow>;
}

const join = async (who: Man, tier: Tier): Promise<Built> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const low = who.toLowerCase();
  const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.${tier}.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `${low}-head.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

/** The puppet's variant that plays a sip of the file: `<man>.action.sip.<n>` is variant n - 1 where the puppet has as many as the file, else the first that maps to it. */
const variantOf = (name: string, inFile: number): number => {
  const n = Number(name.split(".").pop());
  const variants = ACTIONS["sip"]?.variants ?? 1;
  for (let v = 0; v < Math.max(variants, inFile); v++) if ((v % inFile) + 1 === n) return v;
  throw new Error(`no variant plays ${name}`);
};

interface Worst { mm: number; where: string }
const readMan = async (who: Man, tier: Tier): Promise<{ cuts: number; over: string[]; worst: Worst; longest: number; notHome: string[] }> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  night.engine.step(k);
  const world = night.engine.world as World;
  const man = await join(who, tier);
  const wrist = man.bones.find((o) => o.name === "hand_R")!;
  const s = world.men[who] as ManState;
  const T0 = 4000;
  const rest = { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 };
  const at = (tick: number): THREE.Vector3 => {
    man.drawAt(world, tick);
    man.root.updateMatrixWorld(true);
    return wrist.getWorldPosition(new THREE.Vector3());
  };
  const write = (o: Partial<ManState>): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  /** His rest on a tick, with nothing before it (the breath moves the hand by the tick, so rest is read on the same tick). */
  const restAt = (tick: number): THREE.Vector3 => {
    write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * k, before: null, befores: [], cut: false, cutOf: null } as never);
    return at(tick);
  };
  const over: string[] = [], notHome: string[] = [];
  const worst: Worst = { mm: 0, where: "" };
  let cuts = 0, longest = 0;
  for (const [name, row] of man.sips) {
    const sip = { action: "sip", variant: variantOf(name, man.sips.size), since: T0, line: null, lineSince: 0 };
    for (let last = 0; last < row.steps - 1; last++) {
      cuts++;
      // The sip as it runs, on the step before the cut.
      write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * k, before: rest, befores: [rest], cut: false, cutOf: null } as never);
      let was = at(T0 + last * k);
      // The cut by his rest, as the puppet writes it.
      const since = T0 + (last + 1) * k;
      const cutBy = (): void => write({ action: "idle", variant: 0, actionSince: since, actionUntil: since + 4 * k, before: sip, befores: [sip, rest], cut: true, cutOf: sip } as never);
      const steps = longestWayToRest(row) + 8;
      let arrived = -1, left = Infinity;
      for (let e = 0; e < steps; e++) {
        const home = restAt(since + e * k);
        cutBy();
        const now = at(since + e * k);
        left = now.distanceTo(home) * 1000;
        const moved = was.distanceTo(now) * 1000;
        const where = `${name} cut after step ${last}, drawn step ${e + 1} of the way`;
        if (moved > worst.mm) { worst.mm = moved; worst.where = where; }
        if (moved > BAR_MM) over.push(`${where}: ${moved.toFixed(1)} mm`);
        if (arrived < 0 && left < 0.5) arrived = e + 1;
        was = now;
      }
      if (left >= 0.5) notHome.push(`${name} cut after step ${last}: ${left.toFixed(1)} mm from rest after ${steps} drawn steps`);
      longest = Math.max(longest, arrived);
    }
  }
  return { cuts, over, worst, longest, notHome };
};

describe("a sip cut by his rest after each of its steps goes to rest by the clip's own steps (B1027 (4), B1123 (1))", () => {
  for (const who of ["Vince", "Donnie"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}: no wrist step over 60 mm on any way, and every way ends at rest`, async () => {
        const r = await readMan(who, tier);
        console.log(`MEASURED ${who} ${tier} (the sound's list read; no night walked past 4 ticks): ${r.cuts} cuts, one after each step of each sip but the last; wrist steps over ${BAR_MM} mm ${r.over.length}; the longest ${r.worst.mm.toFixed(1)} mm (${r.worst.where}); the longest way to rest ${r.longest} drawn steps (${(r.longest / config.clock.puppetStepHz).toFixed(3)} s)`);
        expect(r.cuts).toBeGreaterThan(60);
        expect(r.notHome).toEqual([]);
        expect(r.over).toEqual([]);
      });
    }
  }
});
