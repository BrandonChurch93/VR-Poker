// The three stand-in men in the three kept nights (config.seed, 2 and 3: the nights `npm run night`
// keeps). The men are stepped on every tick as the engine steps them (src/scenes/sal/puppet/night.ts).
// No test here waits on wall time: the night steps its own tick clock.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManState, World } from "../src/core/world";
import { ACT_SECONDS } from "../src/faces/acts";
import { liveOf } from "../src/faces/live";
import { laughSpanOf } from "../src/scenes/men/laughs";
import type { GameEvent, GameEventKind, ManName, SeatName } from "../src/game/events";
import { paceSeconds } from "../src/game/gaps";
import { ACTIONS, actionOf, LOOK_VARIANTS } from "../src/scenes/sal/puppet/actions";
import { actionMarks, CHARACTERS, headBox, handPoints, isActing, isBusy, manSolids, marksNow, MEN, mouthPoint, mouthsAtRest } from "../src/scenes/sal/puppet/api";
import { menSystems, playMenNight } from "../src/scenes/sal/puppet/night";
import { IDLE_PLACES_WITHIN_M } from "../src/scenes/sal/puppet/system";
import { ridesRest, underRide } from "../src/scenes/sal/puppet/rides";
import { HEAD_CIRCLE_PX, HEIGHT_PX, NOT_IN_CONFIG, PICTURE_T } from "../src/scenes/sal/puppet/picture";
import { LINE, placeOf, ROWS, SEATS, SEAT_HEIGHT_M } from "../src/scenes/table/layout";
import { FAN, holdPointOf } from "../src/scenes/table/cards";
import { isPastTheLine } from "../src/scenes/table/money";
import { frameOf, pointOf, poseOf, sizesOf, trunkAtRest, type ManPose } from "../src/scenes/sal/puppet/pose";
import { EVENT_KINDS, respond, RESPONSES } from "../src/scenes/sal/puppet/respond";
import { system as donnie } from "../src/scenes/donnie";
import { DONNIE_FLAGGED } from "../src/scenes/donnie/parts";
import { shippedFiles } from "../src/scenes/sal/built/index";
import salSeconds from "../src/scenes/sal/built/seconds.json";
import { SAL_FLAGGED } from "../src/scenes/sal/parts";
import { VINCE_FLAGGED } from "../src/scenes/vince/parts";
import { system as sal } from "../src/scenes/sal";
import { system as vince } from "../src/scenes/vince";

const clock = clockNumbers(config);
const K = clock.tickHz / clock.puppetStepHz;
const SEEDS = [config.seed, 2, 3];
/** "A few puppet steps": the longest a man may hold exactly the same pose. */
const STILL_STEPS_MOST = 4;
/** Ticks at the start of each night, and after every happening, on which the pose of every single tick is compared. */
const EVERY_TICK_FIRST = 60 * clock.tickHz;
const EVERY_TICK_AFTER = 3 * K;

/**
 * The actions of the puppet's table that parts/PARTS.json has no row for (said to the lead, Dec 2, 2026):
 * the dealer's smaller steps, a man taking back stacks the round does not allow, the good night, and the
 * nod, which is only ever the act of a line (its part is that line's act row).
 */
// "gather the cards", "slide stacks back" and "take stacks back" left this list on Dec 5, 2026 (the lead's
// ruling B775 (1)): Sal's commit 7ace8085 names them in SAL_FLAGGED (his givers' built performances).
const NO_PART_OF_ITS_OWN = ["take a fold", "call for the cards", "read a hand", "break a roll", "offer the keys hand", "take the keys", "take the money", "nudge", "wave it back", "good night", "nod"];
/** The actions that push stacks past the man's line. */
const PUSHES = ["ante", "push a bet", "call", "raise", "match the keys"];

interface Started {
  man: ManName;
  action: string;
  kind: string;
  variant: number;
  since: number;
  until: number;
}
interface Expected {
  man: ManName;
  action: string;
  from: GameEventKind;
  eventTick: number;
  /** The puppet step the action must begin on. */
  at: number;
}
interface Read {
  seed: number;
  ticks: number;
  events: readonly GameEvent[];
  kinds: Map<GameEventKind, number>;
  started: Started[];
  expected: Expected[];
  /** Kinds some man answered (an action, a look, his cards, a tell). */
  answered: Set<GameEventKind>;
  stillMost: Record<ManName, number>;
  changesOffStep: number;
  /** Changes of his face's row (faceLineId, faceLineSince, faceLineUntil) between two puppet steps. */
  faceRowOffStep: number;
  witnessOffStep: number;
  posesOffStep: number;
  ticksComparedEach: number;
  digest: string;
  hips: Record<ManName, [number, number]>;
  spoke: Record<ManName, { lines: number; opened: number; openAfter: number }>;
  apiProblems: string[];
  /** The farthest the hand that holds a fan was from the table helper's hold point outside an action of the game, metres. */
  fanFarthest: number;
  marks: { man: ManName; action: string; mark: string; tick: number; since: number; until: number }[];
  /** Every time a man lets go of stacks he pushes: how far from the table's middle his hand is on that tick. */
  releases: { man: ManName; action: string; tick: number; fromCentreM: number }[];
  /**
   * Every line begun that has an act of the puppet's table, the puppet step the act is read on, and whether the
   * man began the act on that step. `gameHas` is what the game has him at on that very step: the action of the
   * game (kind "game") his state holds there that began on that step or is not yet over; null when it holds none.
   * THE STEP READ (the lead's B4027 (1), Dec 8, 2026: "For an act whose line is a row of the table, the row reads
   * the first step at or after the line's first tick + startAt; the bar stays as it is"): the step the line is
   * first seen on; for a laugh whose line is a row of the table of beats (src/scenes/men/laughbeats.json), the
   * first step at or after the line's first tick + the row's startAt, where the puppet begins that laugh
   * (src/scenes/men/laughs.ts, laughWaits and laughStepOf). `waited` is how many ticks after the step the line
   * was first seen on that is: 0 for every act that is not such a row. `found` is false where no such step came
   * while he still said the line (the same ruling's guard: "the row is red (an empty read never passes)").
   */
  acts: { man: ManName; lineId: string; action: string; tick: number; waited: number; found: boolean; done: boolean; gameHas: string | null }[];
  jsonSafe: boolean;
}

const signature = (p: ManPose): string => JSON.stringify({ ...p, step: 0, faceStep: 0 });
// (His face's row is not his pose either: the lead's B2279 (2), Dec 7, 2026, "the face's take-up of a row leaves the
// every-fourth-tick gate for all three men; the body's step keeps its gate". The three fields of it are left out
// here and counted on their own; tests/men.linewait holds the take-up.)
// stepWitness clocks the upper face after the body step (src/faces/witness.ts). Check the pose even
// outside the usual sampling windows whenever that clock starts, is cut or expires between steps.
const stateOf = (s: ManState): string => JSON.stringify({ ...s, inbox: 0, faceLineId: 0, faceLineSince: 0, faceLineUntil: 0, witness: undefined });
const faceRowOf = (s: ManState): string => `${s.faceLineId} ${s.faceLineSince} ${s.faceLineUntil}`;

const readNight = (seed: number): Read => {
  const hash = createHash("sha256");
  const r: Read = {
    seed,
    ticks: 0,
    events: [],
    kinds: new Map(),
    started: [],
    expected: [],
    answered: new Set(),
    stillMost: { Sal: 0, Vince: 0, Donnie: 0 },
    changesOffStep: 0,
    faceRowOffStep: 0,
    witnessOffStep: 0,
    posesOffStep: 0,
    ticksComparedEach: 0,
    digest: "",
    hips: { Sal: [0, 0], Vince: [0, 0], Donnie: [0, 0] },
    spoke: { Sal: { lines: 0, opened: 0, openAfter: 0 }, Vince: { lines: 0, opened: 0, openAfter: 0 }, Donnie: { lines: 0, opened: 0, openAfter: 0 } },
    apiProblems: [],
    fanFarthest: 0,
    marks: [],
    releases: [],
    acts: [],
    jsonSafe: true,
  };
  const lastState: Partial<Record<ManName, string>> = {};
  const lastFaceRow: Partial<Record<ManName, string>> = {};
  const lastWitness: Partial<Record<ManName, ManState["witness"]>> = {};
  const lastSig: Partial<Record<ManName, string>> = {};
  const stepSig: Partial<Record<ManName, string>> = {};
  const still: Record<ManName, number> = { Sal: 0, Vince: 0, Donnie: 0 };
  const lastStart: Partial<Record<ManName, string>> = {};
  const line: Partial<Record<ManName, { id: string; since: number; opened: boolean }>> = {};
  let everyTickUntil = EVERY_TICK_FIRST;

  // The act of a line that waits for its step (see `acts` above): read on the step it is due on, or on the step
  // his line is found over if that comes first.
  const actDue: Partial<Record<ManName, { lineId: string; action: string; seen: number; due: number }>> = {};
  const settleAct = (man: ManName, s: ManState, tick: number): void => {
    const d = actDue[man];
    if (!d || (tick < d.due && s.lineId === d.lineId)) return;
    actDue[man] = undefined;
    const game = actionOf(s.action).kind === "game" && s.actionSince <= tick && tick < s.actionUntil;
    r.acts.push({
      man,
      lineId: d.lineId,
      action: d.action,
      tick,
      waited: tick - d.seen,
      found: s.lineId === d.lineId && tick >= d.due,
      done: s.action === d.action && s.actionSince === tick,
      gameHas: game ? `${s.action}, an action of the game, ticks ${s.actionSince} to ${s.actionUntil}${s.actionSince === tick ? " (begun on this step)" : ""}` : null,
    });
  };

  const played = playMenNight({
    seed,
    each: (world, happenings) => {
      const tick = world.tick;
      const onStep = tick % K === 0;
      for (const m of marksNow(world)) {
        if (m.mark !== "release" || !PUSHES.includes(m.action)) continue;
        // marksNow reads the playing action, including a ride over a kept rest. handPoints
        // deliberately returns the underlying pose in that case, not the action's release.
        // This is a paper key pose, not the table's later release of a thrown stack.
        const hand = poseOf(world.men[m.man], tick, world.seed, CHARACTERS[m.man]).handR;
        r.releases.push({ man: m.man, action: m.action, tick, fromCentreM: Math.hypot(hand[0], hand[2]) });
      }
      if (happenings.length > 0) {
        everyTickUntil = Math.max(everyTickUntil, tick + EVERY_TICK_AFTER);
        const view = world.game.view;
        const inHand = view ? view.order.filter((seat) => view.seats[seat].inHand) : [];
        const seatsIn = inHand.length > 0 ? inHand : (config.game.order as SeatName[]);
        for (const e of happenings) {
          r.kinds.set(e.kind, (r.kinds.get(e.kind) ?? 0) + 1);
          for (const man of MEN) {
            const answers = respond(e, man, { seatsIn });
            if (answers.length > 0) r.answered.add(e.kind);
            for (const a of answers) if (a.action && a.must) r.expected.push({ man, action: a.action, from: e.kind, eventTick: tick - 1, at: Math.ceil(tick / K) * K });
          }
        }
      }
      for (const man of MEN) {
        const s = world.men[man];
        // His state changes only on a puppet step (what waits in his inbox is not his pose).
        const state = stateOf(s);
        if (!onStep && lastState[man] !== undefined && state !== lastState[man]) r.changesOffStep++;
        lastState[man] = state;
        const faceRow = faceRowOf(s);
        if (!onStep && lastFaceRow[man] !== undefined && faceRow !== lastFaceRow[man]) r.faceRowOffStep++;
        const before = lastWitness[man], now = s.witness;
        const witnessChanged = JSON.stringify(now) !== JSON.stringify(before);
        if (!onStep && witnessChanged) {
          // In these paper nights only a raise against him starts a face clock between steps.
          const at = `night ${seed}, ${man} witness at ${tick}`;
          if (!before) {
            expect(happenings.some(e => e.kind === "move" && e.tick === tick - 1 && e.move === "raise" && e.raisedWhose === man), at).toBe(true);
            expect(now, at).toStrictEqual({ id: { Sal: "F1.07", Donnie: "F1.43", Vince: null }[man], since: tick });
          } else if (now) {
            expect(before.cut, at).toBeUndefined();
            expect(now, at).toStrictEqual({ ...before, cut: tick });
            expect(s.faceLineId && faceRow !== lastFaceRow[man], at).toBe(true);
          } else {
            const end = before.since + Math.round(ACT_SECONDS * clock.tickHz);
            const faded = before.cut === undefined ? Infinity : before.cut + Math.round(liveOf(config).lineEaseSeconds * clock.tickHz);
            expect(tick, at).toBe(Math.min(end, faded));
          }
          r.witnessOffStep++;
        }
        // The face marks a cut in place. Keep the prior tick, not a reference to the live clock.
        if (witnessChanged) lastWitness[man] = now && { ...now };
        lastFaceRow[man] = faceRow;
        const key = `${s.action}|${s.actionSince}`;
        if (key !== lastStart[man]) {
          lastStart[man] = key;
          if (s.action !== "idle") {
            r.started.push({ man, action: s.action, kind: actionOf(s.action).kind, variant: s.variant, since: s.actionSince, until: s.actionUntil });
            for (const m of actionMarks(world, man)) r.marks.push({ man, action: s.action, mark: m.mark, tick: m.tick, since: s.actionSince, until: s.actionUntil });
            if (!isActing(world, man)) r.apiProblems.push(`${man} started ${s.action} at ${tick} and isActing says no`);
            if (actionOf(s.action).kind === "game" && !isBusy(world, man)) r.apiProblems.push(`${man} started ${s.action} at ${tick} and isBusy says no`);
          }
        }
        if (onStep) {
          if (s.lineId === null) settleAct(man, s, tick);
          // The pose the other folders are given (api.ts, manPose): his rest's while something drawn rides it.
          const pose = poseOf(underRide(s as ManState), tick, world.seed, CHARACTERS[man]);
          const sig = signature(pose);
          hash.update(sig);
          still[man] = sig === lastSig[man] ? still[man] + 1 : 1;
          r.stillMost[man] = Math.max(r.stillMost[man], still[man]);
          lastSig[man] = sig;
          stepSig[man] = sig;
          r.hips[man] = [pose.hips[0], pose.hips[2]];
          // The mouth while he says a line, and after it.
          const now = line[man];
          if (s.lineId !== null) {
            if (!now || now.id !== s.lineId || now.since !== s.lineSince) {
              line[man] = { id: s.lineId, since: s.lineSince, opened: false };
              r.spoke[man].lines++;
              const act = CHARACTERS[man].flags.acts[s.lineId];
              if (act) {
                const span = act.action === "laugh" ? laughSpanOf(s.lineId) : null;
                actDue[man] = { lineId: s.lineId, action: act.action, seen: tick, due: Math.max(tick, s.lineSince + (span?.startAt ?? 0)) };
              }
            }
            settleAct(man, s, tick);
            const l = line[man];
            if (l && !l.opened && pose.mouthOpen > 0) {
              l.opened = true;
              r.spoke[man].opened++;
            }
          } else {
            line[man] = undefined;
            if (pose.mouthOpen > 0 && !isActing(world, man)) r.spoke[man].openAfter++;
          }
          // The hand that holds his fan is under the table helper's hold point unless an action of the game moves his cards.
          if (pose.holdsL === "cards" && actionOf(s.action).kind !== "game") {
            const hold = holdPointOf(man);
            const d = Math.hypot(pose.handL[0] - hold[0], pose.handL[1] - hold[1], pose.handL[2] - hold[2]);
            if (d > r.fanFarthest) r.fanFarthest = d;
          }
          // What the other folders read, on every 50th step.
          if ((tick / K) % 50 === 0) {
            const box = headBox(world, man);
            const mouth = mouthPoint(world, man);
            const hands = handPoints(world, man);
            const inside = (p: readonly number[]) => p.every((v, i) => v >= box.min[i] && v <= box.max[i]);
            if (!inside(mouth)) r.apiProblems.push(`${man} at ${tick}: his mouth is outside his head box`);
            if (!inside(pose.head)) r.apiProblems.push(`${man} at ${tick}: his head is outside his head box`);
            const reach = sizesOf(CHARACTERS[man]).upperArm + sizesOf(CHARACTERS[man]).forearm;
            for (const [hand, shoulder] of [
              [hands.left, pose.shoulderL],
              [hands.right, pose.shoulderR],
            ] as const) {
              const d = Math.hypot(hand[0] - shoulder[0], hand[1] - shoulder[1], hand[2] - shoulder[2]);
              if (d > reach + 0.001) r.apiProblems.push(`${man} at ${tick}: a hand is ${d.toFixed(3)} m from its shoulder, the arm is ${reach.toFixed(3)} m`);
            }
            // The same places as plain data on his slice, for the folders that read only the world: exact while he acts, near while he only idles.
            const off = (p: readonly number[] | undefined, q: readonly number[]) => (p === undefined ? 9 : Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
            // While something drawn rides his rest (src/scenes/sal/puppet/rides.ts) he idles under it: his places and
            // the pose the other folders are given are his rest's.
            const idles = s.action === "idle" || ridesRest(s as ManState);
            const W = IDLE_PLACES_WITHIN_M;
            for (const [what, d, within] of [
              ["head", off(s.head, pose.head), W.head],
              ["mouth", off(s.mouth, mouth), W.mouth],
              ["left hand", off(s.handL, hands.left), W.hand],
              ["right hand", off(s.handR, hands.right), W.hand],
            ] as const) {
              if (d > (idles ? within : 1e-6)) r.apiProblems.push(`${man} at ${tick} (${s.action}): the ${what} on his slice is ${d.toFixed(3)} m from the ${what} of his pose`);
            }
            const solids = manSolids(world, man);
            if (solids.length < 8 || solids.some((x) => !(x.radius > 0))) r.apiProblems.push(`${man} at ${tick}: his solid is not whole`);
            if (JSON.stringify(JSON.parse(JSON.stringify(world.men[man]))) !== JSON.stringify(world.men[man])) r.jsonSafe = false;
          }
        } else if (tick < everyTickUntil || witnessChanged) {
          // Between two puppet steps the pose is the pose of the step, number for number.
          const sig = signature(poseOf(underRide(s as ManState), tick, world.seed, CHARACTERS[man]));
          // (The ticks before the first step of the night are held against each other.)
          if (stepSig[man] === undefined) stepSig[man] = sig;
          if (sig !== stepSig[man]) r.posesOffStep++;
          r.ticksComparedEach++;
        }
      }
    },
  });
  r.ticks = played.ticks;
  r.events = played.night.events;
  hash.update(JSON.stringify(played.world.men));
  r.digest = hash.digest("hex");
  return r;
};

const nights = new Map<number, Read>();
beforeAll(() => {
  for (const seed of SEEDS) nights.set(seed, readNight(seed));
}, 180_000);
const all = (): Read[] => SEEDS.map((seed) => nights.get(seed) as Read);

describe("the men: where they sit and how tall they are (pictures T and L)", () => {
  it("each man's seat is within seat.layoutToleranceM of picture T, read as the table helper reads it", () => {
    for (const man of MEN) {
      const px = HEAD_CIRCLE_PX[man];
      const x = (px[0] - PICTURE_T.centre[0]) / PICTURE_T.pixelsPerMetre;
      const z = (px[1] - PICTURE_T.centre[1]) / PICTURE_T.pixelsPerMetre;
      for (const night of all()) {
        expect(Math.hypot(night.hips[man][0] - x, night.hips[man][1] - z), `${man}'s hips in night ${night.seed}`).toBeLessThanOrEqual(config.seat.layoutToleranceM);
      }
      // He faces the table's centre, which is the room's origin (CONTRACT.md, A).
      const fr = frameOf(man);
      expect(Math.hypot(fr.seat[0] + fr.f[0] * Math.hypot(x, z), fr.seat[2] + fr.f[2] * Math.hypot(x, z))).toBeLessThan(1e-6);
    }
    // Sal at -z, Vince at -x, Donnie at +x; the player at +z.
    expect(frameOf("Sal").seat[2]).toBeLessThan(0);
    expect(frameOf("Vince").seat[0]).toBeLessThan(0);
    expect(frameOf("Donnie").seat[0]).toBeGreaterThan(0);
    expect(frameOf("You").seat[2]).toBeGreaterThan(0);
  });

  it("each man's height against Vince's is within seat.heightTolerance of picture L and of the config", () => {
    const vinceM = sizesOf(CHARACTERS.Vince).standing;
    // the two numbers are the config's (kit/REQUESTS.md row 7); the kept names are reads of it
    expect(vinceM).toBeCloseTo(config.seat.vinceStandingM, 6);
    expect(NOT_IN_CONFIG).toEqual({ vinceStandingM: config.seat.vinceStandingM, chairSeatM: config.seat.seatHeightM });
    expect(SEAT_HEIGHT_M).toBe(config.seat.seatHeightM);
    for (const man of MEN) {
      const built = sizesOf(CHARACTERS[man]).standing / vinceM;
      expect(Math.abs(built - HEIGHT_PX[man] / HEIGHT_PX.Vince), `${man} against picture L`).toBeLessThanOrEqual(config.seat.heightTolerance);
      expect(Math.abs(built - config.seat.heightsRelativeToVince[man]), `${man} against the config`).toBeLessThanOrEqual(config.seat.heightTolerance);
      // The puppet itself is that tall: its pieces, as posed, add up to his height.
      const b = CHARACTERS[man].build;
      const pose = poseOf(emptyMan(), 0, config.seed, CHARACTERS[man]);
      const d = (a: readonly number[], c: readonly number[]) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
      const pieces = b.legs * sizesOf(CHARACTERS[man]).standing + d(pose.hips, pose.neck) + d(pose.neck, pose.head) + pose.headRadius;
      expect(Math.abs(pieces / sizesOf(CHARACTERS[man]).standing - 1), `${man}'s pieces`).toBeLessThanOrEqual(config.seat.heightTolerance);
      // Seated, his eyes are above the felt and his hands can lie on it.
      expect(pose.head[1]).toBeGreaterThan(config.seat.tableHeightM + 0.3);
    }
  });
});

const emptyMan = (): ManState => ({
  action: "idle",
  variant: 0,
  actionSince: 0,
  busyUntil: null,
  lookAt: null,
  lineId: null,
  lineSince: 0,
  temper: 0,
  tells: [],
  args: [],
  actionUntil: 0,
  from: [],
  carried: [],
  cut: false,
  cutOf: null,
  lineAtStart: null,
  lineSinceAtStart: 0,
  before: null,
  befores: [],
  beforesLong: [],
  idlePick: 0,
  cards: "none",
  lineUntil: 0,
  lookPoint: [0, 1, 0],
  lookFromPoint: [0, 1, 0],
  lookFromEyes: null,
  lookFromShoulders: null,
  lookFromStand: null,
  tellSince: {},
  tellUntil: {},
  lookSince: 0,
  lookUntil: 0,
  lookVariant: 0,
  lastVariant: {},
  nextBusinessAt: 0,
  inbox: [],
  queue: [],
  awaits: [],
  playerAt: [],
  playerMovedAt: null,
});

describe("the men: every happening of the game has its action, inside the game's own time", () => {
  it("the three folders each export a system for the slot of the men", () => {
    expect([sal.name, vince.name, donnie.name]).toEqual(["sal", "vince", "donnie"]);
    for (const s of [sal, vince, donnie]) expect(s.slot).toBe("men");
  });

  it("every kind of happening the game has is in the table of answers, and every action named there is in the action table", () => {
    for (const kind of EVENT_KINDS) expect(typeof RESPONSES[kind]).toBe("function");
    for (const night of all()) for (const e of night.expected) expect(ACTIONS[e.action], e.action).toBeDefined();
  });

  it("every kind the three kept nights give out is answered by a man, but the ones that are not something done at the table", () => {
    // Not happenings at the table (src/game/events.ts): a line of the talk, the reader's cards; and the opening of a betting round, which the first turn_started answers.
    const notAtTheTable: GameEventKind[] = ["line_said", "reader_cards", "betting_round_started"];
    const seen = new Set<GameEventKind>();
    for (const night of all()) for (const kind of night.kinds.keys()) seen.add(kind);
    expect(seen.size).toBeGreaterThanOrEqual(30);
    for (const kind of seen) {
      if (notAtTheTable.includes(kind)) continue;
      expect(
        all().some((night) => night.answered.has(kind)),
        kind,
      ).toBe(true);
    }
  });

  it("every action of the game a happening asks for starts on the next puppet step", () => {
    for (const night of all()) {
      // Two actions of the game asked of one man on one step (he tops up, then he calls) are done one after the other.
      const sameStep = (e: Expected) => night.expected.filter((o) => o.man === e.man && o.at === e.at);
      const starts = new Map<string, number[]>();
      for (const s of night.started) starts.set(`${s.man}|${s.action}`, [...(starts.get(`${s.man}|${s.action}`) ?? []), s.since]);
      const missing = night.expected.filter((e) => {
        const group = sameStep(e);
        const before = group.slice(0, group.indexOf(e));
        // The paper night has no stacks waiting to settle. Sal's payment must
        // start *at* the end of his complete top up. Independently time it
        // from the file, not from how late the observed action happened to be.
        if (e.man === "Sal" && before.length === 1 && before[0].action === "top up") {
          const until = e.at + salSeconds.steps["sal.action.top-up-his-money.1"] * K;
          const top = night.started.find(s => s.man === e.man && s.action === "top up" && s.since === e.at);
          return top?.until !== until || !(starts.get(`${e.man}|${e.action}`) ?? []).includes(until);
        }
        const mostLate = before.reduce((sum, o) => sum + Math.round(actionOf(o.action).seconds([]) * clock.tickHz), 0);
        return !(starts.get(`${e.man}|${e.action}`) ?? []).some((since) => since >= e.at && since <= e.at + mostLate);
      });
      expect(missing.slice(0, 5), `night ${night.seed}: ${missing.length} of ${night.expected.length}`).toEqual([]);
      for (const e of night.expected) expect(e.at - e.eventTick).toBeLessThanOrEqual(K);
    }
  });

  it("every action of the game ends before the game asks the same man for the next one", () => {
    for (const night of all()) {
      for (const man of MEN) {
        const mine = night.started.filter((s) => s.man === man && s.kind === "game");
        expect(mine.length).toBeGreaterThan(50);
        for (let i = 0; i < mine.length; i++) {
          const next = i + 1 < mine.length ? mine[i + 1].since : night.ticks;
          expect(mine[i].until, `night ${night.seed}: ${man}'s ${mine[i].action} of tick ${mine[i].since} against his ${mine[i + 1]?.action} of tick ${next}`).toBeLessThanOrEqual(next);
        }
      }
    }
  });

  it("the dealer's long actions end inside the time the game's pace gives them", () => {
    // From the happening that starts it to the happening that ends it (src/game/night.ts, waitBefore).
    const spans: { action: string; from: GameEventKind; to: GameEventKind[]; seconds: number }[] = [
      { action: "shuffle", from: "shuffle_started", to: ["deal_started"], seconds: paceSeconds.shuffle },
      // Rulings B112 and B133: his deal starts at `deal_done` (the cards have their names) and the round opens only after it.
      { action: "deal", from: "deal_done", to: ["betting_round_started"], seconds: paceSeconds.deal },
      // The lead's B8045 (Dec 15, 2026): he pushes when the game pushes the pot (`pot_pushed`), with the money, and
      // the hand does not end under his hands. (Before: from `pot_ended` to `pot_pushed`, ahead of the money.)
      { action: "push the pot", from: "pot_pushed", to: ["hand_ended"], seconds: paceSeconds.potPush },
      // Ruling B931 (2): his gather starts at `hand_ended` (when the table gathers the cards) and finishes before the next hand's ante call.
      { action: "gather the cards", from: "hand_ended", to: ["ante_called", "night_ended"], seconds: paceSeconds.beforeAnteCall },
    ];
    for (const span of spans) {
      expect(actionOf(span.action).seconds(["Donnie", "You", "Vince", "Sal"])).toBeLessThanOrEqual(span.seconds);
      for (const night of all()) {
        const dealer = config.game.dealer as ManName;
        const mine = night.started.filter((s) => s.man === dealer && s.action === span.action);
        expect(mine.length).toBeGreaterThan(5);
        for (const s of mine) {
          const end = night.events.find((e) => e.tick >= s.since - K && span.to.includes(e.kind) && e.tick > s.since - K);
          if (end) expect(s.until, `night ${night.seed}: ${span.action} of tick ${s.since}`).toBeLessThanOrEqual(end.tick + K);
        }
      }
    }
    // A man's move, his draw and his show each end inside the shortest time the pace gives before the next seat's.
    const low = (v: number | readonly [number, number]) => (typeof v === "number" ? v : v[0]);
    for (const action of ["knock", "push a bet", "call", "raise", "fold", "take a fold"]) expect(actionOf(action).seconds([])).toBeLessThanOrEqual(low(paceSeconds.manMove));
    for (const action of ["ask for cards", "deal the draw", "dealer draws"]) expect(actionOf(action).seconds(["Donnie", config.game.maxSwap])).toBeLessThanOrEqual(low(paceSeconds.manDraw));
    for (const action of ["show his cards", "read a hand"]) expect(actionOf(action).seconds([])).toBeLessThanOrEqual(low(paceSeconds.manShows));
    expect(actionOf("look at his cards").seconds([])).toBeLessThanOrEqual(low(paceSeconds.beforeBetting));
    expect(actionOf("ante").seconds([])).toBeLessThanOrEqual(low(paceSeconds.beforeShuffle));
    expect(actionOf("match the keys").seconds([])).toBeLessThanOrEqual(low(paceSeconds.manMatchesKeys));
  });

  it("the marks of an action (a card let go toward a seat, stacks grabbed and let go) fall inside the action", () => {
    for (const night of all()) {
      for (const m of night.marks) {
        expect(m.tick).toBeGreaterThanOrEqual(m.since);
        expect(m.tick).toBeLessThanOrEqual(m.until);
      }
      // A deal lets go five cards toward every seat dealt in.
      const deals = night.started.filter((s) => s.action === "deal");
      for (const deal of deals.slice(0, 3)) {
        const cards = night.marks.filter((m) => m.action === "deal" && m.since === deal.since && m.mark.startsWith("card:"));
        const seats = new Set(cards.map((m) => m.mark));
        const shown = night.events.find((e) => e.kind === "hand_shown");
        expect(cards.length).toBe(seats.size * (shown && shown.kind === "hand_shown" ? shown.cards.length : 0));
        expect(seats.size).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe("the men: the table they act on, and the parts they stand in for", () => {
  it("on paper, the pushing hand is inside the line's ring at every release mark", () => {
    for (const night of all()) {
      expect(night.releases.length).toBeGreaterThan(20);
      for (const man of MEN) expect(night.releases.some((x) => x.man === man)).toBe(true);
      for (const x of night.releases) expect(x.fromCentreM, `${x.man} ${x.action} at tick ${x.tick} of seed ${night.seed}`).toBeLessThan(LINE.radius);
    }
    // A raise is two pushes.
    const raises = all().flatMap((n) => n.started.filter((s) => s.action === "raise").map((s) => n.releases.filter((x) => x.action === "raise" && x.tick >= s.since && x.tick <= s.until).length));
    expect(raises.length).toBeGreaterThan(0);
    for (const n of raises) expect(n).toBe(2);
  });

  it("the places the men's hands go to are the table helper's own, and the seats the men read off picture T are its seats", () => {
    const tol = config.seat.layoutToleranceM;
    for (const seat of config.game.order as SeatName[]) {
      const mine = frameOf(seat).seat;
      expect(Math.hypot(mine[0] - SEATS[seat].at[0], mine[2] - SEATS[seat].at[1]), seat).toBeLessThanOrEqual(tol);
    }
    for (const man of MEN) {
      const ch = CHARACTERS[man];
      const at = (name: string) => pointOf(name, ch, frameOf(man), sizesOf(ch), trunkAtRest(ch));
      const flat = (p: readonly number[], q: readonly number[]) => Math.hypot(p[0] - q[0], p[2] - q[1]);
      expect(flat(at("deck"), placeOf("deck").at)).toBeLessThan(1e-9);
      expect(flat(at("discards"), placeOf("discards").at)).toBeLessThan(1e-9);
      expect(flat(at("glass"), placeOf(`glass.${man}`).at)).toBeLessThan(1e-9);
      expect(flat(at("money"), placeOf(`money.${man}`).at)).toBeLessThan(1e-9);
      expect(flat(at("cards"), ROWS[man].at)).toBeLessThan(1e-9);
      for (const seat of config.game.order as SeatName[]) expect(flat(at(`seat:${seat}`), ROWS[seat].at)).toBeLessThan(1e-9);
      // Where he lets go of stacks is past the line as the table helper counts it; where he knocks is not.
      const line = at("line");
      const knock = at("knock");
      expect(isPastTheLine([line[0], line[2]])).toBe(true);
      expect(isPastTheLine([knock[0], knock[2]])).toBe(false);
    }
  });

  it("every stand-in flag of the men names a part of parts/PARTS.json, written out as a plain string, and every action of the table is flagged or known to have no part", () => {
    const register = JSON.parse(readFileSync(join(__dirname, "..", "parts", "PARTS.json"), "utf8")) as { rows: { id: string; unit: string; group: string; state: string; files: string[] }[] };
    const ids = new Set(register.rows.map((row) => row.id));
    const root = join(__dirname, "..", "src", "scenes");
    const flagged = new Set<string>();
    for (const unit of ["sal", "vince", "donnie"]) {
      const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".ts") ? [join(dir, e.name)] : []));
      if (unit === "sal") {
        // SAL IS BUILT (the lead's rulings B441 (3) and B757, Dec 5, 2026): his body, head, skeleton, clothes and
        // face shapes are built, and commit a6c1f9df took every `standIn()` call out of src/scenes/sal/. So for
        // Sal: no call of it stands in his folder, and the files loaded for his body and head are the built ones.
        const calling = walk(join(root, unit)).filter((f) => /(?<![A-Za-z0-9_$])standIn\(/.test(readFileSync(f, "utf8")));
        expect(calling, "files under src/scenes/sal/ that call standIn(").toEqual([]);
        const files = shippedFiles("");
        expect(files).toEqual({ body: "assets/men/sal-body", head: "assets/men/sal-head" });
        for (const tier of ["film", "rough"]) for (const file of [files.body, files.head]) expect(existsSync(join(__dirname, "..", "public", `${file}.${tier}.glb`)), `public/${file}.${tier}.glb`).toBe(true);
        expect(readFileSync(join(root, unit, "index.ts"), "utf8")).toContain("makeManSystem(SAL, { drawer: builtSal(), rideSteps: wholeSteps })");
        continue;
      }
      for (const f of walk(join(root, unit))) {
        const text = readFileSync(f, "utf8");
        for (const m of text.matchAll(/(?<![A-Za-z0-9_$])standIn\(\s*(["'`])([^"'`]+)\1/g)) {
          expect(ids.has(m[2]), `${m[2]} in ${f}`).toBe(true);
          expect(m[2].startsWith(`${unit}.`), `${m[2]} in ${f}`).toBe(true);
          flagged.add(m[2]);
        }
      }
      // His shapes, his frequent actions (config.acting.frequentActions) and the rest of his action rows: each is
      // flagged in the code or built in the register, and never both and never neither (the lead's B8028 rule i and
      // B8030, Dec 15, 2026: a built part's call is taken out and its row names its files; a row that is still a
      // stand-in keeps its call). It was "all flagged" while every one of these rows was a stand-in.
      const rowOf = new Map(register.rows.map((row) => [row.id, row]));
      const held = [...["body", "head", "skeleton", "clothes", "face-shapes"].map((part) => `${unit}.${part}`), ...register.rows.filter((x) => x.id.startsWith(`${unit}.action.`)).map((x) => x.id)];
      for (const id of held) {
        const row = rowOf.get(id);
        expect(row, id).toBeDefined();
        const built = row!.state === "built";
        // His head: the real one is what loads and no call flags it; its row's state is the word of
        // tests/scene.men.heads.test.ts (B480 (5): it moves when the joiner's check has passed), not read here.
        if (id === `${unit}.head`) {
          expect(flagged.has(id), `${id}: flagged in the code`).toBe(false);
          continue;
        }
        expect(flagged.has(id), `${id}: the register says ${row!.state}, the code ${flagged.has(id) ? "flags it" : "does not flag it"}`).toBe(!built);
        if (built) {
          expect(row!.files.length, `${id}: a built row names its files`).toBeGreaterThan(0);
          for (const file of row!.files) expect(existsSync(join(__dirname, "..", file)), `${id}: ${file}`).toBe(true);
        }
      }
      // His built files are the ones the page asks for (as Sal's above).
      for (const tier of ["film", "rough"]) for (const part of ["body", "head"]) expect(existsSync(join(__dirname, "..", "public", "assets", "men", `${unit}-${part}.${tier}.glb`)), `${unit}-${part}.${tier}.glb`).toBe(true);
    }
    // Every action of the puppet's table flags a part of the man who does it, or is one of the dealer's and the men's small steps the register has no row for.
    const flaggedNames = new Set([...SAL_FLAGGED, ...VINCE_FLAGGED, ...DONNIE_FLAGGED]);
    const unflagged = Object.keys(ACTIONS).filter((name) => !flaggedNames.has(name));
    expect(unflagged.sort()).toEqual([...NO_PART_OF_ITS_OWN].sort());
  });
});

describe("the men: stepped like a puppet, and never still", () => {
  it("no man holds exactly the same pose for longer than a few puppet steps, anywhere in a kept night", () => {
    for (const night of all()) for (const man of MEN) expect(night.stillMost[man], `${man} in night ${night.seed}`).toBeLessThanOrEqual(STILL_STEPS_MOST);
  });

  it("a man's state changes only on a puppet step, on every tick of the three nights", () => {
    for (const night of all()) {
      expect(night.ticks).toBeGreaterThan(10_000);
      expect(night.changesOffStep, `night ${night.seed}`).toBe(0);
      expect(night.witnessOffStep, `night ${night.seed}`).toBeGreaterThan(0);
      console.log(`MEASURED night ${night.seed}, ${night.ticks} ticks, the three men: changes of state between two puppet steps, his inbox and his face's row and witness clock left out, ${night.changesOffStep}; changes of his face's row between two puppet steps ${night.faceRowOffStep}; witness clock changes ${night.witnessOffStep}`);
    }
  });

  it("between two puppet steps the pose is the same, number for number", () => {
    for (const night of all()) {
      expect(night.ticksComparedEach).toBeGreaterThan(EVERY_TICK_FIRST);
      expect(night.posesOffStep, `night ${night.seed}`).toBe(0);
    }
  });

  it("the same seed gives the same poses at every puppet step, and another seed gives others", () => {
    const again = readNight(2);
    expect(again.digest).toBe(nights.get(2)!.digest);
    expect(new Set(all().map((n) => n.digest)).size).toBe(SEEDS.length);
  }, 60_000);

  it("the world of the men stays plain data", () => {
    for (const night of all()) expect(night.jsonSafe).toBe(true);
  });

  it("the men's code reads no wall clock and draws no number outside the seeded streams", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) walk(join(dir, entry.name));
        else if (entry.name.endsWith(".ts")) files.push(join(dir, entry.name));
      }
    };
    for (const folder of ["sal", "vince", "donnie"]) walk(join("src", "scenes", folder));
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      const code = readFileSync(file, "utf8")
        .split("\n")
        .filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*") && !l.trim().startsWith("/*"))
        .join("\n");
      expect(/Math\.random|Date\.now|performance\.now|new Date\(|setTimeout|setInterval/.test(code), file).toBe(false);
    }
  });
});

describe("the men: what they do", () => {
  it("each frequent action has at least acting.actionVariantsMin performances, and no man does one the same way twice running", () => {
    const least = config.acting.actionVariantsMin;
    for (const name of config.acting.frequentActions) {
      if (name.startsWith("look at ")) expect(LOOK_VARIANTS, name).toBeGreaterThanOrEqual(least);
      else expect(actionOf(name).variants, name).toBeGreaterThanOrEqual(least);
    }
    for (const night of all()) {
      const last = new Map<string, number>();
      let checked = 0;
      for (const s of night.started) {
        if (actionOf(s.action).variants < 2) continue;
        const key = `${s.man}|${s.action}`;
        expect(s.variant === last.get(key), `night ${night.seed}: ${key} at ${s.since}`).toBe(false);
        last.set(key, s.variant);
        checked++;
      }
      expect(checked).toBeGreaterThan(100);
    }
  });

  it("each man does his own business between the game's actions: Sal his cigar, Donnie his fidgeting, Vince his cuffs", () => {
    for (const night of all()) {
      for (const man of MEN) {
        const business = night.started.filter((s) => s.man === man && s.kind === "business");
        expect(business.length, `${man} in night ${night.seed}`).toBeGreaterThan(10);
        const names = new Set(business.map((s) => s.action));
        for (const b of CHARACTERS[man].business) expect(ACTIONS[b.action], b.action).toBeDefined();
        expect(names.size).toBeGreaterThanOrEqual(2);
      }
      expect(night.started.some((s) => s.man === "Sal" && s.action === "puff his cigar")).toBe(true);
      expect(night.started.some((s) => s.action === "sip")).toBe(true);
    }
  });

  it("a line whose act is an action of the table (laughing, leaning in, a small nod) has the man do it on the step read: the step he begins the line on; for a laugh whose line is a row of the table of beats, the first step at or after the line's first tick + the row's startAt", () => {
    const lines = JSON.parse(readFileSync(join(__dirname, "..", "script", "lines.json"), "utf8")) as { id: string; speaker: string; kind: string; text: string | null; detail: string | null }[];
    const byId = new Map(lines.map((l) => [l.id, l]));
    for (const man of MEN) {
      const acts = CHARACTERS[man].flags.acts;
      expect(Object.keys(acts).length).toBeGreaterThan(0);
      for (const [lineId, act] of Object.entries(acts)) {
        // The line is his, the script gives it something to do, and the action is one of the table.
        // What the script gives it to do: a row of kind line carries it in `detail`; a row of kind cue has no words
        // and carries it in `text` (the lead's B4018 (2), Dec 8, 2026: "for a row of kind cue its text is what the
        // script gives it to do"). No act of the three men is a cue since the lead's B4063 (D2.r04, a breath, has no
        // act); the reading stays for one that comes.
        const row = byId.get(lineId);
        expect(row?.speaker, lineId).toBe(man);
        expect(row?.kind === "cue" ? row.text : row?.detail, lineId).toBeTruthy();
        expect(ACTIONS[act.action], act.action).toBeDefined();
        expect(ACTIONS[act.action].kind).not.toBe("game");
      }
    }
    const begun = all().flatMap((n) => n.acts.map((x) => ({ ...x, seed: n.seed })));
    expect(begun.length).toBeGreaterThanOrEqual(6);
    // He does it unless the game has him at something on that very step (the lead's B2113 (5), Dec 6, 2026): an
    // act not done on the line's first step is allowed only when his state holds an action of the game there, and
    // the row names it. No allowance by number: an act not done with no such thing is a fault, 0 of them.
    // The nights are this file's own (playMenNight, silent lengths: no list of the sound is read here).
    // The guard of B4027 (1): an act whose step never came inside its line is a fault of its own, 0 of them.
    expect(begun.filter((x) => !x.found).map((x) => `seed ${x.seed}, tick ${x.tick}, ${x.man}, line ${x.lineId}, act "${x.action}": the line was over before the step it is read on`)).toEqual([]);
    const missed = begun.filter((x) => !x.done);
    for (const x of missed) console.log(`ACT NOT DONE seed ${x.seed}, tick ${x.tick}, ${x.man}, line ${x.lineId}, act "${x.action}": the game has him at ${x.gameHas ?? "NOTHING"}`);
    for (const x of begun.filter((y) => y.waited > 0)) console.log(`ACT READ ON ITS ROW'S STEP seed ${x.seed}, ${x.man}, line ${x.lineId}, act "${x.action}": read on tick ${x.tick}, ${x.waited} ticks after the step the line was first seen on; done ${x.done}`);
    console.log(`MEASURED (seeds ${SEEDS.join(", ")}, silent lengths): ${begun.length} lines with an act begun, the act done on the step it is read on (the line's first; a laugh on a row of the table of beats, the row's own first step) in ${begun.length - missed.length}, not done in ${missed.length}, of them with no action of the game on that step ${missed.filter((x) => x.gameHas === null).length}.`);
    expect(missed.filter((x) => x.gameHas === null).map((x) => `seed ${x.seed}, tick ${x.tick}, ${x.man}, line ${x.lineId}, act "${x.action}"`)).toEqual([]);
    // And the act is done at all: the row does not pass on nights where no act was ever done.
    expect(begun.length - missed.length).toBeGreaterThan(0);
  });

  it("the men look at the player more when his hand moves than when he sits still", () => {
    // Counted in two ways since the lead's B1512 (3), B1524 (3) (Dec 6, 2026): while a man's own row sounds his
    // look is on the one the row is said to, and a moving hand does not take it (src/scenes/men/saidto.ts). The
    // moving hand's pull is the wander's, so the 1.3 is asked of the steps outside his own rows; over all steps
    // the moving hand must still give more looks than the still one. MEASURED on this seed, looks at the seat
    // on puppet steps in 40 s, still / moving: before that rule 569 / 867 over all steps (302 / 530 outside
    // his own rows); with it 572 / 739 over all steps (261 / 428 outside his own rows).
    const watch = (moving: boolean): { all: number; free: number } => {
      const looks = { all: 0, free: 0 };
      playMenNight({
        seed: config.seed,
        maxTicks: 40 * clock.tickHz,
        each: (world) => {
          // The hand the men will see on the next tick: a slow circle over the player's side of the felt.
          if (moving) {
            const a = (world.tick / clock.tickHz) * 2;
            (world as World).hands.right.wrist.p = [0.2 + 0.15 * Math.cos(a), config.seat.tableHeightM + 0.15, 0.4 + 0.1 * Math.sin(a)];
          }
          if (world.tick % K === 0) for (const man of MEN) if (world.men[man].lookAt === "You") {
            looks.all++;
            if (world.men[man].lineId === null) looks.free++;
          }
        },
      });
      return looks;
    };
    const still = watch(false);
    const moving = watch(true);
    console.log(`MEASURED looks at the seat on puppet steps in 40 s, the hand still / moving: ${still.all} / ${moving.all} over all steps, ${still.free} / ${moving.free} outside his own rows`);
    expect(moving.free).toBeGreaterThan(still.free * 1.3);
    expect(moving.all).toBeGreaterThan(still.all);
    // And the same moving hand gives the same count again.
    expect(watch(true)).toEqual(moving);
  });

  it("a man's mouth opens while he says a line and is shut when he has none", () => {
    for (const night of all()) {
      for (const man of MEN) {
        const spoke = night.spoke[man];
        expect(spoke.lines, `${man} in night ${night.seed}`).toBeGreaterThan(5);
        // A line too short to have a step between its first and its last is the one kind that may not open it.
        expect(spoke.opened / spoke.lines).toBeGreaterThan(0.9);
        expect(spoke.openAfter).toBe(0);
      }
    }
  });

  it("what the other folders read of the men holds on every sampled step", () => {
    for (const night of all()) expect(night.apiProblems.slice(0, 5)).toEqual([]);
  });

  it("the hand that holds a man's fan stays under the table helper's hold point through his business and his reactions", () => {
    for (const night of all()) {
      expect(night.fanFarthest).toBeGreaterThan(0);
      expect(night.fanFarthest).toBeLessThan(FAN.pivotM + 0.05);
    }
  });

  it("put into the engine's own list of systems in place of the stand-in men, they do not move one happening of a night by a tick", () => {
    // In the engine the game's mayMove also asks world.men.<man>.busyUntil (src/game/system.ts): a step of a
    // man's, and a step of the dealer's, waits while he is in the middle of an action of the game. The men's
    // actions fit inside the game's pace, so nothing ever waits on them: the night is the stand-ins' night.
    const play = (seed: number, real: boolean) => {
      const set = makeSystems();
      // New systems each time: the engine wants each name once.
      const systems = real ? [...set.systems.filter((x) => x.slot !== "men"), ...menSystems()] : set.systems;
      const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems, autoplay: true });
      const night = () => set.game.night()!;
      for (let n = 0; n < 400 && !night().over; n++) engine.step(500);
      return { events: night().events.map((e) => `${e.tick} ${e.kind}`), over: night().over, men: JSON.stringify(engine.world.men) };
    };
    for (const seed of SEEDS) {
      const standIns = play(seed, false);
      const men = play(seed, true);
      expect(standIns.over).toBe(true);
      expect(men.over).toBe(true);
      expect(men.events.length).toBeGreaterThan(500);
      const first = men.events.findIndex((e, i) => e !== standIns.events[i]);
      expect(first === -1 ? "the same night" : `seed ${seed}: ${standIns.events[first]} became ${men.events[first]}`).toBe("the same night");
      expect(men.events.length).toBe(standIns.events.length);
      // And twice the same.
      if (seed === config.seed) expect(play(seed, true).men).toBe(men.men);
    }
    // A man whose places are not written (the cheap step, for a night nobody draws) is the same man in everything else.
    const texts = (places: boolean): string[] => {
      const out: string[] = [];
      playMenNight({ seed: 3, maxTicks: 12000, places, each: (w) => void (w.tick % 600 === 0 && out.push(JSON.stringify(MEN.map((m) => ({ ...w.men[m], head: 0, mouth: 0, handL: 0, handR: 0 }))))) });
      return out;
    };
    const cheap = texts(false);
    expect(cheap.length).toBe(20);
    expect(cheap).toEqual(texts(true));
  }, 400000);

  it("each man's mouth at rest is given by the sound's source names, inside his head box, on his side of the table", () => {
    const mouths = mouthsAtRest();
    expect(Object.keys(mouths).sort()).toEqual(MEN.map((m) => `${m}.mouth`).sort());
    for (const man of MEN) {
      const p = mouths[`${man}.mouth`];
      const seat = frameOf(man).seat;
      expect(Math.hypot(p[0] - seat[0], p[2] - seat[2])).toBeLessThan(0.35);
      expect(p[1]).toBeGreaterThan(config.seat.tableHeightM + 0.25);
      expect(p[1]).toBeLessThan(config.seat.eyeHeightM + 0.3);
    }
  });
});
