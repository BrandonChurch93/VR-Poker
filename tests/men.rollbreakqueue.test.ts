// AN ORDER OF THE GAME THAT COMES WHILE SAL BREAKS A ROLL SEATED WAITS IN HIS QUEUE (the lead's B8927: "Keep the
// poker busyUntil unchanged. Do prove queued/interruption/money conservation"; B8988, Dec 16, 2026: "add natural
// seed 93 queue regression and verify +52 timing with unchanged poker facts and the change fully released").
//
// The night is the shop's own witness (shop_builder, tests/shop.breakguard.test.ts: night.later seed 93, the
// camera, the boombox and the extinguisher pressed on ticks 700 to 702, which leave the player his roll and no
// loose stack, so that the next ante breaks it), with no order pressed in the break. BEFORE (MEASURED by the shop
// on 4c111b3517: the break since 6528, his shuffle due 6586 begun on 6588, +60, the change's let go on +64): the
// game's order began at once and cut the break with the change in his hand. NOW it waits in his queue to the
// break's own end, as behind a row, a top up or a take.
//
// The roll of this night lies at the player's place, out of his seated reach. Where he breaks it seated (before
// the lead's B8953) the break is 68 ticks; where he stands for it in play (B8953: "Keep game busyUntil +52 in
// play, accept the queue while hands busy and let the next order draw at earliest hands-free step without
// dropping it") it is the stood break's 400. The row reads which from his action's own arguments and holds the
// same of both.
//
// What this row holds, by ticks only: the break is whole (begun on a whole step, its length the seated or the
// stood one's); what the game waits for is +52, not moved; from its first tick to its end his action is the
// break; no piece of it is cut (the table's own `mvCut`, the first tick he did another, before its `mvUntil`), and on the tick the next action begins the roll is
// gone and each stack of the change lies on the table in no hand and on no way; the game's order is in his
// queue before the break's end and is the action that begins on the first whole step at or after it, once; the
// money on the table is the same count before and after. The game's happenings of the run are counted and
// hashed and SAID (MEASURED), not pinned here: a number of the whole night is another's to move.
// What is NOT here: the drawn body (tests/men.rollbreak.test.ts); a headset.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Thing } from "../src/core/world";
import { FINE, fineAskOf } from "../src/scenes/sal/built/fine";
import { CHANGE_OUT, ROLL_BREAK, ROLL_BREAK_ACTION, ROLL_IN, rollBreakSeatedTicks } from "../src/scenes/sal/built/rollbreak";
import { stacksWorth } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

describe("men.rollbreakqueue: a night in which an ante breaks the player's roll and the game orders his shuffle inside the break (night.later, seed 93)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });
  const FIRST = [[700, "camera"], [701, "boombox"], [702, "extinguisher"]] as const;
  /** The loop's own ends, not bars. */
  const AFTER = 1_200;
  const NIGHT = 9_000;
  const K = ROLL_BREAK.stepTicks;

  it("the break is whole, the game waits +52, the order waits in his queue and begins on the break's end once; no piece is cut; the money is the same count", () => {
    const night = startNight({ preset: "night.later", seed: 93, autoplay: true });
    const w = night.engine.world;
    night.setSource({
      name: "scripted",
      at: (tick: number) => {
        const inputs = stillInputs(tick, config);
        const now = tick - night.startTick;
        for (const [at, item] of FIRST) if (at === now) inputs.presses.push(`shop.buy:${item}`);
        return inputs;
      },
    } as never);
    const isPiece = (t: Thing): boolean => !!t.data && t.data.mvSeat === "Sal" && (t.data.mvKind === ROLL_IN || t.data.mvKind === CHANGE_OUT);
    const money = (): number => w.things.list.reduce((sum, t) => sum + (t.where === "away" || t.data?.spot === "gone" ? 0 : stacksWorth(t)), 0);
    let brk: { since: number; busy: number | null; until: number; stood: boolean } | null = null;
    let moneyBefore = money();
    let hash = 2166136261;
    let said = 0;
    const notTheBreak: string[] = [];
    const cut: string[] = [];
    const queued: { tick: number; action: string }[] = [];
    const began: { tick: number; action: string }[] = [];
    let inHandAtNext: string[] | null = null;
    let last = { action: w.men.Sal.action, since: w.men.Sal.actionSince };
    while (!w.game.over && w.tick - night.startTick < (brk ? brk.since + AFTER : NIGHT)) {
      if (!brk) moneyBefore = money();
      night.engine.step(1);
      const t = w.tick - night.startTick;
      const sal = w.men.Sal;
      for (const h of w.game.happenings) {
        const text = JSON.stringify(h);
        for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0;
        said++;
      }
      if (!brk && sal.action === ROLL_BREAK_ACTION && sal.actionSince === w.tick && t > FIRST[2][0]) brk = { since: t, busy: sal.busyUntil === null ? null : sal.busyUntil - night.startTick, until: sal.actionUntil - night.startTick, stood: fineAskOf(sal.args)?.kind === "roll" };
      if (brk) {
        if (t < brk.until && (sal.action !== ROLL_BREAK_ACTION || sal.actionSince - night.startTick !== brk.since)) notTheBreak.push(`+${t - brk.since}: "${sal.action}"`);
        if (t < brk.until) for (const q of sal.queue) if (!queued.some((x) => x.action === q.action)) queued.push({ tick: t - brk.since, action: q.action });
        for (const p of w.things.list) if (isPiece(p) && typeof p.data.mvCut === "number" && p.data.mvCut < Number(p.data.mvUntil) && !cut.includes(p.id)) cut.push(p.id);
        if (sal.action !== last.action || sal.actionSince !== last.since) {
          if (t > brk.since) began.push({ tick: t - brk.since, action: sal.action });
          if (began.length === 1 && t > brk.since) inHandAtNext = w.things.list.filter((p) => isPiece(p) && Number(p.data.mvSince) - night.startTick === brk!.since && (p.kind === "roll" ? p.where !== "away" : p.where !== "table" || p.heldBy !== null || p.data.path === true)).map((p) => `${p.id} ${p.where}`);
        }
      }
      last = { action: sal.action, since: sal.actionSince };
    }
    expect(brk, "a break of the roll after the three were bought").not.toBeNull();
    const b = brk!;
    console.log(`MEASURED seed 93: the break ${b.stood ? "he stands for" : "seated"} since ${b.since}, the game waits +${b.busy === null ? "null" : b.busy - b.since}, his action ends +${b.until - b.since}; in his queue before its end: ${queued.map((q) => `"${q.action}" from +${q.tick}`).join(", ") || "nothing"}; begun after it: ${began.slice(0, 3).map((x) => `"${x.action}" +${x.tick}`).join(", ")}; pieces cut ${cut.length}, not released when the next began ${inHandAtNext === null ? "-" : inHandAtNext.length}; money on the table ${moneyBefore} stacks before, ${money()} after; the game's happenings to +${AFTER}: ${said}, hash ${hash}`);
    // Whole, on a whole step; the game's wait is its 52 ticks.
    expect(rollBreakSeatedTicks(K)).toBe(68);
    expect(FINE.rollTicks).toBe(400);
    expect(b.until - b.since).toBe(b.stood ? FINE.rollTicks : rollBreakSeatedTicks(K));
    expect((b.since + night.startTick) % K).toBe(0);
    expect(b.busy === null ? null : b.busy - b.since).toBe(52);
    // No tick of it is another action's; no piece of it is cut, none left stamped when the next begins.
    expect(notTheBreak).toEqual([]);
    expect(cut).toEqual([]);
    expect(inHandAtNext).toEqual([]);
    // The game's order waited in his queue and is the next action, on the first whole step at or after the end, once.
    expect(queued.map((q) => q.action)).toEqual(["shuffle"]);
    expect(queued[0]!.tick).toBeLessThan(b.until - b.since);
    expect(began[0]).toEqual({ tick: Math.ceil((b.until - b.since) / K) * K, action: "shuffle" });
    expect(began.filter((x) => x.action === "shuffle" && x.tick <= b.until - b.since + 400)).toHaveLength(1);
    expect(began.some((x) => x.action === ROLL_BREAK_ACTION)).toBe(false);
    // The same money before and after: the roll gone, its five stacks out.
    expect(money()).toBe(moneyBefore);
  });
});
