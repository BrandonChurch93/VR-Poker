// THE PLAYER'S EXTRA IS HANDLED ONCE (the lead's B8507, Dec 16, 2026: "prove the player's extra is handled only once").
//
// The player, by his hands, pushes three stacks more than the round allows (as tests/men.salslideback makes it:
// seed 1, the hands' own push, hand 2 or later, nothing to call). The game says it on his move (`stacksSlidBack`)
// and never as `stacks_returned`; the table sends what lies past the line back to his pile under the dealer's name
// (index.ts, money.ts `backWhereItLies`); the dealer answers "slide stacks back" with args [seat, "extra"].
// Since B8483 a stack that comes back carries its seat (mvTo) and waits for the dealer's gesture to that seat; the
// men's builder's arm for the pot's returns (sal/built/back.ts) reads the same action. Held here, world alone:
//   1. The game says the extra once: one move with stacksSlidBack, no stacks_returned beside it.
//   2. The table sends it once: each stack of it is stamped take_back on one tick only, their worth is the extra's,
//      each carries the player's seat and the dealer's action with the mark "extra" in its args.
//   3. The dealer makes one gesture for it: one "slide stacks back", no "take stacks back", in the ticks read.
//   4. No second charge and nothing lost: on every tick read the table's count of each seat and of the pot is the
//      game's of that tick or of the tick before; in the end each stack of the extra lies in a pile of the player's.
// What it does not show: the dealer's body (tests/men.salslideback and tests/men.salback read his hand), any other
// seed, a headset (UNKNOWN). Ticks are counted; nothing waits on wall time. Env: AFTER (ticks read after the move, 400).
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, moneySpotOf, potOf, stacksWorth, worthOf } from "../src/scenes/table/money";

vi.setConfig({ testTimeout: 600_000 });
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;

describe("the player's extra goes back once", () => {
  it("seed 1, three stacks too many by the hands' own push", () => {
    const AFTER = Number(process.env.AFTER ?? 400);
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 1, systems });
    const world = engine.world as World;
    let pushed = false;
    engine.setSource(
      playerHands(config, tablePort, engine.ctx.random, {
        override: (step, view, tries) => {
          if (pushed || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
          pushed = true;
          return { do: "push_stacks", stacks: view.betStacks + 3 };
        },
      }),
    );
    let T = -1;
    let extra = 0;
    const said = new Set<string>();
    const stamps = new Map<string, Set<number>>();
    const written = new Map<string, { to: string; action: string; args: string; seat: string }>();
    const gestures = new Map<string, Set<number>>();
    const off: string[] = [];
    let gameBefore: Record<string, number> | null = null;
    let total0 = -1;
    for (let i = 0; i < 60_000 && !world.game.over && (T < 0 || world.tick <= T + AFTER); i++) {
      engine.step(1);
      const tick = world.tick;
      const view = world.game.view!;
      const now: Record<string, number> = { pot: view.potStacks };
      for (const s of SEATS) now[s] = view.seats[s].stacks;
      if (T < 0) {
        const e = (world.game.happenings as GameEvent[]).find((h) => h.kind === "move" && h.seat === "You" && (h as { stacksSlidBack: number }).stacksSlidBack > 0) as { stacksSlidBack: number } | undefined;
        if (e) { T = tick; extra = e.stacksSlidBack; total0 = Object.values(gameBefore ?? now).reduce((a, b) => a + b, 0); }
      }
      if (T >= 0) {
        for (const h of world.game.happenings as (GameEvent & { tick: number })[]) {
          if (h.tick < T - 1) continue;
          if (h.kind === "move" && h.seat === "You" && (h as { stacksSlidBack: number }).stacksSlidBack > 0) said.add(`move ${h.tick} extra ${(h as { stacksSlidBack: number }).stacksSlidBack}`);
          if (h.kind === "stacks_returned") said.add(`stacks_returned ${h.tick} to ${h.seat}`);
        }
        const list = world.things.list as Thing[];
        for (const t of list) {
          if ((t.kind !== "stack" && t.kind !== "roll") || t.data.mvKind !== "take_back" || Number(t.data.mvFirst) < T - 1) continue;
          let s = stamps.get(t.id);
          if (!s) stamps.set(t.id, (s = new Set()));
          s.add(Number(t.data.mvFirst));
          if (typeof t.data.mvAction === "string") written.set(t.id, { to: String(t.data.mvTo), action: t.data.mvAction, args: String(t.data.mvArgs), seat: String(t.data.mvSeat) });
        }
        const sal = world.men.Sal!;
        if (sal.action === "slide stacks back" || sal.action === "take stacks back") {
          let g = gestures.get(sal.action);
          if (!g) gestures.set(sal.action, (g = new Set()));
          g.add(sal.actionSince);
        }
        const table: Record<string, number> = { pot: worthOf(potOf(world.things)) };
        for (const s of SEATS) table[s] = worthOf(moneyOf(world.things, s));
        for (const k of Object.keys(now)) if (table[k] !== now[k] && !(gameBefore && table[k] === gameBefore[k])) off.push(`tick +${tick - T} ${k}: table ${table[k]}, game ${now[k]}`);
        const total = Object.values(now).reduce((a, b) => a + b, 0);
        if (total !== total0) off.push(`tick +${tick - T}: the game's money in all ${total}, before the move ${total0}`);
      }
      gameBefore = now;
    }
    expect(T, "the player's move with stacks beyond the round").toBeGreaterThan(0);
    const list = world.things.list as Thing[];
    const ids = [...stamps.keys()].sort();
    const worth = ids.reduce((sum, id) => sum + stacksWorth(list.find((t) => t.id === id)!), 0);
    const end = ids.map((id) => { const t = list.find((x) => x.id === id)!; return `${id.replace("stack.", "")} owner ${String(t.owner)} spot ${String(moneySpotOf(t))} ${t.where === "table" && t.data.path !== true && t.heldBy === null ? "lies" : "NOT lying"}`; });
    console.log(`EXTRAONCE seed 1: the move on tick ${T}, the extra ${extra}; the game said: ${[...said].join("; ")}; stamped take_back: ${ids.map((id) => `${id.replace("stack.", "")} on ${[...stamps.get(id)!].map((f) => `+${f - T}`).join(",")}`).join("; ")} (worth ${worth}); written: ${ids.map((id) => { const w = written.get(id); return w ? `${id.replace("stack.", "")} by ${w.seat} to ${w.to} "${w.action}" ${w.args}` : `${id.replace("stack.", "")} NOT WRITTEN`; }).join("; ")}; the dealer's gestures: ${[...gestures].map(([a, s]) => `"${a}" since ${[...s].map((x) => `+${x - T}`).join(",")}`).join("; ") || "none"}; counts off ${off.length}; ${AFTER} ticks on: ${end.join("; ")}`);
    for (const o of off.slice(0, 10)) console.log(`EXTRAONCE OFF ${o}`);
    // 1. Said once.
    expect([...said], "what the game said of it").toEqual([`move ${T - 1} extra ${extra}`]);
    // 2. Sent once, whole, to the player, on the dealer's gesture for the extra.
    expect(worth, "the worth stamped take_back").toBe(extra);
    expect(ids.filter((id) => stamps.get(id)!.size !== 1), "stacks of it stamped on more than one tick").toEqual([]);
    expect(ids.map((id) => { const w = written.get(id); return w ? `${w.seat} to ${w.to} "${w.action}" ${w.args}` : "not written"; }), "each stack's stamp").toEqual(ids.map(() => `Sal to You "slide stacks back" ["You","extra"]`));
    // 3. One gesture.
    expect([...gestures.keys()], "the dealer's gestures for money that comes back").toEqual(["slide stacks back"]);
    expect(gestures.get("slide stacks back")!.size, "times he begins it").toBe(1);
    // 4. No second charge, nothing lost.
    expect(off, "ticks with a count that is not the game's").toEqual([]);
    expect(end, "the extra in the end").toEqual(ids.map((id) => `${id.replace("stack.", "")} owner You spot pile lies`));
  });
});
