// SAL'S FAN STAYS FLAT WHILE HIS LEFT HAND CARRIES HIS GLASS HOME FROM A CUT SIP (the lead's B12008, Dec 18, 2026).
//
// MEASURED before, exact T7 (a97f8507), hand.deal seed 1987: his sip of tick 20744 is cut on 20892 by "take a
// fold"; his plan walks the glass home in his left hand to tick 20976 (the state names the cut sip: `homing`);
// "idle" starts on 20944 and `befores` then names "take a fold" alone, so `salLaysCardsDown`, which read
// `befores` only, said his fan may come up: his five cards were in the hand that held his glass from 20945, 31
// ticks before the glass stood (and the port of his fan stood 81 to 135 mm off the picture on 22 of them:
// tests/table.fanaim.test.ts, seed 1987).
//
// What is held here, no tick pinned by hand: every tick is found from the night's own state.
//   1. Real nights, the engine alone (the night tests/table.fanaim.test.ts draws): on every tick his plan carries
//      the glass of a cut sip (src/scenes/sal/built/headdrawn.ts, `headPlanAt`: the drawer's plan, asked here and
//      not by the rule) his fan is flat by the rule and in the world; the rule's count of the tick the glass
//      stands is the plan's own (`cutSipDownAt`); off those ticks the rule says what it says of the same state
//      with no cut sip named; his fan comes up once, on the tick after the glass stands where nothing else lays
//      it, and never before. A night must hold a cut the list of starts has dropped: no such case, no pass.
//   2. Constructed states: the plain sip, the cut sip of the night with and without the name, the cut on the
//      way down (the walk goes on to `back`), the cut in the hold at his lips, the cuts that leave no glass in
//      his hand, and the same cut under what he may be doing while he walks it home (fold, show, idle).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { headPlanAt } from "../src/scenes/sal/built/headdrawn";
import * as cards from "../src/scenes/table/cards";
import { FAN_WAY_TICKS, cardsAt, salFanUp, salLaysCardsDown, type SalCardActionState } from "../src/scenes/table/cards";

type Named = { action: string; variant: number; since: number; cutAt: number };
type DownAt = (homing: Named | null | undefined, ticksPerStep?: number) => number | null;
/** The rule's own count of the tick the glass stands (src/scenes/table/cards.ts); absent before the rule has one. */
const glassDownAt = (cards as unknown as { salHomingGlassDownAt?: DownAt }).salHomingGlassDownAt;
const GLASS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const K = 4;
const NIGHTS: readonly { seed: number; ticks: number }[] = [
  { seed: 1987, ticks: 22000 },
  { seed: 5, ticks: 26000 },
];

describe("Sal's fan stays flat while his left hand carries his glass home from a cut sip (B12008)", () => {
  it("has the rule's count of the tick the glass stands", () => {
    expect(typeof glassDownAt, "src/scenes/table/cards.ts, salHomingGlassDownAt").toBe("function");
  });

  for (const { seed, ticks } of NIGHTS) {
    it(`a real night, the engine alone, hand.deal seed ${seed}, ${ticks} ticks: flat on every tick his plan carries the glass of a cut sip, up once after it stands`, () => {
      const night = startNight({ preset: "hand.deal", seed, autoplay: true });
      const world = night.engine.world;
      const fanOf = (): number => cardsAt(world.things, "fan", "Sal").filter((t) => typeof t.data.swapFrom !== "number").length;
      type Episode = { cutAt: number; downAt: number; gripTicks: number; dropped: number; fanInGrip: number; firstUp: number; rises: number; freeAtDown: boolean; flatAfter: boolean };
      const episodes = new Map<number, Episode>();
      const bad: Record<"count" | "rule" | "confined" | "world" | "share" | "sip", string[]> = { count: [], rule: [], confined: [], world: [], share: [], sip: [] };
      let sipWas = false, fanWas = 0, sipTicks = 0, gripTicks = 0;
      while (world.tick < ticks && !world.game.over) {
        night.engine.step(1);
        const tick = world.tick;
        const sal = world.men.Sal as unknown as SalCardActionState;
        const homing = (sal.homing ?? null) as Named | null;
        const plan = headPlanAt(world.men.Sal, tick, config);
        const row = plan.now.as === "PLAYS" ? GLASS[plan.now.name] : undefined;
        const grip = !!row && plan.carryingCutSip && plan.now.step > row.grab && plan.now.step < row.back;
        const fan = fanOf();
        const lays = salLaysCardsDown(sal, tick);
        // THE PLAIN SIP (control): flat by the rule on every tick of it, and in the world from its second tick.
        const sips = sal.action === "sip" && tick >= sal.actionSince && tick < sal.actionUntil;
        if (sips) {
          sipTicks += 1;
          if (!lays) bad.sip.push(`${tick}: the rule lets his fan up in a sip`);
          if (sipWas && fan > 0) bad.sip.push(`${tick}: ${fan} cards in his hand in a sip`);
        }
        if (grip) {
          gripTicks += 1;
          if (!homing || homing.action !== "sip") bad.count.push(`${tick}: his plan carries a cut sip the state does not name`);
          else {
            const e = episodes.get(homing.cutAt) ?? { cutAt: homing.cutAt, downAt: -1, gripTicks: 0, dropped: 0, fanInGrip: 0, firstUp: -1, rises: 0, freeAtDown: false, flatAfter: false };
            episodes.set(homing.cutAt, e);
            e.gripTicks += 1;
            if (!(sal.befores ?? []).some((b) => b.action === "sip")) e.dropped += 1;
            if (plan.cutSipDownAt !== null) e.downAt = plan.cutSipDownAt;
            const own = glassDownAt ? glassDownAt(homing, K) : null;
            if (own !== plan.cutSipDownAt) bad.count.push(`${tick}: the rule has the glass standing on ${String(own)}, his plan on ${String(plan.cutSipDownAt)}`);
            if (fan > 0) e.fanInGrip += 1;
          }
          if (!lays) bad.rule.push(`${tick}: the rule lets his fan up, the glass in his left hand (${sal.action}; step ${plan.now.step} of ${plan.now.name})`);
          if (fan > 0) bad.world.push(`${tick}: ${fan} cards in the hand that carries his glass (${sal.action})`);
          if (salFanUp(sal, tick) !== 0) bad.share.push(`${tick}: his fan ${salFanUp(sal, tick)} of the way up by what he plays`);
        } else if (homing && lays !== salLaysCardsDown({ ...sal, homing: null }, tick)) {
          bad.confined.push(`${tick}: the rule says ${String(lays)} with the cut sip named and ${String(!lays)} without, no glass in his hand (${sal.action})`);
        }
        // His fan's way up after each cut: the first tick it is in his hand, and how often it comes up while nothing lays it.
        for (const e of episodes.values()) {
          if (e.downAt < 0) continue;
          if (tick === e.downAt) {
            // (as the table takes his row up: src/scenes/table/index.ts, `syncSalFan`)
            const row = cardsAt(world.things, "row", "Sal");
            e.freeAtDown = !lays && (world.men.Sal as unknown as { cards?: string }).cards === "held" && (fan > 0 || (row.length > 0 && row.every((t) => !t.data.path && t.data.faceUp !== true)));
            e.flatAfter = false;
          }
          if (tick >= e.downAt && tick <= e.downAt + 3 * FAN_WAY_TICKS && lays) e.flatAfter = true;
          if (tick >= e.cutAt && tick <= e.downAt + 3 * FAN_WAY_TICKS && fanWas === 0 && fan > 0) {
            if (e.firstUp < 0) e.firstUp = tick;
            e.rises += 1;
          }
        }
        sipWas = sips;
        fanWas = fan;
      }
      const list = [...episodes.values()];
      const dropped = list.filter((e) => e.dropped > 0);
      console.log(
        `MEASURED hand.deal seed ${seed}, ${world.tick} ticks: ${sipTicks} ticks of a sip of his; ${list.length} cut sips with the glass in his hand, ${gripTicks} ticks of it; ${dropped.length} of them dropped from his list of starts before the glass stood (${dropped.reduce((n, e) => n + e.dropped, 0)} ticks); ` +
          list.map((e) => `cut ${e.cutAt}, glass down ${e.downAt}, ${e.gripTicks} ticks carried (${e.dropped} dropped), cards in that hand on ${e.fanInGrip}, fan first up ${e.firstUp}, up ${e.rises} times, free at down ${String(e.freeAtDown)}, laid again after ${String(e.flatAfter)}`).join(" | "),
      );
      // (a real case or no pass: a cut sip his list of starts has dropped while the glass is still in his hand)
      if (seed === 1987) expect(dropped.length, "cut sips dropped from his list of starts with the glass still in his hand").toBeGreaterThanOrEqual(1);
      expect(sipTicks, "ticks of a sip of his in the night").toBeGreaterThan(0);
      expect(bad.sip.slice(0, 8), "the plain sip").toEqual([]);
      expect(bad.count.slice(0, 8), "the tick the glass stands: the rule's count against his plan's").toEqual([]);
      expect(bad.rule.slice(0, 8), "the rule on the ticks his plan carries the glass").toEqual([]);
      expect(bad.world.slice(0, 8), "his cards in the world on the ticks his plan carries the glass").toEqual([]);
      expect(bad.share.slice(0, 8), "his fan's share by what he plays on those ticks").toEqual([]);
      expect(bad.confined.slice(0, 8), "the rule off those ticks: as with no cut sip named").toEqual([]);
      for (const e of list) {
        // (no early fan: on no tick the glass is in that hand. The step of the tick the glass stands takes his row
        // up, src/scenes/table/index.ts `syncSalFan`; the engine counts the tick on after its step,
        // src/core/engine.ts, so the world read here has his fan from the tick after, as it had it the tick after
        // the list of starts alone freed it.)
        expect(e.fanInGrip, `cut ${e.cutAt}: ticks his cards are in the hand that carries his glass`).toBe(0);
        if (e.firstUp >= 0) expect(e.firstUp, `cut ${e.cutAt}: the first tick his fan is in his hand, the glass down on ${e.downAt}`).toBeGreaterThan(e.downAt);
        if (e.freeAtDown && !e.flatAfter) {
          expect(e.firstUp, `cut ${e.cutAt}: his hand free and his cards his to take on ${e.downAt}, the tick the glass stands: his fan is taken up by that tick's step`).toBe(e.downAt + 1);
          expect(e.rises, `cut ${e.cutAt}: his fan comes up once`).toBe(1);
        }
      }
      // (a real case or no pass: his fan back in a free hand after a cut sip his list of starts had dropped)
      if (seed === 1987) expect(dropped.filter((e) => e.freeAtDown && !e.flatAfter && e.rises === 1).length, "dropped cut sips after which his fan came back up, once").toBeGreaterThanOrEqual(1);
    }, 600_000);
  }

  it("on a deal (the lead's B12027): a sip cut by a deal that runs its given time is flat on the same ticks with the cut sip named and without, every cut step of the three sips", () => {
    // A deal lays his fan down for its own time, and the nine steps of the blend out of it keep it down: 29 steps
    // and more from the cut (src/scenes/sal/built/PLAYED.md: "deal" is given 4.80 s, "deal the draw" and "dealer
    // draws" 1.35 s, 20 steps). The longest carry of the three sips is shorter, so the name adds no tick.
    const DEALS: readonly { action: string; steps: number }[] = [{ action: "deal", steps: 72 }, { action: "deal the draw", steps: 20 }, { action: "dealer draws", steps: 20 }];
    const names = ["sal.action.sip.1", "sal.action.sip.2", "sal.action.sip.3"];
    let states = 0, carried = 0, longest = 0;
    for (let variant = 0; variant < 3; variant += 1) {
      const row = GLASS[names[variant]!]!;
      for (let cut = 1; cut < row.steps - 1; cut += 1) {
        const since = 1000, cutAt = since + (cut + 1) * K;
        const named: Named = { action: "sip", variant, since, cutAt };
        const downAt = glassDownAt!(named, K);
        expect(downAt === null, `sip ${variant + 1} cut on its step ${cut}: a glass in his hand between grab ${row.grab} and back ${row.back} alone`).toBe(!(cut > row.grab && cut < row.back));
        if (downAt !== null) {
          carried += 1;
          longest = Math.max(longest, (downAt - cutAt) / K);
        }
        for (const deal of DEALS) {
          const end = cutAt + deal.steps * K;
          const sip = { action: "sip", variant, since };
          const dealt = { action: deal.action, variant: 0, since: cutAt };
          for (let tick = cutAt; tick < cutAt + 45 * K; tick += 1) {
            // (his list of starts with the sip kept, and with the sip dropped: both are asked)
            for (const kept of [true, false]) {
              const state: SalCardActionState = tick < end
                ? { action: deal.action, variant: 0, actionSince: cutAt, actionUntil: end, before: kept ? sip : null, befores: kept ? [sip] : [] }
                : { action: "idle", variant: 0, actionSince: end, actionUntil: end + 16, before: dealt, befores: kept ? [dealt, sip] : [dealt] };
              states += 1;
              const without = salLaysCardsDown(state, tick);
              expect(salLaysCardsDown({ ...state, homing: named }, tick), `sip ${variant + 1} cut on its step ${cut} by "${deal.action}", tick ${tick - cutAt} of the cut, the sip ${kept ? "kept" : "dropped"}`).toBe(without);
              if (downAt !== null && tick < downAt) expect(without, `the same, the glass in his hand: flat`).toBe(true);
              expect(salFanUp({ ...state, homing: named }, tick)).toBe(salFanUp(state, tick));
            }
          }
        }
      }
    }
    console.log(`MEASURED on a deal: ${states} states asked, ${carried} cut steps with the glass in his hand, the longest carry ${longest} steps to the tick it stands; the name changes the rule on 0 of them`);
    expect(carried).toBeGreaterThan(0);
    expect(longest).toBeLessThan(20 + 9);
  });

  it("constructed states: the plain sip, the cut sip named and not named, the two ways home, the cuts with no glass in his hand, and what he does meanwhile", () => {
    expect(typeof glassDownAt).toBe("function");
    const down = glassDownAt!;
    // THE PLAIN SIP, variant 1 (sal.action.sip.2, 75 steps): flat on every tick of it.
    const sip: SalCardActionState = { action: "sip", variant: 1, actionSince: 1000, actionUntil: 1300, before: { action: "idle", variant: 0, since: 600 }, befores: [{ action: "idle", variant: 0, since: 600 }] };
    for (let t = 1000; t < 1300; t += 1) expect(salLaysCardsDown(sip, t), `plain sip, tick ${t}`).toBe(true);
    // THE NIGHT'S OWN CUT (seed 1987): sip.2 from 20744, cut on its step 36 at 20892 by "take a fold", "idle" from
    // 20944 with the sip gone from `befores`. The way back down to `grab` 14: 22 steps, the glass down on the 22nd.
    const named: Named = { action: "sip", variant: 1, since: 20744, cutAt: 20892 };
    expect(down(named, K)).toBe(20892 + 21 * K);
    const idle: SalCardActionState = { action: "idle", variant: 0, actionSince: 20944, actionUntil: 20960, before: { action: "take a fold", variant: 0, since: 20892 }, befores: [{ action: "take a fold", variant: 0, since: 20892 }] };
    for (let t = 20944; t < 20960; t += 1) {
      expect(salLaysCardsDown(idle, t), `not named, tick ${t}: the list of starts alone lets his fan up (the gap)`).toBe(false);
      expect(salLaysCardsDown({ ...idle, homing: named }, t), `named, tick ${t}`).toBe(true);
    }
    // (to the tick the glass stands and no tick more, whatever he does meanwhile)
    for (const action of ["idle", "fold", "take a fold", "show his cards", "look at another man"]) {
      const doing: SalCardActionState = { action, variant: 0, actionSince: 20944, actionUntil: 21100, before: { action: "take a fold", variant: 0, since: 20892 }, befores: [{ action: "take a fold", variant: 0, since: 20892 }] };
      for (let t = 20944; t < 20976; t += 1) expect(salLaysCardsDown({ ...doing, homing: named }, t), `${action}, named, tick ${t}`).toBe(true);
      for (let t = 20976; t < 21100; t += 1) expect(salLaysCardsDown({ ...doing, homing: named }, t), `${action}, named, tick ${t}: as with no cut sip named`).toBe(salLaysCardsDown(doing, t));
    }
    // (his fan's share by what he plays: down through the carry, then up over FAN_WAY_TICKS ticks, once)
    const later: SalCardActionState = { action: "idle", variant: 0, actionSince: 20944, actionUntil: 21100, before: { action: "take a fold", variant: 0, since: 20892 }, befores: [{ action: "take a fold", variant: 0, since: 20892 }], homing: named };
    expect(salFanUp(later, 20975)).toBe(0);
    const shares = Array.from({ length: 3 * FAN_WAY_TICKS }, (_, i) => salFanUp(later, 20976 + i));
    for (let i = 1; i < shares.length; i += 1) expect(shares[i]!, `share on tick ${20976 + i}: never back down`).toBeGreaterThanOrEqual(shares[i - 1]!);
    expect(shares[shares.length - 1]).toBe(1);
    // THE CUT ON THE WAY DOWN: sip.2 cut on its step 50; the walk goes on to `back` 58, 8 steps, down on the 8th.
    expect(down({ action: "sip", variant: 1, since: 1000, cutAt: 1000 + 51 * K }, K)).toBe(1000 + 51 * K + 7 * K);
    // THE CUT IN THE HOLD AT HIS LIPS: sip.1 (hold 26 to 30) cut on its step 29 lowers from 30 to `back` 45: 15 steps.
    expect(down({ action: "sip", variant: 0, since: 1000, cutAt: 1000 + 30 * K }, K)).toBe(1000 + 30 * K + 14 * K);
    // NO GLASS IN HIS HAND AT THE CUT: on or before `grab`, on or after `back`; another action; none named.
    expect(down({ action: "sip", variant: 1, since: 1000, cutAt: 1000 + 15 * K }, K)).toBeNull();
    expect(down({ action: "sip", variant: 1, since: 1000, cutAt: 1000 + 59 * K }, K)).toBeNull();
    expect(down({ action: "fold", variant: 0, since: 1000, cutAt: 1000 + 37 * K }, K)).toBeNull();
    expect(down(null, K)).toBeNull();
    expect(down(undefined, K)).toBeNull();
  });
});
