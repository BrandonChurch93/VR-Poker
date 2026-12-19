// A PRICE HIS HAND CAN REACH GOES BEFORE HIS OWN BUSINESS (the lead's B8551, Dec 16, 2026; the rule and what was
// MEASURED before it: src/scenes/sal/puppet/owedfirst.ts).
//
// 1. The rule alone, on made-up rows: it holds only for Sal, a row with stacks left, a stack named, no take
//    going, and a place his reach comes to.
// 2. The shop's nights (every gag's preset), no body drawn, AS PLAYED: with the rule on and with it off Sal's
//    starts are the same list, tick for tick: nothing of a night changes where no business met a price.
// 3. The same nights with his business made due on every step (the test writes `nextBusinessAt`; the game
//    never does): no business gets ahead of a reachable price with the rule on, no take is lost or delayed.
// 4. A held order (as in men.salpricejoins) gives him a choice even when ordinary takes start immediately.
//    Only with the rule off should he start a business while the price is waiting.
//
// WHAT THIS DOES NOT SHOW: the page, a drawn body, the shop's serve or the game's own orders ahead of a price
// (the shop's guard and the lead's), Vince's or Donnie's hands. MEASURED in Node; a real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { OwedRow, Vec3, World } from "../src/core/world";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { OWED_FIRST, priceWaitsFor } from "../src/scenes/sal/puppet/owedfirst";
import { oweOf } from "../src/scenes/table/owed";
import { gagNames, presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const TICKS = 2400;
const kindOf = (action: string): string => (ACTIONS as Record<string, { kind?: string }>)[action]?.kind ?? "?";

interface Read { starts: string[]; takes: number[]; ahead: string[]; rows: number; reach: Vec3 | null }
const read = (gag: string, due: boolean, on: boolean): Read | null => {
  const saved = OWED_FIRST.on;
  OWED_FIRST.on = on;
  try {
    let night;
    try { night = startNight({ preset: presetOfGag(gag) }); } catch { return null; }
    const world = night.engine.world as World;
    const r: Read = { starts: [], takes: [], ahead: [], rows: 0, reach: null };
    const seen = new Set<number>();
    let was = world.men.Sal.actionSince;
    for (let n = 0; n < TICKS; n++) {
      if (due) world.men.Sal.nextBusinessAt = 0;
      night.engine.step(1);
      const s = world.men.Sal;
      for (const row of world.things.owed ?? []) if (row.hand === "Sal" && !seen.has(row.n)) { seen.add(row.n); r.rows++; }
      // A reachable row may now last only until the next step. Do not require another
      // action to start on this exact tick to get a sample for the predicate checks.
      if (on && r.reach === null && priceWaitsFor(world, "Sal", config)) {
        const row = world.things.owed?.find((x) => x.hand === "Sal" && x.stacks > 0);
        if (row?.aim) r.reach = [...row.aim.at];
      }
      if (s.actionSince === was) continue;
      was = s.actionSince;
      r.starts.push(`${s.action}@${s.actionSince}`);
      if (s.action === TAKE_ACTION) r.takes.push(s.actionSince);
      // Read with the rule's own test, whatever the switch says: was a price he can reach lying as this began?
      OWED_FIRST.on = true;
      const waits = priceWaitsFor(world, "Sal", config);
      OWED_FIRST.on = on;
      if (waits) {
        const row = (world.things.owed ?? []).find((x) => x.hand === "Sal" && x.stacks > 0);
        if (row?.aim) r.reach = [row.aim.at[0], row.aim.at[1], row.aim.at[2]];
        if (kindOf(s.action) === "business") r.ahead.push(`${gag}: ${s.action}@${s.actionSince} to ${s.actionUntil}, row ${row?.n} (${row?.kind}, ${row?.stacks})`);
      }
    }
    return r;
  } finally {
    OWED_FIRST.on = saved;
  }
};

// Keep the take itself waiting via the shop's batching flag, not by moving the stack
// out of reach. The table chooses the stack, and Sal must still pick it up himself.
const heldPrice = (on: boolean) => {
  const saved = OWED_FIRST.on;
  OWED_FIRST.on = on;
  try {
    const e = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true });
    const w = e.world as World;
    const idle = () => w.men.Sal.action === "idle" && w.things.waitingDeal === null &&
      !w.things.list.some(t => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);
    for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) e.step(1);
    for (let i = 0; i < 3000 && !idle(); i++) e.step(1);
    expect(w.game.view?.stage).toBe("before_draw");
    expect(idle()).toBe(true);
    const t0 = w.tick, hold = 600;
    const row = oweOf(w.things, { to: "house", stacks: 1, what: "beer" }, t0);
    expect(row).not.toBeNull();
    const ahead: string[] = [], takes: number[] = [];
    let reachable = 0;
    for (let i = 1; i <= TICKS; i++) {
      const shop = w.shop as { priceJoins?: boolean };
      if (i <= hold) {
        shop.priceJoins = true;
        w.men.Sal.nextBusinessAt = 0;
      } else delete shop.priceJoins;
      const was = w.men.Sal.actionSince;
      e.step(1);
      const s = w.men.Sal;
      OWED_FIRST.on = true;
      const waits = priceWaitsFor(w, "Sal", config);
      OWED_FIRST.on = on;
      if (i <= hold && waits) reachable++;
      if (i === hold) {
        expect(takes).toEqual([]);
        expect(w.things.owed?.find(r => r.n === row!.n)).toMatchObject({ stacks: 1, take: null, takes: 0 });
      }
      if (s.actionSince === was) continue;
      if (s.action === TAKE_ACTION) {
        expect(Number(s.args?.[1])).toBe(row!.n);
        takes.push(s.actionSince - t0);
      }
      if (waits && kindOf(s.action) === "business") ahead.push(s.action + "@" + (s.actionSince - t0));
    }
    expect(reachable).toBeGreaterThan(0);
    expect(takes).toHaveLength(1);
    expect(takes[0]!).toBeGreaterThan(hold);
    expect(w.things.owed?.some(r => r.n === row!.n && r.stacks > 0) ?? false).toBe(false);
    return { ahead, takes, reachable };
  } finally {
    OWED_FIRST.on = saved;
  }
};

describe("a price his hand can reach goes before his own business (B8551)", () => {
  it("a held price competes with idle business until the shop lets Sal collect it", async () => {
    await readTheList();
    const off = heldPrice(false), on = heldPrice(true);
    console.log("MEASURED held order", { off, on });
    expect(off.ahead.length, "businesses begun ahead of a reachable price with the rule off").toBeGreaterThan(0);
    expect(on.ahead).toEqual([]);
    expect(on.takes[0]!).toBeLessThanOrEqual(off.takes[0]!);
  }, 60_000);

  it("the nights: as played the same starts with the rule on and off; with his business due on every step none begins ahead of a price he can reach, and no take is lost or later", async () => {
    await readTheList();
    let nights = 0, withRows = 0, takes = 0, same = 0, starts = 0;
    let dueOff = 0, dueOn = 0, dueTakesOff = 0, dueTakesOn = 0, later = 0, sooner = 0, soonerMost = 0;
    const firstAhead: string[] = [];
    let reach: Vec3 | null = null;
    for (const gag of gagNames()) {
      const off = read(gag, false, false);
      if (!off) continue;
      nights++;
      if (off.rows === 0) continue;
      withRows++;
      const on = read(gag, false, true)!;
      takes += on.takes.length;
      starts += on.starts.length;
      expect(on.starts, `${gag}: Sal's starts as played, the rule on against off`).toEqual(off.starts);
      expect(on.ahead, `${gag}: as played, a business begun ahead of a price he can reach`).toEqual([]);
      same++;
      const dOff = read(gag, true, false)!;
      const dOn = read(gag, true, true)!;
      reach = reach ?? dOff.reach ?? dOn.reach;
      dueOff += dOff.ahead.length;
      dueOn += dOn.ahead.length;
      for (const a of dOff.ahead) if (firstAhead.length < 3) firstAhead.push(a);
      dueTakesOff += dOff.takes.length;
      dueTakesOn += dOn.takes.length;
      expect(dOn.ahead, `${gag}: his business due on every step, begun ahead of a price he can reach`).toEqual([]);
      expect(dOn.takes.length, `${gag}: his takes with his business due on every step, the rule on against off`).toBeGreaterThanOrEqual(dOff.takes.length);
      for (let i = 0; i < dOff.takes.length; i++) {
        const d = dOn.takes[i]! - dOff.takes[i]!;
        if (d > 0) later++;
        if (d < 0) { sooner++; soonerMost = Math.max(soonerMost, -d); }
      }
    }
    expect(nights).toBeGreaterThan(100);
    expect(withRows).toBeGreaterThan(50);
    expect(takes).toBeGreaterThan(50);
    // Ordinary orders may be taken immediately. The held order above exercises the off control.
    expect(dueTakesOff, "takes with the rule off and his business due").toBeGreaterThan(0);
    expect(later, "takes that begin later with the rule on").toBe(0);
    console.log(`MEASURED ${nights} gag nights of ${TICKS} ticks, ${withRows} with a row of his hand. AS PLAYED: ${same} of ${withRows} nights the same starts with the rule on and off (${starts} starts, ${takes} takes), 0 businesses ahead of a price. HIS BUSINESS DUE ON EVERY STEP: begun ahead of a price he can reach ${dueOff} with the rule off (the first: ${firstAhead.join(" | ")}), ${dueOn} with it on; takes ${dueTakesOff} off, ${dueTakesOn} on; a take later with the rule on ${later}, sooner ${sooner} (by ${soonerMost} ticks at the most).`);

    // 1. The rule alone, with a place of a real row his reach comes to.
    expect(reach, "a row his reach came to in the nights").not.toBeNull();
    const row = (over: Partial<OwedRow>): OwedRow => ({ n: 1, to: "house", hand: "Sal", kind: "purchase", what: "beer", stacks: 1, since: 10, spent: 9, aim: { thing: "stack.You.1", at: reach!, of: 1 }, take: null, usedAct: -1, takes: 0, noHand: 0, ...over }) as OwedRow;
    const w = (rows: OwedRow[] | undefined): World => ({ things: { owed: rows } }) as unknown as World;
    expect(priceWaitsFor(w([row({})]), "Sal", config)).toBe(true);
    expect(priceWaitsFor(w([row({ kind: "fine", to: "Sal" })]), "Sal", config)).toBe(true);
    expect(priceWaitsFor(w(undefined), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([]), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([row({ stacks: 0 })]), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([row({ aim: null })]), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([row({ take: { since: 20, touch: 40, letGo: 60, hold: [0, 1, 0], things: [] } })]), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([row({ aim: { thing: "stack.You.1", at: [0, reach![1], 5], of: 1 } })]), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([row({ hand: "Vince", to: "Vince" })]), "Sal", config)).toBe(false);
    expect(priceWaitsFor(w([row({ hand: "Vince", to: "Vince" })]), "Vince", config)).toBe(false);
    OWED_FIRST.on = false;
    try { expect(priceWaitsFor(w([row({})]), "Sal", config)).toBe(false); } finally { OWED_FIRST.on = true; }
  }, 600_000);
});
