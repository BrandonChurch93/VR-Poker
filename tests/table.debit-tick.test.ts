// THE VISIBLE BALANCE AFTER A DEBIT: ONE TICK OF OFFSET, AND IT IS THE TABLE'S ROW, NOT THE STACK (the lead's B9627,
// Dec 16, 2026: "isolate the remaining one late money_spent on t10592 (keep fine and price physical, distinguish
// accounting from the animation). No changes to player-facing rules, waiting or the known test bounds"; his word of
// 8:28 PM: "B9627 test as you describe, leave product delay alone"). Tests only: no source is changed for it.
//
// THE NIGHT: the engine's night of seed 3 with one thing ordered late in a played hand (awardride's LATEBUY: the
// press 30 ticks after the game says the last bets of a hand from the second on are begun), read to tick 11,400.
// Ticks are named as awardride names them (the tick stepped).
//
// MEASURED on 6cd0f35660 (a probe, before this file):
//   10592  the game debits the player 1 stack to the house (18 -> 17). The felt shows 18. The table has no row of
//          what is owed yet.
//   10593  the table writes its row (owed.ts, oweOf: 1 stack, spent 10592, since 10593). 18 less 1 owed is 17.
//          No stack has moved.
//   10716  the dealer's hand touches the stack; it leaves the player's pile on that tick. 17, owed 0, the game 17.
//
// WHAT IS HELD HERE
//   1. ACCOUNTING. On every tick the felt's count of every seat and of the pot is the game's, the player's read
//      less what the table says is owed, but on ONE: the debit's own tick. There the gap is exactly the debit, at
//      the player's seat alone, and it is closed on the next tick by the row and by nothing else.
//   2. THE STACK IS NOT THE ROW. On the debit's tick and the next no stack of the player's moves, changes seat or
//      leaves. The stacks that pay leave the pile on one tick, the tick the table says a take (`owedTaken`), by the
//      dealer's hand, and the felt's count of the player falls by the debit on that tick and not before.
//   3. RED CONTROL: the same ticks read with the row NOT counted are off on every tick from the debit to the tick
//      before the take, and on no other. So the row is what reconciles the felt with the game while the stack still
//      lies there, and a reading without it does not pass.
// NOT HELD: a debit paid to a seated man (the same row, kind "fine"): there is none in this night.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import type { World } from "../src/core/world";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 3;
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
// Keep the exact press -> debit -> row -> touch intervals, independent of when the earlier hand finished.
const TOUCH_AFTER_DEBIT = 124;

describe("the visible balance after a debit (B9627)", () => {
  it("the engine's night with one thing ordered late: one tick of offset at the player's seat, closed by the table's row; the stack leaves only at the dealer's touch", async ({ onTestFinished }) => {
    await readTheList();
    const seated = await seatThree("rough");
    const offSal = registerSalHandSteps(seated.men.Sal as unknown as BuiltSal, config);
    onTestFinished(() => { offSal(); seated.leave(); });
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const presses: string[] = [];
    const still = scriptedSource([], config);
    night.setSource({ name: "scripted", at: (tick, w) => { const inputs = still.at(tick, w); inputs.presses.push(...presses.splice(0)); return inputs; } });
    const engine = night.engine;
    const w = engine.world as World;
    let due = -1, pressed = -1;
    const off: string[] = [], offBare: number[] = [], wrongSeat: string[] = [];
    const debits: { tick: number; to: string; what: string; stacks: number; dollars: number }[] = [];
    const rowsAt = new Map<number, string>();
    const takes: { tick: number; n: number; kind: string; to: string; spent: number; left: number; things: string[]; cue: number }[] = [];
    const youAt = new Map<number, { game: number; table: number; owed: number; his: string }>();
    // The player's stacks as the table has them: which, whose, where, on a way or not, and at what place.
    const hisNow = () => w.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith("stack.You.")).map((t) => `${t.id} ${String(t.owner)} ${t.where} ${String(t.data.spot)} ${t.data.path === true ? "way" : "lies"} ${t.p.map((v) => v.toFixed(4)).join(",")}`).sort().join("; ");
    for (let i = 0; i < 11_400 && !w.game.over; i++) {
      engine.step(1);
      const tick = w.tick - 1;
      const hs = w.game.happenings;
      if (pressed < 0) {
        if (hs.some((h) => h.kind === "betting_round_started" && h.round === "after_draw") && w.game.view!.handNumber >= 2) due = tick + 30;
        if (due === tick && String(w.game.view!.round) === "after_draw") { presses.push("shop.buy:lighter"); pressed = tick + 1; }
      }
      for (const h of hs) if (h.kind === "money_spent") {
        expect(h.tick, "debit delivered on its own step").toBe(tick);
        debits.push({ tick, to: h.to, what: h.what, stacks: h.stacks, dollars: h.dollars });
      }
      const game = [...SEATS.map((s) => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
      const table = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      const owed = owedStacksOf(w.things);
      const less = [table[0]! - owed, ...table.slice(1)];
      if (less.join() !== game.join()) {
        off.push(`t${tick}: felt ${table.join(" ")} owed ${owed}, game ${game.join(" ")}`);
        if (less.slice(1).join() !== game.slice(1).join()) wrongSeat.push(`t${tick}`);
      }
      if (table.join() !== game.join()) offBare.push(tick);
      if (pressed > 0 && tick >= pressed - 2) {
        youAt.set(tick, { game: game[0]!, table: table[0]!, owed, his: hisNow() });
        rowsAt.set(tick, (w.things.owed ?? []).map((r) => `${r.n} ${r.kind} to ${String(r.to)} stacks ${r.stacks} since ${r.since} spent ${r.spent}`).join("; "));
        const t = w.things.owedTaken;
        if (t && t.tick === tick) takes.push({ tick, n: t.n, kind: t.kind, to: String(t.to), spent: t.spent, left: t.left, things: [...t.things], cue: w.things.happened.filter((x) => (x as { cue?: string }).cue === "money.price").length });
      }
    }
    expect(w.tick, "read through the end of the observation").toBe(11_400);
    expect(pressed).toBeGreaterThan(0);
    const D = pressed + 1, N = 1, R = D + 1, T = D + TOUCH_AFTER_DEBIT;
    console.log(`B9627 night: ${w.tick} ticks, the order pressed on tick ${pressed}; debits ${debits.map((d) => `t${d.tick} ${d.stacks} to ${d.to}`).join(", ") || "none"}; ticks off with the row counted ${off.length}${off.length ? `: ${off.join(" | ")}` : ""}; ticks off with the row NOT counted ${offBare.length}${offBare.length ? ` (t${offBare[0]} to t${offBare.at(-1)})` : ""}; takes ${takes.map((t) => `t${t.tick} row ${t.n} ${t.kind} to ${t.to} spent ${t.spent} left ${t.left}: ${t.things.join(",")}, cue said ${t.cue}`).join("; ") || "none"}`);
    for (const t of [D - 1, D, R, T - 1, T]) console.log(`B9627 t${t}: game You ${youAt.get(t)?.game}, felt You ${youAt.get(t)?.table}, owed ${youAt.get(t)?.owed}; rows: ${rowsAt.get(t) || "none"}`);
    // The one debit of the night, to the house.
    expect(debits).toEqual([{ tick: D, to: "house", what: "lighter", stacks: N, dollars: 10 }]);
    expect([youAt.get(D - 1)!.game, youAt.get(D)!.game]).toEqual([18, 17]);
    // 1. ACCOUNTING: one tick off, the debit's own, at the player's seat alone, by exactly the debit.
    expect(off.map((x) => x.split(":")[0]), "ticks the felt less what is owed is not the game's").toEqual([`t${D}`]);
    expect(wrongSeat, "ticks another seat or the pot is not the game's").toEqual([]);
    expect([youAt.get(D - 1)!.game, youAt.get(D - 1)!.table, youAt.get(D - 1)!.owed], "the tick before the debit: the game's, the felt's, owed").toEqual([youAt.get(D)!.game + N, youAt.get(D)!.game + N, 0]);
    expect([youAt.get(D)!.table - youAt.get(D)!.game, youAt.get(D)!.owed, rowsAt.get(D)], "the debit's tick: the felt over the game, owed, the table's rows").toEqual([N, 0, ""]);
    //    Closed on the next tick by the row and by nothing else: the felt's count is the same, the row is the debit.
    expect([...rowsAt].find(([, value]) => value !== "")?.[0]).toBe(R);
    expect([youAt.get(R)!.table, youAt.get(R)!.owed, youAt.get(R)!.game], "the next tick: the felt's, owed, the game's").toEqual([youAt.get(D)!.table, N, youAt.get(D)!.game]);
    expect(rowsAt.get(R)).toBe(`1 purchase to house stacks ${N} since ${R} spent ${D}`);
    // 2. THE STACK IS NOT THE ROW: none of the player's stacks moved, changed seat or left over those ticks.
    expect(youAt.get(D)!.his, "the player's stacks on the debit's tick are as on the tick before").toBe(youAt.get(D - 1)!.his);
    expect(youAt.get(R)!.his, "the player's stacks on the tick the row is written are as on the tick before the debit").toBe(youAt.get(D - 1)!.his);
    //    The take: said once, on one tick, for that row, by as many stacks as the debit; the felt falls there.
    expect(takes.map((t) => [t.tick, t.n, t.kind, t.to, t.spent, t.left, t.things.length, t.cue])).toEqual([[T, 1, "purchase", "house", D, 0, N, 1]]);
    for (let t = R; t < T; t++) expect([t, youAt.get(t)!.table, youAt.get(t)!.owed]).toEqual([t, youAt.get(D)!.table, N]);
    expect([youAt.get(T)!.table, youAt.get(T)!.owed, youAt.get(T)!.game], "the tick of the take: the felt's, owed, the game's").toEqual([youAt.get(D)!.game, 0, youAt.get(D)!.game]);
    expect(takes[0]!.things.every((id) => id.startsWith("stack.You.") && youAt.get(T - 1)!.his.includes(`${id} You table pile lies`)), "the stacks taken lay in the player's pile, his, on the tick before").toBe(true);
    // 3. RED CONTROL: with the row not counted the felt is off from the debit to the tick before the take, and nowhere else.
    expect(offBare).toEqual(Array.from({ length: T - D }, (_, k) => D + k));
  }, 900_000);
});
