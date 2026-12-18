// A whole hand played to its end by the MOUSE hands and keys on the REAL table (src/scenes/table) against
// the REAL game (src/game/system.ts). The test sits at the mouse: it decides as the made-up player decides
// (src/game/player.ts) and makes each move with mouse and key events only, each pushed through
// mouseHands.push with its tick and stepped tick by tick (never wall time). Nothing here hands the game a
// move: every move is read by the move reader from what the table's things and the hands did.
// Every tick is checked, never a sample.
import { describe, expect, it } from "vitest";
import { config, type ShowcaseConfig } from "../src/core/config";
import type { GameSetup } from "../src/game/system";
import { LOSE_H1, TIE_KEYS, WIN_KEYS, shortBrokeConfig } from "./helpers/keys-decks";
import { watchRedeal } from "./helpers/keys-redeal";
import type { Vec3, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { gameNumbers, ticksOf } from "../src/game/numbers";
import { madeUpNightPlayer } from "../src/game/player";
import { clearances, handsBench, underFelt } from "../src/hands/bench";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { footprintOf, gapBetween, halfOf } from "../src/scenes/table";
import { topStacks } from "./hands.mouse-reach.bench";

const LONG = 120_000;
const FAN = "fan.You";
/**
 * The stack that lay under the one the hand took is not pulled out from under it (B4197, 2b): by the tick the hand has
 * the top one, the lower one's height has changed by at most this, in mm (the table's own 1 mm of
 * tests/table.mousepress.test.ts), and no hand holds it. On the base before the mend the hand took the lower one and the
 * upper one dropped 6 mm. Its move along the felt is printed and NOT barred here: MEASURED 5.13 mm on seed 5, pushed
 * with the top one (8.6 mm) by the arriving hand in the three ticks before the hold; the lead has the number.
 */
const UNDER_HEIGHT_MM = 1;
/**
 * And it is not pushed along the felt by the hand that comes for the top one (the lead's B4251, Dec 8, 2026): by the
 * tick the hand has the top one, the lower one has moved along the felt by at most this, in mm. The bar is the table's
 * own for a thing that is not the one taken (tests/table.mousepress.test.ts, BAR_M 1 mm; the taken stack has 10 mm there).
 * RED BY NAME when written, MEASURED on seed 5: 5.13 mm. The trace (grip point = gripPointOf(wrist), the point the
 * table's step hands to pushWith for an empty hand; a stack is 6 mm thick, its reach to a hand 76.5 mm):
 *   tick 4686 to 4687: the empty hand's grip point comes down to 796.03 mm, 12.8 mm along the felt in the tick; its flat
 *     (25 mm lower, 771.03) is under the top of the upper stack (776.00): pushWith gives the upper stack 0.171 m/s.
 *   tick 4687 to 4688: grip 792.51, 5.6 mm along; its flat (767.51) is under the top of the lower stack (770.00) too:
 *     pushWith gives both 0.191 m/s. Tick 4688 to 4689: 0.9 mm along, both 0.044 m/s. Then the hand stands
 *     (grip 791.93, 31.5 mm from the lower stack's middle and 46.3 mm from the upper one's) until it has the upper one
 *     at tick 4693. Upper stack 8.6 mm, lower stack 5.13 mm, both along the hand's way. The lower one stands still in the
 *     tick the upper one alone is pushed (4687): the upper one does not drag it.
 * So the mover is the table's rule for the flat of an empty hand (queries.ts, pushWith), working as written, fed by the
 * way the mouse's hand comes in: still going along the felt after its flat is under the stacks' tops. The way is the hands'.
 */
const UNDER_ALONG_MM = 1;
const hz = config.clock.tickHz;
const feltY = config.seat.tableHeightM;
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];

/** The seat's eyes when he does not lean: the camera the mouse points through (src/hands/sources/mouse.ts, seatHead). */
const EYE: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
type Flat = [number, number];
type Lying = World["things"]["list"][number];
const inside = (poly: Flat[], x: number, z: number): boolean => gapBetween([[x, z], [x + 1e-7, z], [x, z + 1e-7]], poly) <= 1e-9;
const topOf = (g: Lying) => g.p[1] + halfOf(g);
/**
 * Where a visitor presses a card of his that another card lies on (the lead's B11658, Dec 18, 2026). The mouse takes
 * the card the camera SHOWS under the pointer (visible3 of src/hands/sources/mouse.ts), so a press on the hidden
 * middle of a lower card takes the upper one. This gives the point of the named card's own face that the camera shows
 * and that lies deepest inside what is shown of it (a 1 mm grid over its outline, scanned x then z, the first of equals:
 * the same point every run), or null when the camera shows the card's own middle (then the script presses the thing
 * itself, as before) or shows nothing of it. Only loose cards lying still on the table are looked at.
 */
const seenPointOf = (world: World, id: string): { at: Vec3; seen: number; all: number; over: string } | null => {
  const lie = (g: Lying) => g.kind === "card" && g.where === "table" && g.heldBy === null && !g.data.path;
  const g = world.things.list.find((t) => t.id === id);
  if (!g || !lie(g)) return null;
  const poly = footprintOf(g) as Flat[];
  const over = world.things.list.filter((o) => o !== g && lie(o) && topOf(o) > topOf(g) + 1e-6 && Math.hypot(o.p[0] - g.p[0], o.p[2] - g.p[2]) < 0.2);
  /** Where the line from the eyes to a point of this card's top crosses the plane of another card's top. */
  const crossAt = (o: Lying, x: number, z: number): Flat => {
    const k = (topOf(o) - EYE[1]) / (topOf(g) - EYE[1]);
    return [EYE[0] + (x - EYE[0]) * k, EYE[2] + (z - EYE[2]) * k];
  };
  const hides = (x: number, z: number) => over.find((o) => { const c = crossAt(o, x, z); return inside(footprintOf(o) as Flat[], c[0], c[1]); });
  const onMiddle = hides(g.p[0], g.p[2]);
  if (!onMiddle) return null;
  const edge = (x: number, z: number) => {
    let d = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
      d = Math.min(d, Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    return d;
  };
  const xs = poly.map((c) => c[0]);
  const zs = poly.map((c) => c[1]);
  let seen = 0;
  let all = 0;
  let at: Vec3 | null = null;
  let depth = -1;
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.001)
    for (let z = Math.min(...zs); z <= Math.max(...zs); z += 0.001) {
      if (!inside(poly, x, z)) continue;
      all++;
      if (hides(x, z)) continue;
      seen++;
      const d = Math.min(edge(x, z), ...over.map((o) => { const c = crossAt(o, x, z); return gapBetween([[c[0], c[1]], [c[0] + 1e-7, c[1]], [c[0], c[1] + 1e-7]], footprintOf(o) as Flat[]); }));
      if (d > depth) { depth = d; at = [x, topOf(g), z]; }
    }
  return at ? { at, seen, all, over: onMiddle.id } : null;
};

interface Played {
  world: World;
  events: { tick: number; e: GameEvent }[];
  read: { tick: number; move: PlayerInput }[];
  plans: string[];
  held: string[];
  pushed: number;
  /** Every press on a stack of his that had another of his on it: what was pressed, what the hand took, and how far the pressed one moved by then (in height, along the felt). */
  tookTop: { tick: number; pressed: string; took: string; underUpMm: number; underAlongMm: number }[];
  /** Every press on a card of his whose middle another card hid from the camera: the card, the one over it, the point of its own shown face pressed (mm), and how much of its face the camera showed. */
  strips: { tick: number; id: string; over: string; atMm: number[]; seen: number; all: number }[];
  /** Actual stacks carried over the line, in order, for each complete multi-stack wager. */
  gathered: string[][];
  ended: number;
  minHands: number;
  minHead: number;
  maxUnder: number;
  poses: string[];
  failed: string[];
}

interface MouseNight {
  cfg: ShowcaseConfig;
  game: GameSetup;
  done: () => boolean;
  onTick: (world: World, mouse: ReturnType<typeof mouseHands>) => void;
}
const playByMouse = (seed: number, recoverWith?: "left" | "right", night?: MouseNight): Played => {
  const cfg = night?.cfg ?? config;
  const bench = handsBench({ seed, game: night?.game ?? true, real: true, config: cfg });
  const world = bench.world;
  const port = bench.table.port;
  world.ui.screen = "seated"; // the page sets this at "Sit down"; the keys are the hands' only then (this bench has no ui system)
  const mouse = mouseHands(cfg, port);
  bench.engine.setSource(mouse);
  const n = gameNumbers(cfg);
  const player = madeUpNightPlayer(bench.engine.ctx.random, n);
  const p: Played = { world, events: [], read: [], plans: [], held: [], pushed: 0, tookTop: [], strips: [], gathered: [], ended: -1, minHands: Infinity, minHead: Infinity, maxUnder: -Infinity, poses: [], failed: [] };
  let x = 0;
  let y = -0.2;
  let watchWager: (() => void) | undefined;

  const tick = () => {
    const w = bench.tick();
    watchWager?.();
    night?.onTick(w, mouse);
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
  /**
   * Press on a thing and wait until the hand has it. A press on one of his stacks takes the stack that lies highest
   * over it (the lead's B4132, B4197: the mend of src/hands/sources/mouse.ts; `topStacks` of the reach's bench, as the
   * 19 rows restated with it): where another of his stacks lies on the one named, the hand is waited for with that
   * top one, and the one that lay under it must not have moved by the tick the hand has the top one (B4197, 2b).
   */
  const grab = (id: string): boolean => {
    // a card of his whose middle another card hides from the camera is pressed where the camera shows the card itself
    const strip = seenPointOf(world, id);
    if (strip) p.strips.push({ tick: world.tick, id, over: strip.over, atMm: strip.at.map((v) => Math.round(v * 10000) / 10), seen: strip.seen, all: strip.all });
    to(strip ? strip.at : id, 0.4);
    run(0.25);
    const stacks = port.playerMoney(world).filter((m) => m.id.startsWith("stack."));
    const named = stacks.find((m) => m.id === id);
    const tops = named ? topStacks(world) : [];
    const over = named
      ? stacks
          .filter((m) => tops.includes(m.id) && Math.hypot(m.p[0] - named.p[0], m.p[2] - named.p[2]) < 0.03 && m.p[1] > named.p[1] + 1e-6)
          .sort((a, b) => b.p[1] - a.p[1])[0]
      : undefined;
    const takes = over ? over.id : id;
    const underAt = over && named ? ([...named.p] as Vec3) : null;
    down();
    for (let i = 0; i < 300 && world.hands[mouse.active()].holds !== takes; i++) tick();
    if (world.hands[mouse.active()].holds !== takes) {
      p.failed.push(`${world.tick}: the ${mouse.active()} hand did not get ${takes}`);
      up();
      return false;
    }
    if (underAt) {
      const now = port.shape(world, id)?.p;
      const upMm = now ? 1000 * Math.abs(now[1] - underAt[1]) : Infinity;
      const alongMm = now ? 1000 * Math.hypot(now[0] - underAt[0], now[2] - underAt[2]) : Infinity;
      if (!(upMm <= UNDER_HEIGHT_MM)) p.failed.push(`${world.tick}: ${id} lay under ${takes} and its height changed ${upMm.toFixed(1)} mm when the hand took ${takes}`);
      if (world.hands.left.holds === id || world.hands.right.holds === id) p.failed.push(`${world.tick}: ${id} lay under ${takes} and a hand holds it`);
      p.tookTop.push({ tick: world.tick, pressed: id, took: takes, underUpMm: upMm, underAlongMm: alongMm });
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
  // A second decision after four discards were refused. The BUTTON beats the
  // original deadline, but the hand cannot reach the card until after it.
  const recoverDiscards = (side: "left" | "right") => {
    if (mouse.active() !== side) key("switch");
    const take = (id: string, pause = 0, at = seenPointOf(world, id)?.at ?? port.shape(world, id)!.p) => {
      to(at, 0.4);
      run(pause);
      down();
      for (let i = 0; i < 2 * hz && world.hands[side].holds === null; i++) tick();
      expect(world.hands[side].holds).toBe(id);
    };
    const past = () => port.pastTheLine(world).cards.map(c => c.id).sort();
    expect(past()).toEqual(["card.19", "card.22", "card.40", "card.6"]);
    take("card.22", 0.25);
    putAt(-0.13, 0.3);
    const moving = () => port.playerCards(world).some(c => !c.inFan && (c.heldBy !== null || !c.atRest));
    for (let i = 0; i < hz && moving(); i++) tick();
    expect(past()).toEqual(["card.19", "card.40", "card.6"]);
    // Returning one card to this side must leave the others visible and
    // selectable. In particular don't let the exposed-strip helper hide a
    // bad landing over the middle of the next card we want to pick up.
    const outline = (id: string) => footprintOf(world.things.list.find(t => t.id === id)!);
    const returned = outline("card.22");
    for (const id of past()) {
      expect(gapBetween(returned, outline(id)), `returned card covers ${id}`).toBeGreaterThan(0);
    }
    expect(seenPointOf(world, "card.40")).toBeNull();
    const due = world.hands.reading.find(r => r.input.do === "cards_past_line")!.commitTick;
    run(0.35);
    expect(world.tick + Math.round(0.4 * hz)).toBeLessThan(due);
    take("card.40", 0, port.shape(world, "card.40")!.p);
    expect(world.tick - 1).toBeGreaterThan(due);
    expect(p.events.some(({ e }) => e.kind === "cards_swapped" && e.seat === "You")).toBe(false);
    putAt(-0.06, 0.3);
    if (side === "right") {
      take("card.6");
      putAt(0.01, 0.3);
    }
    aside();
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
      // Gather short of the line first. A free place on this crowded felt can be on another of our stacks.
      const staged = picks.slice(0, -1);
      const carried: string[] = [];
      if (staged.length && !taken.length) {
        const cash = world.game.view!.seats.You.dollars;
        const pot = world.game.view!.potStacks;
        let settled = -1;
        watchWager = () => {
          const past = port.pastTheLine(world).money.map((m) => m.id);
          const turn = world.tick - 1;
          const pushes = world.hands.moves.filter((m) => m.do === "push_stacks");
          // Don't let an accidental crossing while gathering turn a later short call into a passing raise.
          for (const id of past) expect(carried, `unintended crossing at tick ${turn}`).toContain(id);
          if (!carried.length) expect(world.hands.reading.some((r) => r.input.do === "push_stacks")).toBe(false);
          if (past.length !== picks.length || port.playerThingsBusy(world, "money")) settled = -1;
          else if (settled < 0) settled = turn;
          if (!pushes.length) {
            expect(world.game.view!.seats.You.dollars).toBe(cash);
            expect(world.game.view!.potStacks).toBe(pot);
            return;
          }
          expect(pushes).toEqual([input]);
          expect([...carried].sort()).toEqual([...picks].sort());
          expect(past.sort()).toEqual([...picks].sort());
          expect(settled).toBeGreaterThanOrEqual(0);
          expect(turn - settled).toBe(ticksOf(n, n.commitSeconds));
          expect(world.game.view!.seats.You.dollars).toBe(cash - input.stacks * n.stackValue);
          expect(world.game.view!.potStacks).toBe(pot + input.stacks);
          p.gathered.push(carried);
          watchWager = undefined;
        };
      }
      staged.forEach((id, i) => grab(id) && putAt(-0.12 + 0.055 * i, layout.lineRadius + 0.075));
      const slides = [...picks].reverse();
      for (const [i, id] of slides.entries()) {
        if (!grab(id)) return;
        // A covered press takes the top stack. Come back for the newly exposed one in its place,
        // rather than reaching into the wager to move the same stack a second time.
        const held = world.hands[mouse.active()].holds!;
        const slot = slides.indexOf(held, i);
        expect(slot, `expected a fresh stack, got ${held}`).toBeGreaterThanOrEqual(i);
        slides[slot] = id;
        carried.push(held);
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
      if (recoverWith && lying.length === 4) return recoverDiscards(recoverWith);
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
    } else if (input.do === "stake_keys" && night?.game.stackedDeck) {
      const ring = world.things.list.find(t => t.kind === "keys")!;
      if (grab(ring.id)) putAt(0.02, 0.05);
      aside();
    } else if (input.do === "show") {
      if (!takeFan()) return;
      key("turn");
      key("turn"); // the faces to the men
      run(cfg.game.commitSeconds + 1);
    } else p.failed.push(`${world.tick}: no way by mouse and keys is written here for ${JSON.stringify(input)}`);
  };

  let step = -1;
  let tries = 0;
  const done = night?.done ?? (() => p.ended >= 0);
  while (!done() && world.tick < hz * (night ? 900 : 400)) {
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
    if (night?.game.stackedDeck && game.pending.what === "stake_keys") make({ do: "stake_keys" });
    else if (made.input !== "keep_keys") make(made.input);
    // the commit time runs after the hand has let go; then the game answers
    for (let i = 0; i < (cfg.game.commitSeconds + 2.5) * hz && world.game.stepNumber === step && !done(); i++) tick();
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
  it("stakes the ring once, gives up the held fan on a tie and plays the redeal by mouse", () => {
    const redeal = watchRedeal("held");
    let won = false;
    const p = playByMouse(7, undefined, {
      cfg: shortBrokeConfig(),
      game: { stackedDeck: (hand, deal) => hand === 1 ? LOSE_H1 : hand === 2 ? (deal === 1 ? TIE_KEYS : WIN_KEYS) : null },
      done: () => won,
      onTick: (w, mouse) => {
        redeal.tick(w);
        if (w.game.happenings.some(h => h.kind === "keys_won")) won = true;
        const tie = redeal.waiting();
        if (tie < 0 || w.tick < tie + 3) return;
        const state = mouse.save() as { s: Record<"left" | "right", { holds: string | null }> };
        for (const side of ["left", "right"] as const) {
          if (w.hands[side].holds !== null || state.s[side].holds !== null)
            throw Error("The " + side + " hand still holds something after the tie at " + w.tick);
        }
        if (w.hands.moves.length || w.hands.reading.length || w.game.happenings.some(h => h.kind === "move_refused"))
          throw Error("Unintended input during the redeal at " + w.tick);
      },
    });
    expect(p.failed).toEqual([]);
    expect(won).toBe(true);
    const tie = redeal.check();
    expect(p.read.filter(m => m.move.do === "stake_keys")).toHaveLength(1);
    const after = p.read.filter(m => m.tick >= tie).map(m => m.move.do);
    expect(after.filter(d => d === "knock" || d === "cards_past_line")).toHaveLength(1);
    expect(after.filter(d => d === "show")).toHaveLength(1);
  }, LONG);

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
    // the mend's own point (B4197, 2b): this hand lays one of his stacks on another short of the line and then presses the
    // lower one; the hand takes the top one, and the lower one is not pulled out from under it
    console.log(p.tookTop.map((t) => `tick ${t.tick}: pressed ${t.pressed}, the hand took ${t.took}; ${t.pressed} moved ${t.underUpMm.toFixed(2)} mm in height, ${t.underAlongMm.toFixed(2)} mm along the felt`).join("; "));
    expect(p.tookTop.length, "a press on a stack with another of his on it").toBeGreaterThan(0);
    for (const t of p.tookTop) expect(t.underUpMm, `${t.pressed} under ${t.took} at tick ${t.tick}, height`).toBeLessThanOrEqual(UNDER_HEIGHT_MM);
    for (const t of p.tookTop) expect(t.underAlongMm, `${t.pressed} under ${t.took} at tick ${t.tick}, along the felt`).toBeLessThanOrEqual(UNDER_ALONG_MM);
    const raises = p.events.filter(({ e }) => e.kind === "move" && e.seat === "You" && e.move === "raise");
    expect(raises).toMatchObject([{ e: { round: "after_draw", stacks: 4, dollars: 4 * config.game.stackValue } }]);
    const four = p.gathered.filter((ids) => ids.length === 4);
    expect(four).toHaveLength(1);
    expect(new Set(four[0]).size).toBe(4);
    expect(p.tookTop.some(({ pressed, took }) => four[0].includes(took) && four[0].indexOf(pressed) > four[0].indexOf(took))).toBe(true);
    expect(kinds(p)).toEqual(["ante_paid", "move:call", "move:call", "cards_swapped", "move:raise", "move:call", "hand_shown", "hand_ended"]);
  }, LONG);

  it("seed 7: four cards slid over are refused and stay where they lie; he takes one back by mouse and the three count: to hand_ended", () => {
    const p = playByMouse(7);
    sane(p);
    expect(kinds(p)).toEqual(["ante_paid", "move:call", "move:call", "refused:too_many_cards", "cards_swapped", "move:call", "hand_shown", "hand_ended"]);
    // the card he takes back lies under another of the four: he presses its own shown strip and gets that card
    console.log(`STRIPS seed 7: ${JSON.stringify(p.strips)}; events ${p.events.filter(({ e }) => e.kind === "move_refused" || e.kind === "cards_swapped" || e.kind === "hand_ended").map(({ tick, e }) => `t${tick} ${e.kind}`).join(", ")}`);
    expect(p.strips.map((s) => `${s.id} under ${s.over}`)).toEqual(["card.22 under card.40"]);
  }, LONG);

  for (const side of ["right", "left"] as const) {
    it(`seed 7: a ${side}-hand press on a discard before the count wins even if contact comes later`, () => {
      const p = playByMouse(7, side);
      sane(p);
      expect(kinds(p)).toContain("refused:too_many_cards");
      const draws = p.events.filter(({ e }) => e.kind === "cards_swapped" && e.seat === "You");
      expect(draws).toMatchObject([{ e: { count: side === "right" ? 1 : 2 } }]);
    }, LONG);
  }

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
