// THE POT AND THE KEYS ARE THE WINNER'S ON THE GAME'S OWN TICK (the lead's B9475, B9484 and B9499, Dec 16, 2026).
//
// The table steps before the game, so what the game says on a tick the table shows on the next. For a man's push
// and the player's own accepted push a second system (things.shows, src/scenes/table/index.ts) already shows it
// on the game's tick with the next tick's stamp. The pot's push and the stake of the keys were not on its list.
// MEASURED before, on 1ee901f5e2: after the step of `pot_pushed` the game had the pot paid and the table did not,
// for that one tick (the wrist's live night seed 2, tick 9237: game pot $0, table pot $40; here, the made-up
// player by hands, every pot of the night); after the step of `keys_staked` the game had the keys staked and the
// table had them the player's, for that one tick.
//
// Held here, after every step of the night:
//   - the table's pot is the game's pot and each seat's money on the table is the game's
//   - on the tick of `pot_pushed` no piece of the pot has moved yet: the ways begin on the tick after, as before
//   - on the tick of `keys_staked` the keys are the middle's (no owner, spot "pot")
//
// The keys night is keys.offer seed 3 played from the offer by moves handed to the game (the tests' and scripts'
// road, "move:<json>"; src/core/inputs.ts): the subject is what the table shows of the game's news, not the hands.
// NOT here: `keys_won` and `keys_lost` (the table has no case for them on this base; the lead's B9502), a
// physical stake of the keys from the hand, and a pot pushed on the tick of a Leave (tests/table.leaveaward).
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, World } from "../src/core/world";
import type { GameEvent, SeatName } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const SEATS: SeatName[] = ["Donnie", "You", "Vince", "Sal"];

/** A night watched after every step: where the table's money is not the game's, and what the pot's pieces did on the tick of its push. */
const watch = (n: ReturnType<typeof startNight>) => {
  const w = n.engine.world;
  const events: (GameEvent & { tick: number })[] = [];
  const differs: string[] = [];
  const pushes: { tick: number; to: readonly SeatName[]; pot: number; moved: number; stillPot: number; early: (number | undefined)[] }[] = [];
  const keys: string[] = [];
  const step = () => {
    const pot = new Map(potOf(w.things).map((t) => [t.id, t.p.join()] as const));
    const potWorth = worthOf(potOf(w.things));
    n.engine.step(1);
    const hs = w.game.happenings as (GameEvent & { tick: number })[];
    events.push(...hs);
    const v = w.game.view;
    if (v) {
      const table = { seats: SEATS.map((s) => worthOf(moneyOf(w.things, s))), pot: worthOf(potOf(w.things)) };
      const game = SEATS.map((s) => v.seats[s].stacks);
      if (table.pot !== v.potStacks || table.seats.join() !== game.join()) differs.push(`t${w.tick} [${hs.map((e) => e.kind).join(",")}] game pot ${v.potStacks} ${game.join("/")} | table pot ${table.pot} ${table.seats.join("/")}`);
    }
    for (const e of hs) {
      if (e.kind === "pot_pushed") {
        const now = new Map(w.things.list.map((t) => [t.id, t] as const));
        const moved = [...pot].filter(([id, p]) => now.get(id)!.p.join() !== p).length;
        pushes.push({ tick: w.tick, to: e.to, pot: potWorth, moved, stillPot: worthOf(potOf(w.things)), early: [w.things.shownEarly?.n, w.things.shownEarly?.tick] });
      }
      if (e.kind === "keys_staked") {
        const k = w.things.list.find((t) => t.kind === "keys");
        keys.push(`${k?.owner ?? null}/${String(k?.data.spot)}/${v?.player.hasKeys}`);
      }
    }
  };
  const seen = <K extends GameEvent["kind"]>(kind: K) => events.filter((e): e is Extract<GameEvent, { kind: K }> & { tick: number } => e.kind === kind);
  return { w, step, events, seen, differs, pushes, keys };
};

describe("the pot is the winner's on the tick the game pays it, by the made-up player's hands: night.later", () => {
  it.each([9, 12])("seed %i: two hands, the table's money is the game's after every step, and no piece of the pot moves on the tick of its push", (seed) => {
    const n = startNight({ preset: "night.later", seed, byHands: true, autoplay: true });
    const r = watch(n);
    for (let i = 0; i < 40_000 && r.seen("hand_ended").length < 2; i++) r.step();
    for (let i = 0; i < 300; i++) r.step();
    expect(r.seen("hand_ended").length).toBe(2);
    expect(r.pushes.length).toBe(2);
    expect(r.differs).toEqual([]);
    for (const p of r.pushes) {
      expect(p.pot).toBeGreaterThan(0);
      // Paid on the tick: what is left in the middle is what could not be shared.
      expect(p.stillPot).toBe(p.pot % p.to.length);
      // The ways begin on the tick after: nothing of the pot has left its place yet.
      expect(p.moved).toBe(0);
    }
  }, 240_000);
});

describe("the keys are the middle's on the tick the game takes the stake, and the keys hand's pot is paid on its tick: keys.offer seed 3", () => {
  it("staked by a move handed to the game: no tick where the table's money or keys are not the game's", () => {
    const n = startNight({ preset: "keys.offer", seed: 3, byHands: true, autoplay: false });
    const mouse = mouseHands(config, tablePort, { fovDegrees: 60, aspect: 16 / 9, ahead: [0, 0, -1] });
    const queued: PlayerInput[] = [];
    n.setSource({
      // Still hands (the mouse with nothing given), and the moves handed on.
      name: "scripted",
      at: (tick: number, world: Readonly<World>): Inputs => {
        const inputs = mouse.at(tick, world);
        return queued.length ? { ...inputs, presses: [...inputs.presses, ...queued.splice(0).map((m) => `move:${JSON.stringify(m)}`)] } : inputs;
      },
    });
    const r = watch(n);
    const w = r.w;
    expect([w.game.pending?.actor, w.game.pending?.what, w.game.view!.player.hasKeys]).toEqual(["You", "stake_keys", true]);
    for (let i = 0; i < 30; i++) r.step();
    queued.push({ do: "stake_keys" });
    let since = -1;
    let asked = "";
    for (let i = 0; i < 9000 && r.seen("hand_ended").length < 1 && r.seen("night_ended").length < 1; i++) {
      r.step();
      const p = w.game.pending;
      const mine = p?.actor === "You" ? `${p.what}:${w.game.stepNumber}` : "";
      if (mine !== asked) { asked = mine; since = w.tick; }
      if (mine && w.tick - since === 30) queued.push(p!.what === "show" ? { do: "show" } : { do: "knock" });
    }
    for (let i = 0; i < 300; i++) r.step();
    expect(r.seen("keys_staked").length).toBe(1);
    expect(r.keys).toEqual(["null/pot/false"]);
    expect(r.pushes.length).toBe(1);
    expect(r.pushes[0]!.moved).toBe(0);
    expect(r.pushes[0]!.stillPot).toBe(r.pushes[0]!.pot % r.pushes[0]!.to.length);
    expect(r.seen("keys_won").length + r.seen("keys_lost").length).toBe(1);
    // The keys' result is said with the push and goes with it, in the game's order, for the tick after.
    const result = r.events.filter((e) => e.kind === "keys_won" || e.kind === "keys_lost")[0]!;
    expect(result.tick).toBe(r.seen("pot_pushed")[0]!.tick);
    expect(r.pushes[0]!.early).toEqual([2, r.seen("pot_pushed")[0]!.tick + 1]);
    expect(r.differs).toEqual([]);
  }, 300_000);
});
