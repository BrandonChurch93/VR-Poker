// A PAYMENT OR A FOLD SAID ON THE STEP A MAN BEGAN SOMETHING ELSE IS STAMPED WITH ITS OWN ACTION (the lead's B9254,
// Dec 16, 2026: "cover the handoff for the actual pay/call/raise/respond overlap ... especially the call before and
// after darts"). The second file of tests/talk.stampunread.test.ts, which reads the ante after a bought ball.
//
// THE CASE. A man's puppet step runs before the game on a tick. When the game says a move of his (ante, call, bet,
// raise, fold) on the very tick he began another action, the order lies unread in his inbox until his next step,
// and the move's stamp (src/scenes/table/handsteps.ts, stampMen) is written before he has begun the move's action.
// MEASURED on 25a16062fa, the nights below, every one played by the engine alone with the buys pressed by script:
// the stamp took the action he had just begun: "idle" after his take of a price or of a fold, "square the deck",
// "sip", or the ball's "answer". Such a stack has no hand's steps and no hand is led to it.
//
// WHAT THIS READS, in each night to the tick given: every stamp of an ante, call, bet, raise or fold of all three
// men, on the tick it is written. It counts the stamps for which THE CASE arose (read from the world, not from the
// stamp: on the stamp's first tick the man's action began the tick before, it is not the move's own action, and
// the move's own order lies unread in his inbox), and asks of every stamp that it is written with the move's own action, begun on the tick before the
// stamp or within one puppet step after it. For Sal's stacks, with the three men seated as on the page and his own
// giver registered: a hand's steps.
// PROVED BY ACTION (the lead's B9308, B9329): every row asks that Sal made a move of each kind it is for, and reads
// every stamp by the action it is written with, whether or not the order was caught unread in that row.
// THE ORDER IS CAUGHT UNREAD ONCE AT LEAST FOR EACH OF SAL'S ANTE, CALL AND RAISE (the lead's B9339, B9378): the last
// test counts THE CASE over all the nights of this file and asks one stamp at least of each of the three kinds.
// The row marked `must` asks it of itself too. MEASURED: in that row his ante is caught unread both where the reach
// comes before the price (638c02e656: as he begins to square the deck) and where the shop takes the price by his
// hand first (the joiner's 6dc9b3cc2a2f, 3ea6f867de7f, d59bfb543afd: as he begins idle). The last two nights are ones in which
// his call and his raise are caught unread where the price is taken first. If a later change moves the nights so
// that a kind is no longer caught, the test goes red and says so: find a night in which it is, do not drop the ask.
// THE CONTROL, MEASURED on 3ea6f867de7f and d59bfb543afd with the wait for the unread order taken out of stampMen
// in a scratch tree: the `must` row and the last two rows go red, each of the four stamps written "idle".
// How many cases arose in a row is a MEASURED line; each row's `was` says where and how.
// No tick, balance or bar of another file is read or pinned here; the ticks in the logs are MEASURE lines only.
// NOT READ HERE: his drawn hand at the stack (tests/men.salpay), the pot's count, the other men's hands. A headset: UNKNOWN.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, Thing, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const K = config.clock.tickHz / config.clock.puppetStepHz;
/** The move's own action, by the stamp's kind (the men's actions for the game's orders). */
const OWN: Record<string, string> = { ante: "ante", call: "call", bet: "push a bet", raise: "raise", fold: "fold" };
const buy = (id: string, tick: number) => ({ tick, presses: [`shop.buy:${id}`] });

interface Seen { key: string; seat: string; kind: string; first: number; action: string; since: number; arose: boolean; wasIn: string; stack: boolean; steps: boolean }

const read = (seed: number, script: { tick: number; presses: string[] }[], toTick: number): Seen[] => {
  const night = startNight({ preset: "night.later", seed, mode: "capture", autoplay: true, script } as never);
  const w = night.engine.world as World;
  const rows = new Map<string, Seen>();
  const arose = new Map<string, string>();
  while (w.tick < toTick) {
    night.engine.step(1);
    const list = w.things.list as Thing[];
    for (const t of list) {
      const d = t?.data;
      if (!t || !d || typeof d.mvSeat !== "string" || !OWN[String(d.mvKind)]) continue;
      const key = `${t.id}@${String(d.mvFirst)}`;
      const man = (w.men as Record<string, ManState>)[d.mvSeat];
      // THE CASE, read on the stamp's first tick from the man himself.
      if (man && !arose.has(key) && !rows.has(key)) {
        const first = Number(d.mvFirst);
        const is = man.actionSince === first - 1 && man.action !== OWN[String(d.mvKind)] && man.inbox.some((q) => q?.action === OWN[String(d.mvKind)]);
        arose.set(key, is ? `${man.action}@${man.actionSince}` : "");
      }
      if (typeof d.mvSince !== "number") continue;
      let r = rows.get(key);
      if (!r) rows.set(key, (r = { key, seat: d.mvSeat, kind: String(d.mvKind), first: Number(d.mvFirst), action: String(d.mvAction), since: d.mvSince, arose: !!arose.get(key), wasIn: arose.get(key) ?? "", stack: t.kind === "stack" && d.mvFromHand !== true, steps: false }));
      if (!r.steps && r.stack && r.seat === "Sal") { const sm = stepsOnMove(list, t); if (sm && !sm.alone) r.steps = true; }
    }
  }
  return [...rows.values()];
};

/** `kinds`: Sal must make a move of each of these. `must`: THE CASE must arise in the row. `was`: where and how it arose when the row was written, for the reader only. */
const NIGHTS: { name: string; was: string; seed: number; script: { tick: number; presses: string[] }[]; to: number; kinds: string[]; must?: true }[] = [
  { name: "seed 1987, a ball on tick 30 and darts on tick 2000", was: "638c02e656: his call after the darts are bought, said on the step he begins idle", seed: 1987, script: [buy("ball", 30), buy("darts", 2000)], to: 2700, kinds: ["ante", "call"] },
  { name: "seed 1987, a ball on tick 30 and darts on tick 2500", was: "638c02e656: the same call before the darts are bought, for which the case does not arise (the control)", seed: 1987, script: [buy("ball", 30), buy("darts", 2500)], to: 2700, kinds: ["ante", "call"] },
  { name: "seed 5, a ball on tick 200", was: "638c02e656: the ante said as he begins to square the deck; 6dc9b3cc2a2f: the ante said as he begins idle", seed: 5, script: [buy("ball", 200)], to: 950, kinds: ["ante"], must: true },
  { name: "seed 9, a ball on tick 363", was: "638c02e656: the ante said as he begins a sip", seed: 9, script: [buy("ball", 363)], to: 1100, kinds: ["ante"] },
  { name: "seed 7, five things bought", was: "638c02e656: the ante after a price is taken and the raise after he takes a fold", seed: 7, script: [buy("ball", 289), buy("darts", 1080), buy("dice", 1871), buy("peanuts", 2662), buy("beer", 3453)], to: 4120, kinds: ["ante", "raise"] },
  { name: "seed 10, a ball on tick 400, darts on 1230, dice on 2060", was: "6dc9b3cc2a2f: his call said as he begins idle", seed: 10, script: [buy("ball", 400), buy("darts", 1230), buy("dice", 2060)], to: 5200, kinds: ["ante", "call"] },
  { name: "seed 16, a ball on tick 622, darts on 1530, dice on 2438", was: "6dc9b3cc2a2f: his raise said as he begins idle", seed: 16, script: [buy("ball", 622), buy("darts", 1530), buy("dice", 2438)], to: 3000, kinds: ["ante", "raise"] },
];

/** Each night is read once, whichever tests are run. */
const got = new Map<string, Seen[]>();
const rowsOf = (n: (typeof NIGHTS)[number]): Seen[] => { let r = got.get(n.name); if (!r) got.set(n.name, (r = read(n.seed, n.script, n.to))); return r; };

describe("a payment or a fold said on the step a man began something else is stamped with its own action", () => {
  beforeAll(async () => {
    await readTheList();
    const seats = await seatThree("rough", true);
    const off = registerSalHandSteps(seats.men.Sal as never, config);
    return () => { off(); seats.leave(); };
  }, 240_000);

  for (const n of NIGHTS) {
    it(`night.later, ${n.name}`, () => {
      const rows = rowsOf(n);
      const cases = rows.filter((r) => r.arose);
      const wrong = rows.filter((r) => r.action !== OWN[r.kind]);
      const count = (xs: Seen[]) => Object.entries(xs.reduce<Record<string, number>>((m, r) => { const k = `${r.seat} ${r.kind}`; m[k] = (m[k] ?? 0) + 1; return m; }, {})).map(([k, v]) => `${k} ${v}`).join(", ");
      console.log(`MEASURED ${n.name}, to tick ${n.to}: stamps of payments and folds ${rows.length} (${count(rows)}); the case arose for ${cases.length}: ${cases.map((r) => `${r.key} ${r.seat} ${r.kind}, he had begun ${r.wasIn}, written "${r.action}" since ${r.since}${r.stack && r.seat === "Sal" ? `, a hand's steps ${r.steps ? "yes" : "NO"}` : ""}`).join(" | ") || "none"}; written with another action ${wrong.length}`);
      // The row holds what it is for: Sal made a move of each kind. The case itself need not arise, but in the `must` row.
      if (n.must) expect(cases.length, "stamps for which the order lay unread on the step the man began something else; none means this row no longer reads the case: find a night that does").toBeGreaterThan(0);
      for (const kind of n.kinds) expect(rows.filter((r) => r.seat === "Sal" && r.kind === kind).length, `Sal made a move of kind ${kind}`).toBeGreaterThan(0);
      // Every stamp, in one list, so a red names all of them.
      const said = (r: Seen) => `${r.key} ${r.seat} ${r.kind} written "${r.action}" since ${r.since}`;
      expect(wrong.map(said), "stamps written with an action that is not the move's own").toEqual([]);
      expect(rows.filter((r) => r.since < r.first - 1 || r.since - r.first >= K).map(said), "stamps whose action began earlier than the tick before the stamp, or a puppet step or more after it").toEqual([]);
      expect(rows.filter((r) => r.stack && r.seat === "Sal" && !r.steps).map(said), "stacks of Sal's with no hand's steps").toEqual([]);
    }, 240_000);
  }

  it("over these nights the order is caught unread once at least for each of Sal's ante, call and raise", () => {
    const cases = NIGHTS.flatMap((n) => rowsOf(n).filter((r) => r.arose && r.seat === "Sal").map((r) => ({ ...r, night: n.name })));
    const of = (kind: string) => cases.filter((r) => r.kind === kind);
    for (const kind of ["ante", "call", "raise"]) console.log(`MEASURED Sal's ${kind} caught unread: ${of(kind).length}: ${of(kind).map((r) => `${r.night}: ${r.key}, he had begun ${r.wasIn}, written "${r.action}" since ${r.since}`).join(" | ") || "none"}`);
    for (const kind of ["ante", "call", "raise"]) expect(of(kind).length, `stamps of Sal's ${kind} whose order lay unread on the step he began something else; none means these nights no longer read the case for it: find a night that does`).toBeGreaterThan(0);
  }, 240_000);
});
