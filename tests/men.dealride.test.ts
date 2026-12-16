// THE DECK STAYS IN SAL'S LEFT HAND WHILE HE DEALS (the lead's B8572 and B8585, Dec 16, 2026: "Keep the 60 mm
// limit, release, landing, working activation and card count. Need drawn contact, not a delay that leaves 145 mm
// behind"; "interpolating the actual drawn deck hand to the table's existing tick, neither late steps nor shifting
// card release and landings"; "Keep face and rest of the puppet step").
// src/scenes/sal/built/dealride.ts has the window, src/scenes/sal/built/man.ts moves his left arm by it.
//
// What it reads: the preset hand.deal played by the engine alone with the list read; the men seated as on the page
// from the shipped body files of BOTH tiers (seatThree: rough with the givers registered, film beside it); Sal of
// each drawn on every tick of his deal. The cards are where the table draws them (`drawnOnMove`), his hold is
// his drawn `sal_hold_L`. The bars are the table's own: 60 mm a tick (STEPS.stepMostM; nightwrists.tool, BAR_MM).
// Ticks are counted; nothing waits on wall time. Env: SEED (1987: the night deals deal.3; 1: deal.2; 3: deal.1),
// MOST_TICKS (4400).
// MEASURED before this (rough, seed 1987, sal.action.deal.3 since tick 4028): his left hold went 202.4 mm in the
// one tick of step 8, 6 ticks over 60 mm; a riding card's place from his drawn hold changed by up to 155.1 mm in
// a tick; on the pick's step his hold stood 111.4 mm from the track the cards ride.
// The cards' own places are the table's and read no drawn man: their let go ticks are asked against the clip's keys.
// NOT ASKED HERE, printed: his left hold on his action's FIRST tick (the cut of what he did before the deal), and
// his hold's steps after the last let go (no card is in his hand: the file's own steps, 158 mm on its step 47).
// NOT READ HERE: his skin against the cards (the table's second has that measure). A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { DEAL_RIDE_OUT_STEPS, dealRideHeld, dealRideShare, dealRideWindow } from "../src/scenes/sal/built/dealride";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const TIERS = ["rough", "film"] as const;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEED = Number(process.env.SEED ?? 1987);
const MOST_TICKS = Number(process.env.MOST_TICKS ?? 4400);
/** The furthest a riding card's place may change against his drawn hold in a tick, mm: it sits in his hand. */
const IN_HAND_MOST_MM = 0.1;
/** Off his body's step nothing but his left arm goes: his right hold and his head stand this still, mm. */
const STILL_MOST_MM = 0.01;

interface Row { tick: number; step: number; riding: number; holdMm: number; wristMm: number; driftMm: number; cardMm: number; rightMm: number; headMm: number; lifted: boolean }

const night = (() => {
  let got: Promise<{ clip: string; since: number; rows: Record<(typeof TIERS)[number], Row[]>; leaves: number[] }> | null = null;
  return () =>
    (got ??= (async () => {
      await readTheList();
      const seated = { rough: await seatThree("rough"), film: await seatThree("film", false) };
      const off = registerSalHandSteps(seated.rough.men.Sal as never, config);
      const engine = startNight({ preset: "hand.deal", seed: SEED, mode: "capture", autoplay: true } as never).engine;
      const world = engine.world as World;
      const rows = { rough: [] as Row[], film: [] as Row[] };
      const was = { rough: null as null | { hold: THREE.Vector3; wrist: THREE.Vector3; right: THREE.Vector3; head: THREE.Vector3 }, film: null as null | { hold: THREE.Vector3; wrist: THREE.Vector3; right: THREE.Vector3; head: THREE.Vector3 } };
      const offWas = { rough: new Map<string, THREE.Vector3>(), film: new Map<string, THREE.Vector3>() };
      const cardWas = new Map<string, readonly number[]>();
      const pickAt = new Map<string, readonly number[]>();
      /** The tick, from his action's first, each card was let go on: the last tick it rode. */
      const leaves: number[] = [];
      let clip = "";
      let since = -1;
      let done = false;
      for (let n = 0; n < MOST_TICKS && !done; n++) {
        engine.step(1);
        const tick = world.tick - 1;
        const me = world.men.Sal;
        const dealing = me.action === "deal";
        if (!dealing && since >= 0) done = true;
        if (!dealing) continue;
        if (since < 0) since = me.actionSince;
        const list = world.things.list as Thing[];
        const riding: { id: string; p: readonly number[] }[] = [];
        for (const t of list) {
          if (!t || t.kind !== "card" || (t.data as { mvSeat?: string } | undefined)?.mvSeat !== "Sal") continue;
          const sm = stepsOnMove(list, t);
          if (!sm || sm.alone) continue;
          const d = drawnOnMove(world, t, tick);
          if (!d) continue;
          if (d.part === "rides") riding.push({ id: t.id, p: d.p });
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
        const lifted = riding.some((r) => { const a = pickAt.get(r.id)!; return Math.hypot(r.p[0]! - a[0]!, r.p[1]! - a[1]!, r.p[2]! - a[2]!) > 0.0005; });
        for (const tier of TIERS) {
          const sal = seated[tier].men.Sal as unknown as { drawAt(w: unknown, t: number): { now: { name: string; step: number } }; root: THREE.Object3D; body: { holds: { L: THREE.Object3D; R: THREE.Object3D }; head: THREE.Object3D } };
          const shown = sal.drawAt(world, tick);
          sal.root.updateMatrixWorld(true);
          if (tier === "rough") clip = shown.now.name;
          const now = { hold: sal.body.holds.L.getWorldPosition(new THREE.Vector3()), wrist: sal.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3()), right: sal.body.holds.R.getWorldPosition(new THREE.Vector3()), head: sal.body.head.getWorldPosition(new THREE.Vector3()) };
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
          rows[tier].push({ tick, step: Math.floor((tick - since) / K), riding: riding.length, holdMm: w ? now.hold.distanceTo(w.hold) * 1000 : 0, wristMm: w ? now.wrist.distanceTo(w.wrist) * 1000 : 0, driftMm, cardMm, rightMm: w ? now.right.distanceTo(w.right) * 1000 : 0, headMm: w ? now.head.distanceTo(w.head) * 1000 : 0, lifted });
          was[tier] = now;
        }
      }
      off();
      return { clip, since, rows, leaves };
    })());
})();

describe("the deck in Sal's left hand while he deals (B8572, B8585)", () => {
  it("the window is the clip's own keys: from deck_pick to the last card's leaf, and a tick's share is the table's own", () => {
    expect(dealRideWindow("sal.action.deal.1")).toEqual({ from: 5, to: 38 });
    expect(dealRideWindow("sal.action.deal.2")).toEqual({ from: 5, to: 40 });
    expect(dealRideWindow("sal.action.deal.3")).toEqual({ from: 5, to: 28 });
    expect(dealRideWindow("sal.action.deal-the-draw.1")).toBeNull();
    for (const [tick, share] of [[100 + 7 * K, 0], [100 + 7 * K + 1, 1 / K], [100 + 8 * K - 1, (K - 1) / K]] as const) expect(dealRideShare("sal.action.deal.3", 7, tick, 100, K)).toBeCloseTo(share, 12);
    expect(dealRideShare("sal.action.deal.3", 4, 100 + 4 * K + 1, 100, K), "before the pick his hold goes on his body's steps").toBe(0);
    expect(dealRideShare("sal.action.deal.3", 28, 100 + 28 * K + 1, 100, K), "from the last leaf on his hold goes on his body's steps").toBe(0);
    expect(dealRideShare("sal.action.deal.3", 9, 100 + 8 * K + 1, 100, K), "a step that is not the tick's own").toBe(0);
    expect(dealRideHeld("sal.action.deal.3", 0, 7)).toBe(0);
    expect(dealRideHeld("sal.action.deal.3", 7, 7)).toBe(1);
    expect(dealRideHeld("sal.action.deal.3", 28, 7)).toBe(1);
    expect(dealRideHeld("sal.action.deal.3", 28 + DEAL_RIDE_OUT_STEPS, 7)).toBe(0);
    for (let s = 1; s <= 28 + DEAL_RIDE_OUT_STEPS; s++) expect(dealRideHeld("sal.action.deal.3", s, 7) >= dealRideHeld("sal.action.deal.3", s - 1, 7) || s > 28, `step ${s}: held rises to the lift`).toBe(true);
  });

  for (const tier of TIERS) {
    it(`${tier}, seed ${SEED}: from the deck's lift to the last let go every riding card keeps its place in his drawn left hold, and his hold goes no further than ${BAR_MM} mm in a tick from his second step to the last let go`, async () => {
      const n = await night();
      const rows = n.rows[tier];
      const ride = rows.filter((r) => r.riding > 0);
      const lifted = ride.filter((r) => r.lifted);
      const most = (list: Row[], f: (r: Row) => number) => list.reduce<Row | null>((m, r) => (!m || f(r) > f(m) ? r : m), null);
      // His deal's own way: from its second step. Its first tick is the cut of what he did before it (printed).
      const start = rows.find((r) => r.tick === n.since)!;
      const win = dealRideWindow(n.clip)!;
      const hold = most(rows.filter((r) => r.step >= 1 && r.step <= win.to), (r) => r.holdMm)!;
      const wrist = most(rows.filter((r) => r.step >= 1 && r.step <= win.to), (r) => r.wristMm)!;
      // After the last let go no card is in his hand: the file's own steps, printed and not asked here.
      const after = most(rows.filter((r) => r.step > win.to), (r) => r.holdMm);
      const drift = most(lifted.slice(1), (r) => r.driftMm)!;
      const before = most(ride.filter((r) => !r.lifted), (r) => r.driftMm);
      const card = most(ride, (r) => r.cardMm)!;
      console.log(
        `MEASURED deal ride, ${tier}, seed ${SEED}, ${n.clip} since tick ${n.since}: ${rows.length} ticks drawn, a card riding on ${ride.length}, ${ride[0]?.riding} cards at first, lifted on ${lifted.length}; his left hold in a tick from his second step to the last let go, the most ${hold.holdMm.toFixed(1)} mm (+${hold.tick - n.since}, step ${hold.step}); his left wrist the same, the most ${wrist.wristMm.toFixed(1)} mm (+${wrist.tick - n.since}, step ${wrist.step}); a riding card against his drawn hold in a tick from the lift on, the most ${drift.driftMm.toFixed(3)} mm (+${drift.tick - n.since}); before the lift (the deck lies still, his hand comes to it) ${before ? `${before.driftMm.toFixed(1)} mm (+${before.tick - n.since})` : "none"}; a riding card's own way in a tick, the most ${card.cardMm.toFixed(1)} mm (+${card.tick - n.since}); cards let go ${n.leaves.length}, the first +${n.leaves[0]}, the last +${n.leaves[n.leaves.length - 1]}. NOT ASKED: his left hold on his action's first tick, the cut of what he did before: ${start.holdMm.toFixed(1)} mm; after the last let go, no card in his hand, the file's steps: ${after ? `${after.holdMm.toFixed(1)} mm (step ${after.step})` : "none"}`,
      );
      expect(n.clip.startsWith("sal.action.deal."), `the clip drawn: ${n.clip}`).toBe(true);
      expect(ride.length, "ticks with a card riding").toBeGreaterThan(60);
      expect(ride[0]!.riding, "cards in his hand at first").toBe(20);
      expect(lifted.length, "ticks from the lift on").toBeGreaterThan(40);
      expect(drift.driftMm, `a riding card left its place in his drawn hold: +${drift.tick - n.since}, step ${drift.step}`).toBeLessThanOrEqual(IN_HAND_MOST_MM);
      expect(hold.holdMm, `his left hold's way in a tick: +${hold.tick - n.since}, step ${hold.step}`).toBeLessThanOrEqual(BAR_MM);
      expect(wrist.wristMm, `his left wrist's way in a tick: +${wrist.tick - n.since}, step ${wrist.step}`).toBeLessThanOrEqual(BAR_MM);
      expect(card.cardMm, `a riding card's own way in a tick: +${card.tick - n.since}`).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
      expect(n.leaves.length, "cards let go: the count the deal gives").toBe(20);
      expect(n.leaves.every((t) => t % K === 0 && t >= win.from * K && t <= win.to * K), `every card is let go on a step of his body inside the clip's keys: ${n.leaves.join(" ")}`).toBe(true);
      expect(n.leaves[n.leaves.length - 1], "the last card's let go: the clip's last leaf").toBe(win.to * K);
    });

    it(`${tier}, seed ${SEED}: off his body's step only his left arm goes, and only from the lift to the last let go`, async () => {
      const n = await night();
      const rows = n.rows[tier];
      const offStep = rows.filter((r) => (r.tick - n.since) % K !== 0);
      const win = dealRideWindow(n.clip)!;
      const outside = offStep.filter((r) => r.step < win.from || r.step >= win.to);
      expect(offStep.length, "off-step ticks read").toBeGreaterThan(150);
      expect(outside.length, "off-step ticks outside the ride").toBeGreaterThan(30);
      expect(Math.max(...outside.map((r) => r.holdMm)), "his left hold off his body's step outside the ride, mm").toBeLessThanOrEqual(STILL_MOST_MM);
      expect(Math.max(...offStep.map((r) => r.rightMm)), "his right hold off his body's step, mm").toBeLessThanOrEqual(STILL_MOST_MM);
      expect(offStep.filter((r) => r.step >= win.from && r.step < win.to && r.holdMm > STILL_MOST_MM).length, "off-step ticks of the ride his left hold went on").toBeGreaterThan(20);
    });
  }
});
