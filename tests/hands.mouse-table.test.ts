// A whole hand played to its end by the MOUSE hands and keys on the REAL table (src/scenes/table) against
// the REAL game (src/game/system.ts). The test sits at the mouse: it decides as the made-up player decides
// (src/game/player.ts) and makes each move with mouse and key events only, each pushed through
// mouseHands.push with its tick and stepped tick by tick (never wall time). Nothing here hands the game a
// move: every move is read by the move reader from what the table's things and the hands did.
// Every tick is checked, never a sample.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { gameNumbers } from "../src/game/numbers";
import { madeUpNightPlayer } from "../src/game/player";
import { clearances, handsBench, underFelt } from "../src/hands/bench";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";

const LONG = 120_000;
const FAN = "fan.You";
const hz = config.clock.tickHz;
const feltY = config.seat.tableHeightM;
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];

interface Played {
  world: World;
  events: { tick: number; e: GameEvent }[];
  read: { tick: number; move: PlayerInput }[];
  plans: string[];
  held: string[];
  pushed: number;
  ended: number;
  minHands: number;
  minHead: number;
  maxUnder: number;
  poses: string[];
  failed: string[];
}

const playByMouse = (seed: number): Played => {
  const bench = handsBench({ seed, game: true, real: true });
  const world = bench.world;
  const port = bench.table.port;
  world.ui.screen = "seated"; // the page sets this at "Sit down"; the keys are the hands' only then (this bench has no ui system)
  const mouse = mouseHands(config, port);
  bench.engine.setSource(mouse);
  const n = gameNumbers(config);
  const player = madeUpNightPlayer(bench.engine.ctx.random, n);
  const p: Played = { world, events: [], read: [], plans: [], held: [], pushed: 0, ended: -1, minHands: Infinity, minHead: Infinity, maxUnder: -Infinity, poses: [], failed: [] };
  let x = 0;
  let y = -0.2;

  const tick = () => {
    const w = bench.tick();
    for (const e of w.game.happenings) {
      p.events.push({ tick: w.tick - 1, e });
      if (e.kind === "hand_ended" && p.ended < 0) p.ended = w.tick - 1;
    }
    for (const move of w.hands.moves) p.read.push({ tick: w.tick - 1, move });
    for (const side of ["left", "right"] as const) {
      const holds = w.hands[side].holds;
      if (holds !== null && !p.held.includes(holds)) p.held.push(holds);
    }
    const c = clearances(w);
    p.minHands = Math.min(p.minHands, c.hands);
    p.minHead = Math.min(p.minHead, c.head);
    p.maxUnder = Math.max(p.maxUnder, underFelt(w, bench.table));
    p.poses.push(JSON.stringify([w.hands.left.wrist, w.hands.right.wrist]));
  };
  // ---- the mouse and the keys: every event goes in through push, with the tick it happens in ----
  const push = (event: Parameters<typeof mouse.push>[1]) => {
    mouse.push(world.tick, event);
    p.pushed++;
  };
  const run = (seconds: number) => {
    for (let i = 0; i < Math.round(seconds * hz); i++) tick();
  };
  /** Glides the pointer to a point of the room (or a thing), one move event a tick. */
  const to = (target: Vec3 | string, seconds = 0.5) => {
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const at = typeof target === "string" ? port.shape(world, target)?.p : target;
      const s = at ? mouse.screenOf(at) : null;
      if (s) {
        const u = i / steps;
        const e = u * u * (3 - 2 * u);
        x = x0 + (s[0] - x0) * e;
        y = y0 + (s[1] - y0) * e;
        push({ type: "move", x, y });
      }
      tick();
    }
  };
  const down = () => (push({ type: "down" }), tick());
  const up = () => (push({ type: "up" }), tick());
  const key = (what: MouseDo, holdSeconds = 0.05) => {
    push({ type: "key", code: codeOf(what), down: true });
    run(holdSeconds);
    push({ type: "key", code: codeOf(what), down: false });
    tick();
  };
  /** Press on a thing and wait until the hand has it. */
  const grab = (id: string): boolean => {
    to(id, 0.4);
    run(0.25);
    down();
    for (let i = 0; i < 300 && world.hands[mouse.active()].holds !== id; i++) tick();
    if (world.hands[mouse.active()].holds !== id) {
      p.failed.push(`${world.tick}: the ${mouse.active()} hand did not get ${id}`);
      up();
      return false;
    }
    run(0.5);
    return true;
  };
  /** Carry to a spot of the felt and let go slowly. */
  const putAt = (px: number, pz: number) => {
    to([px, feltY, pz], 0.7);
    run(0.5);
    up();
    const side = mouse.active();
    for (let i = 0; i < 300 && world.hands[side].holds !== null; i++) tick();
    if (world.hands[side].holds !== null) p.failed.push(`${world.tick}: the ${side} hand did not let go`);
  };
  const aside = () => to([0.25, feltY, 0.45], 0.4);

  // ---- the moves of kit/02, by mouse and keys ----
  let fanHome: [number, number] | null = null;
  const fanLatched = () => world.hands.right.holds === FAN;
  /** The fan left in the right hand after a draw goes back down on his row (where new cards were dealt, beside them). */
  const layFanDown = () => {
    if (mouse.active() !== "right") key("switch");
    down(); // a latched hand follows the mouse again
    const newOnes = port.playerCards(world).filter((k) => k.inFan && k.heldBy === null && k.onFelt && !k.pastLine);
    const places = newOnes.map((k) => port.shape(world, k.id)?.p ?? [0, 0, 0.4]);
    const at: [number, number] = places.length > 0 ? [places.reduce((s, q) => s + q[0], 0) / places.length + 0.08, places.reduce((s, q) => s + q[2], 0) / places.length + 0.03] : (fanHome ?? [0.1, 0.4]);
    putAt(at[0], at[1]);
    run(0.6);
  };
  const takeFan = (): boolean => {
    const shape = port.shape(world, FAN);
    if (!shape) return false;
    if (fanHome === null) fanHome = [shape.p[0], shape.p[2]];
    return grab(FAN);
  };
  const make = (input: PlayerInput) => {
    const layout = port.layout(world);
    if (fanLatched()) layFanDown();
    if (input.do === "push_stacks") {
      const taken = port.playerMoney(world).filter((m) => m.pastLine).map((m) => [m.p[0], m.p[2]] as [number, number]);
      const spot = (): [number, number] => {
        for (const z of [0.09, 0.045, 0, -0.045])
          for (const sx of [0, -0.05, 0.05, -0.1, 0.1]) {
            if (Math.hypot(sx, z) > layout.lineRadius - 0.035) continue;
            if (taken.some((t) => Math.hypot(t[0] - sx, t[1] - z) < 0.045)) continue;
            taken.push([sx, z]);
            return [sx, z];
          }
        return [0, 0.02];
      };
      const mine = port.playerMoney(world).filter((m) => !m.pastLine).sort((a, b) => b.units - a.units || b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
      let need = input.stacks;
      const picks: string[] = [];
      for (const m of mine) {
        if (need <= 0) break;
        if (m.units > need) continue;
        picks.push(m.id);
        need -= m.units;
      }
      if (need > 0) {
        const cover = mine.filter((m) => m.units > need && !picks.includes(m.id)).sort((a, b) => a.units - b.units)[0];
        if (cover) picks.push(cover.id);
      }
      // more than one: gathered side by side just short of the line first (nothing counts there), then slid over
      const staged = picks.slice(0, -1);
      staged.forEach((id, i) => grab(id) && putAt(-0.12 + 0.055 * i, layout.lineRadius + 0.075));
      for (const id of [...picks.slice(-1), ...[...staged].reverse()]) {
        if (!grab(id)) continue;
        const at = spot();
        putAt(at[0], at[1]);
      }
      aside();
    } else if (input.do === "knock") {
      to([0.1, feltY, 0.3], 0.3);
      key("knock");
      run(0.8);
    } else if (input.do === "cards_past_line" && input.cards.length === 0) {
      if (takeFan()) putAt(0, 0.06);
      aside();
    } else if (input.do === "cards_past_line") {
      // cards of his that already lie past the line (slid over before, and refused): those he no longer wants come back to his side
      const lying = port.playerCards(world).filter((k) => !k.inFan && k.onFelt && k.pastLine && k.heldBy === null);
      lying.filter((k) => !input.cards.includes(k.place)).forEach((k, i) => grab(k.id) && putAt(-0.13 + 0.07 * i, 0.3));
      const pulls = input.cards.filter((place) => !lying.some((k) => k.place === place));
      if (pulls.length > 0) {
        if (!takeFan()) return;
        key("turn"); // the faces to his own eyes
        run(0.8);
        key("switch"); // the fan stays in the right hand; the mouse moves the left
        up();
        pulls.forEach((place, i) => {
          const card = port.playerCards(world).find((k) => k.place === place);
          if (card && grab(card.id)) putAt(-0.07 + 0.045 * i, lying.length > 0 ? 0.03 : 0.085);
        });
        to([-0.25, feltY, 0.45], 0.4);
      } else aside();
    } else if (input.do === "show") {
      if (!takeFan()) return;
      key("turn");
      key("turn"); // the faces to the men
      run(config.game.commitSeconds + 1);
    } else p.failed.push(`${world.tick}: no way by mouse and keys is written here for ${JSON.stringify(input)}`);
  };

  let step = -1;
  let tries = 0;
  while (p.ended < 0 && world.tick < hz * 400) {
    const game = world.game;
    if (!game.pending || !game.view || game.view.nightOver || game.pending.actor !== "You") {
      tick();
      continue;
    }
    if (game.stepNumber !== step) {
      step = game.stepNumber;
      tries = 0;
    } else tries++;
    if (tries > 6) {
      p.failed.push(`${world.tick}: ${game.pending.what} was not taken after 6 tries`);
      break;
    }
    const made = player.plan(game.pending, game.view, tries);
    p.plans.push(`${world.tick}: ${game.pending.what} -> ${JSON.stringify(made.input)}`);
    if (made.input !== "keep_keys") make(made.input);
    // the commit time runs after the hand has let go; then the game answers
    for (let i = 0; i < (config.game.commitSeconds + 2.5) * hz && world.game.stepNumber === step && p.ended < 0; i++) tick();
  }
  return p;
};
const kinds = (p: Played) =>
  p.events
    .filter(({ e }) => e.kind === "hand_ended" || e.kind === "move_refused" || ((e.kind === "move" || e.kind === "ante_paid" || e.kind === "cards_swapped" || e.kind === "hand_shown") && e.seat === "You"))
    .map(({ e }) => (e.kind === "move" ? `move:${e.move}` : e.kind === "move_refused" ? `refused:${e.reason}` : e.kind));

const sane = (p: Played) => {
  expect(p.failed).toEqual([]);
  expect(p.ended, "the hand ended").toBeGreaterThan(0);
  expect(p.pushed, "mouse and key events were pushed").toBeGreaterThan(0);
  expect(p.minHands).toBeGreaterThan(0);
  expect(p.minHead).toBeGreaterThan(0);
  expect(p.maxUnder).toBeLessThanOrEqual(1e-6);
  expect(kinds(p)[0]).toBe("ante_paid");
  expect(kinds(p)[kinds(p).length - 1]).toBe("hand_ended");
  // every move the game took was read off the things: the table's own stacks were in his hands
  expect(p.read.length).toBeGreaterThan(0);
  expect(p.held.some((id) => id.startsWith("stack.You."))).toBe(true);
};

describe("a whole hand by mouse hands and keys on the real table, against the real game", () => {
  it("seed 2: ante, bet, three cards pinched out of the fan the other hand holds (the switch key), check by the knock key, show by the turn key: to hand_ended", () => {
    const p = playByMouse(2);
    sane(p);
    expect(kinds(p)).toEqual(["ante_paid", "move:bet", "cards_swapped", "move:check", "hand_shown", "hand_ended"]);
    expect(p.held).toContain(FAN);
    expect(p.held.filter((id) => id.startsWith("card.")).length, "single cards pinched out of the fan").toBe(3);
  }, LONG);

  it("seed 4: check by the knock key, then a fold (the fan carried past the line and let go): to hand_ended", () => {
    const p = playByMouse(4);
    sane(p);
    expect(kinds(p)).toEqual(["ante_paid", "move:check", "move:fold", "hand_ended"]);
  }, LONG);

  it("seed 5: calls and a raise, the stacks gathered short of the line and slid over one after another: to hand_ended", () => {
    const p = playByMouse(5);
    sane(p);
    expect(kinds(p)).toEqual(["ante_paid", "move:call", "move:call", "cards_swapped", "move:raise", "move:call", "hand_shown", "hand_ended"]);
  }, LONG);

  it("seed 7: four cards slid over are refused and stay where they lie; he takes one back by mouse and the three count: to hand_ended", () => {
    const p = playByMouse(7);
    sane(p);
    expect(kinds(p)).toEqual(["ante_paid", "move:call", "move:call", "refused:too_many_cards", "cards_swapped", "move:call", "hand_shown", "hand_ended"]);
  }, LONG);

  it("seeds 3 and 8 reach hand_ended too", () => {
    for (const seed of [3, 8]) sane(playByMouse(seed));
  }, LONG);

  it("the same events at the same ticks give the same poses at every tick and the same hand", () => {
    const a = playByMouse(2);
    const b = playByMouse(2);
    expect(b.ended).toBe(a.ended);
    expect(b.pushed).toBe(a.pushed);
    expect(b.poses).toEqual(a.poses);
    expect(JSON.stringify(b.events)).toBe(JSON.stringify(a.events));
  }, LONG);
});
