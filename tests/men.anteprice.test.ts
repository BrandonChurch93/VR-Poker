// THE PLAYER'S OWN ANTE WHILE A PRICE OF HIS LIES DUE (the lead's B9884, Dec 17, 2026: "whether the player gets
// their own ante in time between purchases due and the men waiting"; B9928: "save reproducible proof of the
// Donnie ante coverage, especially the 6 actual price cases").
//
// The shop's nights (every gag's preset), seeds 6 and 1987, no body drawn, the made-up player playing
// (`autoplay`). From each "ante_called" to the player's "ante_paid" the rows of money owed are read: a call is a
// PRICE CASE when a row with stacks left lay inside his wait. Asserted, per seed: there are price cases (the
// control: a seed with none proves nothing); each one's ante is paid, for no fewer stacks than asked or than he
// held; the game sends no nudge about the ante inside a price case's wait. Every price case is printed.
//
// WHAT THIS DOES NOT SHOW: a real player's hands or pace (the made-up player pays as soon as the game lets him),
// a drawn body, the men's reaches (tests/men.donnieante, tests/men.reach). Nothing here writes the world.
// MEASURED in Node; a real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { gagNames, presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const TICKS = 3600;
const SEEDS = [6, 1987];

interface Call { gag: string; call: number; asked: number; held: number; paid: number; at: number; nudges: number; rows: number[]; takes: number[] }
interface Read { nights: number; calls: Call[] }

const read = (seed: number): Read => {
  const out: Read = { nights: 0, calls: [] };
  for (const gag of gagNames()) {
    let night;
    try { night = startNight({ preset: presetOfGag(gag), seed, autoplay: true }); } catch { continue; }
    out.nights++;
    const w = night.engine.world as World;
    let cur: Call | null = null;
    for (let n = 0; n < TICKS && !w.game.over; n++) {
      night.engine.step(1);
      for (const e of w.game.happenings as unknown as { kind: string; seat?: string; stacks?: number; about?: string }[]) {
        if (e.kind === "ante_called") {
          if (cur) out.calls.push(cur);
          const held = (w.game.view as unknown as { seats: Record<string, { stacks: number }> } | null)?.seats?.You?.stacks ?? NaN;
          cur = { gag, call: w.tick, asked: Number(e.stacks), held, paid: NaN, at: -1, nudges: 0, rows: [], takes: [] };
        } else if (e.kind === "ante_paid" && e.seat === "You" && cur && cur.at < 0) { cur.at = w.tick; cur.paid = Number(e.stacks); }
        else if (e.kind === "nudge_due" && e.about === "ante" && cur && cur.at < 0) cur.nudges++;
      }
      if (cur && cur.at < 0) for (const r of w.things.owed ?? []) if (r.stacks > 0) {
        if (!cur.rows.includes(r.n)) cur.rows.push(r.n);
        if (r.take && !cur.takes.includes(r.n)) cur.takes.push(r.n);
      }
    }
    if (cur) out.calls.push(cur);
  }
  return out;
};

describe("the player's own ante while a price of his lies due (B9884, B9928)", () => {
  for (const seed of SEEDS) it(`seed ${seed}: the shop's nights; every ante called with a price due inside his wait is paid, in full, with no nudge`, async () => {
    await readTheList();
    const r = read(seed);
    const cases = r.calls.filter((c) => c.rows.length > 0);
    const plain = r.calls.filter((c) => c.rows.length === 0);
    // A night that ends inside his wait is no miss of a plain call (the list's nights are short); a price case must be paid.
    const short = (c: Call): boolean => c.at >= 0 && c.paid < Math.min(c.asked, c.held);
    expect(r.nights).toBeGreaterThan(100);
    expect(r.calls.length).toBeGreaterThan(100);
    // The control: the seed has a call with a price due inside the player's wait.
    expect(cases.length, "price cases: antes called with a row with stacks left inside his wait").toBeGreaterThan(0);
    for (const c of cases) {
      const name = `${c.gag}: the ante called on ${c.call}, rows ${c.rows.join(",")}`;
      expect(c.at, `${name}: his ante paid`).toBeGreaterThan(c.call);
      expect(c.paid, `${name}: paid in full`).toBeGreaterThanOrEqual(Math.min(c.asked, c.held));
      expect(c.nudges, `${name}: nudges about the ante inside his wait`).toBe(0);
    }
    expect(plain.filter(short).map((c) => `${c.gag}@${c.call}`), "plain calls paid short of what was asked and held").toEqual([]);
    const most = (list: Call[]): number => list.reduce((m, c) => (c.at >= 0 ? Math.max(m, c.at - c.call) : m), 0);
    console.log(`MEASURED seed ${seed}: ${r.nights} shop nights of ${TICKS} ticks, the made-up player playing. Antes called ${r.calls.length}, his ante paid ${r.calls.filter((c) => c.at >= 0).length}, short 0. PRICE CASES ${cases.length}: paid ${cases.filter((c) => c.at >= 0).length}, short ${cases.filter(short).length}, nudged ${cases.filter((c) => c.nudges > 0).length}, a take going inside his wait on ${cases.filter((c) => c.takes.length > 0).length}. Longest call to his ante: ${most(cases)} ticks with a price due, ${most(plain)} with none.\n` +
      cases.map((c) => `  ${c.gag}: called ${c.call}, asked ${c.asked}, he held ${c.held}; paid ${c.paid} on +${c.at - c.call}; rows ${c.rows.join(",")}; a take going on rows ${c.takes.join(",") || "none"}; nudges ${c.nudges}`).join("\n"));
  }, 900_000);
});
