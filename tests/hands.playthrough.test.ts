// Player Hands Pass 17: End-to-End Multi-Hand Desktop (mouseHands) + WebXR (trackedHand) Engine Playthrough Audit.
// Drives the full real engine (createEngine + makeSystems({ playerByHands: true })) across multi-hand poker play:
// 1. Desktop mouseHands 3-hand playthrough: ante (including fast chip toss), bet/call, draw, knock while aiming across
//    the table (Space & KeyK), showdown with fan held across hand_ended -> next deal (zero stuck grabs), house_card
//    pickup/release, wrist watch tap (watch.help -> world.ui.helpOpen), card peek + fold, zero felt/rail clipping.
// 2. Desktop knock aim sweep: Space and KeyK across all extreme pointer aims (across table, corners, rails) register
//    100% cleanly on the felt with zero silent failures and zero clipping.
// 3. WebXR trackedHand 2-hand playthrough: real 25-joint arrays through trackedHands (never setting holds), covering
//    ante/bet/check/show across hand_ended -> next deal, house_card tap, wrist watch tap (watch.help), fold, zero
//    stuck grabs, and zero felt/rail clipping.
// 4. Clean nightOver via watch.leave hold (KeyL) -> world.ui.screen === "over" and fresh new-night reset.
// 5. Bit-exact two-run determinism for the full multi-hand mouseHands playthrough.
// 6. The car keys staked by mouse hands (ruling B548): with Sal's offer standing, the keys taken up by the mouse and
//    laid past the line are the reader's stake_keys, with either hand, and no key that names a move is pressed.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { HAND_SIDES, stillInputs, type HandSide, type Pose, type Vec3, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { gameNumbers } from "../src/game/numbers";
import { madeUpNightPlayer } from "../src/game/player";
import { add, dist, lerp3, qSlerp, rot } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { CURLS, carryPose, graspPose, pressPose, restPose, watchPose, type HandPose } from "../src/hands/poses";
import { shoulderOf } from "../src/hands/sleeve";
import { HAND, handPoints, jointsOf } from "../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { trackedHands, type TrackedFrame } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";
import { handsTuning as T } from "../src/hands/tuning";

const LONG = 180_000;
const FAN = "fan.You";
const HOUSE_CARD = "house_card";
const hz = config.clock.tickHz;
const feltY = config.seat.tableHeightM;
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];

/** Measures max felt/rail penetration (metres, > 0 means clipping) for both clay hands on this tick. */
const maxTablePenetration = (world: Readonly<World>): number => {
  const layout = tablePort.layout(world);
  const feltR = layout.feltRadius ?? layout.tableRadius;
  const railRise = layout.railRise ?? 0;
  let maxPen = 0;
  for (const side of HAND_SIDES) {
    const h = world.hands[side];
    if (!h.tracked) continue;
    const pts = handPoints(side, h.wrist, h.pinch, h.curl);
    const spheres: { c: Vec3; r: number }[] = [
      { c: h.wrist.p, r: HAND.wristRadius },
      { c: add(h.wrist.p, rot(h.wrist.q, HAND.palmCollider)), r: HAND.palmRadius },
      ...pts.tips.map((c) => ({ c, r: HAND.tipRadius })),
      ...pts.knuckles.map((c) => ({ c, r: HAND.knuckleRadius })),
    ];
    if (side === "left") {
      for (const wc of HAND.watchColliders) spheres.push({ c: add(h.wrist.p, rot(h.wrist.q, wc.at)), r: wc.r });
    }
    for (const s of spheres) {
      const r = Math.hypot(s.c[0], s.c[2]);
      if (r <= layout.tableRadius) {
        const surfaceY = r > feltR ? layout.feltY + railRise : layout.feltY;
        const pen = surfaceY - (s.c[1] - s.r);
        if (pen > maxPen) maxPen = pen;
      }
    }
  }
  return maxPen;
};

/** Checks that all hand pose numbers are finite (zero NaN / Infinity). */
const handsFinite = (world: Readonly<World>): boolean => {
  for (const side of HAND_SIDES) {
    const h = world.hands[side];
    for (const v of [...h.wrist.p, ...h.wrist.q, h.pinch, ...h.curl]) {
      if (!Number.isFinite(v)) return false;
    }
  }
  return true;
};

interface DesktopPlaythrough {
  world: World;
  events: { tick: number; e: GameEvent }[];
  moves: { tick: number; move: PlayerInput }[];
  presses: { tick: number; press: string }[];
  endedTicks: number[];
  held: string[];
  pushed: number;
  maxPenetration: number;
  allFinite: boolean;
  stuckAfterHandEnd: number;
  houseCardMovedPoker: boolean;
  /** The names of the things (entries whose `do` is "thing") put on the list while the house card was taken up. */
  houseCardThings: string[];
  /** Whether the shop's giver ("game.shopGives") is among this build's systems: it writes those entries. */
  shopGives: boolean;
  watchHelpToggledOn: boolean;
  watchHelpToggledOff: boolean;
  tossedChipStack: boolean;
  acrossTableKnocks: number;
  poses: string[];
  failed: string[];
}

/** Runs a deterministic 3-hand desktop playthrough on the full engine (createEngine + makeSystems). */
const runDesktopMultiHand = (seed: number): DesktopPlaythrough => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);

  const n = gameNumbers(config);
  const player = madeUpNightPlayer(engine.ctx.random, n);
  const out: DesktopPlaythrough = {
    world,
    events: [],
    moves: [],
    presses: [],
    endedTicks: [],
    held: [],
    pushed: 0,
    maxPenetration: 0,
    allFinite: true,
    stuckAfterHandEnd: 0,
    houseCardMovedPoker: false,
    houseCardThings: [],
    shopGives: systems.some((s) => s.name === "game.shopGives"),
    watchHelpToggledOn: false,
    watchHelpToggledOff: false,
    tossedChipStack: false,
    acrossTableKnocks: 0,
    poses: [],
    failed: [],
  };

  let x = 0;
  let y = -0.2;
  let handCount = 0;
  let didHouseCard = false;
  let didWatchTap = false;
  let didFastToss = false;
  let forcedFoldHand2 = false;
  let fanHome: [number, number] | null = null;
  let knockToggle = 0;

  const tick = () => {
    engine.step(1);
    const t = world.tick - 1;
    for (const e of world.game.happenings) {
      out.events.push({ tick: t, e });
      if (e.kind === "hand_ended") {
        out.endedTicks.push(t);
        handCount++;
        fanHome = null;
      }
    }
    for (const move of world.hands.moves) out.moves.push({ tick: t, move });
    for (const press of world.hands.presses) out.presses.push({ tick: t, press });
    for (const side of HAND_SIDES) {
      const holds = world.hands[side].holds;
      if (holds !== null && !out.held.includes(holds)) out.held.push(holds);
    }
    if (!handsFinite(world)) out.allFinite = false;
    const pen = maxTablePenetration(world);
    if (pen > out.maxPenetration) out.maxPenetration = pen;
    // Record compact pose signature every 5 ticks (and on every game event / move / press) for bit-exact determinism.
    if (t % 5 === 0 || world.game.happenings.length > 0 || world.hands.moves.length > 0 || world.hands.presses.length > 0) {
      out.poses.push(JSON.stringify([t, world.hands.left.wrist, world.hands.right.wrist, world.hands.left.holds, world.hands.right.holds]));
    }
  };

  const push = (event: Parameters<typeof mouse.push>[1]) => {
    mouse.push(world.tick, event);
    out.pushed++;
  };
  const run = (seconds: number) => {
    for (let i = 0; i < Math.round(seconds * hz); i++) tick();
  };
  const moveToScreen = (sx: number, sy: number, seconds = 0.25) => {
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      const e = u * u * (3 - 2 * u);
      x = x0 + (sx - x0) * e;
      y = y0 + (sy - y0) * e;
      push({ type: "move", x, y });
      tick();
    }
  };
  const to = (target: Vec3 | string, seconds = 0.45) => {
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const at = typeof target === "string" ? tablePort.shape(world, target)?.p : target;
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
  const pressCode = (code: string, holdSeconds = 0.05) => {
    push({ type: "key", code, down: true });
    run(holdSeconds);
    push({ type: "key", code, down: false });
    tick();
  };
  const key = (what: MouseDo, holdSeconds = 0.05) => pressCode(codeOf(what), holdSeconds);

  const grab = (id: string): boolean => {
    to(id, 0.35);
    run(0.2);
    down();
    for (let i = 0; i < 300 && world.hands[mouse.active()].holds !== id; i++) tick();
    if (world.hands[mouse.active()].holds !== id) {
      out.failed.push(`${world.tick}: ${mouse.active()} hand did not grab ${id}`);
      up();
      return false;
    }
    run(0.45);
    return true;
  };
  const putAt = (px: number, pz: number) => {
    to([px, feltY, pz], 0.65);
    run(0.45);
    up();
    const side = mouse.active();
    for (let i = 0; i < 300 && world.hands[side].holds !== null; i++) tick();
    if (world.hands[side].holds !== null) out.failed.push(`${world.tick}: ${side} hand did not release`);
  };
  /** Fast toss of a held chip stack toward the pot (exercises speed >= putDownMetresPerSecond throw path). */
  const tossAt = (px: number, pz: number): boolean => {
    // Move quickly toward the target over ~0.12s so hand velocity exceeds putDownMetresPerSecond (0.35 m/s), then release mid-motion.
    const side = mouse.active();
    const s = mouse.screenOf([px, feltY, pz]);
    if (!s) return false;
    const steps = Math.max(4, Math.round(0.12 * hz));
    const x0 = x;
    const y0 = y;
    let peakSpeed = 0;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      x = x0 + (s[0] - x0) * u;
      y = y0 + (s[1] - y0) * u;
      push({ type: "move", x, y });
      tick();
      const v = world.hands.more[side].v;
      const spd = Math.hypot(v[0], v[1], v[2]);
      if (spd > peakSpeed) peakSpeed = spd;
    }
    up();
    for (let i = 0; i < 200 && world.hands[side].holds !== null; i++) tick();
    run(0.6);
    return peakSpeed >= T.putDownMetresPerSecond && world.hands[side].holds === null;
  };
  const aside = () => to([0.25, feltY, 0.45], 0.35);

  const fanLatched = () => world.hands.right.holds === FAN;
  const layFanDown = () => {
    if (mouse.active() !== "right") key("switch");
    down();
    const newOnes = tablePort.playerCards(world).filter((k) => k.inFan && k.heldBy === null && k.onFelt && !k.pastLine);
    const places = newOnes.map((k) => tablePort.shape(world, k.id)?.p ?? [0, 0, 0.4]);
    const at: [number, number] =
      places.length > 0
        ? [places.reduce((s, q) => s + q[0], 0) / places.length + 0.08, places.reduce((s, q) => s + q[2], 0) / places.length + 0.03]
        : (fanHome ?? [0.1, 0.4]);
    putAt(at[0], at[1]);
    run(0.5);
  };
  const takeFan = (): boolean => {
    const shape = tablePort.shape(world, FAN);
    if (!shape) return false;
    if (fanHome === null) fanHome = [shape.p[0], shape.p[2]];
    return grab(FAN);
  };

  /**
   * Tap / inspect the house card and put it back down cleanly; must emit zero poker moves. A poker move is an entry
   * of `world.hands.moves` whose `do` is not "thing": the shop's giver puts its own events on the same list as
   * `{ do: "thing", name, man }`, and those are listed by name beside the count.
   */
  const inspectHouseCard = () => {
    const movesBefore = out.moves.length;
    const shape = tablePort.shape(world, HOUSE_CARD);
    if (!shape) {
      out.failed.push(`${world.tick}: house_card not found on table`);
      return;
    }
    const home: [number, number] = [shape.p[0], shape.p[2]];
    if (grab(HOUSE_CARD)) {
      key("turn");
      run(0.35);
      key("turn");
      key("turn");
      key("turn");
      putAt(home[0], home[1]);
      aside();
      run(0.3);
    }
    for (const { move } of out.moves.slice(movesBefore)) {
      if (move.do === "thing") out.houseCardThings.push(move.name);
      else out.houseCardMovedPoker = true;
    }
  };

  /** Raise wrist watch, tap watch.help twice (open then close), and lower watch. */
  const tapWristWatch = () => {
    // Ensure both hands are empty and settled before raising watch.
    if (fanLatched()) layFanDown();
    run(0.3);
    key("watch");
    run(1.0);
    if (!world.ui.watchUp) out.failed.push(`${world.tick}: watch did not come up`);
    key("help");
    run(1.5);
    if (world.ui.helpOpen) out.watchHelpToggledOn = true;
    else out.failed.push(`${world.tick}: watch.help did not open help`);
    key("help");
    run(1.5);
    if (!world.ui.helpOpen) out.watchHelpToggledOff = true;
    else out.failed.push(`${world.tick}: second watch.help did not close help`);
    key("watch");
    run(0.7);
  };

  const make = (input: PlayerInput) => {
    const layout = tablePort.layout(world);
    if (fanLatched()) layFanDown();
    if (input.do === "push_stacks") {
      const taken = tablePort
        .playerMoney(world)
        .filter((m) => m.pastLine)
        .map((m) => [m.p[0], m.p[2]] as [number, number]);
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
      const mine = tablePort
        .playerMoney(world)
        .filter((m) => !m.pastLine)
        .sort((a, b) => b.units - a.units || b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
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
      // On Hand 3's single-stack ante, exercise fast chip-stack tossing!
      if (!didFastToss && handCount === 2 && picks.length === 1) {
        if (grab(picks[0])) {
          const at = spot();
          if (tossAt(at[0], at[1])) {
            didFastToss = true;
            out.tossedChipStack = true;
          } else {
            // If stack landed short of line, carry it cleanly across so the game proceeds.
            const m = tablePort.playerMoney(world).find((x) => x.id === picks[0]);
            if (m && !m.pastLine && grab(picks[0])) putAt(at[0], at[1]);
          }
        }
        aside();
        return;
      }
      const staged = picks.slice(0, -1);
      staged.forEach((id, i) => grab(id) && putAt(-0.12 + 0.055 * i, layout.lineRadius + 0.075));
      for (const id of [...picks.slice(-1), ...[...staged].reverse()]) {
        if (!grab(id)) continue;
        const at = spot();
        putAt(at[0], at[1]);
      }
      aside();
    } else if (input.do === "knock") {
      // Aim across the table (toward Sal / opposite corners) while knocking with alternating Space / KeyK!
      const acrossTargets: [number, number][] = [
        [0, 0.85],
        [-0.8, 0.75],
        [0.8, 0.75],
      ];
      const aimAt = acrossTargets[knockToggle % acrossTargets.length];
      const code = knockToggle % 2 === 0 ? "Space" : "KeyK";
      knockToggle++;
      moveToScreen(aimAt[0], aimAt[1], 0.25);
      const knocksBefore = out.moves.filter((m) => m.move.do === "knock").length;
      pressCode(code);
      run(0.9);
      if (out.moves.filter((m) => m.move.do === "knock").length > knocksBefore) out.acrossTableKnocks++;
      else out.failed.push(`${world.tick}: desktop knock (${code}) failed while aimed at [${aimAt[0]}, ${aimAt[1]}]`);
    } else if (input.do === "cards_past_line" && input.cards.length === 0) {
      if (takeFan()) {
        // Peek at the cards before folding.
        key("turn");
        run(0.45);
        key("turn");
        key("turn");
        key("turn");
        putAt(0, 0.06);
      }
      aside();
    } else if (input.do === "cards_past_line") {
      const lying = tablePort.playerCards(world).filter((k) => !k.inFan && k.onFelt && k.pastLine && k.heldBy === null);
      lying.filter((k) => !input.cards.includes(k.place)).forEach((k, i) => grab(k.id) && putAt(-0.13 + 0.07 * i, 0.3));
      const pulls = input.cards.filter((place) => !lying.some((k) => k.place === place));
      if (pulls.length > 0) {
        if (!takeFan()) return;
        key("turn"); // peek at cards
        run(0.7);
        key("switch"); // latch fan in right hand, mouse moves left
        up();
        pulls.forEach((place, i) => {
          const card = tablePort.playerCards(world).find((k) => k.place === place);
          if (card && grab(card.id)) putAt(-0.07 + 0.045 * i, lying.length > 0 ? 0.03 : 0.085);
        });
        to([-0.25, feltY, 0.45], 0.35);
      } else aside();
    } else if (input.do === "show") {
      if (!takeFan()) return;
      key("turn");
      key("turn"); // faces to the men — intentionally keep fan held through hand_ended!
      run(config.game.commitSeconds + 1);
    } else {
      out.failed.push(`${world.tick}: unhandled input ${JSON.stringify(input)}`);
    }
  };

  let step = -1;
  let tries = 0;
  let lastHandEndedCheck = 0;
  while (handCount < 3 && world.tick < hz * 900) {
    // After each hand_ended, once the table clears cards (after a brief settle), verify zero stuck grabs!
    if (handCount > lastHandEndedCheck) {
      lastHandEndedCheck = handCount;
      run(0.4);
      if (world.hands.left.holds !== null || world.hands.right.holds !== null) out.stuckAfterHandEnd++;
    }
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
      out.failed.push(`${world.tick}: ${game.pending.what} (hand ${handCount + 1}) was not accepted after 6 tries`);
      break;
    }

    // On Hand 2 before our first betting turn, exercise house_card inspection and wrist watch tap!
    if (handCount === 1 && game.pending.what === "turn" && !didHouseCard) {
      didHouseCard = true;
      inspectHouseCard();
    }
    if (handCount === 1 && game.pending.what === "turn" && !didWatchTap) {
      didWatchTap = true;
      tapWristWatch();
    }

    // On Hand 2's betting turn, intentionally peek & fold so fold is guaranteed exercised in the multi-hand run.
    let input: PlayerInput | "keep_keys";
    if (handCount === 1 && game.pending.what === "turn" && !forcedFoldHand2) {
      forcedFoldHand2 = true;
      input = { do: "cards_past_line", cards: [] };
    } else {
      input = player.plan(game.pending, game.view, tries).input;
    }
    if (input !== "keep_keys") make(input);
    for (let i = 0; i < (config.game.commitSeconds + 2.5) * hz && world.game.stepNumber === step && handCount < 3; i++) tick();
  }

  return out;
};

describe("Pass 17: end-to-end multi-hand desktop (mouseHands) + WebXR (trackedHand) engine playthrough", () => {
  it(
    "drives createEngine/makeSystems through 3 consecutive hands via mouseHands with all poker actions, house card, watch tap, fast chip toss, zero stuck grabs, and zero felt/rail clipping",
    () => {
      const p = runDesktopMultiHand(2);
      expect(p.failed).toEqual([]);
      expect(p.endedTicks.length).toBe(3);
      expect(p.stuckAfterHandEnd).toBe(0);
      expect(p.allFinite).toBe(true);
      expect(p.maxPenetration).toBeLessThanOrEqual(1e-4);
      expect(p.pushed).toBeGreaterThan(0);

      // Verify every required player poker action registered cleanly with the poker engine.
      const youEvents = p.events.filter(
        ({ e }) =>
          e.kind === "hand_ended" ||
          ((e.kind === "ante_paid" || e.kind === "move" || e.kind === "cards_swapped" || e.kind === "hand_shown") && e.seat === "You"),
      );
      expect(youEvents.some(({ e }) => e.kind === "ante_paid")).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "move" && e.move === "check")).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "move" && (e.move === "bet" || e.move === "call"))).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "move" && e.move === "fold")).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "hand_shown")).toBe(true);

      // Verify across-table knocks, house card interaction, watch.help toggle, and fast chip toss.
      expect(p.acrossTableKnocks).toBeGreaterThanOrEqual(1);
      expect(p.held).toContain(FAN);
      expect(p.held).toContain(HOUSE_CARD);
      expect(p.held.some((id) => id.startsWith("stack.You."))).toBe(true);
      expect(p.houseCardMovedPoker).toBe(false);
      // With the shop's giver in the build, taking the house card up raises exactly one thing; without it, none.
      expect(p.houseCardThings).toEqual(p.shopGives ? ["buy.card"] : []);
      expect(p.watchHelpToggledOn).toBe(true);
      expect(p.watchHelpToggledOff).toBe(true);
      expect(p.presses.some((pr) => pr.press === "watch.help")).toBe(true);
      expect(p.tossedChipStack).toBe(true);
    },
    LONG,
  );

  it(
    "registers 100% of desktop Space and KeyK knocks regardless of pointer aim (across table, corners, rails) with zero clipping",
    () => {
      const { systems } = makeSystems({ playerByHands: true });
      const engine = createEngine({ seed: 4, systems });
      const world = engine.world;
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);

      // Step a few ticks so ui.screen becomes "seated".
      engine.step(5);
      expect(world.ui.screen).toBe("seated");

      const aims: { label: string; x: number; y: number; code: "Space" | "KeyK"; switchHand?: boolean }[] = [
        { label: "across-center (Sal)", x: 0, y: 0.95, code: "Space" },
        { label: "top-left corner", x: -0.95, y: 0.95, code: "KeyK" },
        { label: "top-right corner", x: 0.95, y: 0.95, code: "Space" },
        { label: "far-left rail", x: -1.0, y: -0.1, code: "KeyK", switchHand: true },
        { label: "far-right rail", x: 1.0, y: -0.1, code: "Space" },
        { label: "bottom-center", x: 0, y: -0.9, code: "KeyK", switchHand: true },
      ];

      const layout = tablePort.layout(world);
      const feltR = layout.feltRadius ?? layout.tableRadius;
      let maxPen = 0;

      for (const a of aims) {
        if (a.switchHand) {
          mouse.push(world.tick, { type: "key", code: "Tab", down: true });
          engine.step(3);
          mouse.push(world.tick, { type: "key", code: "Tab", down: false });
          engine.step(5);
        }
        mouse.push(world.tick, { type: "move", x: a.x, y: a.y });
        for (let i = 0; i < Math.round(0.35 * hz); i++) {
          engine.step(1);
          maxPen = Math.max(maxPen, maxTablePenetration(world));
        }

        let knocked = false;
        let knockAt: Vec3 | null = null;
        mouse.push(world.tick, { type: "key", code: a.code, down: true });
        for (let i = 0; i < 4; i++) {
          engine.step(1);
          maxPen = Math.max(maxPen, maxTablePenetration(world));
        }
        mouse.push(world.tick, { type: "key", code: a.code, down: false });
        for (let i = 0; i < Math.round(0.95 * hz); i++) {
          engine.step(1);
          maxPen = Math.max(maxPen, maxTablePenetration(world));
          expect(handsFinite(world)).toBe(true);
          // the strike on its own tick; the knock move on the tick the fist has come up again (ruling B376), after it
          if (world.hands.more.knocks.length > 0) knockAt = world.hands.more.knocks[0].at;
          if (knockAt !== null && world.hands.moves.some((m) => m.do === "knock")) knocked = true;
        }
        expect(knocked, `knock failed for ${a.label} (${a.code})`).toBe(true);
        expect(knockAt, `knock position missing for ${a.label}`).not.toBeNull();
        expect(knockAt![2], `knock z must be > 0 for ${a.label}`).toBeGreaterThan(0);
        expect(Math.hypot(knockAt![0], knockAt![2]), `knock must land inside feltRadius for ${a.label}`).toBeLessThanOrEqual(feltR + 0.015);
      }

      expect(maxPen).toBeLessThanOrEqual(1e-4);
    },
    LONG,
  );

  it(
    "drives createEngine/makeSystems through 2 consecutive hands via WebXR trackedHand (25-joint arrays), including house_card tap, wrist watch tap, zero stuck grabs, and zero clipping",
    () => {
      const { systems } = makeSystems({ playerByHands: true });
      const engine = createEngine({ seed: 2, systems });
      const world = engine.world;
      const n = gameNumbers(config);
      const player = madeUpNightPlayer(engine.ctx.random, n);
      const script = scriptedHands(config, tablePort, engine.ctx.random);
      const base = stillInputs(0, config);

      // Optional manual WebXR joint override for house_card tap & watch tap.
      let overrideFrame: ((tick: number) => TrackedFrame) | null = null;
      const xrSource = trackedHands((tick, w) => {
        if (overrideFrame) return overrideFrame(tick);
        const raw = script.at(tick, w);
        return {
          head: raw.head,
          left: jointsOf("left", raw.hands.left.wrist, raw.hands.left.pinch, raw.hands.left.curl),
          right: jointsOf("right", raw.hands.right.wrist, raw.hands.right.pinch, raw.hands.right.curl),
        };
      }, base);
      engine.setSource(xrSource);

      const events: { tick: number; e: GameEvent }[] = [];
      const presses: string[] = [];
      const held: string[] = [];
      const endedTicks: number[] = [];
      let maxPen = 0;
      let allFinite = true;
      let stuckAfterHandEnd = 0;
      let houseCardMovedPoker = false;
      let watchHelpOpened = false;
      let watchHelpClosed = false;

      const tick = () => {
        engine.step(1);
        const t = world.tick - 1;
        for (const e of world.game.happenings) {
          events.push({ tick: t, e });
          if (e.kind === "hand_ended") endedTicks.push(t);
        }
        for (const pr of world.hands.presses) presses.push(pr);
        for (const side of HAND_SIDES) {
          const h = world.hands[side].holds;
          if (h !== null && !held.includes(h)) held.push(h);
        }
        if (!handsFinite(world)) allFinite = false;
        maxPen = Math.max(maxPen, maxTablePenetration(world));
      };

      const headPose: Pose = base.head;
      const drivePoseLerp = (fromL: HandPose, toL: HandPose, fromR: HandPose, toR: HandPose, seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * hz));
        const startTick = world.tick;
        overrideFrame = (t) => {
          const u = Math.min(1, Math.max(0, (t - startTick + 1) / steps));
          const e = u * u * (3 - 2 * u);
          const lP = lerp3(fromL.p, toL.p, e);
          const lQ = qSlerp(fromL.q, toL.q, e);
          const lPinch = fromL.pinch + (toL.pinch - fromL.pinch) * e;
          const lCurl = fromL.curl.map((v, i) => v + (toL.curl[i] - v) * e) as typeof fromL.curl;
          const rP = lerp3(fromR.p, toR.p, e);
          const rQ = qSlerp(fromR.q, toR.q, e);
          const rPinch = fromR.pinch + (toR.pinch - fromR.pinch) * e;
          const rCurl = fromR.curl.map((v, i) => v + (toR.curl[i] - v) * e) as typeof fromR.curl;
          return {
            head: headPose,
            left: jointsOf("left", { p: lP, q: lQ }, lPinch, lCurl),
            right: jointsOf("right", { p: rP, q: rQ }, rPinch, rCurl),
          };
        };
        for (let i = 0; i < steps; i++) tick();
      };

      const runXrHouseCardAndWatch = () => {
        const restL = restPose("left", config);
        const restR = restPose("right", config);
        // 1. Tap / grab and release house_card with right hand (zero poker moves).
        const movesBefore = events.length;
        const hc = tablePort.shape(world, HOUSE_CARD);
        expect(hc).not.toBeNull();
        const overHC = graspPose("right", config, hc!);
        const liftHC: HandPose = { ...overHC, p: add(overHC.p, [0, 0.06, 0]) };
        const closedHC: HandPose = { ...overHC, pinch: 1, curl: CURLS.pinchRest };
        const liftedClosedHC = carryPose("right", config, hc!, [hc!.p[0], feltY + 0.06, hc!.p[2]], "down");
        drivePoseLerp(restL, restL, restR, liftHC, 0.25);
        drivePoseLerp(restL, restL, liftHC, overHC, 0.2);
        drivePoseLerp(restL, restL, overHC, closedHC, 0.15);
        drivePoseLerp(restL, restL, closedHC, liftedClosedHC, 0.25);
        drivePoseLerp(restL, restL, liftedClosedHC, closedHC, 0.25);
        drivePoseLerp(restL, restL, closedHC, overHC, 0.15);
        drivePoseLerp(restL, restL, overHC, restR, 0.25);
        // Ensure zero poker moves were emitted by the house card interaction.
        const addedPokerMoves = events.slice(movesBefore).filter(({ e }) => e.kind === "move" && e.seat === "You");
        if (addedPokerMoves.length > 0) houseCardMovedPoker = true;

        // 2. Raise left wrist watch and tap watch.help with right index fingertip (open, then close).
        const watchL = watchPose(config, headPose.p);
        const readyR = pressPose(config, { p: watchL.p, q: watchL.q }, "watch", 0.05, true);
        const overR = pressPose(config, { p: watchL.p, q: watchL.q }, "watch", 0.05);
        const onR = pressPose(config, { p: watchL.p, q: watchL.q }, "watch", 0);
        drivePoseLerp(restL, watchL, restR, readyR, 0.35);
        drivePoseLerp(watchL, watchL, readyR, overR, 0.2);
        drivePoseLerp(watchL, watchL, overR, onR, 0.18);
        drivePoseLerp(watchL, watchL, onR, overR, 0.18);
        if (world.ui.helpOpen) watchHelpOpened = true;
        // Second tap closes help.
        drivePoseLerp(watchL, watchL, overR, onR, 0.18);
        drivePoseLerp(watchL, watchL, onR, overR, 0.18);
        if (!world.ui.helpOpen) watchHelpClosed = true;
        drivePoseLerp(watchL, restL, overR, restR, 0.35);
        overrideFrame = null;
      };

      const act = (input: PlayerInput) => {
        const steps = scriptFor(config, tablePort, world, input, world.hands.right.holds === FAN);
        if (!steps) return;
        script.add(steps);
        for (let i = 0; i < 60 * hz && !script.idle(); i++) tick();
      };

      let step = -1;
      let tries = 0;
      let lastEnded = 0;
      let didXrExtras = false;
      let forcedFoldHand2 = false;

      while (endedTicks.length < 2 && world.tick < hz * 700) {
        if (endedTicks.length > lastEnded) {
          lastEnded = endedTicks.length;
          for (let i = 0; i < Math.round(0.4 * hz); i++) tick();
          if (world.hands.left.holds !== null || world.hands.right.holds !== null) stuckAfterHandEnd++;
        }
        const game = world.game;
        if (!game.pending || !game.view || game.view.nightOver || game.pending.actor !== "You") {
          tick();
          continue;
        }
        if (game.stepNumber !== step) {
          step = game.stepNumber;
          tries = 0;
        } else tries++;
        expect(tries, `WebXR step ${game.pending.what} exceeded retries`).toBeLessThanOrEqual(6);

        if (endedTicks.length === 1 && game.pending.what === "turn" && !didXrExtras) {
          didXrExtras = true;
          runXrHouseCardAndWatch();
        }

        let input: PlayerInput | "keep_keys";
        if (endedTicks.length === 1 && game.pending.what === "turn" && !forcedFoldHand2) {
          forcedFoldHand2 = true;
          input = { do: "cards_past_line", cards: [] };
        } else {
          input = player.plan(game.pending, game.view, tries).input;
        }
        if (input !== "keep_keys") act(input);
        for (let i = 0; i < (config.game.commitSeconds + 2.5) * hz && world.game.stepNumber === step && endedTicks.length < 2; i++) tick();
      }

      expect(endedTicks.length).toBe(2);
      expect(stuckAfterHandEnd).toBe(0);
      expect(allFinite).toBe(true);
      expect(maxPen).toBeLessThanOrEqual(1e-4);
      expect(houseCardMovedPoker).toBe(false);
      expect(watchHelpOpened).toBe(true);
      expect(watchHelpClosed).toBe(true);
      expect(presses).toContain("watch.help");
      expect(held).toContain(FAN);
      expect(held).toContain(HOUSE_CARD);
      expect(held.some((id) => id.startsWith("stack.You."))).toBe(true);

      const youEvents = events.filter(
        ({ e }) => e.kind === "hand_ended" || ((e.kind === "ante_paid" || e.kind === "move" || e.kind === "hand_shown") && e.seat === "You"),
      );
      expect(youEvents.some(({ e }) => e.kind === "ante_paid")).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "move" && e.move === "check")).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "move" && (e.move === "bet" || e.move === "call"))).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "move" && e.move === "fold")).toBe(true);
      expect(youEvents.some(({ e }) => e.kind === "hand_shown")).toBe(true);
    },
    LONG,
  );

  it(
    "stakes the car keys by mouse hands, with either hand: with Sal's offer standing, the keys taken up and laid past the line are stake_keys, once, and the game takes them",
    () => {
      for (const want of HAND_SIDES) {
        // A player who sits down with no money: the first ante cannot be paid and Sal offers the hand for the keys.
        const { systems } = makeSystems({ playerByHands: true, numbers: (b) => ({ ...b, startTotalStacks: 0, startStacks: 0, startRolls: 0 }) });
        const engine = createEngine({ seed: 3, systems });
        const world = engine.world;
        const mouse = mouseHands(config, tablePort);
        engine.setSource(mouse);

        const events: { tick: number; e: GameEvent }[] = [];
        const moves: { tick: number; move: PlayerInput }[] = [];
        let maxPen = 0;
        let finite = true;
        const tick = () => {
          engine.step(1);
          for (const e of world.game.happenings) events.push({ tick: world.tick - 1, e });
          for (const move of world.hands.moves) moves.push({ tick: world.tick - 1, move });
          maxPen = Math.max(maxPen, maxTablePenetration(world));
          if (!handsFinite(world)) finite = false;
        };
        const run = (seconds: number) => {
          for (let i = 0; i < Math.round(seconds * hz); i++) tick();
        };
        let x = 0;
        let y = -0.2;
        /** The pointer eased to a place on the table (or to a thing, followed where it lies), as a mouse moves. */
        const to = (target: Vec3 | string, seconds: number) => {
          const steps = Math.max(1, Math.round(seconds * hz));
          const x0 = x;
          const y0 = y;
          for (let i = 1; i <= steps; i++) {
            const at = typeof target === "string" ? tablePort.shape(world, target)?.p : target;
            const s = at ? mouse.screenOf(at) : null;
            if (s) {
              const u = i / steps;
              const e = u * u * (3 - 2 * u);
              x = x0 + (s[0] - x0) * e;
              y = y0 + (s[1] - y0) * e;
              mouse.push(world.tick, { type: "move", x, y });
            }
            tick();
          }
        };
        const kindsOf = () => events.map(({ e }) => e.kind);

        for (let i = 0; i < hz * 120 && !kindsOf().includes("keys_offered"); i++) tick();
        expect(kindsOf()).toContain("keys_offered");
        expect(world.game.pending).toEqual({ actor: "You", what: "stake_keys" });
        expect(world.game.view?.stage).toBe("keys_offer");
        const keys = tablePort.all(world).find((s) => s.kind === "keys")!;
        expect(keys).toBeDefined();
        expect(tablePort.pastTheLine(world).keys).toBe(false);
        const offeredTick = events.find(({ e }) => e.kind === "keys_offered")!.tick;

        // The mouse alone: the pointer to the keys, the button down, the pointer past the line, the button up.
        // (For the left hand, the mouse hands' own key that changes the hand, first: src/hands/mouse-keys.json.)
        if (mouse.active() !== want) {
          mouse.push(world.tick, { type: "key", code: codeOf("switch"), down: true });
          run(0.05);
          mouse.push(world.tick, { type: "key", code: codeOf("switch"), down: false });
          run(0.3);
        }
        expect(mouse.active()).toBe(want);
        to(keys.id, 0.35);
        run(0.2);
        mouse.push(world.tick, { type: "down" });
        tick();
        // The hand nearer the keys takes them when it is free (ruling B1275, 5), whichever the mouse was on: they
        // lie at the player's left, and the left hand becomes the hand the mouse moves.
        const side = mouse.active();
        const fromShoulder = (x: HandSide) => dist(graspPose(x, config, keys).p, shoulderOf(x, config));
        expect(fromShoulder("left")).toBeLessThan(fromShoulder("right"));
        expect(side, `the mouse on the ${want} hand: the hand that goes for the keys`).toBe("left");
        for (let i = 0; i < 300 && world.hands[side].holds !== keys.id; i++) tick();
        expect(world.hands[side].holds, `the mouse on the ${want} hand: the left hand took the keys up`).toBe(keys.id);
        run(0.45);
        to([0, feltY, 0.1], 0.65);
        run(0.45);
        mouse.push(world.tick, { type: "up" });
        tick();
        for (let i = 0; i < 300 && world.hands[side].holds !== null; i++) tick();
        expect(world.hands[side].holds, `the mouse on the ${want} hand: the left hand let the keys go`).toBeNull();
        const letGoTick = world.tick;
        for (let i = 0; i < (config.game.commitSeconds + 2.5) * hz && !kindsOf().includes("keys_staked"); i++) tick();

        // Told by the hands' reader once, and by nothing else: no key that names a move was pressed in this test.
        expect(moves.filter((m) => m.move.do === "stake_keys").length).toBe(1);
        expect(moves.every((m) => m.move.do === "stake_keys")).toBe(true);
        expect(kindsOf()).toContain("keys_staked");
        expect(kindsOf()).not.toContain("refused");
        expect(kindsOf()).not.toContain("keys_kept");
        const stakedTick = events.find(({ e }) => e.kind === "keys_staked")!.tick;
        // inside Sal's hold, and not before the keys had lain still past the line for the commit wait
        expect(stakedTick - offeredTick).toBeLessThan(config.game.keysHoldSeconds * hz);
        expect(stakedTick - letGoTick).toBeGreaterThanOrEqual(Math.floor(config.game.commitSeconds * hz) - 1);
        expect(world.game.view?.keysHand).toBe(true);
        expect(world.game.view?.player.hasKeys).toBe(false);

        // The keys hand goes on from there with the keys lying where the hand left them, and is not told twice.
        run(3);
        expect(moves.filter((m) => m.move.do === "stake_keys").length).toBe(1);
        expect(world.hands.left.holds).toBeNull();
        expect(world.hands.right.holds).toBeNull();
        expect(finite).toBe(true);
        expect(maxPen).toBeLessThanOrEqual(1e-4);
      }
    },
    LONG,
  );

  it(
    "handles clean nightOver via watch.leave hold (KeyL) and resets cleanly on a new night",
    () => {
      // Night 1: sit down, raise watch, open help, hold KeyL to leave -> nightOver & ui.screen === "over".
      const night1 = makeSystems({ playerByHands: true });
      const engine1 = createEngine({ seed: 4, systems: night1.systems });
      const mouse1 = mouseHands(config, tablePort);
      engine1.setSource(mouse1);

      const step1 = (seconds: number) => {
        for (let i = 0; i < Math.round(seconds * hz); i++) engine1.step(1);
      };
      step1(0.2);
      expect(engine1.world.ui.screen).toBe("seated");
      expect(engine1.world.game.view?.nightOver).toBe(false);

      // Raise watch (W), open help (H), hold Leave (L) for > watchHoldSeconds.
      mouse1.push(engine1.world.tick, { type: "key", code: codeOf("watch"), down: true });
      step1(0.05);
      mouse1.push(engine1.world.tick, { type: "key", code: codeOf("watch"), down: false });
      step1(0.9);
      expect(engine1.world.ui.watchUp).toBe(true);

      mouse1.push(engine1.world.tick, { type: "key", code: codeOf("help"), down: true });
      step1(0.05);
      mouse1.push(engine1.world.tick, { type: "key", code: codeOf("help"), down: false });
      step1(1.5);
      expect(engine1.world.ui.helpOpen).toBe(true);

      let sawWatchLeave = false;
      let sawLeaveMove = false;
      mouse1.push(engine1.world.tick, { type: "key", code: codeOf("leave"), down: true });
      for (let i = 0; i < Math.round((T.watchHoldSeconds + 1.8) * hz); i++) {
        engine1.step(1);
        if (engine1.world.hands.presses.includes("watch.leave")) sawWatchLeave = true;
        if (engine1.world.hands.moves.some((m) => m.do === "leave")) sawLeaveMove = true;
      }
      mouse1.push(engine1.world.tick, { type: "key", code: codeOf("leave"), down: false });
      step1(0.6);

      expect(sawWatchLeave).toBe(true);
      expect(sawLeaveMove).toBe(true);
      expect(engine1.world.game.view?.nightOver).toBe(true);
      // B8456: ui.screen stays "seated" while farewell lines drain, then flips to "over" on world.game.over.
      if (!engine1.world.game.over) expect(engine1.world.ui.screen).toBe("seated");
      for (let i = 0; i < 1500 && !engine1.world.game.over; i++) engine1.step(1);
      expect(engine1.world.game.over).toBe(true);
      expect(engine1.world.ui.screen).toBe("over");

      // While on the game-over screen, desktop knock shortcut must not emit spurious knocks.
      let knocksOnOver = 0;
      mouse1.push(engine1.world.tick, { type: "key", code: "Space", down: true });
      for (let i = 0; i < 4; i++) engine1.step(1);
      mouse1.push(engine1.world.tick, { type: "key", code: "Space", down: false });
      for (let i = 0; i < Math.round(0.8 * hz); i++) {
        engine1.step(1);
        if (engine1.world.hands.more.knocks.length > 0) knocksOnOver++;
      }
      expect(knocksOnOver).toBe(0);

      // Night 2: fresh createEngine + makeSystems + fresh mouseHands resets cleanly and plays cleanly.
      const night2 = makeSystems({ playerByHands: true });
      const engine2 = createEngine({ seed: 4, systems: night2.systems });
      const mouse2 = mouseHands(config, tablePort);
      engine2.setSource(mouse2);
      engine2.step(5);

      expect(engine2.world.game.view?.nightOver).toBe(false);
      expect(engine2.world.game.over).toBe(false);
      expect(engine2.world.ui.screen).toBe("seated");
      expect(engine2.world.ui.helpOpen).toBe(false);
      expect(engine2.world.ui.watchUp).toBe(false);
      expect(engine2.world.hands.left.holds).toBeNull();
      expect(engine2.world.hands.right.holds).toBeNull();

      // Verify knock immediately works on the fresh night!
      let knockedNight2 = false;
      mouse2.push(engine2.world.tick, { type: "key", code: "Space", down: true });
      for (let i = 0; i < 4; i++) engine2.step(1);
      mouse2.push(engine2.world.tick, { type: "key", code: "Space", down: false });
      for (let i = 0; i < Math.round(0.9 * hz); i++) {
        engine2.step(1);
        if (engine2.world.hands.moves.some((m) => m.do === "knock")) knockedNight2 = true;
      }
      expect(knockedNight2).toBe(true);
      expect(maxTablePenetration(engine2.world)).toBeLessThanOrEqual(1e-4);
    },
    LONG,
  );

  it(
    "produces bit-exact identical poses, game events, moves, presses, and final table state across two independent 3-hand mouseHands playthroughs",
    () => {
      const runA = runDesktopMultiHand(2);
      const runB = runDesktopMultiHand(2);

      expect(runA.failed).toEqual([]);
      expect(runB.failed).toEqual([]);
      expect(runB.endedTicks).toEqual(runA.endedTicks);
      expect(runB.pushed).toBe(runA.pushed);
      expect(runB.poses).toEqual(runA.poses);
      expect(JSON.stringify(runB.events)).toBe(JSON.stringify(runA.events));
      expect(JSON.stringify(runB.moves)).toBe(JSON.stringify(runA.moves));
      expect(JSON.stringify(runB.presses)).toBe(JSON.stringify(runA.presses));
      expect(
        runB.world.things.list.map((t) => [t.id, t.where, t.heldBy, t.p, t.q]),
      ).toEqual(runA.world.things.list.map((t) => [t.id, t.where, t.heldBy, t.p, t.q]));
      expect(dist(runA.world.hands.right.wrist.p, runB.world.hands.right.wrist.p)).toBe(0);
    },
    LONG,
  );
});
