// THE TABLE'S GLASS THROUGH EACH MAN'S SIPS IN PLAYED NIGHTS (the lead's rulings B688 3 and B708 4, Dec 5, 2026).
//   npm run men:glassnight                      three whole nights (seeds 2, 5, 9) on the rough tier: prints the measures
//   npm run men:glassnight -- --check           the same, and ends with 1 where a bar below is not met
//   npm run men:glassnight -- --seeds 2 --man Donnie --tier film --list 40
// `npm run men:holds` measures a sip on the bare clip in an empty world. This walks whole nights (`night.first`, the
// made-up player playing the player's moves) tick by tick with the three built men and the table drawn as the
// game draws them (each man by his scene's own builder from his body file of the tier, no head joined; the
// table's `carryGlass`), and reads at every tick the table's glass of each man (the row `glass.<man>` of the
// instanced mesh `every glass`) and the hold of the hand that lifts it, as drawn (Sal: `body.holds.L`; Vince,
// Donnie: the hand named in built/glass.json). No browser and nothing rendered.
//
// WHAT IS MEASURED
//   - THE JUMP at a pick-up (the first tick the glass is off its place) and at a set-down (the first tick it is
//     back): how far the glass is, in that one tick, from where it would be had it gone on stiff in the hold
//     from the tick before (mm, and degrees of turn). 0 = the glass leaves and comes home with the hand.
//   - A CUT: a set-down that is not the sip's own (the game's action is no longer that sip, or the man's step is
//     before the row's `back`). The glass's own move in that tick, against the largest move of the glass in one
//     tick of a whole sip of that man in this run (the fastest tick of a whole sip): its pick-up's tick, the
//     ticks it is carried, and its set-down's tick. Until the lead's B772 (Dec 5, 2026) the pick-up's and the
//     set-down's ticks were left out, and the bar asked of a cut what no whole sip does: on a local merge with
//     Sal's 5f4c65b4 a whole sip of his moved the glass 216.2 mm in its pick-up's tick (the hold itself 206.5 mm
//     in that one drawn step of his clip) and 215.5 mm at the most in the ticks between, and a cut at that same
//     step, going home by it, moved it the same 216.2 mm and was counted faster than a whole sip.
//   - For every sip that lifts the glass: the tilt of the glass (its axis from upright) at the step the tool
//     found the rim nearest the lips (`rimToLipsStep` of holds.measured.json; Sal has none) and at the most; the
//     ticks at which the whiskey's level top would stand over the rim's lowest point (`crossesRim`, level.ts;
//     a tick past a quarter turn, where nothing is left in the glass, counts), and by how much at the most.
//   - THE FAN'S FACES AGAINST THE SEAT (B505: the table's cards are the game's cards, with their faces): at every
//     tick a card of the man's fan stands in his left hand (its middle within FAN_IN_HAND_M of `body.holds.L`),
//     whether its face is turned to the side of the seat's eye place (SEAT_EYE, the place the proofs are drawn
//     from), and how far from edge-on at the most (0 = seen on its edge, 90 = seen square on). And for every card
//     of a man that the game has not turned face up (`data.faceUp`; in his fan, in his row, on its way), drawn by
//     the table: the angle between its face's normal and the line from the card to each tested place of the
//     box the player's eye may be in (SEAT_HEAD_BOX, holds.ts; the lead's B737: the eye place, the eight
//     corners, the middle of the forward face).
//   - The time of the four draws (the three men and the table) at the first 300 ticks of the first seed at
//     which the game has a card in Vince's fan and in Donnie's, and the mean over every tick of that night (node,
//     no renderer: the scenes' own work only).
//
// THE BARS OF --check (B708 4)
//   1. no pick-up and no set-down (a cut's too) with a jump of JUMP_MM or more, or of JUMP_DEG or more;
//   2. no cut whose tick moves the glass farther than the fastest tick of a whole sip of that man (with no whole
//      sip of his in the run there is nothing to measure against, and a cut does not pass);
//   3. no card of a man that the game has not turned face up with its face's normal within FACE_DEG of the line
//      to any tested place of SEAT_HEAD_BOX (the lead's rule B723: before the showdown no card of a man may be
//      readable from the seat, nor from any place the player's head can reach in the seat's box);
//   4. no such card with its face turned to the seat's eye place at all (under FACE_BACK_DEG to it), nor to any
//      other tested place of the box (the lead's B772).
//   5. a carried glass moves at most CARRY_TICK_MM and turns at most CARRY_TICK_DEG in one tick, in a cut and in a
//      whole sip alike, for each of the three men (the lead's B1326 (2)): every tick from the pick-up's to the
//      set-down's, the cut's own tick with them.
//   With --until T each night is walked only to its tick T (a part of a night, for a row run in a minute: the
//      counts are then of that part and are said so).
//   With --reach: at rest no pad more than REACH_INSIDE_MM inside ANY money on the felt, a pile of stacks, a bill
//      or a roll (the lead's B1315 (4), which widened it from a pile of stacks; the stacks' count is still said).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import { readTheList, silentLengths } from "../../sound/testing/listread";
import { clockNumbers, config } from "../../core/config";
import { markStandIn } from "../../core/parts";
import { createRandom } from "../../core/random";
import type { Ctx, FrameInfo, Stage, World } from "../../core/world";
import { builtDonnie, builtDonnieState } from "../donnie/built";
import donnieGlass from "../donnie/built/glass.json";
import { joinDonnie } from "../donnie/built/man";
import { DONNIE } from "../donnie/character";
import { builtSal, builtState as builtSalState } from "../sal/built";
import salGlass from "../sal/built/glass.json";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../sal/built/testing";
import { SAL } from "../sal/character";
import { system as tableSystem } from "../table";
import { kindOf } from "../table/kinds";
import { TABLE } from "../table/layout";
import { builtState as builtVinceState, builtVince } from "../vince/built";
import vinceGlass from "../vince/built/glass.json";
import { joinVince } from "../vince/built/man";
import { VINCE } from "../vince/character";
import type { Head } from "../../faces/head";
import { FACE_AWAY_DEGREES, FACE_BACK_DEGREES, faceToSeat, SEAT_HEAD_BOX, SEAT_HEAD_PLACES } from "./holds";
import { LIPS_BY_ROLL, type Lips, type LipShapes, lipsReaderOf, throughLipsMm } from "./holds.tool";
import { watchShown } from "./shownheld.tool";

export const JUMP_MM = 5;
export const JUMP_DEG = 1;
export const FACE_DEG = FACE_AWAY_DEGREES;
export const FACE_BACK_DEG = FACE_BACK_DEGREES;
/** A card of a fan that stands in the hand has its middle this near the man's left hold, at the most (as tests/join.oneglass.test.ts). */
const FAN_IN_HAND_M = 0.15;
/** The seat's eye place, as the proofs are drawn from it (pipeline/look/bench/men_glass_holds/). */
const SEAT_EYE = new THREE.Vector3(...SEAT_HEAD_BOX.eye);

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Tier = "rough" | "film";

const flag = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : fallback;
};
const check = process.argv.includes("--check");
const tier = flag("tier", "rough") as Tier;
const seeds = flag("seeds", "2,5,9").split(",").map(Number);
const only = flag("man", "");
const listMost = Number(flag("list", "12"));
/** With --until T each night is walked only to its tick T. */
const untilTick = Number(flag("until", "Infinity"));
if (Number.isNaN(untilTick) || untilTick <= 0) throw new Error("--until is a tick, as 12300");
/** --reach: also measure the pads of each man's hands against the money the table draws (the lead's B840, 2). */
const reach = process.argv.includes("--reach");
/**
 * --lines list: the sound's list is read before the nights (src/sound/testing/listread.ts), so every line with a voice
 * file lasts its file's length: THE PAGE'S NIGHT, tick for tick (the page reads the list before a night). Left out, or
 * --lines silent: Node's night, every line its silent length. They are two nights of one seed with other ticks (MEASURED
 * Dec 5, 2026, seed 9: they part at tick 524, where Sal's own line cuts his first sip, 548 on the page); a tick this
 * tool names can be drawn by the page only from a run with --lines list. Every run prints which it walked.
 */
const linesBy = flag("lines", "silent");
/**
 * --hands-glass: also measure every point of each man's hands against every glass the table draws (the lead's B1104 (2)):
 * a measuring tool, NO BAR. The mark a count is taken at is HANDS_GLASS_MM.
 */
const handsGlass = process.argv.includes("--hands-glass");
/** The night's time (the lead's B1344 (1), B1360 (3)). --arms-off: the forearm's and the cuff's rows are not read (a run for the time only, no bar's row). --skin-each: a part's points are skinned again for every glass, as before B1360 (3); without it they are skinned once a tick and used for every glass (the same numbers, by a run of both ways). */
const armsOff = process.argv.includes("--arms-off");
const skinEach = process.argv.includes("--skin-each");
export const HANDS_GLASS_MM = 2;
/**
 * --wrists: how far each man's wrist (the bone hand_L, hand_R as drawn, in the room) goes in one tick over the nights
 * (the lead's B1051 (3), B1414 (1)): a measuring row, NO BAR of the tool's (the bar is this count against another
 * tree's). A tick over WRIST_STEP_MM is told apart: inside a performance (the same name as the tick before) or at a
 * cut (another name than the tick before).
 */
const wrists = process.argv.includes("--wrists");
export const WRIST_STEP_MM = 60;
interface WristFar { mm: number; seed: number; tick: number; name: string; step: number; cut: boolean }
interface WristRow { ticks: number; over: number; overCut: number; far: WristFar | null; by: Map<string, { over: number; overCut: number; far: WristFar }> }
const wristRows = new Map<string, WristRow>();
const wristMissing: string[] = [];
/** The glass in the tick of a cut (the lead's B1044): printed against these, no bar of the tool's. */
const CUT_TICK_MM = 60;
const CUT_TICK_DEG = 15;
/** The lead's B1326 (2): a carried glass moves at most this far and turns at most this much in one tick, in a cut and in a whole sip alike; the three men. */
const CARRY_TICK_MM = 60;
const CARRY_TICK_DEG = 10;
/** The lead's ruling B1161 (3): at a cut no hand that holds a thing is more than this from that thing's hold in the next tick (mm). */
const CUT_HAND_MM = 60;
const HANDS_GLASS_NEAR_M = 0.25;
/** The forearm and the cuff (the lead's B1328 (3)) are read where the hand's hold is within this of the glass's middle: a forearm's length more than the hand's. */
const HANDS_GLASS_ARM_NEAR_M = 0.55;
/** A hand, or that side's forearm and cuff: the two are counted apart. */
type HgPart = "L" | "R" | "L ARM" | "R ARM";
const HG_PARTS: readonly HgPart[] = armsOff ? ["L", "R"] : ["L", "R", "L ARM", "R ARM"];
const HG_ARM = " FOREARM AND CUFF";
if (linesBy !== "list" && linesBy !== "silent") throw new Error("--lines is list or silent");
/** The bar the lead proposes (B840, 2): no pad more than this far inside a stack, a bill or a roll. */
export const REACH_INSIDE_MM = 2;
/** The lead's ruling B892: at a sip's lips' step the level top stands within this of the rim's lowest point, never over it (mm). */
export const LIPS_UNDER_MM = 2;
/** A man at rest: the performances whose name holds this (B892: at rest no pad over 2 mm inside a stack). */
const REST_NAME = ".idle-at-the-table.";
/** A hand is read as still in a tick when its hold is under this far from where it was at the tick read before it (at the most 8 ticks back). No bar: it only narrows where the resting pads are printed to be. */
const STILL_MM = 0.5;
/** A box [least x, most x, least z, most z, least height, most height] widened to hold another. */
const widen = (b: number[] | null, w: number[]): number[] => (b ? [Math.min(b[0]!, w[0]!), Math.max(b[1]!, w[1]!), Math.min(b[2]!, w[2]!), Math.max(b[3]!, w[3]!), Math.min(b[4]!, w[4]!), Math.max(b[5]!, w[5]!)] : [...w]);
/** The money the table draws, by its meshes' names (`kindShape`, src/scenes/table/draw.ts). */
const MONEY = ["every stack", "every bill", "every roll"] as const;
/** A hand is measured at the ticks one of the money's rows stands this near its hold, at the most. */
const REACH_NEAR_M = 0.25;
if (tier !== "rough" && tier !== "film") throw new Error(`--tier is rough or film, not ${tier}`);
if (seeds.some((s) => !Number.isFinite(s))) throw new Error("--seeds is a list of numbers, as 2,5,9");
if (only && !MEN.includes(only as Man)) throw new Error(`--man is one of ${MEN.join(", ")}`);
const men: readonly Man[] = only ? [only as Man] : MEN;

interface Row {
  grab: number;
  back: number;
  /** The step at which the tool found the rim nearest the lips; null where it is not measured. */
  lips: number | null;
}
const measuredFile = join(here, "holds.measured.json");
const measured = existsSync(measuredFile) ? (JSON.parse(readFileSync(measuredFile, "utf8")) as Record<string, Record<string, Record<string, { rimToLipsStep?: number }>>>) : {};
const GLASS: Record<Man, { hand: "L" | "R"; performances: Record<string, { grab: number; back: number; steps: number }> }> = {
  Sal: { hand: "L", performances: salGlass.performances },
  Vince: { hand: vinceGlass.hand as "L" | "R", performances: vinceGlass.performances },
  Donnie: { hand: donnieGlass.hand as "L" | "R", performances: donnieGlass.performances },
};
const rowFor = (m: Man, name: string): Row | null => {
  const r = GLASS[m].performances[name];
  if (!r) return null;
  const lips = measured[m]?.[tier]?.[name]?.rimToLipsStep;
  return { grab: r.grab, back: r.back, lips: typeof lips === "number" ? lips : null };
};

interface Held {
  drawAt(world: never, tick: number): { now: { name: string; step: number; as?: string } };
  body: { holds: Record<string, THREE.Object3D> };
}

/** The three built men and the table, built into one root as the page builds them on this tier. */
const sceneOf = async (): Promise<{ root: THREE.Group; draw(world: Readonly<World>, tick: number, seed: number): void; man: Record<Man, Held>; dispose(): void }> => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  // `site`: the builders ask the page for it (import.meta.env) where it is left out; every file here is read from disk by `load`.
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const body = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.${tier}.glb`);
  const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
  const vince = await builtVince({
    site: "/",
    standIn: noStandIn,
    load: async () => {
      const b = await parseGlb(body("vince"));
      return joinVince({ config, body: b.scene, animations: b.animations, tier });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    site: "/",
    standIn: noStandIn,
    load: async () => {
      const b = await parseGlb(body("donnie"));
      return joinDonnie({ config, body: b.scene, animations: b.animations });
    },
  })(DONNIE, stage, ctx);
  const drawn = [builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn];
  if (drawn.some((d) => d !== "built")) throw new Error(`the three men are not all built on ${tier}: ${drawn.join(", ")}`);
  await tableSystem.build!(stage, ctx);
  const frame = (tick: number, seed: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false });
  return {
    root,
    man: { Sal: builtSalState().man as unknown as Held, Vince: builtVinceState().man as unknown as Held, Donnie: builtDonnieState().man as unknown as Held },
    draw(world, tick, seed) {
      const f = frame(tick, seed);
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world as World, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

/**
 * The tick of a sip at which the glass's rim stood nearest the point between the man's lips, read in the night at
 * every tick the glass is carried (the lead's B1006 (1)): for a man whose file names no lips' step (Sal). `mm`: the
 * rim's circle to that point, as `rimToLipsLeastMm` of holds.tool.ts; `throughMm`: the rim's farthest point through
 * the lips (over 0: through; under 0: in front; null: no rim point within the lips' width and height).
 */
interface SipNear { mm: number; throughMm: number | null; tick: number; step: number; tilt: number; gapMm: number | null; none: boolean; fill: number; lowMm: number }
/** The tick of a sip at which the rim's LOWEST point stood nearest the point between his lips (the lead's B1290 (3); as `rimLowestToLipsMm` of holds.tool.ts). */
interface SipLow { mm: number; tick: number; step: number; tilt: number }
interface Sip {
  /** Where the rim stood nearest the lips in this sip; null where no reader of his lips was made or the glass was not carried. */
  near: SipNear | null;
  /** Where the rim's lowest point stood nearest the lips in this sip; null as `near`. */
  low: SipLow | null;
  name: string;
  since: number;
  lifted: boolean;
  tiltMost: number;
  tiltAtLips: number | null;
  /** The night's seed, and the first tick of this sip drawn at the lips' step (null where it does not reach it): the tick a picture of the sip's top is drawn at. */
  seed: number;
  lipsTick: number | null;
  /** Ticks at which the level top with all of the fill would stand over the rim's lowest point, and by how much at the most (mm). */
  cross: number;
  overMm: number;
  /** The largest move of the glass in one tick while it was carried in that tick and the one before (mm). */
  fastest: number;
  end: "" | "whole" | "cut" | "ended";
  /** At the lips' step: how far the level top with all of the fill stands under the rim's lowest point (mm; under 0 it stands over it); null where no level was read. */
  gapAtLips: number | null;
  /** At the lips' step nothing of the whiskey is drawn (the glass is past a quarter turn). */
  noneAtLips: boolean;
  /** The glass's `data.fill` when the sip began, at the lips' step, and when the glass was set down. */
  fillBegun: number;
  fillAtLips: number | null;
  fillDown: number | null;
}
interface Leave {
  seed: number;
  tick: number;
  name: string;
  step: number;
  grab: number | null;
  mm: number;
  deg: number;
  glassMm: number;
  /** The glass's own turn in that tick, degrees. */
  glassDeg: number;
  holdMm: number;
  /** The hand's hold from the thing's hold (the hold as the glass carried it on from the tick before, stiff on the glass), mm. */
  gripMm: number;
}
interface Back extends Leave {
  back: number | null;
  cut: boolean;
}
interface PerMan {
  /** Ticks with a card of his fan in his left hand; of them, ticks with a card's face turned to the seat's side; the most off edge-on (degrees) and where. */
  fanTicks: number;
  faceTicks: number;
  faceMost: number;
  faceMostAt: string;
  /** Ticks with a card of his, not turned face up by the game, whose face's normal is within FACE_DEG of the line to a tested place of the seat's box; the least angle and where. */
  nearTicks: number;
  /** Ticks with such a card's face under FACE_BACK_DEG to the seat's eye place itself; to any tested place. */
  eyeTicks: number;
  backTicks: number;
  nearLeast: number;
  nearLeastAt: string;
  /** The least way, in metres, from the seat's eye place to the plane of such a card (the eye is behind the plane; past it the face is in front of the eye), and where. */
  planeLeast: number;
  planeLeastAt: string;
  begun: number;
  sips: Sip[];
  leave: Leave[];
  back: Back[];
}

const range = (a: readonly number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "none");
const median = (a: readonly number[]): number => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] : NaN);

const linesRead = linesBy === "list" ? await readTheList() : silentLengths();
console.log(`the nights' lines: ${linesRead.said}`);
const scene = await sceneOf();
const all = Object.fromEntries(MEN.map((m) => [m, { fanTicks: 0, faceTicks: 0, faceMost: 0, faceMostAt: "", nearTicks: 0, eyeTicks: 0, backTicks: 0, nearLeast: 180, nearLeastAt: "", planeLeast: Infinity, planeLeastAt: "", begun: 0, sips: [], leave: [], back: [] } as PerMan])) as Record<Man, PerMan>;
const times: number[] = [];
let nightMs = 0;
let nightTicks = 0;
const failures: string[] = [];
/** The carried glass in one tick (B1326 (2)): the ticks read, those over each bar, and where it moved the farthest and turned the most. */
const carryOut = Object.fromEntries(MEN.map((m) => [m, { ticks: 0, overMm: 0, overDeg: 0, far: null as Leave | null, turned: null as Leave | null }])) as Record<Man, { ticks: number; overMm: number; overDeg: number; far: Leave | null; turned: Leave | null }>;
interface ReachWorst { mm: number; oneMm: number; pileTopOverFeltMm: number; finger: string; tick: number; seed: number; step: number; thing: string; where: string; owner: string | null; asleep: boolean; moved: number; padOverFeltMm: number; thingMiddleOverFeltMm: number; thingAt: number[]; action: string }
/** One place a hand rests in: the still hold within PLACE_MM of where that place was first seen; its ticks, those with a pad more than REACH_INSIDE_MM inside a pile of stacks, the pads' box, the hold where first seen. */
interface RestPlace { ticks: number; overStack: number; box: number[] | null; hold: [number, number, number] }
const PLACE_MM = 20;
const restPlaces = new Map<string, RestPlace[]>();
/** The same for the ticks at rest in which the hold moves (the lead's B954 (2)): where a pad passes. */
const movePlaces = new Map<string, RestPlace[]>();
/** A run of ticks at rest with the hold moving: from one move of STILL_MM or more to the last with no more than RUN_GAP ticks between two moves (rough bodies are posed anew every fourth tick). `ticks` is its whole length, `moves` the ticks that moved. */
const RUN_GAP = 8;
interface MoveRun { seed: number; first: number; last: number; ticks: number; moves: number; pathMm: number; sinceAction: number; names: Set<string>; actions: Set<string>; before: string }
const moveRunOpen = new Map<string, MoveRun>();
const moveRuns = new Map<string, { count: number; ticks: number; longest: MoveRun[]; doing: Map<string, number> }>();
/** What a man was doing before the action he is doing, and whether that was cut (the world's `before` and `cutOf`). */
const beforeOf = (s: { before: { action: string; variant: number; since: number } | null; cut: boolean; cutOf: { action: string; variant: number; since: number } | null; actionSince: number }): string => {
  const b = s.cut && s.cutOf ? s.cutOf : s.before;
  if (!b) return "nothing (his first start)";
  return `"${b.action}" variant ${b.variant} begun at tick ${b.since}, ${s.cut ? `CUT ${s.actionSince - b.since} ticks in` : `left ${s.actionSince - b.since} ticks in, not marked a cut`}`;
};
/** --hands-glass: a hand against a glass, over the nights. `ticks`: the hand's hold within HANDS_GLASS_NEAR_M of the glass's middle. */
/**
 * One read of a hand against a glass at a tick. `mm`: the deepest point inside the rules' glass (a bar: the hollow
 * counted as inside), with its bone and where it is in the glass (from the middle line, under the rim's plane, over
 * the bottom) and whether that is in the HOLLOW of the glass as the page draws it, or OUTSIDE its drawn wall (the
 * drawn glass narrows to its foot, the bar does not). `hollowOver`, `glassOver`, `outsideOver`: the hand's points
 * more than HANDS_GLASS_MM inside the bar that are in the hollow, in the glass itself (its wall or its bottom) and
 * outside the drawn wall; `glassMm`: of those in the glass itself, the farthest from the nearest side of the wall
 * or bottom it is in. `bones`: the points more than HANDS_GLASS_MM inside the bar, by bone.
 */
interface HandGlassRead { mm: number; bone: string; radMm: number; underRimMm: number; overBottomMm: number; hollow: boolean; outside: boolean; hollowOver: number; glassOver: number; outsideOver: number; glassMm: number; glassBone: string; ownWall: number; ownHollow: number; ownMm: number; ownBone: string; ownHollowDeepest: boolean; bones: Map<string, { points: number; mm: number }> }
interface HandGlassAt { read: HandGlassRead; seed: number; tick: number; name: string; step: number; action: string; glass: GlassThere }
/** Where the glass's middle stands at a tick as the page draws it, and whether it is drawn (the lead's B1304 (1)). */
interface GlassThere { middle: [number, number, number]; fromUprightDeg: number; drawn: boolean; standing: boolean }
/** `overHollow`, `overGlass`: the ticks with a point more than HANDS_GLASS_MM inside that is in the hollow, and in the glass itself. */
/** `own`, `ownWall`, `ownHollow`: the ticks with a point more than HANDS_GLASS_MM inside the glass as the page draws it (its own outer surface and its rim's plane), in its wall or bottom, in its hollow (the bar of B1161 (2)). */
interface HandGlassRow { ticks: number; inside: number; over: number; overHollow: number; overGlass: number; overOutsideOnly: number; own: number; ownWall: number; ownHollow: number; worst: HandGlassAt | null; worstGlass: HandGlassAt | null; worstOwn: HandGlassAt | null }
/**
 * THE GLASS AS THE PAGE DRAWS IT: the mesh `table.thing.whiskey-glass` of public/models/table/table_props.<tier>.glb
 * (the table's draw clones that mesh's own points for `every glass` in a browser; with no browser it makes a plain
 * bar, which is what a night walked here draws, so the hollow is read from the file). Its rings by height: the
 * outer wall the farthest point of a ring from the middle line, the hollow's floor the highest ring with a point
 * on the middle line that is over 2 mm under the rim, the wall's inner side the nearest point of each ring over
 * that floor. Between rings the wall runs straight.
 */
interface DrawnGlass { file: string; points: number; bounds: string; floor: number; outer: [number, number][]; inner: [number, number][] }
const drawnGlassOf = async (): Promise<DrawnGlass> => {
  const file = join(repo, "public", "models", "table", `table_props.${tier}.glb`);
  const glb = await parseGlb(file);
  let mesh: THREE.Mesh | null = null;
  glb.scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && o.name.replace(/\./g, "") === "tablethingwhiskey-glass") mesh = o as THREE.Mesh;
  });
  if (!mesh) throw new Error(`${file} holds no mesh named table.thing.whiskey-glass`);
  const at = (mesh as THREE.Mesh).geometry.attributes.position!;
  const bb = new THREE.Box3().setFromBufferAttribute(at as THREE.BufferAttribute);
  const rings = new Map<number, { y: number; least: number; most: number }>();
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i);
    const rad = Math.hypot(at.getX(i), at.getZ(i));
    const k = Math.round(y * 10000);
    const r = rings.get(k);
    if (!r) rings.set(k, { y, least: rad, most: rad });
    else {
      r.least = Math.min(r.least, rad);
      r.most = Math.max(r.most, rad);
    }
  }
  const all = [...rings.values()].sort((a, b) => a.y - b.y);
  let floor = bb.min.y;
  for (const r of all) if (r.least < 0.001 && r.y < bb.max.y - 0.002) floor = Math.max(floor, r.y);
  const mm = (v: number): string => (v * 1000).toFixed(1);
  return {
    file: relative(repo, file),
    points: at.count,
    bounds: `x ${mm(bb.min.x)} to ${mm(bb.max.x)}, y ${mm(bb.min.y)} to ${mm(bb.max.y)}, z ${mm(bb.min.z)} to ${mm(bb.max.z)} mm`,
    floor,
    outer: wallOf(all.map((r) => [r.y, r.most]), 1),
    inner: wallOf(all.filter((r) => r.y > floor + 0.0005).map((r) => [r.y, r.least]), -1),
  };
};
/**
 * A wall from the rings: a ring that holds points of the other wall only (the inner side's ring read for the outer
 * wall, or the outer's for the inner) stands over half a mm to the other wall's side of the straight line between
 * its neighbours and is left out (`side` 1: the outer wall, a ring nearer the middle line than that line; -1: the
 * inner side, a ring farther). The end rings stay.
 */
function wallOf(rings: [number, number][], side: 1 | -1): [number, number][] {
  const wall = rings.slice();
  for (let again = true; again; ) {
    again = false;
    for (let i = 1; i + 1 < wall.length; i++) {
      const [y0, r0] = wall[i - 1]!;
      const [y, r] = wall[i]!;
      const [y1, r1] = wall[i + 1]!;
      const line = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
      if ((line - r) * side > 0.0005) {
        wall.splice(i, 1);
        again = true;
        break;
      }
    }
  }
  return wall;
}
/** A wall's distance from the middle line at a height, straight between its rings, the end rings' beyond them. */
const wallAt = (wall: [number, number][], y: number): number => {
  if (wall.length === 0) return 0;
  if (y <= wall[0]![0]) return wall[0]![1];
  for (let i = 1; i < wall.length; i++) {
    const [y1, r1] = wall[i]!;
    if (y <= y1) {
      const [y0, r0] = wall[i - 1]!;
      return y1 - y0 < 1e-9 ? r1 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
    }
  }
  return wall[wall.length - 1]![1];
};
const hgRows = new Map<string, HandGlassRow>();
const hgPoints = new Map<string, { points: number; bones: string[] }>();
const hgDrawn = { said: "" };
const closeRun = (holdKey: string, key: string): void => {
  const run = moveRunOpen.get(holdKey);
  if (!run) return;
  moveRunOpen.delete(holdKey);
  run.ticks = run.last - run.first + 1;
  let all = moveRuns.get(key);
  if (!all) moveRuns.set(key, (all = { count: 0, ticks: 0, longest: [], doing: new Map() }));
  all.count += 1;
  all.ticks += run.ticks;
  all.longest.push(run);
  all.longest.sort((a, b) => b.ticks - a.ticks);
  all.longest.length = Math.min(Math.max(3, listMost), all.longest.length);
};
/** A pad against the table's own solid (the lead's B954 (3)): the table is a drum about the world's middle line, TABLE.radius out, its top the felt to TABLE.feltRadius and the rail's top (TABLE.railRise higher) beyond. */
interface WoodPad { mm: number; x: number; z: number; overFeltMm: number; fromCentreMm: number; finger: string; seed: number; tick: number; name: string; step: number }
interface WoodRow { ticks: number; inWood: number; worst: WoodPad | null; lowest: WoodPad | null; lowOutside: number; drawnIn: number; drawnWorst: DrawnPad | null; drawnUnder: number; drawnOff: number }
const woodRows = new Map<string, WoodRow>();
/** The readers of the lips of the men whose sips name no lips' step (filled where the night is walked). */
const nightLips: Partial<Record<Man, { read: () => Lips; by: string; points: number }>> = {};
/** A pad counts as in the table's solid when it is more than this under the table's top there, inside the outer edge (mm). */
const WOOD_INSIDE_MM = 2;
/**
 * THE TABLE AS DRAWN (the lead's B1006 (2)): public/models/table/table.<tier>.glb, which the table's draw loads with
 * no turn and no shift of its own (STATED by the table's builder: the file's metres are the world's). Its top at a
 * place x, z: the highest point of the meshes `table.felt` and `table.rail` over that place; its underside: the
 * lowest point of those two and of `table.table` there. Read once into a grid of DRAWN_CELL_M cells by laying
 * every triangle of those meshes down on it (a cell takes a triangle whose flat shape holds the cell's middle).
 */
const DRAWN_CELL_M = 0.002;
const DRAWN_HALF_M = 0.8;
interface DrawnTable { n: number; top: Float32Array; low: Float32Array; rail: Uint8Array; file: string; cells: number; railCells: number; feltTop: [number, number]; railTop: [number, number] }
interface DrawnPad extends WoodPad { topOverFeltMm: number; thickMm: number; on: "felt" | "rail" }
const drawnCell = (d: DrawnTable, x: number, z: number): number => {
  const i = Math.floor((x + DRAWN_HALF_M) / DRAWN_CELL_M);
  const k = Math.floor((z + DRAWN_HALF_M) / DRAWN_CELL_M);
  return i < 0 || k < 0 || i >= d.n || k >= d.n ? -1 : k * d.n + i;
};
const drawnTableOf = async (): Promise<DrawnTable> => {
  const file = join(repo, "public", "models", "table", `table.${tier}.glb`);
  const glb = await parseGlb(file);
  glb.scene.updateMatrixWorld(true);
  const n = Math.round((2 * DRAWN_HALF_M) / DRAWN_CELL_M);
  const top = new Float32Array(n * n).fill(-Infinity);
  const low = new Float32Array(n * n).fill(Infinity);
  const rail = new Uint8Array(n * n);
  const partOf = (o: THREE.Object3D | null): "felt" | "rail" | "body" | null => {
    for (let at = o; at; at = at.parent) {
      // The loader strips the dots of a node's name (`table.felt` arrives as `tablefelt`). The exact three names:
      // `table.rail.tape`, `table.side-table`, `table.side-crate`, `table.chairs` and `table.the-line` are not read.
      const name = at.name.replace(/\./g, "");
      if (name === "tablefelt") return "felt";
      if (name === "tablerail") return "rail";
      if (name === "tabletable") return "body";
    }
    return null;
  };
  const found = new Set<string>();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  glb.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const part = partOf(mesh);
    if (!part) return;
    found.add(part);
    const at = mesh.geometry.attributes.position!;
    const index = mesh.geometry.index;
    const count = index ? index.count : at.count;
    for (let t = 0; t + 2 < count; t += 3) {
      a.fromBufferAttribute(at, index ? index.getX(t) : t).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(at, index ? index.getX(t + 1) : t + 1).applyMatrix4(mesh.matrixWorld);
      c.fromBufferAttribute(at, index ? index.getX(t + 2) : t + 2).applyMatrix4(mesh.matrixWorld);
      const det = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z);
      if (Math.abs(det) < 1e-12) continue;
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) + DRAWN_HALF_M) / DRAWN_CELL_M));
      const i1 = Math.min(n - 1, Math.floor((Math.max(a.x, b.x, c.x) + DRAWN_HALF_M) / DRAWN_CELL_M));
      const k0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) + DRAWN_HALF_M) / DRAWN_CELL_M));
      const k1 = Math.min(n - 1, Math.floor((Math.max(a.z, b.z, c.z) + DRAWN_HALF_M) / DRAWN_CELL_M));
      for (let k = k0; k <= k1; k++) {
        const z = (k + 0.5) * DRAWN_CELL_M - DRAWN_HALF_M;
        for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) * DRAWN_CELL_M - DRAWN_HALF_M;
          const wa = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / det;
          const wb = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / det;
          const wc = 1 - wa - wb;
          if (wa < -1e-9 || wb < -1e-9 || wc < -1e-9) continue;
          const y = wa * a.y + wb * b.y + wc * c.y;
          const cell = k * n + i;
          if (y < low[cell]!) low[cell] = y;
          if (part !== "body" && y > top[cell]!) {
            top[cell] = y;
            rail[cell] = part === "rail" ? 1 : 0;
          }
        }
      }
    }
  });
  for (const part of ["felt", "rail", "body"]) if (!found.has(part)) throw new Error(`${file} holds no mesh named table.${part === "body" ? "table" : part}`);
  let cells = 0;
  let railCells = 0;
  const feltTop: [number, number] = [Infinity, -Infinity];
  const railTop: [number, number] = [Infinity, -Infinity];
  for (let cell = 0; cell < n * n; cell++) {
    if (top[cell]! === -Infinity) continue;
    cells += 1;
    const span = rail[cell] ? railTop : feltTop;
    if (rail[cell]) railCells += 1;
    span[0] = Math.min(span[0], top[cell]!);
    span[1] = Math.max(span[1], top[cell]!);
  }
  return { n, top, low, rail, file: `public/models/table/table.${tier}.glb`, cells, railCells, feltTop, railTop };
};
const drawnTable = reach ? await drawnTableOf() : null;
const drawnGlass = handsGlass ? await drawnGlassOf() : null;
interface ReachRow { ticks: number; inside: number; over: number; overStack: number; worst: ReachWorst | null; box: number[] | null; still: number; stillBox: number[] | null }
const reachRowsOut = new Map<string, ReachRow>();
const reachPerfOut = new Map<string, ReachRow>();
/** At rest, by the performance and its step: the ticks with money near, those with a pad more than REACH_INSIDE_MM inside any money, each finger's deepest pad, and at the step's deepest tick the thing, the hold and the tick. */
interface ReachStep { ticks: number; over: number; deep: Record<string, number>; deepest: number; thing: string; hold: number[]; seed: number; tick: number }
const reachStepOut = new Map<string, Map<number, ReachStep>>();
const reachPadsCount: Partial<Record<Man, Record<"L" | "R", number>>> = {};
try {
  const every = scene.root.getObjectByName("every glass") as THREE.InstancedMesh | undefined;
  if (!every) throw new Error("the table drew no mesh named `every glass`");
  const hold = Object.fromEntries(MEN.map((m) => [m, scene.man[m].body.holds[GLASS[m].hand]])) as Record<Man, THREE.Object3D>;
  // THE RIM AGAINST THE LIPS IN THE NIGHT (the lead's B1006 (1)), for a man whose sips name no lips' step in
  // holds.measured.json (Sal: `npm run men:holds` measures Vince and Donnie alone). At every tick his glass is
  // carried in a sip the rim is read against the point between his lips as they are drawn at that tick; the
  // tick it is nearest stands for the lips' step. His lips: by the roll shapes where his head carries them, as
  // for Vince and Donnie; else by the shapes that lift the upper lip and lower the lower one (Sal's rough head).
  const glassKind = kindOf("glass");
  const rimR = glassKind.size[0] / 2;
  const rimH = glassKind.size[1] / 2;
  const rimPts = Array.from({ length: 360 }, (_, k) => new THREE.Vector3(rimR * Math.cos((k * Math.PI) / 180), rimH, rimR * Math.sin((k * Math.PI) / 180)));
  const LIPS_BY_UPDOWN: LipShapes = { upper: ["mouthUpperUpLeft", "mouthUpperUpRight"], lower: ["mouthLowerDownLeft", "mouthLowerDownRight"] };
  for (const m of men) {
    if (Object.keys(GLASS[m].performances).some((name) => rowFor(m, name)?.lips !== null)) continue;
    const head = (scene.man[m] as unknown as { head?: Head | null }).head;
    if (!head) continue;
    const hasRoll = head.skins.some((sk) => sk.at.mouthRollUpper !== undefined && sk.at.mouthRollLower !== undefined);
    const read = lipsReaderOf(head, hasRoll ? LIPS_BY_ROLL : LIPS_BY_UPDOWN);
    scene.root.updateMatrixWorld(true);
    nightLips[m] = { read, by: hasRoll ? "the roll shapes (mouthRollUpper, mouthRollLower)" : "the shapes mouthUpperUpLeft/Right and mouthLowerDownLeft/Right (his head carries no roll shapes)", points: read().points.length };
  }
  const GM = new THREE.Matrix4();
  const GI = new THREE.Matrix4();
  const ONE = new THREE.Vector3(1, 1, 1);
  const mouthV = new THREE.Vector3();
  const rimV = new THREE.Vector3();
  const lowV = new THREE.Vector3();
  const everyCard = scene.root.getObjectByName("every card") as THREE.InstancedMesh | undefined;
  if (!everyCard) throw new Error("the table drew no mesh named `every card`");
  const C = new THREE.Matrix4();
  const cp = new THREE.Vector3();
  const cq = new THREE.Quaternion();
  const face = new THREE.Vector3();
  const toEye = new THREE.Vector3();
  const hl = new THREE.Vector3();
  const G = new THREE.Matrix4();
  const H = new THREE.Matrix4();
  const P = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const q2 = new THREE.Quaternion();
  const p3 = new THREE.Vector3();
  const q3 = new THREE.Quaternion();
  const up = new THREE.Vector3();
  const h1 = new THREE.Vector3();
  const h0 = new THREE.Vector3();
  // THE PADS AGAINST THE MONEY (--reach; B840, 2). A pad: the skin's points that the last bone of a finger carries
  // most of (as `handPointsOf`, holds.tool.ts). The money: every row of the table's meshes of MONEY, as drawn at
  // this tick, a box by its geometry's own bounds (a roll: a round bar along its longest side). How deep: of a
  // point inside, the least way out through a face.
  const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
  type Side = "L" | "R";
  interface Pads { mesh: THREE.SkinnedMesh; verts: Record<(typeof FINGERS)[number], number[]> }
  const padsOf = (m: Man, side: Side): Pads[] => {
    const root = (scene.man[m] as unknown as { root?: THREE.Object3D }).root ?? scene.root.getObjectByName(`${m.toLowerCase()}.built`);
    const out: Pads[] = [];
    root?.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      const index = mesh.geometry.getAttribute("skinIndex");
      const weight = mesh.geometry.getAttribute("skinWeight");
      if (!index || !weight) return;
      const names = mesh.skeleton.bones.map((b) => b.name);
      const verts = { thumb: [], index: [], middle: [], ring: [], little: [] } as Pads["verts"];
      let n = 0;
      for (let i = 0; i < index.count; i++) {
        let most = 0;
        for (let k = 1; k < 4; k++) if (weight.getComponent(i, k) > weight.getComponent(i, most)) most = k;
        const bone = names[index.getComponent(i, most)] ?? "";
        for (const f of FINGERS)
          if ((f === "little" ? new RegExp(`^(little|pinky)_3_${side}$`) : new RegExp(`^${f}_3_${side}$`)).test(bone)) {
            verts[f].push(i);
            n += 1;
          }
      }
      if (n > 0) out.push({ mesh, verts });
    });
    return out;
  };
  const reachPads = reach ? (Object.fromEntries(MEN.map((m) => [m, { L: padsOf(m, "L"), R: padsOf(m, "R") }])) as Record<Man, Record<Side, Pads[]>>) : null;
  if (reachPads) for (const m of MEN) reachPadsCount[m] = { L: reachPads[m].L.reduce((n, h) => n + Object.values(h.verts).reduce((a, v) => a + v.length, 0), 0), R: reachPads[m].R.reduce((n, h) => n + Object.values(h.verts).reduce((a, v) => a + v.length, 0), 0) };
  const moneyPrev = new Map<string, [number, number, number]>();
  /** Where each hand's hold was at the tick read before, and that tick: [x, y, z, tick]. */
  const holdPrev = new Map<string, [number, number, number, number]>();
  const RM = new THREE.Matrix4();
  const RI = new THREE.Matrix4();
  const rv = new THREE.Vector3();
  const rl = new THREE.Vector3();
  const rh = new THREE.Vector3();
  const rc = new THREE.Vector3();
  const thinOf = (b: { min: THREE.Vector3; max: THREE.Vector3 }): number => {
    const sx = b.max.x - b.min.x;
    const sy = b.max.y - b.min.y;
    const sz = b.max.z - b.min.z;
    return sx <= sy && sx <= sz ? 0 : sy <= sz ? 1 : 2;
  };
  const measureReach = (world: Readonly<World>, seed: number): void => {
    if (!reachPads) return;
    const boxes: { id: string; inv: THREE.Matrix4; min: THREE.Vector3; max: THREE.Vector3; round: boolean; stack: boolean; at: THREE.Vector3; moved: number; flat: boolean; lo: number; hi: number }[] = [];
    for (const name of MONEY) {
      const mesh = scene.root.getObjectByName(name) as THREE.InstancedMesh | undefined;
      if (!mesh || !mesh.visible || mesh.count === 0) continue;
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const bb = mesh.geometry.boundingBox!;
      mesh.updateWorldMatrix(true, false);
      const rows = mesh.userData.rows as string[];
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, RM);
        RM.premultiply(mesh.matrixWorld);
        const at = new THREE.Vector3().addVectors(bb.min, bb.max).multiplyScalar(0.5).applyMatrix4(RM);
        const id = `${seed}:${rows[i] ?? `${name} ${i}`}`;
        const was = moneyPrev.get(id);
        // Its thin side's line in the world: when that is the world's up it lies flat and its top
        // and bottom are two heights.
        const thin = thinOf({ min: bb.min, max: bb.max });
        const e = RM.elements;
        const ax = [e[thin * 4]!, e[thin * 4 + 1]!, e[thin * 4 + 2]!];
        const len = Math.hypot(ax[0]!, ax[1]!, ax[2]!);
        const halfThin = ((bb.max.getComponent(thin) - bb.min.getComponent(thin)) / 2) * len;
        boxes.push({ id: rows[i] ?? `${name} ${i}`, inv: new THREE.Matrix4().copy(RM).invert(), min: bb.min, max: bb.max, round: name === "every roll", stack: name === "every stack", at, moved: was ? Math.hypot(at.x - was[0], at.y - was[1], at.z - was[2]) : 0, flat: Math.abs(ax[1]!) / len > 0.9999, lo: at.y - halfThin, hi: at.y + halfThin });
        moneyPrev.set(id, [at.x, at.y, at.z]);
      }
    }
    for (const m of men) {
      for (const side of ["L", "R"] as const) {
        const pads = reachPads[m][side];
        if (pads.length === 0) continue;
        const holdOf = scene.man[m].body.holds[side];
        if (!holdOf) continue;
        holdOf.updateWorldMatrix(true, false);
        rh.setFromMatrixPosition(holdOf.matrixWorld);
        const holdKey = `${seed}:${m}:${side}`;
        const holdWas = holdPrev.get(holdKey);
        const still = holdWas !== undefined && world.tick - holdWas[3] <= 8 && Math.hypot(rh.x - holdWas[0], rh.y - holdWas[1], rh.z - holdWas[2]) * 1000 < STILL_MM;
        holdPrev.set(holdKey, [rh.x, rh.y, rh.z, world.tick]);
        const now = scene.man[m].drawAt(world as never, world.tick).now;
        const atRest = now.name.includes(REST_NAME);
        const movedMm = holdWas !== undefined && world.tick - holdWas[3] <= 8 ? Math.hypot(rh.x - holdWas[0], rh.y - holdWas[1], rh.z - holdWas[2]) * 1000 : null;
        const moving = atRest && movedMm !== null && movedMm >= STILL_MM;
        // The runs of ticks at rest with the hold moving: read at every tick, money near or not.
        if (moving) {
          let run = moveRunOpen.get(holdKey);
          if (run && world.tick - run.last > RUN_GAP) {
            closeRun(holdKey, `${m} ${side}`);
            run = undefined;
          }
          if (!run) moveRunOpen.set(holdKey, (run = { seed, first: world.tick, last: world.tick, ticks: 0, moves: 0, pathMm: 0, sinceAction: world.tick - world.men[m].actionSince, names: new Set(), actions: new Set(), before: beforeOf(world.men[m]) }));
          run.last = world.tick;
          run.moves += 1;
          run.pathMm += movedMm!;
          run.names.add(now.name);
          run.actions.add(world.men[m].action);
          let all = moveRuns.get(`${m} ${side}`);
          if (!all) moveRuns.set(`${m} ${side}`, (all = { count: 0, ticks: 0, longest: [], doing: new Map() }));
          const doing = `the action "${world.men[m].action}", ${now.name}`;
          all.doing.set(doing, (all.doing.get(doing) ?? 0) + 1);
        } else if (!atRest || (moveRunOpen.get(holdKey) !== undefined && world.tick - moveRunOpen.get(holdKey)!.last > RUN_GAP)) closeRun(holdKey, `${m} ${side}`);
        const near = boxes.filter((b) => b.at.distanceTo(rh) < REACH_NEAR_M);
        if (near.length === 0) continue;
        const keys = [`${m} ${side}`, `${m} ${side} ${now.name}`];
        let woodDeep = 0;
        let woodPad: WoodPad | null = null;
        let lowPad: WoodPad | null = null;
        let lowOut = false;
        // Against the table as drawn: the deepest pad under its top and over its underside; a pad under its underside; a pad over no part of its top and lower than the rules' felt.
        let drawnDeep = 0;
        let drawnPad: DrawnPad | null = null;
        let drawnUnder = false;
        let drawnOff = false;
        let deepest = 0;
        let deepestStack = 0;
        let found: ReachWorst | null = null;
        const fingerDeep: Record<string, number> = { thumb: 0, index: 0, middle: 0, ring: 0, little: 0 };
        // Where his pads are in this tick (those under 250 mm over the felt): x, z and the height over the felt.
        const box = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
        for (const h of pads) {
          for (const f of FINGERS) {
            for (const i of h.verts[f]) {
              h.mesh.getVertexPosition(i, rv).applyMatrix4(h.mesh.matrixWorld);
              if (atRest) {
                const from = Math.hypot(rv.x, rv.z);
                const pad = (mm: number): WoodPad => ({ mm, x: rv.x, z: rv.z, overFeltMm: (rv.y - TABLE.feltY) * 1000, fromCentreMm: from * 1000, finger: f, seed, tick: world.tick, name: now.name, step: now.step });
                if (!lowPad || (rv.y - TABLE.feltY) * 1000 < lowPad.overFeltMm) lowPad = pad(0);
                if (from <= TABLE.radius) {
                  const under = (from <= TABLE.feltRadius ? TABLE.feltY : TABLE.feltY + TABLE.railRise) - rv.y;
                  if (under > woodDeep) {
                    woodDeep = under;
                    woodPad = pad(under * 1000);
                  }
                } else if (rv.y < TABLE.feltY) lowOut = true;
                if (drawnTable) {
                  const cell = drawnCell(drawnTable, rv.x, rv.z);
                  const top = cell < 0 ? -Infinity : drawnTable.top[cell]!;
                  if (top === -Infinity) {
                    if (rv.y < TABLE.feltY) drawnOff = true;
                  } else if (rv.y < drawnTable.low[cell]!) drawnUnder = true;
                  else if (top - rv.y > drawnDeep) {
                    drawnDeep = top - rv.y;
                    drawnPad = { ...pad(drawnDeep * 1000), topOverFeltMm: (top - TABLE.feltY) * 1000, thickMm: (top - drawnTable.low[cell]!) * 1000, on: drawnTable.rail[cell] ? "rail" : "felt" };
                  }
                }
              }
              if (rv.y - TABLE.feltY < 0.25) {
                box[0] = Math.min(box[0]!, rv.x);
                box[1] = Math.max(box[1]!, rv.x);
                box[2] = Math.min(box[2]!, rv.z);
                box[3] = Math.max(box[3]!, rv.z);
                box[4] = Math.min(box[4]!, rv.y - TABLE.feltY);
                box[5] = Math.max(box[5]!, rv.y - TABLE.feltY);
              }
              for (const b of near) {
                if (b.at.distanceToSquared(rv) > 0.0064) continue;
                rl.copy(rv).applyMatrix4(b.inv);
                let depth: number;
                if (b.round) {
                  // A roll is a round bar about the one side of its bounds that is unlike the other two
                  // (the table's plain shape stands on its end: 66 mm across, 54 mm tall).
                  const size = rc.subVectors(b.max, b.min);
                  const near2 = (p: number, q: number): boolean => Math.abs(p - q) < 1e-6;
                  const long = near2(size.x, size.z) ? 1 : near2(size.y, size.z) ? 0 : 2;
                  const mid = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
                  const d = [rl.x - mid[0]!, rl.y - mid[1]!, rl.z - mid[2]!];
                  const half = size.getComponent(long) / 2;
                  const radius = Math.max(...[0, 1, 2].filter((k) => k !== long).map((k) => size.getComponent(k))) / 2;
                  const r = Math.hypot(...[0, 1, 2].filter((k) => k !== long).map((k) => d[k]!));
                  depth = Math.min(half - Math.abs(d[long]!), radius - r);
                } else depth = Math.min(rl.x - b.min.x, b.max.x - rl.x, rl.y - b.min.y, b.max.y - rl.y, rl.z - b.min.z, b.max.z - rl.z);
                if (depth <= 0) continue;
                // A stack is 6 mm thick, so no point is over 3 mm inside one; the stacks lie on one
                // another, so the way out is read through the pile: up through every stack over the
                // pad, down through every one under it (not counted when it ends on the felt), or out
                // of this one's side, whichever is least.
                const one = depth;
                let top = rv.y;
                if (!b.round) {
                  const col = near.filter((o) => !o.round && Math.hypot(o.at.x - rv.x, o.at.z - rv.z) < 0.08);
                  const walk = (dir: 1 | -1): number => {
                    let y = rv.y;
                    for (let n = 0; n < 2000; n++) {
                      let moved = false;
                      for (const o of col) {
                        rl.set(rv.x, y + dir * 0.0003, rv.z).applyMatrix4(o.inv);
                        if (rl.x <= o.min.x || rl.x >= o.max.x || rl.y <= o.min.y || rl.y >= o.max.y || rl.z <= o.min.z || rl.z >= o.max.z) continue;
                        // One lying flat is left at its own face; one lying turned, a small step at a time.
                        y = o.flat ? (dir > 0 ? Math.max(y, o.hi) : Math.min(y, o.lo)) : y + dir * 0.0005;
                        moved = true;
                        break;
                      }
                      if (!moved) break;
                    }
                    return y;
                  };
                  top = walk(1);
                  const bottom = walk(-1);
                  rl.copy(rv).applyMatrix4(b.inv);
                  const side = Math.min(...[0, 1, 2].filter((k) => k !== thinOf(b)).map((k) => Math.min(rl.getComponent(k) - b.min.getComponent(k), b.max.getComponent(k) - rl.getComponent(k))));
                  depth = Math.min(side, top - rv.y, bottom <= TABLE.feltY + 0.001 ? Infinity : rv.y - bottom);
                }
                if (b.stack && depth > deepestStack) deepestStack = depth;
                if (depth > fingerDeep[f]!) fingerDeep[f] = depth;
                if (depth > deepest) {
                  deepest = depth;
                  const t = world.things.list.find((x) => x.id === b.id);
                  found = { mm: depth * 1000, oneMm: one * 1000, pileTopOverFeltMm: (top - TABLE.feltY) * 1000, finger: f, tick: world.tick, seed, step: now.step, thing: b.id, where: t ? `${t.where}${t.data.on ? ` on ${String(t.data.on)}` : ""}${t.data.spot ? ` spot ${String(t.data.spot)}` : ""}` : "?", owner: t ? ((t.owner ?? (t.data.seat as string | undefined) ?? null) as string | null) : null, asleep: t ? t.asleep : false, moved: b.moved * 1000, padOverFeltMm: (rv.y - TABLE.feltY) * 1000, thingMiddleOverFeltMm: (b.at.y - TABLE.feltY) * 1000, thingAt: [b.at.x, b.at.y, b.at.z], action: world.men[m].action };
                }
              }
            }
          }
        }
        if (atRest) {
          let wood = woodRows.get(keys[0]!);
          if (!wood) woodRows.set(keys[0]!, (wood = { ticks: 0, inWood: 0, worst: null, lowest: null, lowOutside: 0, drawnIn: 0, drawnWorst: null, drawnUnder: 0, drawnOff: 0 }));
          wood.ticks += 1;
          if (woodDeep * 1000 > WOOD_INSIDE_MM) wood.inWood += 1;
          if (lowOut) wood.lowOutside += 1;
          if (drawnDeep * 1000 > WOOD_INSIDE_MM) wood.drawnIn += 1;
          if (drawnUnder) wood.drawnUnder += 1;
          if (drawnOff) wood.drawnOff += 1;
          const dp = drawnPad as DrawnPad | null;
          if (dp && (!wood.drawnWorst || dp.mm > wood.drawnWorst.mm)) wood.drawnWorst = dp;
          const wp = woodPad as WoodPad | null;
          const lp = lowPad as WoodPad | null;
          if (wp && (!wood.worst || wp.mm > wood.worst.mm)) wood.worst = wp;
          if (lp && (!wood.lowest || lp.overFeltMm < wood.lowest.overFeltMm)) wood.lowest = lp;
        }
        if (moving) {
          let places = movePlaces.get(keys[0]!);
          if (!places) movePlaces.set(keys[0]!, (places = []));
          let place = places.find((pl) => Math.hypot(rh.x - pl.hold[0], rh.y - pl.hold[1], rh.z - pl.hold[2]) * 1000 < PLACE_MM);
          if (!place) places.push((place = { ticks: 0, overStack: 0, box: null, hold: [rh.x, rh.y, rh.z] }));
          place.ticks += 1;
          if (deepestStack * 1000 > REACH_INSIDE_MM) place.overStack += 1;
          if (box[0]! <= box[1]!) place.box = widen(place.box, box);
        }
        if (atRest) {
          let steps = reachStepOut.get(keys[1]!);
          if (!steps) reachStepOut.set(keys[1]!, (steps = new Map()));
          let st = steps.get(now.step);
          if (!st) steps.set(now.step, (st = { ticks: 0, over: 0, deep: { thumb: 0, index: 0, middle: 0, ring: 0, little: 0 }, deepest: 0, thing: "", hold: [rh.x, rh.y, rh.z], seed, tick: world.tick }));
          st.ticks += 1;
          if (deepest * 1000 > REACH_INSIDE_MM) st.over += 1;
          for (const f of FINGERS) if (fingerDeep[f]! > st.deep[f]!) st.deep[f] = fingerDeep[f]!;
          if (deepest > st.deepest) {
            st.deepest = deepest;
            st.thing = (found as ReachWorst | null)?.thing ?? st.thing;
            st.hold = [rh.x, rh.y, rh.z];
            st.seed = seed;
            st.tick = world.tick;
          }
        }
        for (const key of keys) {
          const table = key === keys[0] ? reachRowsOut : reachPerfOut;
          let row = table.get(key);
          if (!row) table.set(key, (row = { ticks: 0, inside: 0, over: 0, overStack: 0, worst: null, box: null, still: 0, stillBox: null }));
          row.ticks += 1;
          if (deepestStack * 1000 > REACH_INSIDE_MM) row.overStack += 1;
          if (box[0]! <= box[1]!) row.box = widen(row.box, box);
          if (still && box[0]! <= box[1]!) {
            row.still += 1;
            row.stillBox = widen(row.stillBox, box);
          }
          if (key === keys[0] && still && now.name.includes(REST_NAME)) {
            let places = restPlaces.get(key);
            if (!places) restPlaces.set(key, (places = []));
            let place = places.find((pl) => Math.hypot(rh.x - pl.hold[0], rh.y - pl.hold[1], rh.z - pl.hold[2]) * 1000 < PLACE_MM);
            if (!place) places.push((place = { ticks: 0, overStack: 0, box: null, hold: [rh.x, rh.y, rh.z] }));
            place.ticks += 1;
            if (deepestStack * 1000 > REACH_INSIDE_MM) place.overStack += 1;
            if (box[0]! <= box[1]!) place.box = widen(place.box, box);
          }
          if (deepest > 0) row.inside += 1;
          if (deepest * 1000 > REACH_INSIDE_MM) row.over += 1;
          if (found && (!row.worst || found.mm > row.worst.mm)) row.worst = found;
        }
      }
    }
  };
  // HANDS AGAINST GLASSES (--hands-glass). The hand: every vertex of a man's skinned meshes whose heaviest bone is a
  // bone of that hand (a name with thumb, index, middle, ring, little, pinky, hand or palm, ending _L or _R), as
  // drawn at the tick. The glass: every row of the table's `every glass` as drawn at the tick, read as the rules'
  // glass (kindOf("glass").size: a round bar of that width and height about the row's own middle, THE HOLLOW COUNTED
  // AS GLASS). How deep: of a point inside, the least way out through the side, the top or the bottom. Each such
  // point is also told apart: in the drawn glass's HOLLOW (a hand over or in the open glass) or in the glass
  // itself, its wall or its bottom (a hand drawn through the glass). Read only
  // where the hand's hold is within HANDS_GLASS_NEAR_M of the glass's middle. CARRIED: the man's own glass, the hand
  // his glass.json names (Sal: L), while the glass is off its place; those ticks are counted apart, for a hand
  // that carries a glass closes on it.
  /** `world`: the points as drawn at the tick `stamp` names, in the room (three numbers a point), skinned once a tick. */
  interface HandPts { mesh: THREE.SkinnedMesh; verts: number[]; bones: string[]; world: Float64Array; stamp: string }
  const handPtsOf = (m: Man, side: "L" | "R", arm = false): HandPts[] => {
    const root = (scene.man[m] as unknown as { root?: THREE.Object3D }).root ?? scene.root.getObjectByName(`${m.toLowerCase()}.built`);
    const out: HandPts[] = [];
    // The forearm and the cuff (B1328 (3)): every point, of the skin and of the sleeve, whose heaviest bone is that
    // side's forearm. (A sleeve's points on the hand's own bone are in the hand's count, as they were.)
    const is = arm ? new RegExp(`^(forearm|lower_?arm).*_${side}$`, "i") : new RegExp(`(thumb|index|middle|ring|little|pinky|hand|palm).*_${side}$`, "i");
    root?.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      const index = mesh.geometry.getAttribute("skinIndex");
      const weight = mesh.geometry.getAttribute("skinWeight");
      if (!index || !weight) return;
      const names = mesh.skeleton.bones.map((b) => b.name);
      const verts: number[] = [];
      const bones: string[] = [];
      for (let i = 0; i < index.count; i++) {
        let most = 0;
        for (let k = 1; k < 4; k++) if (weight.getComponent(i, k) > weight.getComponent(i, most)) most = k;
        const bone = names[index.getComponent(i, most)] ?? "";
        if (is.test(bone)) {
          verts.push(i);
          bones.push(bone);
        }
      }
      if (verts.length > 0) out.push({ mesh, verts, bones, world: new Float64Array(verts.length * 3), stamp: "" });
    });
    return out;
  };
  const handPts = handsGlass ? (Object.fromEntries(MEN.map((m) => [m, { L: handPtsOf(m, "L"), R: handPtsOf(m, "R"), "L ARM": handPtsOf(m, "L", true), "R ARM": handPtsOf(m, "R", true) }])) as Record<Man, Record<HgPart, HandPts[]>>) : null;
  if (handPts)
    for (const m of MEN)
      for (const side of HG_PARTS) {
        const bones = new Map<string, number>();
        for (const h of handPts[m][side]) for (const b of h.bones) bones.set(b, (bones.get(b) ?? 0) + 1);
        hgPoints.set(`${m} ${side}`, { points: [...bones.values()].reduce((a, n) => a + n, 0), bones: [...bones.keys()].sort() });
      }
  const hgKind = kindOf("glass");
  const hgR = hgKind.size[0] / 2;
  const hgH = hgKind.size[1] / 2;
  if (drawnGlass) {
    if (!every.geometry.boundingBox) every.geometry.computeBoundingBox();
    const bb = every.geometry.boundingBox!;
    const mm = (v: number): string => (v * 1000).toFixed(1);
    hgDrawn.said =
      `the rules' glass a bar ${mm(hgR * 2)} mm wide and ${mm(hgH * 2)} mm high about its middle (what a night walked here draws: ${every.geometry.getAttribute("position").count} points, x ${mm(bb.min.x)} to ${mm(bb.max.x)}, y ${mm(bb.min.y)} to ${mm(bb.max.y)} mm); ` +
      `THE GLASS AS THE PAGE DRAWS IT, ${drawnGlass.file}, mesh table.thing.whiskey-glass, ${drawnGlass.points} points, ${drawnGlass.bounds}: ` +
      `its outer wall ${drawnGlass.outer.map(([y, r]) => `${mm(r)} mm from the middle line at ${mm(y + hgH)} mm over the bottom`).join(", ")}; ` +
      `its hollow's floor ${mm(drawnGlass.floor + hgH)} mm over the bottom; the wall's inner side ${drawnGlass.inner.map(([y, r]) => `${mm(r)} mm at ${mm(y + hgH)} mm`).join(", ")}`;
  }
  /** Where a point of the glass's own space, inside the rules' bar, stands against the glass as the page draws it. */
  const hgWhere = (rad: number, y: number): { where: "hollow" | "glass" | "outside"; inMm: number; ownMm: number } => {
    const g = drawnGlass!;
    const out = wallAt(g.outer, y);
    if (rad >= out) return { where: "outside", inMm: 0, ownMm: 0 };
    // Against the glass's own surface (B1161 (2)): the nearest of its outer side, its underside and its rim's plane.
    const ownMm = Math.min(out - rad, y + hgH, hgH - y) * 1000;
    if (y > g.floor) {
      const inn = wallAt(g.inner, y);
      if (rad < inn) return { where: "hollow", inMm: 0, ownMm };
      // In the wall: the nearest of its outer side, its inner side and the rim's plane.
      return { where: "glass", inMm: Math.min(out - rad, rad - inn, hgH - y) * 1000, ownMm };
    }
    // In the bottom: the nearest of the outer side, the underside and (under the hollow) the hollow's floor.
    const underHollow = rad < wallAt(g.inner, g.floor);
    return { where: "glass", inMm: Math.min(out - rad, y + hgH, underHollow ? g.floor - y : Infinity) * 1000, ownMm };
  };
  const hgM = new THREE.Matrix4();
  const hgI = new THREE.Matrix4();
  const hgP = new THREE.Vector3();
  const hgQ = new THREE.Quaternion();
  const hgS = new THREE.Vector3();
  const hgC = new THREE.Vector3();
  const hgV = new THREE.Vector3();
  const hgHold = new THREE.Vector3();
  const hgUp = new THREE.Vector3();
  const hgRestY = new Map<string, number>();
  /** The last read of a hand against a glass and what it was read from: a hand and a glass that stand as they stood are not read again. */
  const hgLast = new Map<string, { sig: string } & HandGlassRead>();
  const measureHandsGlass = (world: Readonly<World>, seed: number): void => {
    if (!handPts) return;
    const rows = every.userData.rows as string[];
    every.updateWorldMatrix(true, false);
    const stamp = `${seed}:${world.tick}`;
    const nowOf: Partial<Record<Man, { name: string; step: number }>> = {};
    for (let r = 0; r < every.count; r++) {
      const id = rows[r] ?? `glass ${r}`;
      const thing = world.things.list.find((t) => t.id === id);
      every.getMatrixAt(r, hgM);
      hgM.premultiply(every.matrixWorld);
      hgM.decompose(hgP, hgQ, hgS);
      if (hgS.x < 1e-6) continue;
      hgC.copy(hgP);
      const restKey = `${seed}:${id}`;
      if (!hgRestY.has(restKey)) hgRestY.set(restKey, hgP.y);
      hgUp.set(0, 1, 0).applyQuaternion(hgQ);
      const off = thing ? Math.hypot(hgP.x - thing.p[0], hgP.z - thing.p[2]) > 1e-4 || hgUp.y < Math.cos((0.01 * Math.PI) / 180) || Math.abs(hgP.y - hgRestY.get(restKey)!) > 1e-4 : false;
      let inverted = false;
      const gSig = Array.from(hgM.elements, (v) => v.toFixed(5)).join(",");
      for (const m of men) {
        for (const pk of HG_PARTS) {
          const side = pk[0] as "L" | "R";
          const arm = pk.length > 1;
          const hands = handPts[m][pk];
          if (hands.length === 0) continue;
          const holdOf = scene.man[m].body.holds[side];
          if (!holdOf) continue;
          holdOf.updateWorldMatrix(true, false);
          hgHold.setFromMatrixPosition(holdOf.matrixWorld);
          if (hgHold.distanceTo(hgC) > (arm ? HANDS_GLASS_ARM_NEAR_M : HANDS_GLASS_NEAR_M)) continue;
          const now = (nowOf[m] ??= scene.man[m].drawAt(world as never, world.tick).now);
          const carried = off && id === `glass.${m}` && side === GLASS[m].hand;
          const key = `${m} ${side}${arm ? HG_ARM : ""} against ${id}${carried ? ", CARRIED by that hand" : ""}`;
          const lastKey = `${seed}:${m}:${pk}:${id}`;
          // A forearm stands by its own bone as well as by the hold: both are in what a read is kept by.
          const armBone = arm ? (hands[0]!.mesh.skeleton.bones.find((b) => b.name === hands[0]!.bones[0]) ?? null) : null;
          const sig = `${now.name}:${now.step}:${Array.from(holdOf.matrixWorld.elements, (v) => v.toFixed(5)).join(",")}${armBone ? `|${Array.from(armBone.matrixWorld.elements, (v) => v.toFixed(5)).join(",")}` : ""}|${gSig}`;
          let read = hgLast.get(lastKey);
          if (!read || read.sig !== sig) {
            if (!inverted) {
              hgI.copy(hgM).invert();
              inverted = true;
            }
            const got: HandGlassRead = { mm: 0, bone: "", radMm: 0, underRimMm: 0, overBottomMm: 0, hollow: false, outside: false, hollowOver: 0, glassOver: 0, outsideOver: 0, glassMm: 0, glassBone: "", ownWall: 0, ownHollow: 0, ownMm: 0, ownBone: "", ownHollowDeepest: false, bones: new Map() };
            for (const h of hands) {
              // One skinning of a part's points a tick, used for every glass (B1360 (3)): the same sums in the same
              // order as skinning them again for each glass, kept in doubles.
              if (!skinEach && h.stamp !== stamp) {
                for (let k = 0; k < h.verts.length; k++) {
                  h.mesh.getVertexPosition(h.verts[k]!, hgV).applyMatrix4(h.mesh.matrixWorld);
                  h.world[k * 3] = hgV.x;
                  h.world[k * 3 + 1] = hgV.y;
                  h.world[k * 3 + 2] = hgV.z;
                }
                h.stamp = stamp;
              }
              for (let k = 0; k < h.verts.length; k++) {
                if (skinEach) h.mesh.getVertexPosition(h.verts[k]!, hgV).applyMatrix4(h.mesh.matrixWorld).applyMatrix4(hgI);
                else hgV.set(h.world[k * 3]!, h.world[k * 3 + 1]!, h.world[k * 3 + 2]!).applyMatrix4(hgI);
                const rad = Math.hypot(hgV.x, hgV.z);
                if (rad >= hgR || Math.abs(hgV.y) >= hgH) continue;
                const deep = Math.min(hgR - rad, hgH - Math.abs(hgV.y)) * hgS.x * 1000;
                const at = hgWhere(rad, hgV.y);
                const hollow = at.where === "hollow";
                const bone = h.bones[k]!;
                const own = at.ownMm * hgS.x;
                if (own > HANDS_GLASS_MM) {
                  if (hollow) got.ownHollow += 1;
                  else got.ownWall += 1;
                }
                if (own > got.ownMm) {
                  got.ownMm = own;
                  got.ownBone = bone;
                  got.ownHollowDeepest = hollow;
                }
                if (deep > HANDS_GLASS_MM) {
                  if (hollow) got.hollowOver += 1;
                  else if (at.where === "outside") got.outsideOver += 1;
                  else {
                    got.glassOver += 1;
                    if (at.inMm * hgS.x > got.glassMm) {
                      got.glassMm = at.inMm * hgS.x;
                      got.glassBone = bone;
                    }
                  }
                  const by = got.bones.get(bone);
                  if (!by) got.bones.set(bone, { points: 1, mm: deep });
                  else {
                    by.points += 1;
                    by.mm = Math.max(by.mm, deep);
                  }
                }
                if (deep > got.mm) {
                  got.mm = deep;
                  got.bone = bone;
                  got.radMm = rad * hgS.x * 1000;
                  got.underRimMm = (hgH - hgV.y) * hgS.x * 1000;
                  got.overBottomMm = (hgV.y + hgH) * hgS.x * 1000;
                  got.hollow = hollow;
                  got.outside = at.where === "outside";
                }
              }
            }
            hgLast.set(lastKey, (read = { sig, ...got }));
          }
          // Drawn: the instance has a size, and `every glass` and every group over it are to be seen.
          let seen = true;
          for (let o: THREE.Object3D | null = every; o; o = o.parent) if (!o.visible) seen = false;
          const glass: GlassThere = { middle: [hgP.x, hgP.y, hgP.z], fromUprightDeg: (Math.acos(Math.min(1, Math.max(-1, hgUp.y))) * 180) / Math.PI, drawn: seen && r < every.count, standing: !off };
          for (const k of [key, `${key} | ${now.name}`]) {
            let row = hgRows.get(k);
            if (!row) hgRows.set(k, (row = { ticks: 0, inside: 0, over: 0, overHollow: 0, overGlass: 0, overOutsideOnly: 0, own: 0, ownWall: 0, ownHollow: 0, worst: null, worstGlass: null, worstOwn: null }));
            row.ticks += 1;
            if (read.mm > 0) row.inside += 1;
            if (read.mm > HANDS_GLASS_MM) row.over += 1;
            if (read.hollowOver > 0) row.overHollow += 1;
            if (read.glassOver > 0) row.overGlass += 1;
            if (read.outsideOver > 0 && read.hollowOver === 0 && read.glassOver === 0) row.overOutsideOnly += 1;
            if (read.ownWall + read.ownHollow > 0) row.own += 1;
            if (read.ownWall > 0) row.ownWall += 1;
            if (read.ownHollow > 0) row.ownHollow += 1;
            if (read.ownMm > HANDS_GLASS_MM && (!row.worstOwn || read.ownMm > row.worstOwn.read.ownMm)) row.worstOwn = { read, seed, tick: world.tick, name: now.name, step: now.step, action: world.men[m].action, glass };
            if (read.mm > 0 && (!row.worst || read.mm > row.worst.read.mm)) row.worst = { read, seed, tick: world.tick, name: now.name, step: now.step, action: world.men[m].action, glass };
            if (read.glassMm > 0 && (!row.worstGlass || read.glassMm > row.worstGlass.read.glassMm)) row.worstGlass = { read, seed, tick: world.tick, name: now.name, step: now.step, action: world.men[m].action, glass };
          }
        }
      }
    }
  };
  // THE WRISTS (--wrists).
  const wristBone = (m: Man, side: "L" | "R"): THREE.Object3D | null => {
    const root = (scene.man[m] as unknown as { root?: THREE.Object3D }).root ?? scene.root.getObjectByName(`${m.toLowerCase()}.built`);
    let found: THREE.Object3D | null = null;
    root?.traverse((o) => {
      if (!found && (o as THREE.Bone).isBone && o.name === `hand_${side}`) found = o;
    });
    return found;
  };
  const wristBones = wrists ? men.flatMap((m) => (["L", "R"] as const).map((side) => ({ m, side, bone: wristBone(m, side) }))) : [];
  for (const b of wristBones) if (!b.bone) wristMissing.push(`${b.m} ${b.side}: no bone named hand_${b.side}: not read`);
  const wristLast = new Map<string, { tick: number; at: THREE.Vector3; name: string }>();
  const wristAt = new THREE.Vector3();
  const measureWrists = (world: Readonly<World>, seed: number): void => {
    const nowOf: Partial<Record<Man, { name: string; step: number }>> = {};
    for (const { m, side, bone } of wristBones) {
      if (!bone) continue;
      bone.updateWorldMatrix(true, false);
      wristAt.setFromMatrixPosition(bone.matrixWorld);
      const now = (nowOf[m] ??= scene.man[m].drawAt(world as never, world.tick).now);
      const key = `${m} ${side}`;
      const lastKey = `${seed}:${key}`;
      const last = wristLast.get(lastKey);
      if (last && last.tick === world.tick - 1) {
        let row = wristRows.get(key);
        if (!row) wristRows.set(key, (row = { ticks: 0, over: 0, overCut: 0, far: null, by: new Map() }));
        const mm = last.at.distanceTo(wristAt) * 1000;
        const cut = last.name !== now.name;
        const far: WristFar = { mm, seed, tick: world.tick, name: now.name, step: now.step, cut };
        row.ticks += 1;
        if (!row.far || mm > row.far.mm) row.far = far;
        if (mm > WRIST_STEP_MM) {
          row.over += 1;
          if (cut) row.overCut += 1;
          const by = row.by.get(now.name);
          if (!by) row.by.set(now.name, { over: 1, overCut: cut ? 1 : 0, far });
          else {
            by.over += 1;
            if (cut) by.overCut += 1;
            if (mm > by.far.mm) by.far = far;
          }
        }
      }
      if (last) {
        last.tick = world.tick;
        last.at.copy(wristAt);
        last.name = now.name;
      } else wristLast.set(lastKey, { tick: world.tick, at: wristAt.clone(), name: now.name });
    }
  };
  for (const seed of seeds) {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const st = Object.fromEntries(MEN.map((m) => [m, { held: false, G: new THREE.Matrix4(), H: new THREE.Matrix4(), restY: null as number | null, cur: null as Sip | null, begun: 0, sips: [] as Sip[], leave: [] as Leave[], back: [] as Back[] }])) as Record<
      Man,
      { held: boolean; G: THREE.Matrix4; H: THREE.Matrix4; restY: number | null; cur: Sip | null; begun: number; sips: Sip[]; leave: Leave[]; back: Back[] }
    >;
    // The cards the game has shown that Sal's hand still holds for its lay are not hidden cards (shownheld.tool.ts).
    const shown = watchShown();
    for (let i = 0; i < 400000 && !world.game.over && world.tick < untilTick; i++) {
      night.engine.step(1);
      shown.read(world);
      const fanBoth = (["Vince", "Donnie"] as const).every((m) => world.things.list.some((t) => t.kind === "card" && t.data.seat === m && t.data.spot === "fan"));
      const t0 = performance.now();
      scene.draw(world, world.tick, seed);
      const dt = performance.now() - t0;
      if (seed === seeds[0] && fanBoth && times.length < 300) times.push(dt);
      if (reach) measureReach(world, seed);
      if (handsGlass) measureHandsGlass(world, seed);
      if (wrists) measureWrists(world, seed);
      if (seed === seeds[0]) {
        nightMs += dt;
        nightTicks += 1;
      }
      const liquid = scene.root.getObjectByName("carried liquid");
      const levels = (liquid && liquid.visible ? (liquid.userData.levels as { topY: number | null; nominalTopY: number; rimLowY: number; crossesRim: boolean; middle: number[] | null }[] | undefined) : undefined) ?? [];
      // The fan's faces against the seat.
      const cardRows = everyCard.userData.rows as string[];
      for (const m of men) {
        const holdL = scene.man[m].body.holds.L;
        let inHand = false;
        let most = -1;
        let near = false;
        let toEyeNow = false;
        let toPlaceNow = false;
        for (const t of world.things.list) {
          if (t.kind !== "card" || t.data.seat !== m || t.data.faceUp === true || t.data.spot === "deck" || t.data.spot === "discards" || t.where === "away") continue;
          if (shown.held(t, world)) continue;
          const row = cardRows.indexOf(t.id);
          if (row < 0) continue;
          everyCard.getMatrixAt(row, C);
          C.decompose(cp, cq, sc);
          if (sc.x === 0 && sc.y === 0 && sc.z === 0) continue;
          // A card's face looks along its own +y (`faceOf`, cards.ts).
          const cos = face.set(0, 1, 0).applyQuaternion(cq).dot(toEye.copy(SEAT_EYE).sub(cp).normalize());
          const toSeat = faceToSeat([cp.x, cp.y, cp.z], [face.x, face.y, face.z]);
          if (toSeat.degrees < FACE_DEG) near = true;
          if (toSeat.degrees < FACE_BACK_DEG) toPlaceNow = true;
          if ((Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI < FACE_BACK_DEG) toEyeNow = true;
          if (toSeat.degrees < all[m].nearLeast) {
            all[m].nearLeast = toSeat.degrees;
            all[m].nearLeastAt = `seed ${seed} tick ${world.tick}, ${t.id} in the spot "${String(t.data.spot)}", ${world.men[m].action}, to the place ${toSeat.place} [${SEAT_HEAD_PLACES[toSeat.place].map((v) => v.toFixed(2)).join(", ")}]`;
          }
          // How far the eye is behind the card's plane: the head would have to move at least this far to see the face at all.
          const behind = -face.dot(toEye.copy(SEAT_EYE).sub(cp));
          if (behind < all[m].planeLeast) {
            all[m].planeLeast = behind;
            all[m].planeLeastAt = `seed ${seed} tick ${world.tick}, ${t.id} in the spot "${String(t.data.spot)}", ${world.men[m].action}`;
          }
          if (t.data.spot !== "fan") continue;
          holdL.updateWorldMatrix(true, false);
          if (cp.distanceTo(hl.setFromMatrixPosition(holdL.matrixWorld)) > FAN_IN_HAND_M) continue;
          inHand = true;
          most = Math.max(most, cos);
        }
        if (near) all[m].nearTicks += 1;
        if (toEyeNow) all[m].eyeTicks += 1;
        if (toPlaceNow) all[m].backTicks += 1;
        if (!inHand) continue;
        all[m].fanTicks += 1;
        if (most > 0) {
          all[m].faceTicks += 1;
          const deg = (Math.asin(Math.min(1, most)) * 180) / Math.PI;
          if (deg > all[m].faceMost) {
            all[m].faceMost = deg;
            all[m].faceMostAt = `seed ${seed} tick ${world.tick}, ${world.men[m].action}`;
          }
        }
      }
      for (const m of men) {
        const s = st[m];
        const r = (every.userData.rows as string[]).indexOf(`glass.${m}`);
        const thing = world.things.list.find((t) => t.id === `glass.${m}`);
        if (r < 0 || !thing) continue;
        every.getMatrixAt(r, G);
        G.decompose(p, q, sc);
        hold[m].updateWorldMatrix(true, false);
        H.copy(hold[m].matrixWorld);
        s.restY ??= p.y;
        up.set(0, 1, 0).applyQuaternion(q);
        const tilt = (Math.acos(Math.max(-1, Math.min(1, up.y))) * 180) / Math.PI;
        // Off its place: moved over the felt, turned, or lifted.
        const heldNow = Math.hypot(p.x - thing.p[0], p.z - thing.p[2]) > 1e-4 || tilt > 0.01 || Math.abs(p.y - s.restY) > 1e-4;
        const a = world.men[m];
        const sipping = a.action === "sip";
        let now: { name: string; step: number } | null = null;
        if (sipping || heldNow || s.held) now = scene.man[m].drawAt(world as never, world.tick).now;
        if (sipping && (!s.cur || s.cur.since !== a.actionSince)) {
          if (s.cur && s.cur.end === "") s.cur.end = "ended";
          s.cur = { name: now!.name, since: a.actionSince, lifted: false, tiltMost: 0, tiltAtLips: null, seed, lipsTick: null, cross: 0, overMm: 0, fastest: 0, end: "", near: null, low: null, gapAtLips: null, noneAtLips: false, fillBegun: Number(thing.data.fill), fillAtLips: null, fillDown: null };
          s.sips.push(s.cur);
          s.begun += 1;
        }
        const row = now ? rowFor(m, now.name) : null;
        if (heldNow || s.held) {
          // Where the glass would be had it gone on with the hold from the tick before, stiff in it.
          P.copy(H).multiply(s.H.clone().invert()).multiply(s.G);
          P.decompose(p2, q2, sc);
          s.G.decompose(p3, q3, sc);
          const mm = p.distanceTo(p2) * 1000;
          const deg = (q.angleTo(q2) * 180) / Math.PI;
          const glassMm = p.distanceTo(p3) * 1000;
          const glassDeg = (q.angleTo(q3) * 180) / Math.PI;
          const holdMm = h1.setFromMatrixPosition(H).distanceTo(h0.setFromMatrixPosition(s.H)) * 1000;
          // The thing's hold: the hold of the tick before, gone on stiff with the glass; the hand's hold from it.
          const gripMm = h0.setFromMatrixPosition(P.copy(G).multiply(s.G.clone().invert()).multiply(s.H)).distanceTo(h1) * 1000;
          const at = { seed, tick: world.tick, name: now!.name, step: now!.step, grab: row ? row.grab : null, mm, deg, glassMm, glassDeg, holdMm, gripMm };
          const c = carryOut[m];
          c.ticks += 1;
          if (glassMm > CARRY_TICK_MM) c.overMm += 1;
          if (glassDeg > CARRY_TICK_DEG) c.overDeg += 1;
          if (!c.far || glassMm > c.far.glassMm) c.far = at;
          if (!c.turned || glassDeg > c.turned.glassDeg) c.turned = at;
          if (heldNow && !s.held) {
            s.leave.push(at);
            if (s.cur) s.cur.lifted = true;
          }
          // The pick-up's tick and the carried ticks; a whole sip's own set-down's tick below.
          if (heldNow && s.cur) s.cur.fastest = Math.max(s.cur.fastest, glassMm);
          if (!heldNow && s.held) {
            const cut = !sipping || !row || now!.step < row.back || (s.cur !== null && s.cur.since !== a.actionSince);
            s.back.push({ ...at, back: row ? row.back : null, cut });
            const last = s.sips.filter((x) => x.lifted).at(-1);
            if (last && last.end === "") {
              last.fillDown = Number(thing.data.fill);
              last.end = cut ? "cut" : "whole";
              if (!cut) last.fastest = Math.max(last.fastest, glassMm);
            }
          }
        }
        if (heldNow && s.cur && now) {
          s.cur.tiltMost = Math.max(s.cur.tiltMost, tilt);
          if (row && row.lips !== null && now.step === row.lips) {
            s.cur.tiltAtLips = tilt;
            s.cur.lipsTick ??= world.tick;
          }
          const lv = levels.find((l) => l.middle && Math.hypot(l.middle[0] - p.x, l.middle[1] - p.y, l.middle[2] - p.z) < 0.06) ?? (tilt >= 90 ? null : undefined);
          const crosses = lv === null ? true : lv ? lv.crossesRim : false;
          if (crosses) s.cur.cross += 1;
          if (lv) s.cur.overMm = Math.max(s.cur.overMm, (lv.nominalTopY - lv.rimLowY) * 1000);
          const nl = nightLips[m];
          if (nl) {
            GM.compose(p, q, ONE);
            GI.copy(GM).invert();
            const lips = nl.read();
            mouthV.copy(lips.mouth).applyMatrix4(GI);
            const rim = Math.hypot(Math.hypot(mouthV.x, mouthV.z) - rimR, mouthV.y - rimH) * 1000;
            // The rim's lowest point as the page stands it (the least world y of its circle), from the lips' point.
            let lowY = Infinity;
            for (const v of rimPts) {
              rimV.copy(v).applyMatrix4(GM);
              if (rimV.y < lowY) {
                lowY = rimV.y;
                lowV.copy(rimV);
              }
            }
            const lowMm = lowV.distanceTo(lips.mouth) * 1000;
            if (!s.cur.low || lowMm < s.cur.low.mm) s.cur.low = { mm: lowMm, tick: world.tick, step: now.step, tilt };
            if (!s.cur.near || rim < s.cur.near.mm) {
              s.cur.near = { lowMm, mm: rim, throughMm: throughLipsMm(lips, rimPts.map((v) => v.clone().applyMatrix4(GM))), tick: world.tick, step: now.step, tilt, gapMm: lv ? (lv.rimLowY - lv.nominalTopY) * 1000 : null, none: lv === null, fill: Number(thing.data.fill) };
            }
          }
          if (row && row.lips !== null && now.step === row.lips) {
            s.cur.fillAtLips = Number(thing.data.fill);
            if (lv) s.cur.gapAtLips = (lv.rimLowY - lv.nominalTopY) * 1000;
            else if (lv === null) s.cur.noneAtLips = true;
          }
        }
        s.held = heldNow;
        s.G.copy(G);
        s.H.copy(H);
      }
    }
    for (const m of men) {
      const s = st[m];
      const lifted = s.sips.filter((x) => x.lifted);
      const whole = s.back.filter((b) => !b.cut);
      const cut = s.back.filter((b) => b.cut);
      console.log(
        `seed ${seed} ${m} (${tier}): sips begun ${s.begun}, the glass lifted in ${lifted.length} (whole ${lifted.filter((x) => x.end === "whole").length}, cut ${lifted.filter((x) => x.end === "cut").length}); ` +
          `PICK-UPS ${s.leave.length}: jump ${range(s.leave.map((l) => l.mm))} mm, ${range(s.leave.map((l) => l.deg))} deg (the glass's move in that tick ${range(s.leave.map((l) => l.glassMm), 1)} mm, the hold's ${range(s.leave.map((l) => l.holdMm), 1)} mm); ` +
          `SET-DOWNS of a whole sip ${whole.length}: jump ${range(whole.map((b) => b.mm))} mm, ${range(whole.map((b) => b.deg))} deg; ` +
          `CUTS ${cut.length}: the glass's move in that tick ${range(cut.map((b) => b.glassMm), 1)} mm and its turn ${range(cut.map((b) => b.glassDeg), 1)} deg, jump ${range(cut.map((b) => b.mm))} mm, ${range(cut.map((b) => b.deg))} deg`,
      );
      const by = new Map<string, Sip[]>();
      for (const x of lifted) by.set(x.name, [...(by.get(x.name) ?? []), x]);
      for (const [name, list] of [...by].sort(([x], [y]) => x.localeCompare(y))) {
        const row = rowFor(m, name);
        const reached = list.filter((x) => x.tiltAtLips !== null);
        const wholeOf = list.filter((x) => x.end === "whole");
        console.log(
          `  ${name}: lifted ${list.length} (whole ${wholeOf.length}); at the lips' step ${row?.lips ?? "not measured"} in ${reached.length}: tilt ${range(reached.map((x) => x.tiltAtLips!), 1)} deg; tilt at the most ${range(list.map((x) => x.tiltMost), 1)} deg; ` +
            `ticks of a whole sip with the level top over the rim's lowest point ${range(wholeOf.map((x) => x.cross), 0)}, by at the most ${Math.max(0, ...list.map((x) => x.overMm)).toFixed(1)} mm; the fastest tick of a whole sip ${range(wholeOf.map((x) => x.fastest), 1)} mm`,
        );
        console.log(
          `      at the lips' step the level top stands ${range(reached.filter((x) => x.gapAtLips !== null).map((x) => x.gapAtLips!), 1)} mm under the rim's lowest point (under 0: over it) in ${reached.filter((x) => x.gapAtLips !== null).length}, nothing of the whiskey drawn in ${reached.filter((x) => x.noneAtLips).length}, no level read in ${reached.filter((x) => x.gapAtLips === null && !x.noneAtLips).length}; ` +
            `the fill when the sip began ${range(list.map((x) => x.fillBegun), 3)}, at the lips ${range(reached.filter((x) => x.fillAtLips !== null).map((x) => x.fillAtLips!), 3)}, when set down ${range(list.filter((x) => x.fillDown !== null).map((x) => x.fillDown!), 3)}`,
        );
        if (nightLips[m]) {
          for (const [what, some] of [["whole", wholeOf], ["cut or unended", list.filter((x) => x.end !== "whole")]] as const) {
            const near = some.filter((x) => x.near).map((x) => x.near!);
            if (near.length === 0) continue;
            const through = near.filter((x) => x.throughMm !== null).map((x) => x.throughMm!);
            console.log(
              `      the rim nearest the point between his lips, read in the night, ${what} sips (${near.length}): ${range(near.map((x) => x.mm), 1)} mm at step ${range(near.map((x) => x.step), 0)}; tilt there ${range(near.map((x) => x.tilt), 1)} deg; ` +
                `the rim's farthest point through the lips ${range(through, 1)} mm (under 0: in front of them) in ${through.length}, no rim point within the lips' width and height in ${near.length - through.length}; ` +
                `the rim's LOWEST point from that point there ${range(near.map((x) => x.lowMm), 1)} mm, and at its own nearest tick of each sip ${range(some.filter((x) => x.low).map((x) => x.low!.mm), 1)} mm at step ${range(some.filter((x) => x.low).map((x) => x.low!.step), 0)}, tilt there ${range(some.filter((x) => x.low).map((x) => x.low!.tilt), 1)} deg; ` +
                `the level top there ${range(near.filter((x) => x.gapMm !== null).map((x) => x.gapMm!), 1)} mm under the rim's lowest point (under 0: over it) in ${near.filter((x) => x.gapMm !== null).length}, nothing of the whiskey drawn in ${near.filter((x) => x.none).length}, no level read in ${near.filter((x) => x.gapMm === null && !x.none).length}; the fill there ${range(near.map((x) => x.fill), 3)}`,
            );
          }
        }
      }
      all[m].begun += s.begun;
      all[m].sips.push(...s.sips);
      all[m].leave.push(...s.leave);
      all[m].back.push(...s.back);
    }
  }
} finally {
  scene.dispose();
}

// The bars.
const where = (x: Leave): string => `seed ${x.seed} tick ${x.tick} ${x.name} step ${x.step}`;
for (const m of men) {
  const a = all[m];
  const jumps: string[] = [];
  for (const l of a.leave) if (l.mm >= JUMP_MM || l.deg >= JUMP_DEG) jumps.push(`pick-up ${l.mm.toFixed(2)} mm, ${l.deg.toFixed(2)} deg (${where(l)}, grab ${l.grab ?? "none"})`);
  for (const b of a.back) if (b.mm >= JUMP_MM || b.deg >= JUMP_DEG) jumps.push(`${b.cut ? "cut" : "set-down"} ${b.mm.toFixed(2)} mm, ${b.deg.toFixed(2)} deg (${where(b)}, back ${b.back ?? "none"})`);
  const wholeSips = a.sips.filter((x) => x.lifted && x.end === "whole");
  const fastest = wholeSips.length ? Math.max(...wholeSips.map((x) => x.fastest)) : null;
  const cuts = a.back.filter((b) => b.cut);
  const fast = cuts.filter((b) => fastest === null || b.glassMm > fastest).map((b) => `cut moves the glass ${b.glassMm.toFixed(3)} mm in one tick (${where(b)})`);
  console.log(
    `${m} (${tier}, seeds ${seeds.join(", ")}): pick-ups ${a.leave.length}, set-downs ${a.back.length} (cuts ${cuts.length}); a jump of ${JUMP_MM} mm or ${JUMP_DEG} degree or more at ${jumps.length}; ` +
      `the fastest tick of a whole sip ${fastest === null ? "none: no whole sip in the run" : fastest.toFixed(3) + " mm"}; cuts that move the glass farther in their tick: ${fast.length} of ${cuts.length}`,
  );
  // The glass in a cut's own tick, against the lead's B1044 (60 mm, 15 degrees): printed, the bar is read by the lead.
  const farCut = cuts.reduce<Back | null>((w, b) => (!w || b.glassMm > w.glassMm ? b : w), null);
  const turnCut = cuts.reduce<Back | null>((w, b) => (!w || b.glassDeg > w.glassDeg ? b : w), null);
  console.log(
    `    the glass in a cut's own tick (${cuts.length} cuts): over ${CUT_TICK_MM} mm at ${cuts.filter((b) => b.glassMm > CUT_TICK_MM).length}, over ${CUT_TICK_DEG} degrees at ${cuts.filter((b) => b.glassDeg > CUT_TICK_DEG).length}` +
      (farCut && turnCut ? `; the farthest ${farCut.glassMm.toFixed(1)} mm (${where(farCut)}), the most turned ${turnCut.glassDeg.toFixed(1)} degrees (${where(turnCut)})` : ""),
  );
  // The carried glass in one tick (the lead's B1326 (2)), a bar for each of the three men.
  const cy = carryOut[m];
  console.log(
    `    the carried glass in one tick (the bar, the lead's B1326 (2): at most ${CARRY_TICK_MM} mm and ${CARRY_TICK_DEG} degrees, in a cut and in a whole sip alike; ${cy.ticks} ticks from each pick-up's to each set-down's): over ${CARRY_TICK_MM} mm at ${cy.overMm}, over ${CARRY_TICK_DEG} degrees at ${cy.overDeg}` +
      (cy.far && cy.turned ? `; the farthest ${cy.far.glassMm.toFixed(1)} mm (${where(cy.far)}), the most turned ${cy.turned.glassDeg.toFixed(1)} degrees (${where(cy.turned)})` : ""),
  );
  if (cy.overMm > 0 || cy.overDeg > 0) failures.push(`${m}: the carried glass moves more than ${CARRY_TICK_MM} mm in one tick at ${cy.overMm} of ${cy.ticks} ticks (the farthest ${cy.far!.glassMm.toFixed(1)} mm) and turns more than ${CARRY_TICK_DEG} degrees at ${cy.overDeg} (the most ${cy.turned!.glassDeg.toFixed(1)})`);
  // The hand at a cut (the lead's B1161 (3)): at a cut no hand that holds a thing is more than 60 mm from that thing's hold in the next tick.
  const farHand = cuts.reduce<Back | null>((w, b) => (!w || b.gripMm > w.gripMm ? b : w), null);
  const handOff = cuts.filter((b) => b.gripMm > CUT_HAND_MM);
  console.log(
    `    the hand at a cut (${cuts.length} cuts): the hand's hold more than ${CUT_HAND_MM} mm from the glass's hold (the hold as the glass carries it on from the tick before), in the cut's tick, at ${handOff.length}` +
      (farHand ? `; the farthest ${farHand.gripMm.toFixed(2)} mm (${where(farHand)}; the glass there ${farHand.mm.toFixed(2)} mm and ${farHand.deg.toFixed(2)} degrees from where the hand's hold carries it)` : ""),
  );
  if (handOff.length > 0) failures.push(`${m}: at ${handOff.length} of ${cuts.length} cuts the hand's hold is more than ${CUT_HAND_MM} mm from the hold of the glass it held (the farthest ${farHand!.gripMm.toFixed(2)} mm, ${where(farHand!)})`);
  console.log(`    the fan: a card in his left hand at ${a.fanTicks} ticks; a face turned to the seat's side at ${a.faceTicks} of them${a.faceTicks > 0 ? `, at the most ${a.faceMost.toFixed(1)} degrees off edge-on (${a.faceMostAt})` : ""}`);
  console.log(`    his cards not turned face up by the game: a face's normal within ${FACE_DEG} degrees of the line to one of the ${SEAT_HEAD_PLACES.length} tested places of the seat's box at ${a.nearTicks} ticks; the least angle ${a.nearLeast.toFixed(1)} degrees (${a.nearLeastAt || "no card drawn"})`);
  console.log(`    the seat's eye place is at the least ${(a.planeLeast * 1000).toFixed(0)} mm behind the plane of such a card (${a.planeLeastAt || "no card drawn"})`);
  console.log(`    such a card's face under ${FACE_BACK_DEG} degrees to the seat's eye place itself at ${a.eyeTicks} ticks; to any of the ${SEAT_HEAD_PLACES.length} tested places at ${a.backTicks} ticks`);
  if (a.backTicks > 0) failures.push(`${m}: a card not turned face up has its face turned to a tested place of the seat's box (under ${FACE_BACK_DEG} degrees to it; the least ${a.nearLeast.toFixed(1)}) at ${a.backTicks} ticks, to the eye place itself at ${a.eyeTicks}`);
  if (a.nearTicks > 0) failures.push(`${m}: a card not turned face up shows its face within ${FACE_DEG} degrees of the line to a tested place of the seat's box at ${a.nearTicks} ticks`);
  for (const line of [...jumps.slice(0, listMost), ...(jumps.length > listMost ? [`... and ${jumps.length - listMost} more jumps`] : []), ...fast.slice(0, listMost), ...(fast.length > listMost ? [`... and ${fast.length - listMost} more cuts`] : [])]) console.log(`    ${line}`);
  if (jumps.length > 0) failures.push(`${m}: ${jumps.length} pick-ups or set-downs with a jump of ${JUMP_MM} mm or ${JUMP_DEG} degree or more`);
  if (fast.length > 0) failures.push(`${m}: ${fast.length} cuts move the glass farther in their tick than the fastest tick of a whole sip`);
  // The lead's ruling B892: at the lips the liquid's top within 2 mm of the rim's lowest point, never over it.
  const atLips = a.sips.filter((x) => x.lifted && x.tiltAtLips !== null);
  const gaps = atLips.filter((x) => x.gapAtLips !== null).map((x) => x.gapAtLips!);
  const none = atLips.filter((x) => x.noneAtLips).length;
  const unread = atLips.filter((x) => x.gapAtLips === null && !x.noneAtLips).length;
  const off = atLips.filter((x) => x.gapAtLips === null || x.gapAtLips < -1e-6 || x.gapAtLips > LIPS_UNDER_MM + 1e-6);
  const fills = a.sips.filter((x) => x.lifted).flatMap((x) => [x.fillBegun, ...(x.fillAtLips === null ? [] : [x.fillAtLips]), ...(x.fillDown === null ? [] : [x.fillDown])]);
  const drops = a.sips.filter((x) => x.lifted && x.end === "whole" && x.fillDown !== null).map((x) => x.fillBegun - x.fillDown!);
  console.log(
    `    at the lips' step (${atLips.length} sips that reach it of ${a.sips.filter((x) => x.lifted).length} lifted): the level top ${range(gaps, 1)} mm under the rim's lowest point (under 0: over it), nothing of the whiskey drawn in ${none}, no level read in ${unread}; ` +
      `outside 0 to ${LIPS_UNDER_MM} mm under it: ${off.length}; the glass's fill in his sips ${range(fills, 3)}; the fill a whole sip takes ${range(drops, 3)}${atLips.length === 0 ? "; NOT MEASURED: no sip of his names a lips' step that the glass reaches" : ""}`,
  );
  // Where a picture of the sip's top is drawn (the lead's B1310 (3)): the first whole sip of each seed and each clip that reaches the lips' step.
  const tops = new Map<string, Sip>();
  for (const x of a.sips) if (x.lifted && x.end === "whole" && x.lipsTick !== null && !tops.has(`${x.seed} ${x.name}`)) tops.set(`${x.seed} ${x.name}`, x);
  if (tops.size > 0) console.log(`    the first whole sip of each seed and clip at its lips' step (the tick it is first drawn there): ${[...tops.values()].map((x) => `seed ${x.seed} tick ${x.lipsTick} ${x.name}`).join("; ")}`);
  if (off.length > 0) failures.push(`${m}: at the lips' step the level top is not within 0 to ${LIPS_UNDER_MM} mm under the rim's lowest point in ${off.length} of ${atLips.length} sips (${range(gaps, 1)} mm under it; nothing drawn in ${none})`);
  const nl = nightLips[m];
  if (nl) {
    // A man with no lips' step in the file: the bar is read at the tick of each whole sip with the rim nearest his lips.
    const whole = a.sips.filter((x) => x.lifted && x.end === "whole" && x.near).map((x) => x.near!);
    const offNear = whole.filter((x) => x.gapMm === null || x.gapMm < -1e-6 || x.gapMm > LIPS_UNDER_MM + 1e-6);
    const through = whole.filter((x) => x.throughMm !== null).map((x) => x.throughMm!);
    const worst = [...whole].sort((x, y) => y.mm - x.mm)[0];
    const lows = a.sips.filter((x) => x.lifted && x.end === "whole" && x.low).map((x) => x.low!);
    const worstLow = [...lows].sort((x, y) => y.mm - x.mm)[0];
    console.log(
      `    at the tick of each whole sip with the rim nearest the point between his lips (${whole.length} whole sips of ${a.sips.filter((x) => x.lifted).length} lifted; no step of his file; his lips: ${nl.points} points by ${nl.by}): the rim ${range(whole.map((x) => x.mm), 1)} mm from that point` +
        `${worst ? ` (the farthest at tick ${worst.tick} of its night, step ${worst.step})` : ""}; the rim's farthest point through the lips ${range(through, 1)} mm (under 0: in front) in ${through.length}; tilt ${range(whole.map((x) => x.tilt), 1)} deg; ` +
        `the level top ${range(whole.filter((x) => x.gapMm !== null).map((x) => x.gapMm!), 1)} mm under the rim's lowest point (under 0: over it) in ${whole.filter((x) => x.gapMm !== null).length}, nothing of the whiskey drawn in ${whole.filter((x) => x.none).length}, no level read in ${whole.filter((x) => x.gapMm === null && !x.none).length}; outside 0 to ${LIPS_UNDER_MM} mm under it: ${offNear.length}`,
    );
    console.log(
      `    the rim's LOWEST point from the point between his lips (the lead's B1290 (3); read, no bar is ruled for him): at the tick the rim is nearest ${range(whole.map((x) => x.lowMm), 1)} mm; ` +
        `at the tick of each whole sip it is itself nearest ${range(lows.map((x) => x.mm), 1)} mm at step ${range(lows.map((x) => x.step), 0)}, tilt there ${range(lows.map((x) => x.tilt), 1)} deg` +
        `${worstLow ? ` (the farthest at tick ${worstLow.tick} of its night, step ${worstLow.step})` : ""}; over 6 mm in ${lows.filter((x) => x.mm > 6).length} of ${lows.length}, tilt over 60 deg in ${lows.filter((x) => x.tilt > 60).length} of ${lows.length}`,
    );
    if (offNear.length > 0) failures.push(`${m}: at the tick the rim is nearest his lips the level top is not within 0 to ${LIPS_UNDER_MM} mm under the rim's lowest point in ${offNear.length} of ${whole.length} whole sips`);
  }
}
if (handsGlass) {
  console.log(`HANDS AGAINST GLASSES (the bar, the lead's B1161 (2): 0 points of a hand more than ${HANDS_GLASS_MM} mm inside the glass as the page draws it, its wall or its hollow, at any tick the hand's hold is near it, read against the glass's OWN surface: its outer side, its underside and its rim's plane; the nights' lines: ${linesRead.timed}): every point of a hand against every glass as drawn, ${hgDrawn.said}; a point's depth is read against the rules' bar (the hollow counted as inside it), where it stands against the glass as the page draws it; read where the hand's hold is within ${HANDS_GLASS_NEAR_M * 1000} mm of the glass's middle; THE FOREARM AND THE CUFF (the lead's B1328 (3)) are counted apart from the hand, in rows of their own: every point of the skin and of the sleeve whose heaviest bone is that side's forearm, read where the hand's hold is within ${HANDS_GLASS_ARM_NEAR_M * 1000} mm of the glass's middle`);
  console.log(`  the points of a hand, a forearm and a cuff: ${skinEach ? "skinned again for every glass (--skin-each, the way before B1360 (3))" : "skinned once a tick and used for every glass (B1360 (3))"}${armsOff ? "; THE FOREARM'S AND THE CUFF'S ROWS ARE OFF (--arms-off): a run for the night's time only, no bar's row" : ""}`);
  for (const m of men) for (const side of HG_PARTS) console.log(`  ${m} ${side}: ${hgPoints.get(`${m} ${side}`)?.points ?? 0} points, of the bones ${(hgPoints.get(`${m} ${side}`)?.bones ?? []).join(", ") || "none"}`);
  // What a bone's points are: a finger's last bone carries its pad and nail, its first and second its knuckles, the hand's bone the palm and the back of the hand.
  const part = (bone: string): string => (/_3_[LR]$/.test(bone) ? "pad or nail" : /_[12]_[LR]$/.test(bone) ? "knuckle" : /^(hand|palm)/i.test(bone) ? "palm or back of the hand" : /^(forearm|lower_?arm)/i.test(bone) ? "forearm or cuff" : "other");
  const bonesOf = (x: HandGlassRead): string =>
    [...x.bones]
      .sort((a, b) => b[1].mm - a[1].mm)
      .map(([bone, v]) => `${bone} (${part(bone)}) ${v.points} points to ${v.mm.toFixed(1)} mm`)
      .join(", ");
  const said = (key: string, r: HandGlassRow): string =>
    `${key}: ${r.ticks} ticks near; a point of the ${key.includes(HG_ARM) ? "forearm or cuff" : "hand"} inside the rules' bar at ${r.inside}, more than ${HANDS_GLASS_MM} mm inside it at ${r.over} (such a point in the drawn glass's HOLLOW at ${r.overHollow} ticks, in the drawn glass ITSELF, wall or bottom, at ${r.overGlass}, none but between the bar and the drawn wall's outer side at ${r.overOutsideOnly})` +
    (r.worst
      ? `; deepest ${r.worst.read.mm.toFixed(1)} mm (${r.worst.read.bone}, ${part(r.worst.read.bone)}, seed ${r.worst.seed} tick ${r.worst.tick}, ${r.worst.name} step ${r.worst.step}, action "${r.worst.action}"; that point ${r.worst.read.radMm.toFixed(1)} mm from the glass's middle line, ${r.worst.read.underRimMm.toFixed(1)} mm under the rim's plane, ${r.worst.read.overBottomMm.toFixed(1)} mm over the bottom, ${r.worst.read.hollow ? "IN THE HOLLOW" : r.worst.read.outside ? "OUTSIDE THE DRAWN WALL" : "IN THE GLASS ITSELF"}; at that tick, of the points more than ${HANDS_GLASS_MM} mm inside the bar, ${r.worst.read.hollowOver} in the hollow, ${r.worst.read.glassOver} in the glass itself and ${r.worst.read.outsideOver} outside the drawn wall: ${bonesOf(r.worst.read)})`
      : "") +
    `; AGAINST THE GLASS'S OWN SURFACE a point more than ${HANDS_GLASS_MM} mm inside it at ${r.own} ticks (in its WALL or bottom at ${r.ownWall}, in its HOLLOW at ${r.ownHollow})` +
    (r.worstOwn
      ? `, deepest ${r.worstOwn.read.ownMm.toFixed(1)} mm (${r.worstOwn.read.ownBone}, ${part(r.worstOwn.read.ownBone)}, in the ${r.worstOwn.read.ownHollowDeepest ? "hollow" : "wall or bottom"}, seed ${r.worstOwn.seed} tick ${r.worstOwn.tick}, ${r.worstOwn.name} step ${r.worstOwn.step}; at that tick ${r.worstOwn.read.ownWall} points in the wall or bottom and ${r.worstOwn.read.ownHollow} in the hollow; the glass's middle there at [${r.worstOwn.glass.middle.map((v) => v.toFixed(3)).join(", ")}], ${r.worstOwn.glass.fromUprightDeg.toFixed(1)} degrees from upright, ${r.worstOwn.glass.drawn ? "DRAWN" : "NOT DRAWN"}, ${r.worstOwn.glass.standing ? "standing where the rules have it" : "off the place the rules have it"})`
      : "") +
    (r.worstGlass ? `; deepest IN THE GLASS ITSELF ${r.worstGlass.read.glassMm.toFixed(1)} mm from the nearest side of its wall or bottom (${r.worstGlass.read.glassBone}, ${part(r.worstGlass.read.glassBone)}, seed ${r.worstGlass.seed} tick ${r.worstGlass.tick}, ${r.worstGlass.name} step ${r.worstGlass.step})` : "");
  const tops = [...hgRows].filter(([k]) => !k.includes(" | ")).sort(([x], [y]) => x.localeCompare(y));
  if (tops.length === 0) console.log("  no hand's hold came within that of a glass");
  for (const [key, r] of tops) {
    console.log(`  ${said(key, r)}`);
    if (r.own > 0) failures.push(`${key}: a point of the ${key.includes(HG_ARM) ? "forearm or cuff" : "hand"} more than ${HANDS_GLASS_MM} mm inside the glass's own surface at ${r.own} of ${r.ticks} ticks (wall or bottom ${r.ownWall}, hollow ${r.ownHollow})`);
    const by = [...hgRows].filter(([k, x]) => k.startsWith(`${key} | `) && x.inside > 0).sort((x, y) => (y[1].worst?.read.mm ?? 0) - (x[1].worst?.read.mm ?? 0) || y[1].over - x[1].over);
    for (const [k, x] of by.slice(0, listMost)) console.log(`      ${said(k.slice(key.length + 3), x)}`);
    if (by.length > listMost) console.log(`      and ${by.length - listMost} more performances with a point inside`);
  }
}
if (wrists) {
  const farSaid = (f: WristFar): string => `${f.mm.toFixed(1)} mm (seed ${f.seed} tick ${f.tick}, ${f.name} step ${f.step}${f.cut ? ", at a cut" : ""})`;
  console.log(`THE WRISTS (${tier}, seeds ${seeds.join(", ")}; --wrists; no bar of the tool's): the bone hand_L, hand_R as drawn, tick to tick; over ${WRIST_STEP_MM} mm counted, inside a performance and at a cut apart`);
  for (const line of wristMissing) console.log(`  ${line}`);
  for (const [key, r] of [...wristRows].sort(([x], [y]) => x.localeCompare(y))) {
    console.log(`  ${key} WRIST: ${r.ticks} ticks; over ${WRIST_STEP_MM} mm at ${r.over} (inside a performance ${r.over - r.overCut}, at a cut ${r.overCut}), in ${r.by.size} performances; the farthest ${r.far ? farSaid(r.far) : "none"}`);
    const by = [...r.by].sort((x, y) => y[1].over - x[1].over || x[0].localeCompare(y[0]));
    for (const [name, x] of by.slice(0, listMost)) console.log(`      ${name}: ${x.over} ticks (at a cut ${x.overCut}), the farthest ${farSaid(x.far)}`);
    if (by.length > listMost) console.log(`      and ${by.length - listMost} more performances`);
  }
}
if (reach) {
  const line = (key: string, r: ReachRow): string =>
    `${key}: ${r.ticks} ticks with money within ${REACH_NEAR_M * 1000} mm of the hold; a pad inside a stack, bill or roll at ${r.inside}, more than ${REACH_INSIDE_MM} mm inside the pile at ${r.over} (in a pile of stacks at ${r.overStack})` +
    (r.worst
      ? `; deepest ${r.worst.mm.toFixed(1)} mm (${r.worst.finger}, seed ${r.worst.seed} tick ${r.worst.tick}, step ${r.worst.step}, action "${r.worst.action}", ${r.worst.oneMm.toFixed(1)} mm inside ${r.worst.thing} alone, the pile's top over the pad ${r.worst.pileTopOverFeltMm.toFixed(1)} mm over the felt: ${r.worst.where}, owner ${r.worst.owner ?? "none"}, ${r.worst.asleep ? "asleep" : "awake"}, moved ${r.worst.moved.toFixed(1)} mm in that tick, its middle ${r.worst.thingMiddleOverFeltMm.toFixed(1)} mm over the felt at [${r.worst.thingAt.map((v) => v.toFixed(3)).join(", ")}]; the pad ${r.worst.padOverFeltMm.toFixed(1)} mm over the felt)`
      : "");
  for (const holdKey of [...moveRunOpen.keys()]) closeRun(holdKey, holdKey.split(":").slice(1).join(" "));
  console.log(`THE PADS AGAINST THE MONEY (${tier}, seeds ${seeds.join(", ")}; --reach):`);
  if (drawnTable) {
    const mm = (y: number): string => ((y - TABLE.feltY) * 1000).toFixed(1);
    console.log(`  the table as drawn (${drawnTable.file}): ${drawnTable.cells} cells of ${(DRAWN_CELL_M * 1000).toFixed(0)} mm under its top, ${drawnTable.railCells} of them under \`table.rail\`; the top of \`table.felt\` ${mm(drawnTable.feltTop[0])} to ${mm(drawnTable.feltTop[1])} mm over the rules' felt, of \`table.rail\` ${mm(drawnTable.railTop[0])} to ${mm(drawnTable.railTop[1])} mm over it (the rules' rail: ${(TABLE.railRise * 1000).toFixed(0)} mm)`);
  }
  for (const m of men) {
    for (const side of ["L", "R"] as const) {
      const pads = (reachPadsCount[m]?.[side] ?? 0);
      const all = reachRowsOut.get(`${m} ${side}`);
      if (pads === 0) console.log(`  ${m} ${side}: not measured: no skin point is carried by a bone named <finger>_3_${side}`);
      else if (!all) console.log(`  ${m} ${side} (${pads} pad points): no tick with money within ${REACH_NEAR_M * 1000} mm of the hold`);
      else {
        console.log(`  ${line(`${m} ${side} (${pads} pad points)`, all)}`);
        const perf = [...reachPerfOut.entries()].filter(([k, r]) => k.startsWith(`${m} ${side} `) && r.inside > 0).sort((a, b) => (b[1].worst?.mm ?? 0) - (a[1].worst?.mm ?? 0));
        for (const [k, r] of perf.slice(0, listMost)) console.log(`      ${line(k.slice(`${m} ${side} `.length), r)}`);
        if (perf.length > listMost) console.log(`      ... and ${perf.length - listMost} more performances with a pad inside`);
      }
    }
    // At rest (the lead's ruling B892): the performances named `.idle-at-the-table.`; every other one beside them.
    for (const side of ["L", "R"] as const) {
      const rows = [...reachPerfOut.entries()].filter(([k]) => k.startsWith(`${m} ${side} `));
      const sum = (list: ReachRow[]): { ticks: number; over: number; overStack: number; deepest: number; box: number[] | null; still: number; stillBox: number[] | null } => ({
        ticks: list.reduce((n, r) => n + r.ticks, 0),
        over: list.reduce((n, r) => n + r.over, 0),
        overStack: list.reduce((n, r) => n + r.overStack, 0),
        deepest: Math.max(0, ...list.map((r) => r.worst?.mm ?? 0)),
        box: list.reduce<number[] | null>((b, r) => (r.box ? widen(b, r.box) : b), null),
        still: list.reduce((n, r) => n + r.still, 0),
        stillBox: list.reduce<number[] | null>((b, r) => (r.stillBox ? widen(b, r.stillBox) : b), null),
      });
      const rest = sum(rows.filter(([k]) => k.includes(REST_NAME)).map(([, r]) => r));
      const other = sum(rows.filter(([k]) => !k.includes(REST_NAME)).map(([, r]) => r));
      const boxOf = (b: number[] | null): string => (b ? `x ${b[0]!.toFixed(3)} to ${b[1]!.toFixed(3)}, z ${b[2]!.toFixed(3)} to ${b[3]!.toFixed(3)}, ${(b[4]! * 1000).toFixed(1)} to ${(b[5]! * 1000).toFixed(1)} mm over the felt` : "none under 250 mm over the felt");
      console.log(`  ${m} ${side} AT REST: ${rest.ticks} ticks; a pad more than ${REACH_INSIDE_MM} mm inside a pile of stacks at ${rest.overStack} (inside any money at ${rest.over}), deepest ${rest.deepest.toFixed(1)} mm; where his pads are at rest: ${boxOf(rest.box)}; in the ${rest.still} of those ticks with the hold under ${STILL_MM} mm from where it was the tick before: ${boxOf(rest.stillBox)}`);
      console.log(`  ${m} ${side} NOT AT REST: ${other.ticks} ticks; a pad more than ${REACH_INSIDE_MM} mm inside a pile of stacks at ${other.overStack} (inside any money at ${other.over}), deepest ${other.deepest.toFixed(1)} mm`);
      // Each performance's own ticks with money near (the lead's B1444 (1): a count of ticks at rest that moves is read to the performance it moved in).
      console.log(`      ${m} ${side}: ticks with money within ${REACH_NEAR_M * 1000} mm of the hold, by the performance (each of them, a pad inside or not): ${rows.map(([k, r]) => `${k.slice(`${m} ${side} `.length).replace(`${m.toLowerCase()}.action.`, "")} ${r.ticks}`).sort().join(", ")}`);
      const places = [...(restPlaces.get(`${m} ${side}`) ?? [])].sort((a, b) => b.ticks - a.ticks);
      if (places.length > 0) {
        console.log(`      the places his ${side} hand rests in (the still hold within ${PLACE_MM} mm of where the place was first seen): ${places.length}; the ${Math.min(6, places.length)} with the most ticks:`);
        for (const pl of places.slice(0, 6)) console.log(`        ${pl.ticks} ticks (a pad more than ${REACH_INSIDE_MM} mm inside a pile of stacks at ${pl.overStack}): the hold at [${pl.hold.map((v) => v.toFixed(3)).join(", ")}], the hold ${((pl.hold[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt; his pads: ${boxOf(pl.box)}`);
      }
      const moved = [...(movePlaces.get(`${m} ${side}`) ?? [])].sort((a, b) => b.ticks - a.ticks);
      if (moved.length > 0) {
        const movedTicks = moved.reduce((n, pl) => n + pl.ticks, 0);
        console.log(`      the places his ${side} hand passes at rest (the hold moving ${STILL_MM} mm or more a tick, within ${PLACE_MM} mm of where the place was first seen): ${moved.length}, ${movedTicks} ticks; the ${Math.min(6, moved.length)} with the most ticks:`);
        for (const pl of moved.slice(0, 6)) console.log(`        ${pl.ticks} ticks (a pad more than ${REACH_INSIDE_MM} mm inside a pile of stacks at ${pl.overStack}): the hold at [${pl.hold.map((v) => v.toFixed(3)).join(", ")}], the hold ${((pl.hold[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt; his pads: ${boxOf(pl.box)}`);
        console.log(`        his pads over all ${moved.length} of them: ${boxOf(moved.reduce<number[] | null>((b, pl) => (pl.box ? widen(b, pl.box) : b), null))}`);
      }
      const runs = moveRuns.get(`${m} ${side}`);
      if (runs && runs.count > 0) {
        console.log(`      runs of ticks at rest with his ${side} hold moving (every tick, money near or not; a run goes on while the hold moves again within ${RUN_GAP} ticks): ${runs.count}, ${runs.ticks} ticks in all; the ${runs.longest.length} longest:`);
        for (const r of runs.longest) console.log(`        seed ${r.seed}, from tick ${r.first}, ${r.ticks} ticks (${r.moves} of them moved), the hold's path ${r.pathMm.toFixed(1)} mm; it began ${r.sinceAction} ticks after his action began, which followed ${r.before}; the world's action ${[...r.actions].map((a) => `"${a}"`).join(", ")}; drawn as ${[...r.names].join(", ")}`);
        console.log(`        what he is doing in the ticks that moved: ${[...runs.doing.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${k} at ${n}`).join("; ")}`);
      }
      const wood = woodRows.get(`${m} ${side}`);
      if (wood) {
        const padOf = (w: WoodPad): string => `${w.finger}, x ${w.x.toFixed(3)}, z ${w.z.toFixed(3)}, ${w.overFeltMm.toFixed(1)} mm over the felt's top, ${w.fromCentreMm.toFixed(1)} mm from the table's middle line (the outer edge ${(TABLE.radius * 1000).toFixed(0)} mm, the felt's ${(TABLE.feltRadius * 1000).toFixed(0)} mm), seed ${w.seed} tick ${w.tick}, ${w.name} step ${w.step}`;
        console.log(`      his ${side} pads against the table's solid at rest (${wood.ticks} ticks with money near): the lowest pad: ${wood.lowest ? `${padOf(wood.lowest)}: ${wood.lowest.fromCentreMm > TABLE.radius * 1000 ? `OUTSIDE the outer edge by ${(wood.lowest.fromCentreMm - TABLE.radius * 1000).toFixed(1)} mm` : `INSIDE the outer edge by ${(TABLE.radius * 1000 - wood.lowest.fromCentreMm).toFixed(1)} mm`}` : "none"}`);
        console.log(`        a pad more than ${WOOD_INSIDE_MM} mm under the table's top inside the outer edge at ${wood.inWood} ticks${wood.worst && wood.worst.mm > WOOD_INSIDE_MM ? `; the deepest ${wood.worst.mm.toFixed(1)} mm under the top there (${padOf(wood.worst)})` : ""}; a pad lower than the felt's top outside the outer edge at ${wood.lowOutside} ticks`);
        if (drawnTable) {
          const w = wood.drawnWorst;
          console.log(
            `      his ${side} pads against the table AS DRAWN at rest (${drawnTable.file}: the top of \`table.felt\` and \`table.rail\` under each pad's x and z, on a grid of ${(DRAWN_CELL_M * 1000).toFixed(0)} mm cells; the underside the lowest of those two and \`table.table\` there): ` +
              `a pad more than ${WOOD_INSIDE_MM} mm under the drawn top and over the underside at ${wood.drawnIn} of ${wood.ticks} ticks` +
              (w && w.mm > WOOD_INSIDE_MM ? `; the deepest ${w.mm.toFixed(1)} mm under the drawn top (${w.finger}, x ${w.x.toFixed(3)}, z ${w.z.toFixed(3)}, ${w.fromCentreMm.toFixed(1)} mm from the table's middle line, under \`table.${w.on}\`, the drawn top there ${w.topOverFeltMm.toFixed(1)} mm over the rules' felt and ${w.thickMm.toFixed(1)} mm over the drawn underside, the pad ${w.overFeltMm.toFixed(1)} mm over the rules' felt, seed ${w.seed} tick ${w.tick}, ${w.name} step ${w.step})` : "") +
              `; a pad under the drawn underside at ${wood.drawnUnder} ticks; a pad over no part of the drawn top and lower than the rules' felt at ${wood.drawnOff} ticks`,
          );
        }
      }
      // By the step (the lead's B1315 (4)): every performance at rest with a pad more than REACH_INSIDE_MM inside any money.
      for (const [k, r] of rows.filter(([k2, r2]) => k2.includes(REST_NAME) && r2.over > 0).sort((a, b) => b[1].over - a[1].over).slice(0, listMost)) {
        const steps = [...(reachStepOut.get(k)?.entries() ?? [])].sort((a, b) => a[0] - b[0]);
        console.log(`      ${k.slice(`${m} ${side} `.length)} AT REST, BY ITS STEP (${r.over} of ${r.ticks} ticks with a pad more than ${REACH_INSIDE_MM} mm inside any money; each finger's deepest pad in mm, 0.0 where none is inside; the thing, the hold and the tick at the step's deepest):`);
        for (const [step, st] of steps)
          console.log(`        step ${step}: ${st.over} of ${st.ticks} ticks; ${Object.entries(st.deep).map(([f, d]) => `${f} ${(d * 1000).toFixed(1)}`).join(", ")}${st.deepest > 0 ? `; ${st.thing}, the hold at [${st.hold.map((v) => v.toFixed(3)).join(", ")}], seed ${st.seed} tick ${st.tick}` : ""}`);
      }
      if (rest.over > 0) failures.push(`${m} ${side}: at rest a pad stands more than ${REACH_INSIDE_MM} mm inside money on the felt at ${rest.over} of ${rest.ticks} ticks (inside a pile of stacks at ${rest.overStack})`);
    }
    const worst = [...reachPerfOut.entries()].filter(([k, r]) => k.startsWith(`${m} `) && r.worst !== null).sort((a, b) => Math.round(b[1].worst!.mm * 10) - Math.round(a[1].worst!.mm * 10) || b[1].over - a[1].over);
    console.log(`  ${m}, THE TEN WORST (a hand and a performance each; by the deepest pad to a tenth of a mm, then by the ticks more than ${REACH_INSIDE_MM} mm inside):`);
    for (const [k, r] of worst.slice(0, 10)) console.log(`      ${line(k.slice(`${m} `.length), r)}`);
  }
}
if (times.length > 0)
  console.log(`the four draws (the three men and the table), seed ${seeds[0]}, the first ${times.length} ticks with a card in Vince's fan and in Donnie's: median ${median(times).toFixed(3)} ms, worst ${Math.max(...times).toFixed(3)} ms, mean ${(times.reduce((x, y) => x + y, 0) / times.length).toFixed(3)} ms; every tick of that night (${nightTicks}): mean ${(nightMs / Math.max(1, nightTicks)).toFixed(3)} ms (node, nothing rendered)`);
if (failures.length === 0) console.log(`men:glassnight: every pick-up and set-down under ${JUMP_MM} mm and ${JUMP_DEG} degree, no cut faster than a whole sip's fastest tick, and no face of a man's card within ${FACE_DEG} degrees of the line to a tested place of the seat's box nor turned to one at all (under ${FACE_BACK_DEG}), and at every lips' step read the level top 0 to ${LIPS_UNDER_MM} mm under the rim's lowest point${reach ? `, and at rest no pad more than ${REACH_INSIDE_MM} mm inside any money on the felt` : ""}`);
else {
  console.log(`men:glassnight: ${failures.length} bars not met${Number.isFinite(untilTick) ? ` (EACH NIGHT WALKED ONLY TO ITS TICK ${untilTick}: a part of a night)` : ""}`);
  for (const f of failures) console.log(`  ${f}`);
}
if (armsOff) console.log("men:glassnight: THE FOREARM'S AND THE CUFF'S ROWS WERE OFF (--arms-off): a run for the night's time only; it is no bar's row, and --check does not pass on it");
process.exit(check && (failures.length > 0 || armsOff) ? 1 : 0);
