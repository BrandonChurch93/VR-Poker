// SAL'S LEFT HAND IN A DEAL, READ TICK BY TICK (the lead's B8585, B8600 and B8606, Dec 16, 2026: "Correct to use
// the tick actually drawn"; "isolate any change to a carrying tick from the empty reach in its own test").
// The reader of tests/men.dealride (the carrying ticks) and tests/men.dealreach (the empty reach before them).
//
// The preset hand.deal (or a named night, from a named tick) is played by the engine alone with the list read, once to find the tick his deal begins on
// and once more to draw it: the men seated as on the page from the shipped body files of BOTH tiers (seatThree:
// rough with the givers registered, film beside it), Sal of each drawn at the world's own tick, as the game draws
// him (src/capture/api.ts: `tick: world.tick`), from two body steps before his deal (or the preset's own first tick, which is one
// to three ticks before it) to the tick it ends. The
// cards are where the table draws them (`drawnOnMove`); his hold is his drawn `sal_hold_L`. Ticks are counted;
// nothing waits on wall time.
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import { config } from "../../core/config";
import type { Thing, World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { registerSalHandSteps } from "../sal/built/handsteps";
import { drawnOnMove, stepsOnMove } from "../table/onmove";
import { seatThree } from "./nightwrists.tool";

export const DEAL_TIERS = ["rough", "film"] as const;
export type DealTier = (typeof DEAL_TIERS)[number];
const K = config.clock.tickHz / config.clock.puppetStepHz;

export interface DealRow {
  tick: number;
  /** Ticks from his deal's first; under 0 before it. */
  rel: number;
  /** His body's step of the deal; under 0 before it. */
  step: number;
  /** Cards riding his left hold on this tick. */
  riding: number;
  /** Whether a riding card has left the place it was picked at. */
  lifted: boolean;
  /** How far his left hold, left wrist, right hold and head went since the tick before, mm. */
  holdMm: number;
  wristMm: number;
  rightMm: number;
  headMm: number;
  /** The most a riding card's place changed against his drawn left hold since the tick before, mm. */
  driftMm: number;
  /** The most a riding card itself went since the tick before, mm. */
  cardMm: number;
}

export interface DealNight {
  seed: number;
  /** The clip drawn for his deal. */
  clip: string;
  /** His deal's first tick. */
  since: number;
  rows: Record<DealTier, DealRow[]>;
  /** The tick, from his deal's first, each card was let go on: the last tick it rode. */
  leaves: number[];
}

/**
 * The first deal of a seed's night that begins on tick `from` or later, drawn on every tick; null if he deals in
 * none of `mostTicks`. `preset`: the night played (the preset hand.deal unless another is named).
 */
export const dealNight = async (seed: number, mostTicks = 6000, preset = "hand.deal", from = 0): Promise<DealNight | null> => {
  await readTheList();
  const begin = () => startNight({ preset, seed, mode: "capture", autoplay: true } as never).engine;
  // Once without a draw: the tick his deal begins on.
  let since = -1;
  {
    const engine = begin();
    const world = engine.world as World;
    for (let n = 0; n < mostTicks && since < 0; n++) {
      engine.step(1);
      if (world.men.Sal.action === "deal" && world.men.Sal.actionSince >= from) since = world.men.Sal.actionSince;
    }
  }
  if (since < 0) return null;
  const seated = { rough: await seatThree("rough"), film: await seatThree("film", false) };
  const off = registerSalHandSteps(seated.rough.men.Sal as never, config);
  const engine = begin();
  const world = engine.world as World;
  const rows: Record<DealTier, DealRow[]> = { rough: [], film: [] };
  type Places = { hold: THREE.Vector3; wrist: THREE.Vector3; right: THREE.Vector3; head: THREE.Vector3 };
  const was: Record<DealTier, Places | null> = { rough: null, film: null };
  const offWas = { rough: new Map<string, THREE.Vector3>(), film: new Map<string, THREE.Vector3>() };
  const cardWas = new Map<string, readonly number[]>();
  const pickAt = new Map<string, readonly number[]>();
  const leaves: number[] = [];
  let clip = "";
  let began = false;
  for (let n = 0; n < mostTicks + 2000; n++) {
    engine.step(1);
    const tick = world.tick;
    if (tick < since - 2 * K) continue;
    const me = world.men.Sal;
    const dealing = me.action === "deal" && me.actionSince === since;
    if (began && !dealing) break;
    if (dealing) began = true;
    const list = world.things.list as Thing[];
    const riding: { id: string; p: readonly number[] }[] = [];
    if (dealing) {
      for (const t of list) {
        if (!t || t.kind !== "card" || (t.data as { mvSeat?: string } | undefined)?.mvSeat !== "Sal") continue;
        const sm = stepsOnMove(list, t);
        if (!sm || sm.alone) continue;
        const d = drawnOnMove(world, t, tick);
        if (d && d.part === "rides") riding.push({ id: t.id, p: d.p });
      }
    }
    let cardMm = 0;
    for (const r of riding) {
      const w = cardWas.get(r.id);
      if (w) cardMm = Math.max(cardMm, Math.hypot(r.p[0]! - w[0]!, r.p[1]! - w[1]!, r.p[2]! - w[2]!) * 1000);
      if (!pickAt.has(r.id)) pickAt.set(r.id, r.p);
    }
    // A card that rode on the tick before and does not now was let go on that tick.
    for (const id of cardWas.keys()) if (!riding.some((r) => r.id === id)) leaves.push(tick - 1 - since);
    cardWas.clear();
    for (const r of riding) cardWas.set(r.id, r.p);
    const lifted = riding.some((r) => {
      const a = pickAt.get(r.id)!;
      return Math.hypot(r.p[0]! - a[0]!, r.p[1]! - a[1]!, r.p[2]! - a[2]!) > 0.0005;
    });
    for (const tier of DEAL_TIERS) {
      const sal = seated[tier].men.Sal as unknown as { drawAt(w: unknown, t: number): { now: { name: string; step: number } }; root: THREE.Object3D; body: { holds: { L: THREE.Object3D; R: THREE.Object3D }; head: THREE.Object3D } };
      const shown = sal.drawAt(world, tick);
      sal.root.updateMatrixWorld(true);
      if (tier === "rough" && dealing) clip = shown.now.name;
      const now: Places = { hold: sal.body.holds.L.getWorldPosition(new THREE.Vector3()), wrist: sal.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3()), right: sal.body.holds.R.getWorldPosition(new THREE.Vector3()), head: sal.body.head.getWorldPosition(new THREE.Vector3()) };
      const w = was[tier];
      let driftMm = 0;
      const seen = offWas[tier];
      for (const r of riding) {
        const o = new THREE.Vector3(r.p[0]! - now.hold.x, r.p[1]! - now.hold.y, r.p[2]! - now.hold.z);
        const b = seen.get(r.id);
        if (b) driftMm = Math.max(driftMm, o.distanceTo(b) * 1000);
        seen.set(r.id, o);
      }
      for (const id of [...seen.keys()]) if (!riding.some((r) => r.id === id)) seen.delete(id);
      const rel = tick - since;
      if (w) rows[tier].push({ tick, rel, step: Math.floor(rel / K), riding: riding.length, lifted, holdMm: now.hold.distanceTo(w.hold) * 1000, wristMm: now.wrist.distanceTo(w.wrist) * 1000, rightMm: now.right.distanceTo(w.right) * 1000, headMm: now.head.distanceTo(w.head) * 1000, driftMm, cardMm });
      was[tier] = now;
    }
  }
  off();
  seated.rough.leave();
  seated.film.leave();
  return { seed, clip, since, rows, leaves };
};

/** The row a number is greatest in, or null of none. */
export const mostOf = (list: readonly DealRow[], f: (r: DealRow) => number): DealRow | null => list.reduce<DealRow | null>((m, r) => (!m || f(r) > f(m) ? r : m), null);
