// SAL'S FAN ON THE FIRST TICK OF A LAY-DOWN (the lead's B5714 (3), Dec 10, 2026): bar F1 of
// stills/table_builder_twenty/fanfirst.bar.words.txt (commit 923463de).
// What was there: `salFanUp` (src/scenes/table/cards.ts), the share of the way from his row (0) to his hand (1)
// that Sal's fan is drawn at by what he plays, went a twelfth of the way on every tick, the tick it turns
// included. That tick is one his body steps on, so the drawn card took a twelfth of the way and his hold's own
// step on one tick: on the men's merge 19c93e12, seed 2, tick 31,056, 59.0 to 60.5 mm, two cards over the
// 60 mm of B528. The world's own way (`stepFanWays`) takes none of the way on a tick his body steps and 4/3 of
// a twelfth on the three ticks between.
// The bar F1, from his state and the tick alone (no night, nothing drawn, no man built): the fan in his hand
// for 36 ticks or more, then an action that lays it down starting at tick T. `salFanUp` reads 1 at T, 8/9 at
// T+1, 7/9 at T+2, 6/9 at T+3, 6/9 at T+4, 5/9 at T+5, and 0 at T+11 and after, each within 1e-9. The same
// turned round for a take-up (0 on the tick it turns, 1/9 on the next, 1 on the eleventh after).
import { describe, expect, it } from "vitest";
import { salFanUp, salLaysCardsDown, type SalCardActionState } from "../src/scenes/table/cards";

const EPS = 1e-9;
/** The share on the tick the fan turns and the 13 after, on its way down: none on a tick his body steps (every 4th from the start), a ninth on the others. */
const DOWN = [9, 8, 7, 6, 6, 5, 4, 3, 3, 2, 1, 0, 0, 0].map((n) => n / 9);

describe("Sal's fan by what he plays stands on the tick his body steps (B5714 (3), F1)", () => {
  it("a lay-down: 1 on the tick it starts, 8/9, 7/9, 6/9 on the three after, 6/9 on the fourth, 0 on the eleventh", () => {
    const T = 1000;
    const idle = { action: "idle", variant: 0, since: T - 400 };
    const sal: SalCardActionState = { action: "deal", variant: 0, actionSince: T, actionUntil: T + 400, before: idle, befores: [idle] };
    // The made-up state is what the words say: in his hand before T, laid down from T on.
    for (let t = T - 40; t < T; t += 1) expect(salLaysCardsDown({ action: "idle", variant: 0, actionSince: T - 400, actionUntil: T, before: null, befores: [] }, t), `tick T${t - T}`).toBe(false);
    expect(salLaysCardsDown(sal, T)).toBe(true);
    expect(salFanUp(sal, T - 1), "the tick before").toBeCloseTo(1, 12);
    const read = DOWN.map((_, i) => salFanUp(sal, T + i));
    console.log(`MEASURED a lay-down from tick T, salFanUp on T to T+13: ${read.map((v) => v.toFixed(4)).join(" ")}`);
    for (let i = 0; i < DOWN.length; i += 1) expect(Math.abs(read[i]! - DOWN[i]!), `tick T+${i}: ${read[i]} for ${DOWN[i]}`).toBeLessThan(EPS);
  });

  it("a take-up: 0 on the tick it turns, 1/9 on the next, 1 on the eleventh after", () => {
    const T = 2000;
    const deal = { action: "deal", variant: 0, since: T - 400 };
    const sal: SalCardActionState = { action: "idle", variant: 0, actionSince: T, actionUntil: T + 400, before: deal, befores: [deal] };
    // The fan stays down while his body blends out of the deal; U is the first tick it is not laid down.
    let U = T;
    while (salLaysCardsDown(sal, U)) U += 1;
    expect((U - T) % 4, "the tick it turns is one his body steps on").toBe(0);
    expect(salFanUp(sal, U - 1), "the tick before").toBeCloseTo(0, 12);
    const read = DOWN.map((_, i) => salFanUp(sal, U + i));
    console.log(`MEASURED a take-up from tick U = T+${U - T}, salFanUp on U to U+13: ${read.map((v) => v.toFixed(4)).join(" ")}`);
    for (let i = 0; i < DOWN.length; i += 1) expect(Math.abs(read[i]! - (1 - DOWN[i]!)), `tick U+${i}: ${read[i]} for ${1 - DOWN[i]!}`).toBeLessThan(EPS);
  });

  it("with one tick a body step the share goes a twelfth a tick, the tick it turns included", () => {
    const T = 3000;
    const idle = { action: "idle", variant: 0, since: T - 400 };
    const sal: SalCardActionState = { action: "deal", variant: 0, actionSince: T, actionUntil: T + 400, before: idle, befores: [idle] };
    for (let i = 0; i < 14; i += 1) expect(Math.abs(salFanUp(sal, T + i, 1) - Math.max(0, 1 - (i + 1) / 12)), `tick T+${i}`).toBeLessThan(EPS);
  });
});
