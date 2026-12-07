#!/usr/bin/env npx tsx
// THE HANDS' FIXED TEST VIEWS, remade for a pass (kit/07-QUALITY-BAR.md: hands.h3, hands.h4, hands.seat, hands.fan),
// each grip of config hands.coreGrips holding its thing, and 3x frames of the fingers, nails, knuckles, palm and cuff.
//
//   npx tsx pipeline/look/bench/hands_tools/run_views.ts --out out/work/hands_passNN --tier film [--only h3,h4] [--trial 1]
//   [--handsDir <folder of other hand files>] [--mask 1]
//
// What is drawn, and by whom:
//   - the clay hands are the shipped files public/models/hands/*.glb, posed by the game's own poser
//     (src/hands/clay-pose.ts) from the game's own skeleton; a held thing sits where the game's own gripFor()
//     (src/hands/grips.ts) puts it, and the fan's cards where the table's fanCardPose() puts them;
//   - a held thing is drawn as the table's stand-in of its kind (src/scenes/table/kinds.ts: a box or a disc of the
//     kind's size and flat colour). The built things are the table unit's, not the hands';
//   - the light is the room's live light with nothing overridden. The studio frames hang the hands in front of the
//     look bench's grey card (bench=card); the seat frames are the game at a preset, from the seat.
// A proof is made from a clean commit: the runner refuses a tree with changes unless --trial 1 is given, and writes
// beside every picture a .record.json that names the full commit.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildSync } from "esbuild";
// @ts-ignore — JS helper module
import { args, openPage, pngOf, now, seconds, record } from "../../../../tools/lib/page.mjs";
// @ts-ignore — JS helper module
import { root, config } from "../../../../tools/lib/paths.mjs";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { HAND, fingerChain, qFacing, thumbChain } from "../../../../src/hands/skeleton";
import { CURLS, carryPose, knockPose, lookPose, restPose, watchPose } from "../../../../src/hands/poses";
import { elbowFor } from "../../../../src/hands/sleeve";
import { gameViews } from "../../../../src/capture/views";
import { gripFor, gripNameFor, heldAs } from "../../../../src/hands/grips";
import type { ThingShape } from "../../../../src/hands/port";
import { add, cross, norm, qAxis, qConj, qMul, rot, scale, sub } from "../../../../src/hands/math";
import { FAN, fanCardPose } from "../../../../src/scenes/table/cards";
import * as tableCards from "../../../../src/scenes/table/cards";
import { KINDS } from "../../../../src/scenes/table/kinds";
import { TABLE } from "../../../../src/scenes/table/layout";
import { FAN_PLATE_BELOW_MIDDLES_M } from "../../../../src/scenes/table/index";

/**
 * THE PLAYER'S FAN AS THE TABLE DRAWS IT (ruling B1271, 1): the table's `fanStepOf("You")` (0.33 rad between cards on
 * the table's commit f9dd156c) goes to `fanCardPose` as its fourth number. On a tree whose table has no such name
 * yet, the step is left out and the table's own (0.2 rad there) stands; `PLAYER_FAN_STEP` says which was used.
 */
export const PLAYER_FAN_STEP: number | undefined = (tableCards as unknown as { fanStepOf?: (seat: string) => number }).fanStepOf?.("You");
const playerFanCardPose = (hold: Pose, i: number, n: number): Pose => (fanCardPose as unknown as (hold: Pose, i: number, n: number, step?: number) => Pose)(hold, i, n, PLAYER_FAN_STEP);

const a = args();
const cfg = config();
const tier = a.flag("tier", "film") as "film" | "rough";
const outDir = resolve(a.flag("out", `out/work/hands_views`));
const only = String(a.flag("only", "")).split(",").filter((s: string) => s.length > 0);
const trial = a.flag("trial", "0") === "1";
const sleeveAsked = String(a.flag("sleeve", ""));
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
// A trial of other hand files: a folder that holds <side>-hand.<tier>.glb (given from the repo's root or whole).
const handsDir = resolve(root, a.flag("handsDir", "public/models/hands"));
// --mask 1: beside each frame, the same frame with the hands drawn as one flat colour (to read their outline from).
const maskAsked = a.flag("mask", "0"); // 1: the hands' whole outline in one colour; 2: by parts (left skin, right skin, the rest)
const wantMask = maskAsked === "1" || maskAsked === "2";
const maskParts = maskAsked === "2";
// Whether the nails, the button and the watch cast shadows: on the film tier yes, on the rough tier no (--smallShadows 1|0 says otherwise).
// --poke "<js>": a trial only. The words are run in the page once the hands are loaded, with hb (this tool's helper) in reach.
const poke = String(a.flag("poke", ""));
if (poke.length > 0 && !trial) { console.error("[views] --poke is for a trial (--trial 1), never for a proof"); process.exit(2); }
const smallShadows = a.flag("smallShadows", tier === "rough" ? "0" : "1") === "1";
mkdirSync(outDir, { recursive: true });

const gitOut = (...g: string[]) => execFileSync("git", g, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = gitOut("rev-parse", "HEAD");
const changes = gitOut("status", "--porcelain");
if (changes.length > 0 && !trial) {
  console.error(`[views] the tree has changes; a proof comes from a clean commit (or say --trial 1):\n${changes}`);
  process.exit(2);
}
const commitNamed = changes.length > 0 ? `${fullCommit}+changes` : fullCommit;

// ---------------------------------------------------------------- the small sums
const composePose = (parent: Pose, local: Pose): Pose => ({ p: add(parent.p, rot(parent.q, local.p)), q: qMul(parent.q, local.q) });
/** The table's own holdOf (src/hands/table-port.ts): the fan's frame from the held plate. */
const TO_HOLD: Quat = qAxis([1, 0, 0], -Math.PI / 2);
const holdOf = (thing: Pose, up: number): Pose => ({ p: add(thing.p, rot(thing.q, [0, 0, up])), q: qMul(thing.q, TO_HOLD) });

/** `face`: a card drawn as the table's own card with this face printed on it (the deck's index, src/game/cards.ts); none: a plain box. */
interface DrawnThing { shape: "box" | "disc"; size: Vec3; colour: number; pose: Pose; kind: string; face?: number }
/** The faces of a held fan, back card first: A of spades, K of hearts, K of clubs, 7 of diamonds, A of clubs (index = (rank - 2) * 4 + suit, suits c d h s). --faces 0: plain boxes. */
const FAN_FACES = a.flag("faces", "1") === "0" ? [] : [51, 46, 44, 21, 48];
interface DrawnHand { side: HandSide; wrist: Pose; pinch: number; curl: FiveFingers; around?: number; forearm?: Pose; grip?: string; gripName?: string }
interface Cam { place: Vec3; aim: Vec3; fov: number }
/**
 * THE LENS AT k TIMES (the lead's B1821, 2: "The seat's lens is 70 degrees upright at 1x. 3x is 26.3 degrees upright
 * and 6x is 13.3 degrees upright ... nothing else may be named 3x or 6x"): the angle whose half's tangent is the
 * lens's own divided by k, degrees upright. Before this the frames named x3 here were drawn at the angle divided
 * by 3: 23.33 degrees for the lens of 70.
 */
const times = (fov: number, k: number): number => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / k) * 180) / Math.PI;
interface Shot { name: string; page: "studio" | "seat"; cam: Cam; hands: DrawnHand[]; things: DrawnThing[]; mmPerPx?: number; note?: string; marks?: Record<string, Vec3> }

/** The shape the hands' port would hand to gripFor for a thing of a kind (src/hands/table-port.ts, shapeOf). */
const shapeOfKind = (kind: string, count?: number): ThingShape => {
  if (kind === "fan") return { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", ...(count ? { count } : {}), ...(PLAYER_FAN_STEP === undefined ? {} : { step: PLAYER_FAN_STEP }) };
  if (kind === "lamp_chain") return { id: "lamp_chain", kind: "lamp_chain", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.004, halfHeight: 0.06, flat: false, where: "room" };
  const k = KINDS[kind];
  if (!k) throw new Error(`no kind ${kind}`);
  const half = k.size[1] / 2;
  return { id: `${kind}.0`, kind, p: [0, 0, 0], q: [0, 0, 0, 1], radius: Math.min(k.size[0], k.size[2]) / 2, halfHeight: k.flat ? Math.min(half, 0.004) : half, ...(kind === "card" ? { halfLength: k.size[2] / 2 } : {}), flat: k.flat, where: "hand" };
};

/**
 * How far a thing held in the whole hand leans from upright in the approved pictures, degrees, toward the thumb.
 * MEASURED by measure.py (approved.thingTilt): the glass on H3, the roll and the beer bottle on H4. No approved picture
 * shows the whiskey bottle held; it takes the beer bottle's.
 */
const APPROVED_LEAN_DEG: Record<string, number> = { glass: 10.6, roll: 59.1, beer_bottle: 16.1, whiskey_bottle: 16.1 };
/**
 * How much of that bend is made (1: all of it), and where the bent hand's wrist goes from the sleeve's top, metres at
 * a right angle's bend. Tried on the rough tier: at 0.03 up the hand's heel is down inside the cuff, at 0.065 the
 * clay between hand and cuff shows as a thin neck.
 */
const BEND = Number(a.flag("bend", "1")), BEND_ASIDE = Number(a.flag("bendAside", "0.035")), BEND_UP = Number(a.flag("bendUp", "0.055"));
/**
 * How far the bent hand is then turned about the thing's own axis, degrees, so the fingers' side of the thing comes
 * round toward the viewer. STATED from H3 and H4: the fingers lie over the front of the thing with their nails to the
 * viewer and the thumb is seen on its other side; at 40 the thumb is hidden behind the thing, at 0 the fingers are.
 */
const ROUND = Number(a.flag("round", "25"));
/** A hand that holds a thing of a kind by the game's own grip, and the thing where that grip has it. */
const holding = (side: HandSide, wristIn: Pose, kind: string, cards = 5): { hand: DrawnHand; things: DrawnThing[] } => {
  const shape = shapeOfKind(kind, kind === "fan" ? cards : undefined);
  const grip = gripFor(side, shape);
  // A whole-hand grip has its thing across the palm. Shown palm to the viewer, the hand is bent at the wrist in the
  // picture's plane until the thing leans as it does in the approved picture, and the sleeve stays where it stood.
  const lean = APPROVED_LEAN_DEG[kind];
  const bent = grip.reach === "side" && wristIn.q === palmToViewer && lean !== undefined && BEND > 0;
  const turn = bent ? ((90 - lean!) * Math.PI) / 180 * BEND : 0;
  const s = side === "right" ? 1 : -1;
  const bentOnly: Pose = bent
    ? { p: add(wristIn.p, [s * Math.sin(turn) * BEND_ASIDE, Math.sin(turn) * BEND_UP, 0]), q: qMul(qAxis([0, 0, 1], s * turn), wristIn.q) }
    : wristIn;
  // ... and turned about the thing's own axis, so the fingers' side of the thing comes round toward the viewer
  const about = bent ? rot(qMul(bentOnly.q, grip.thingInHand.q), [0, 1, 0]) : ([0, 1, 0] as Vec3);
  const wrist: Pose = bent && ROUND !== 0 ? { p: bentOnly.p, q: qMul(qAxis(about, (s * ROUND * Math.PI) / 180), bentOnly.q) } : bentOnly;
  // the sleeve's place in the bent hand's own frame
  const forearm: Pose | undefined = bent ? { p: rot(qConj(wrist.q), sub(wristIn.p, wrist.p)), q: qMul(qConj(wrist.q), wristIn.q) } : undefined;
  // the fan has two places in the hand, by the wrist's turn off the level, as in the game's own step (heldAs)
  const as = heldAs(grip, wrist.q);
  const hand: DrawnHand = { side, wrist, pinch: grip.pinch, curl: as.curl, around: grip.around ?? 0, ...(forearm ? { forearm } : {}), grip: kind, gripName: grip.core ?? gripNameFor(shape) };
  const held = composePose(wrist, as.thingInHand);
  const card = KINDS.card!;
  if (kind === "fan") {
    const hold = holdOf(held, FAN.pivotM - FAN_PLATE_BELOW_MIDDLES_M);
    return { hand, things: Array.from({ length: cards }, (_, i) => ({ shape: "box" as const, size: card.size, colour: card.colour, pose: playerFanCardPose(hold, i, cards), kind: "card", ...(FAN_FACES[i] === undefined ? {} : { face: FAN_FACES[i] }) })) };
  }
  if (kind === "card") {
    const hold = holdOf(held, FAN.pivotM);
    return { hand, things: [{ shape: "box", size: card.size, colour: card.colour, pose: fanCardPose(hold, 0, 1), kind: "card" }] };
  }
  if (kind === "lamp_chain") return { hand, things: [{ shape: "disc", size: [0.008, 0.24, 0.008], colour: 0xb9a36a, pose: held, kind }] };
  const k = KINDS[kind]!;
  return { hand, things: [{ shape: k.shape, size: k.size, colour: k.colour, pose: held, kind }] };
};

// ---------------------------------------------------------------- the studio (in front of the bench's grey card)
// H3 is 2752x1536. MEASURED on H3 (pass 10's ruler): the open hand is 0.291 mm to the pixel. The studio frames are
// drawn at that scale, so a build frame and the approved picture lie side by side at one size.
const W = 2752, H = 1536;
const MM = 0.000291; // metres to the pixel at the hands' plane
const STUDIO_Z = -0.6, STUDIO_Y = 1.12, CAM_BACK = Number(a.flag("back", "1.9"));
const fovFor = (pxHigh: number) => (2 * Math.atan((pxHigh * MM) / 2 / CAM_BACK) * 180) / Math.PI;
/** The place in the studio of a pixel of an approved 2752x1536 sheet. */
const at = (px: number, py: number, z = STUDIO_Z): Vec3 => [(px - W / 2) * MM, STUDIO_Y - (py - H / 2) * MM, z];
const studioCam = (centre: Vec3 = [0, STUDIO_Y, STUDIO_Z], zoom = 1): Cam => ({ place: [centre[0], centre[1], STUDIO_Z + CAM_BACK], aim: [centre[0], centre[1], STUDIO_Z], fov: fovFor(H / zoom) });
const UP: Vec3 = [0, 1, 0];
const thumbToViewer = qFacing(UP, norm([-1, 0, 0.25])); // a right hand seen from its thumb's side: the O of a pinch is seen through
const palmToViewer = qFacing(UP, [0, 0, 1]);
const O_CURL: FiveFingers = [0.35, 0.35, 0.14, 0.18, 0.22];

// The wrists of H3's five hands: where the cuff's top edge meets the hand in the approved picture (pixels of H3).
const H3_WRISTS: [number, number][] = [[330, 965], [850, 965], [1360, 965], [1870, 975], [2380, 975]];
const h3Hands = (): { hands: DrawnHand[]; things: DrawnThing[] } => {
  const w = H3_WRISTS.map(([x, y]) => at(x, y));
  const fan = holding("right", { p: w[2]!, q: palmToViewer }, "fan");
  const glass = holding("right", { p: w[3]!, q: palmToViewer }, "glass");
  const cigar = holding("right", { p: w[4]!, q: palmToViewer }, "cigar");
  return {
    hands: [
      { side: "right", wrist: { p: w[0]!, q: palmToViewer }, pinch: 0, curl: [0, 0, 0, 0, 0] },
      { side: "right", wrist: { p: w[1]!, q: thumbToViewer }, pinch: 1, curl: O_CURL },
      fan.hand, glass.hand, cigar.hand,
    ],
    things: [...fan.things, ...glass.things, ...cigar.things],
  };
};

// H4: a hand pushing a banded stack on a surface, then a roll, the lighter, a peanut and the beer bottle.
const H4_WRISTS: [number, number][] = [[960, 900], [1500, 895], [1970, 900], [2490, 915]];
const H4_STACK: [number, number] = [490, 1020];
const h4Hands = (): { hands: DrawnHand[]; things: DrawnThing[] } => {
  const w = H4_WRISTS.map(([x, y]) => at(x, y));
  const roll = holding("right", { p: w[0]!, q: palmToViewer }, "roll");
  const lighter = holding("right", { p: w[1]!, q: palmToViewer }, "lighter");
  const peanut = holding("right", { p: w[2]!, q: thumbToViewer }, "peanut");
  const beer = holding("right", { p: w[3]!, q: palmToViewer }, "beer_bottle");
  // The pushing hand: a left hand, palm down, its index and middle tips resting on the stack's top.
  const stack = KINDS.stack!;
  const stackAt = at(H4_STACK[0], H4_STACK[1]);
  const slabTop = stackAt[1] - stack.size[1] / 2;
  const pushCurl: FiveFingers = [0.2, 0.22, 0.24, 0.27, 0.3];
  const q = qFacing(norm([0.84, -0.46, 0.28]), norm([0.42, -0.9, 0.05]));
  const tip = scale(add(fingerChain("left", 1, pushCurl[1])[3]!, fingerChain("left", 2, pushCurl[2])[3]!), 0.5);
  const want: Vec3 = [stackAt[0] + 0.01, stackAt[1] + stack.size[1] / 2 + HAND.tipRadius, stackAt[2]];
  const wrist: Pose = { p: sub(want, rot(q, tip)), q };
  return {
    hands: [{ side: "left", wrist, pinch: 0, curl: pushCurl, grip: "banded stack (pushed)" }, roll.hand, lighter.hand, peanut.hand, beer.hand],
    things: [
      { shape: "box", size: [0.62, 0.02, 0.36], colour: 0xc9c9cc, pose: { p: [stackAt[0] - 0.05, slabTop - 0.01, STUDIO_Z + 0.02], q: [0, 0, 0, 1] }, kind: "bench.slab" },
      { shape: stack.shape, size: stack.size, colour: stack.colour, pose: { p: stackAt, q: qAxis([0, 1, 0], 0.35) }, kind: "stack" },
      ...roll.things, ...lighter.things, ...peanut.things, ...beer.things,
    ],
  };
};

// Each core grip holding its thing, close, at H3's scale, once palm to the viewer and once from the thumb's side.
// A frame is a row of [core grip, kind, mm right of the frame's middle]. The two bottles are long and a whole-hand
// grip has them across the palm, so they stand further apart than the rest; no thing crosses a neighbour's hand.
const PITCH = 133;
const rowOf = (names: [string, string][]): [string, string, number][] => names.map(([n, k], i) => [n, k, (i - (names.length - 1) / 2) * PITCH]);
const GRIP_FRAMES: [string, string, number][][] = [
  [["card fan", "fan", -290], ["single card", "card", -155], ["banded stack", "stack", -20], ["roll", "roll", 150], ["whiskey glass", "glass", 295]],
  [["whiskey bottle", "whiskey_bottle", -258], ["beer bottle", "beer_bottle", 12], ["bottle opener", "bottle_opener", 235], ["lighter", "lighter", 345]],
  rowOf([["peanut", "peanut"], ["dice", "die"], ["car keys", "keys"], ["lamp chain", "lamp_chain"], ["ranking card", "ranking_card"]]),
  rowOf([["cigar", "cigar"], ["cigar cutter", "cigar_cutter"], ["house card", "house_card"]]),
];
const CORE = GRIP_FRAMES.flat();
const coreMissing = (cfg.hands.coreGrips as string[]).filter((g) => !CORE.some(([name]) => name === g));
if (coreMissing.length > 0) throw new Error(`core grips with no frame: ${coreMissing.join(", ")}`);
const gripFrames = (): Shot[] => {
  const shots: Shot[] = [];
  GRIP_FRAMES.forEach((row, f) => {
    for (const [view, q] of [["palm", palmToViewer], ["side", thumbToViewer]] as const) {
      const made = row.map(([name, kind, x]) => {
        const h = holding("right", { p: [x / 1000, STUDIO_Y - 0.075, STUDIO_Z], q }, kind);
        h.hand.grip = name;
        return h;
      });
      shots.push({ name: `grips${f + 1}_${view}`, page: "studio", cam: studioCam(), hands: made.map((m) => m.hand), things: made.flatMap((m) => m.things), mmPerPx: MM * 1000 });
    }
  });
  return shots;
};

// ---------------------------------------------------------------- the seat (the game at a preset, from the seat)
const SEAT_W = 2720, SEAT_H = 1530;
const SEAT_CAM: Cam = { place: [0, cfg.seat.eyeHeightM ?? 1.2, 0.9], aim: [0, 0.86, 0.05], fov: cfg.formats.seatFovDegrees };
const seatHands = (): { hands: DrawnHand[]; things: DrawnThing[]; rightKnuckles: Vec3 } => {
  // The left hand holds the fan up, faces to the holder; the right rests its fingers on a banded stack on the felt.
  const eye = SEAT_CAM.place;
  // the game's own pose for a fan held up to look (src/hands/poses.ts)
  const look = lookPose("left", cfg, gripFor("left", shapeOfKind("fan", 5)), eye);
  const fan = holding("left", { p: look.p, q: look.q }, "fan");
  const stack = KINDS.stack!;
  const stackAt: Vec3 = [0.1, TABLE.feltY + stack.size[1] / 2, 0.4];
  const curl: FiveFingers = [0.2, 0.2, 0.22, 0.25, 0.3];
  const q = qFacing(norm([-0.88, -0.2, -0.42]), norm([-0.12, -0.97, 0.2]));
  const tip = scale(add(fingerChain("right", 1, curl[1])[3]!, fingerChain("right", 2, curl[2])[3]!), 0.5);
  const want: Vec3 = [stackAt[0] - 0.01, stackAt[1] + stack.size[1] / 2 + HAND.tipRadius, stackAt[2]];
  const wrist: Pose = { p: sub(want, rot(q, tip)), q };
  return {
    hands: [fan.hand, { side: "right", wrist, pinch: 0, curl, grip: "banded stack (rested on)" }],
    things: [...fan.things, { shape: stack.shape, size: stack.size, colour: stack.colour, pose: { p: stackAt, q: qAxis([0, 1, 0], 0.5) }, kind: "stack" }],
    rightKnuckles: add(wrist.p, rot(q, [0, 0.01, HAND.knuckleZ])),
  };
};
const fanUp = (): { hands: DrawnHand[]; things: DrawnThing[]; centre: Vec3 } => {
  // hands.fan: the fan held up, close, faces to the holder (the game's lookPose: src/hands/poses.ts).
  const eye = SEAT_CAM.place;
  const { p, q } = lookPose("left", cfg, gripFor("left", shapeOfKind("fan", 5)), eye);
  const fan = holding("left", { p, q }, "fan");
  return { hands: [fan.hand], things: fan.things, centre: fan.things[2]!.pose.p };
};

// ---------------------------------------------------------------- near the eye (the game at a preset, from the seat)
// The player's own eye is the seat camera. A hand held up is about 0.3 m from it: the nearest a hand is drawn.
const NEAR_M = 0.3;
const seatLook = norm(sub(SEAT_CAM.aim, SEAT_CAM.place));
const nearPoint = (aside: number, up: number): Vec3 => add(add(SEAT_CAM.place, scale(seatLook, NEAR_M)), [aside, up, 0]);
/** A right hand that holds a glass upright near the eye, its forearm coming level from the player's right shoulder. */
const nearGlass = (): { hands: DrawnHand[]; things: DrawnThing[]; centre: Vec3 } => {
  const g = gripFor("right", shapeOfKind("glass"));
  const ang = (v: Vec3) => Math.atan2(v[0], v[2]);
  const sleeveInThing = rot(qConj(g.thingInHand.q), [0, 0, 1]);
  const thingQ = qAxis([0, 1, 0], ang([0.5, 0, 1]) - ang(sleeveInThing));
  const q = qMul(thingQ, qConj(g.thingInHand.q));
  const centre = nearPoint(0.05, -0.01);
  const made = holding("right", { p: sub(centre, rot(q, g.thingInHand.p)), q }, "glass");
  return { hands: [made.hand], things: made.things, centre };
};
/** Both forearms held level across the view near the eye, the fists knuckle to knuckle, their backs to the player. */
const nearRaised = (): { hands: DrawnHand[]; things: DrawnThing[]; leftSleeve: Vec3; rightSleeve: Vec3 } => {
  const c = nearPoint(0, 0);
  const away = norm([0, seatLook[1] * 0.4, seatLook[2]]);
  const one = (side: HandSide): DrawnHand => {
    const s = side === "right" ? 1 : -1;
    const fingers = norm([-s, 0, 0]);
    const palm = norm(sub(away, scale(fingers, away[0] * fingers[0])));
    return { side, wrist: { p: add(c, [s * 0.088, 0, 0]), q: qFacing(fingers, palm) }, pinch: 0, curl: CURLS.fist, grip: "fist, forearm level near the eye" };
  };
  return { hands: [one("left"), one("right")], things: [], leftSleeve: add(c, [-0.2, 0.03, 0]), rightSleeve: add(c, [0.2, 0.03, 0]) };
};
/** The open right hand held up near the eye, its palm to the player and its fingers up. */
const nearOpen = (): { hands: DrawnHand[]; things: DrawnThing[] } => {
  const up = norm(sub(UP, scale(seatLook, seatLook[1])));
  return { hands: [{ side: "right", wrist: { p: nearPoint(0.02, -0.075), q: qFacing(up, scale(seatLook, -1)) }, pinch: 0, curl: CURLS.open, grip: "open, palm to the eye" }], things: [] };
};

// ---------------------------------------------------------------- the game's own hands, to lay beside the approved pictures
/** The middle of a hand's knuckle row, on the back of the hand. */
const knucklesOf = (h: DrawnHand): Vec3 => add(h.wrist.p, rot(h.wrist.q, [0, 0.01, HAND.knuckleZ]));
/**
 * H5's hands are drawn about one and a half times as large as the seat's camera draws a hand at the table (MEASURED
 * on H5 against the seat frame: the cuff's width and the hand's width). A pack frame looks from the seat's own place
 * through a lens that much longer, at the middle between the two hands, so a tile of it is at H5's size.
 */
const PACK_ZOOM = 1.5;
const packCam = (hands: DrawnHand[]): Cam => {
  const k = hands.map(knucklesOf);
  const mid = scale(k.reduce((s, p) => add(s, p), [0, 0, 0] as Vec3), 1 / k.length);
  return { place: SEAT_CAM.place, aim: mid, fov: SEAT_CAM.fov / PACK_ZOOM };
};
const packMarks = (hands: DrawnHand[]): Record<string, Vec3> => Object.fromEntries(hands.map((h) => [h.side, knucklesOf(h)]));
/** Both hands where the game rests them on the player's side (src/hands/poses.ts, restPose). */
const packRest = (): { hands: DrawnHand[]; things: DrawnThing[] } => ({
  hands: (["left", "right"] as HandSide[]).map((side) => {
    const r = restPose(side, cfg);
    return { side, wrist: { p: r.p, q: r.q }, pinch: r.pinch, curl: r.curl, grip: "at rest (restPose)" };
  }),
  things: [],
});
/** The left hand holds the player's two cards where H5's left hand holds its fan; the right is a fist with its knuckles down on the felt (knockPose). */
const packPlay = (): { hands: DrawnHand[]; things: DrawnThing[] } => {
  const eye = SEAT_CAM.place;
  const look = lookPose("left", cfg, gripFor("left", shapeOfKind("fan", 2)), eye);
  const two = holding("left", { p: look.p, q: look.q }, "fan", 2);
  two.hand.grip = "the two cards (the card fan's grip)";
  const k = knockPose("right", cfg, [0.1, 0, 0.4], 0);
  return { hands: [two.hand, { side: "right", wrist: { p: k.p, q: k.q }, pinch: k.pinch, curl: k.curl, grip: "fist on the felt (knockPose)" }], things: two.things };
};
/**
 * The open hand where H3 has it, and where H3's pinch stands the game's own pinch with a small disc in it. The table
 * has no chip (src/scenes/table/kinds.ts): the disc is its bottle cap, the smallest round flat thing a pinch takes.
 */
const packStudio = (): { hands: DrawnHand[]; things: DrawnThing[] } => {
  const w = H3_WRISTS.map(([x, y]) => at(x, y));
  const cap = holding("right", { p: w[1]!, q: thumbToViewer }, "cap");
  cap.hand.grip = "pinch holding a bottle cap";
  return { hands: [{ side: "right", wrist: { p: w[0]!, q: palmToViewer }, pinch: 0, curl: [0, 0, 0, 0, 0], grip: "open hand" }, cap.hand], things: cap.things };
};

// ---------------------------------------------------------------- the sleeve's end (B417 2a, B440 3)
/**
 * The player's own view on the page (src/capture/views.ts, room.v1; src/capture/gamescene.ts draws "eyes" along it):
 * it looks 10.1 degrees below the level. SEAT_CAM above, the bench's own, looks 21.8 degrees below it from the same
 * place, so a SEAT_CAM frame shows 11.7 degrees more of what lies under the player's view than the page does.
 */
const GAME_CAM: Cam = { place: gameViews["room.v1"]!.from, aim: gameViews["room.v1"]!.aim, fov: cfg.formats.seatFovDegrees };
/** A wider lens from the page's own place and aim: the page's frame is its middle part, and the rest shows what the page cuts off. */
const WIDE_FOV = 110;
const asDrawn = (side: HandSide, h: { p: Vec3; q: Quat; pinch: number; curl: FiveFingers }, grip: string): DrawnHand => ({ side, wrist: { p: h.p, q: h.q }, pinch: h.pinch, curl: h.curl, grip });
const restOf = (side: HandSide): DrawnHand => asDrawn(side, restPose(side, cfg), "at rest (restPose)");
/** The farthest spot the knock key strikes (pipeline/look/bench/hands_pass27/far_knock.json), the right fist down on it; the left at rest. */
const farKnock = (): { hands: DrawnHand[]; things: DrawnThing[] } => ({
  hands: [restOf("left"), asDrawn("right", knockPose("right", cfg, [-0.0945076, TABLE.feltY, 0.1674762], 0), "fist on the felt at the farthest knock (knockPose)")],
  things: [],
});
/** The left wrist raised to read the watch (watchPose), the right at rest. */
const watchUp = (): { hands: DrawnHand[]; things: DrawnThing[]; wrist: Vec3; elbow: Vec3 } => {
  const w = watchPose(cfg, SEAT_CAM.place);
  return { hands: [asDrawn("left", w, "the watch raised to read (watchPose)"), restOf("right")], things: [], wrist: w.p, elbow: elbowFor("left", { p: w.p, q: w.q }).elbow };
};
/** The ranking card held up to read in the right hand (the game's lookPose for that kind); the left at rest. The card is a plain box here: its print is the table's. */
const rankUp = (): { hands: DrawnHand[]; things: DrawnThing[]; card: Vec3 } => {
  const look = lookPose("right", cfg, gripFor("right", shapeOfKind("ranking_card")), SEAT_CAM.place, "ranking_card");
  const held = holding("right", { p: look.p, q: look.q }, "ranking_card");
  return { hands: [restOf("left"), held.hand], things: held.things, card: held.things[0]!.pose.p };
};
/** The right arm stretched out, its hand carrying a chip over the pot; where a player who looks down at his own forearm looks. */
const armOut = (): { hands: DrawnHand[]; things: DrawnThing[]; forearm: Vec3 } => {
  const chip: ThingShape = { id: "chip", kind: "chip", p: [0, TABLE.feltY, 0.3], q: [0, 0, 0, 1], radius: 0.0195, halfHeight: 0.0017, flat: true, where: "table" };
  const h = carryPose("right", cfg, chip, [0, TABLE.feltY + 0.06, 0.08]);
  const e = elbowFor("right", { p: h.p, q: h.q }).elbow;
  const along = norm(sub(e, h.p));
  return { hands: [restOf("left"), asDrawn("right", h, "the arm stretched out over the pot (carryPose)")], things: [], forearm: add(h.p, scale(along, 0.3)) };
};

// ---------------------------------------------------------------- one hand alone in a grip, from the player's eyes (B1065, 2)
/**
 * The fan of five, a glass wrapped and a chip pinched, each hand alone, where the game's own poses have the hand
 * (the fan held up to look: lookPose; a thing carried over the felt: carryPose), from the player's own eyes at 3x,
 * aimed at the knuckles. stretch_marks.mts reads these frames' records and finds the edges the grip stretches most.
 */
const stretchShot = (side: HandSide, kind: "fan" | "glass" | "chip"): Shot => {
  const s = side === "right" ? 1 : -1;
  let made: { hand: DrawnHand; things: DrawnThing[] };
  if (kind === "fan") {
    const look = lookPose(side, cfg, gripFor(side, shapeOfKind("fan", 5)), GAME_CAM.place);
    made = holding(side, { p: look.p, q: look.q }, "fan");
  } else if (kind === "glass") {
    const h = carryPose(side, cfg, shapeOfKind("glass"), [s * 0.16, TABLE.feltY + 0.14, 0.42]);
    made = holding(side, { p: h.p, q: h.q }, "glass");
  } else {
    const chip: ThingShape = { id: "chip", kind: "chip", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.0195, halfHeight: 0.0017, flat: true, where: "hand" };
    const grip = gripFor(side, chip);
    const h = carryPose(side, cfg, chip, [s * 0.12, TABLE.feltY + 0.08, 0.36]);
    const as = heldAs(grip, h.q);
    made = {
      hand: { side, wrist: { p: h.p, q: h.q }, pinch: grip.pinch, curl: as.curl, around: grip.around ?? 0, grip: "chip", gripName: grip.core ?? gripNameFor(chip) },
      things: [{ shape: "disc", size: [0.039, 0.0034, 0.039], colour: 0xa8322c, pose: composePose({ p: h.p, q: h.q }, as.thingInHand), kind: "chip" }],
    };
  }
  return { name: `stretch_${kind}_${side}`, page: "seat", cam: { place: GAME_CAM.place, aim: knucklesOf(made.hand), fov: times(GAME_CAM.fov, 3) }, hands: [made.hand], things: made.things, note: `the ${side} hand alone: ${kind === "fan" ? "the fan of five held up to look" : kind === "glass" ? "a glass wrapped, carried over the felt" : "a chip pinched, carried over the felt"}; the player's own eyes, 3x, aimed at the knuckles` };
};
const STRETCH: Shot[] = (["fan", "glass", "chip"] as const).flatMap((kind) => (["left", "right"] as HandSide[]).map((side) => stretchShot(side, kind)));

// ---------------------------------------------------------------- the house card in the hand (the lead's B1347, 4)
/**
 * The house card in its own grip (src/hands/grips.ts, HOUSE_CARD_HOLD), each hand alone, where the game's own poses
 * have the hand (held up to look: lookPose; carried over the felt: carryPose), from the player's own eyes at 3x, aimed
 * at the knuckles. The card is the table's own kind's box (its size and colour), not its printed face.
 */
const houseShot = (side: HandSide, how: "look" | "carry"): Shot => {
  const s = side === "right" ? 1 : -1;
  const shape = shapeOfKind("house_card");
  const h = how === "look" ? lookPose(side, cfg, gripFor(side, shape), GAME_CAM.place, "house_card") : carryPose(side, cfg, shape, [s * 0.16, TABLE.feltY + 0.14, 0.42]);
  const made = holding(side, { p: h.p, q: h.q }, "house_card");
  return { name: `house_${how}_${side}`, page: "seat", cam: { place: GAME_CAM.place, aim: knucklesOf(made.hand), fov: times(GAME_CAM.fov, 3) }, hands: [made.hand], things: made.things, note: `the ${side} hand alone: the house card ${how === "look" ? "held up to look" : "carried over the felt"}, from the player's eyes at 3x` };
};
const HOUSE: Shot[] = (["look", "carry"] as const).flatMap((how) => (["left", "right"] as HandSide[]).map((side) => houseShot(side, how)));

// ---------------------------------------------------------------- the list
const h3 = h3Hands(), h4 = h4Hands(), seat = seatHands(), fanShot = fanUp(), nearG = nearGlass(), nearR = nearRaised(), nearO = nearOpen();
const packR = packRest(), packP = packPlay(), packS = packStudio();
const farK = farKnock(), watchU = watchUp(), armO = armOut(), rankU = rankUp();
const zoom = (name: string, of: { hands: DrawnHand[]; things: DrawnThing[] }, px: number, py: number): Shot => ({ name, page: "studio", cam: studioCam(at(px, py), 3), ...of, mmPerPx: (MM * 1000) / 3, note: `3x, centred on pixel ${px},${py} of the approved sheet` });
const SHOTS: Shot[] = [
  { name: "h3", page: "studio", cam: studioCam(), ...h3, mmPerPx: MM * 1000 },
  { name: "h4", page: "studio", cam: studioCam(), ...h4, mmPerPx: MM * 1000 },
  zoom("x3_fingers", h3, 370, 560),
  zoom("x3_palm", h3, 370, 800),
  zoom("x3_cuff", h3, 340, 1130),
  zoom("x3_pinch", h3, 840, 660),
  zoom("x3_nails", h3, 2390, 780),
  zoom("x3_knuckles", h4, 360, 800),
  zoom("x3_cuff_button", h4, 1490, 1010),
  ...gripFrames(),
  { name: "seat", page: "seat", cam: SEAT_CAM, hands: seat.hands, things: seat.things },
  { name: "seat_x3_right", page: "seat", cam: { place: SEAT_CAM.place, aim: seat.rightKnuckles, fov: times(SEAT_CAM.fov, 3) }, hands: seat.hands, things: seat.things, note: "3x, aimed at the right hand's knuckles" },
  { name: "fan", page: "seat", cam: SEAT_CAM, hands: fanShot.hands, things: fanShot.things },
  { name: "fan_close", page: "seat", cam: { place: SEAT_CAM.place, aim: fanShot.centre, fov: times(SEAT_CAM.fov, 3) }, hands: fanShot.hands, things: fanShot.things, note: "3x, aimed at the middle card" },
  { name: "near_glass", page: "seat", cam: SEAT_CAM, hands: nearG.hands, things: nearG.things, note: `the glass held ${NEAR_M} m from the eye` },
  { name: "close_glass", page: "seat", cam: { place: SEAT_CAM.place, aim: nearG.centre, fov: times(SEAT_CAM.fov, 3) }, hands: nearG.hands, things: nearG.things, note: "3x, aimed at the held glass" },
  { name: "near_open", page: "seat", cam: SEAT_CAM, hands: nearO.hands, things: nearO.things, note: `the open hand, palm to the eye, ${NEAR_M} m from it` },
  { name: "near_raised", page: "seat", cam: SEAT_CAM, hands: nearR.hands, things: nearR.things, note: `both forearms level, ${NEAR_M} m from the eye` },
  { name: "close_sleeve_left", page: "seat", cam: { place: SEAT_CAM.place, aim: nearR.leftSleeve, fov: times(SEAT_CAM.fov, 3) }, hands: nearR.hands, things: nearR.things, note: "3x, aimed at the top edge of the left sleeve" },
  { name: "close_sleeve_right", page: "seat", cam: { place: SEAT_CAM.place, aim: nearR.rightSleeve, fov: times(SEAT_CAM.fov, 3) }, hands: nearR.hands, things: nearR.things, note: "3x, aimed at the top edge of the right sleeve" },
  { name: "end_rest", page: "seat", cam: GAME_CAM, hands: packR.hands, things: [], note: "both hands where the game rests them; the player's own view" },
  { name: "end_rest_wide", page: "seat", cam: { ...GAME_CAM, fov: WIDE_FOV }, hands: packR.hands, things: [], note: `both hands where the game rests them; the player's own view opened to ${WIDE_FOV} degrees, so what lies under the page's frame shows (the page's frame is the middle ${(Math.tan((GAME_CAM.fov * Math.PI) / 360) / Math.tan((WIDE_FOV * Math.PI) / 360)).toFixed(4)} of this one, both ways)` },
  { name: "end_knock", page: "seat", cam: GAME_CAM, ...farK, note: "the right fist down at the farthest knock; the player's own view" },
  { name: "end_pot", page: "seat", cam: GAME_CAM, hands: armO.hands, things: [], note: "the right hand carrying a chip over the pot; the player's own view" },
  { name: "end_watch", page: "seat", cam: GAME_CAM, hands: watchU.hands, things: [], note: "the left wrist raised to read the watch; the player's own view" },
  { name: "end_watch_x3", page: "seat", cam: { place: GAME_CAM.place, aim: watchU.wrist, fov: times(GAME_CAM.fov, 3) }, hands: watchU.hands, things: [], note: "3x, aimed at the left wrist" },
  { name: "end_rank", page: "seat", cam: GAME_CAM, hands: rankU.hands, things: rankU.things, note: "the ranking card held up to read in the right hand; the player's own view" },
  { name: "end_rank_x3", page: "seat", cam: { place: GAME_CAM.place, aim: rankU.card, fov: times(GAME_CAM.fov, 3) }, hands: rankU.hands, things: rankU.things, note: "3x, aimed at the ranking card's middle" },
  { name: "end_low_knock", page: "seat", cam: SEAT_CAM, ...farK, note: "the right fist down at the farthest knock; the bench's lower view" },
  { name: "end_low_pot", page: "seat", cam: SEAT_CAM, hands: armO.hands, things: [], note: "the right hand carrying a chip over the pot; the bench's lower view" },
  { name: "end_arm_out", page: "seat", cam: { place: SEAT_CAM.place, aim: armO.forearm, fov: 100 }, hands: armO.hands, things: [], note: "the right arm stretched out over the pot; from the eye's place, looking down at the forearm 0.3 m up from the wrist, 100 degrees high" },
  { name: "pack_rest", page: "seat", cam: packCam(packR.hands), hands: packR.hands, things: packR.things, marks: packMarks(packR.hands), note: `both hands where the game rests them; from the seat, ${PACK_ZOOM}x` },
  { name: "pack_play", page: "seat", cam: packCam(packP.hands), hands: packP.hands, things: packP.things, marks: packMarks(packP.hands), note: `the two cards held up; a fist down on the felt; from the seat, ${PACK_ZOOM}x` },
  { name: "pack_studio", page: "studio", cam: studioCam(), ...packS, mmPerPx: MM * 1000, note: "the open hand; a pinch with a bottle cap in it" },
  ...STRETCH,
  ...HOUSE,
].filter((s) => only.length === 0 || only.some((o) => s.name === o || s.name.startsWith(o + "_") || (o === "grips" && s.name.startsWith("grips"))));

// ---------------------------------------------------------------- the page's own helper (plain JS, no second three.js)
const HELPER = `
(() => {
  const w = window;
  const SMALL_SHADOWS = ${smallShadows};
  const bench = w.vrPokerWorld.bench;
  const grp = bench.group;
  let top = grp; while (top.parent) top = top.parent;
  const home = bench.alone ? grp : top;
  if (bench.alone) {
    // the bench's group holds the card; bring the group to the room's origin so that a place is a place of the room
    for (const c of grp.children) c.position.add(grp.position);
    grp.position.set(0, 0, 0);
    grp.updateMatrixWorld(true);
  }
  const hb = (w.vrPokerHB = { rigs: { left: [], right: [] }, things: [], home, top, ctor: {} });
  hb.hideStandIns = () => top.traverse((o) => {
    if ((o.userData && (o.userData.standIn === 'hands.left-hand' || o.userData.standIn === 'hands.right-hand')) || o.name === 'hands.left-hand' || o.name === 'hands.right-hand') o.visible = false;
    // the game's own two clay hands (src/hands/built.ts), which the page draws at rest: the bench's are named with a number after
    if (o.name === 'hands.built.left' || o.name === 'hands.built.right') o.visible = false;
  });
  hb.load = async (side, bytes) => {
    const before = grp.children.length;
    const info = await bench.addHead(bytes.buffer, [0, 0, 0], 0);
    const added = grp.children[grp.children.length - 1];
    if (grp.children.length !== before + 1) throw new Error('the bench did not add the hand');
    home.add(added);
    added.name = 'hands.built.' + side + '.' + hb.rigs[side].length;
    added.visible = false;
    const rig = w.vrPokerClayPose.captureClayHandRest(added, { smallShadows: SMALL_SHADOWS });
    hb.rigs[side].push(rig);
    added.traverse((o) => {
      if (!o.isMesh) return;
      if (!hb.ctor.Geometry && o.geometry && o.geometry.type === 'BufferGeometry') { hb.ctor.Geometry = o.geometry.constructor; hb.ctor.Attribute = o.geometry.getAttribute('position').constructor; }
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!hb.ctor.Material && m && m.type === 'MeshStandardMaterial') hb.ctor.Material = m.constructor;
      // the one-mesh hand's material is a physical one (it carries its parts' shine): the standard one is the class it is made from
      if (!hb.ctor.Material && m && m.type === 'MeshPhysicalMaterial') hb.ctor.Material = Object.getPrototypeOf(m.constructor);
    });
    return { ...info, bones: Object.keys(rig.bones).length };
  };
  top.traverse((o) => { if (!hb.ctor.Mesh && o.isMesh && o.type === 'Mesh') hb.ctor.Mesh = o.constructor; });
  const geo = (pos, nor, idx) => {
    const g = new hb.ctor.Geometry();
    g.setAttribute('position', new hb.ctor.Attribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new hb.ctor.Attribute(new Float32Array(nor), 3));
    g.setIndex(new hb.ctor.Attribute(new Uint32Array(idx), 1));
    return g;
  };
  const box = (sx, sy, sz) => {
    const pos = [], nor = [], idx = [];
    const h = [sx / 2, sy / 2, sz / 2];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3, b = pos.length / 3;
      for (const [cu, cv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 0, 0]; p[ax] = s * h[ax]; p[u] = cu * h[u]; p[v] = cv * h[v];
        pos.push(p[0], p[1], p[2]);
        const n = [0, 0, 0]; n[ax] = s; nor.push(n[0], n[1], n[2]);
      }
      if (s > 0) idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
    }
    return geo(pos, nor, idx);
  };
  const disc = (r, high) => {
    const pos = [], nor = [], idx = [], N = 64;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      pos.push(r * c, -high / 2, r * s, r * c, high / 2, r * s); nor.push(c, 0, s, c, 0, s);
    }
    for (let i = 0; i < N; i++) { const b = i * 2; idx.push(b, b + 1, b + 3, b, b + 3, b + 2); }
    for (const s of [-1, 1]) {
      const b = pos.length / 3;
      pos.push(0, s * high / 2, 0); nor.push(0, s, 0);
      for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI * 2; pos.push(r * Math.cos(t), s * high / 2, r * Math.sin(t)); nor.push(0, s, 0); }
      for (let i = 1; i <= N; i++) { if (s > 0) idx.push(b, b + i + 1, b + i); else idx.push(b, b + i, b + i + 1); }
    }
    return geo(pos, nor, idx);
  };
  /**
   * A card of the table's own (ruling B1320, 5): the model, the printed sheet AND THE PROGRAM of the table's
   * 'every card' (src/scenes/table/draw.ts), as one card of its kind with one face. The card is drawn with the
   * table's own material, not a copy, so whatever the table's draw does to a card is done to this one; each of
   * the table's numbers for a card (its per-card attributes) is given for this one card: its face's place on the
   * sheet (cardUvOffset, the table's cardAtlasOffset: col / 13, row / 4) and 0 for every other (a card that is
   * no man's, as the player's are). Null where the page has no such card (the plain box is drawn).
   * (Before this the card was a copy with the table's program taken off and the face written into its map places.)
   */
  const printed = (index) => {
    let src = null;
    top.traverse((o) => { if (o.name === 'every card' && o.geometry && o.geometry.getAttribute('uv')) src = o; });
    const mat = src && (Array.isArray(src.material) ? null : src.material);
    if (!src || !mat || !mat.map || !src.isInstancedMesh) return null;
    const g = new hb.ctor.Geometry();
    const col = index >> 2, row = index & 3;
    const per = [];
    for (const n of Object.keys(src.geometry.attributes)) {
      const at = src.geometry.attributes[n];
      if (!at.isInstancedBufferAttribute) { g.setAttribute(n, at.clone()); continue; }
      const one = new at.constructor(new at.array.constructor(at.itemSize), at.itemSize);
      if (n === 'cardUvOffset') one.setXY(0, col / 13, row / 4);
      g.setAttribute(n, one);
      per.push(n);
    }
    if (!per.includes('cardUvOffset')) return null;
    if (src.geometry.index) g.setIndex(src.geometry.index.clone());
    const mesh = new src.constructor(g, mat, 1);
    mesh.setMatrixAt(0, new src.matrix.constructor());
    mesh.instanceMatrix.needsUpdate = true;
    mesh.userData.tablesOwn = { material: mat.name || mat.type, program: typeof mat.customProgramCacheKey === 'function' ? mat.customProgramCacheKey() : null, perCard: per };
    return { mesh };
  };
  hb.setThings = (list) => {
    for (const m of hb.things) { m.removeFromParent(); m.geometry.dispose(); if (!m.userData.tablesOwn) m.material.dispose(); }
    hb.things = [];
    for (const t of list) {
      const own = t.face === undefined ? null : printed(t.face);
      const m = own ? own.mesh : new hb.ctor.Mesh(t.shape === 'disc' ? disc(t.size[0] / 2, t.size[1]) : box(t.size[0], t.size[1], t.size[2]), new hb.ctor.Material({ color: t.colour, roughness: 0.85, metalness: 0 }));
      m.name = 'hands.bench.thing.' + t.kind;
      m.position.set(t.pose.p[0], t.pose.p[1], t.pose.p[2]);
      m.quaternion.set(t.pose.q[0], t.pose.q[1], t.pose.q[2], t.pose.q[3]);
      m.castShadow = true; m.receiveShadow = true;
      m.userData.spec = t;
      m.frustumCulled = own ? false : m.frustumCulled;
      home.add(m);
      hb.things.push(m);
    }
  };
  /** Poses the hands of a shot; returns each hand's tip errors and how deep its clay is inside each thing (mm). */
  hb.setHands = (hands) => {
    const used = { left: 0, right: 0 };
    for (const side of ['left', 'right']) for (const r of hb.rigs[side]) r.root.visible = false;
    const out = [];
    for (const h of hands) {
      const rig = hb.rigs[h.side][used[h.side]++];
      if (!rig) throw new Error('not enough ' + h.side + ' hands loaded');
      rig.root.visible = true;
      const tipErrs = w.vrPokerClayPose.poseClayHand(rig, h.side, h.wrist, h.pinch, h.curl, h.around || 0, h.forearm);
      rig.root.updateMatrixWorld(true);
      const all = hb.bones(rig), joints = {};
      for (const k of ['wrist', 'thumb-tip', 'index-finger-tip', 'middle-finger-tip', 'ring-finger-tip', 'pinky-finger-tip', 'middle-finger-phalanx-proximal']) if (all[k]) joints[k] = all[k].map((x) => Number(x.toFixed(5)));
      out.push({ side: h.side, grip: h.grip || null, tipErrs, inside: hb.inside(rig), joints });
    }
    return out;
  };
  /** The hands as one flat colour (on) or as they are (off): the frame then shows the hands' outline and nothing of their shading. */
  hb.flat = (on, parts) => {
    const mat = (hex) => new hb.ctor.Material({ color: 0x000000, emissive: hex, emissiveIntensity: 1, roughness: 1, metalness: 0 });
    for (const side of ['left', 'right']) for (const r of hb.rigs[side]) r.root.traverse((o) => {
      if (!o.isMesh) return;
      if (on) {
        if (!hb.flatMat) hb.flatMat = mat(0xff00ff);
        o.userData.hbWas = o.material; o.material = hb.flatMat;
        // by parts (the film tier, whose skin is a mesh of its own): the left skin and nails magenta, the right yellow, all else of a hand's file cyan
        if (parts) {
          if (!hb.partMats) hb.partMats = { left: mat(0xff00ff), right: mat(0xffff00), other: mat(0x00ffff) };
          o.material = /clay|nails/.test(o.name + ' ' + (o.parent ? o.parent.name : '')) ? hb.partMats[side] : hb.partMats.other;
        }
      } else if (o.userData.hbWas) { o.material = o.userData.hbWas; delete o.userData.hbWas; }
    });
  };
  /** How deep the hand's clay (its skinned points) is inside each drawn thing: the deepest point and how many are over 1 mm in. */
  hb.inside = (rig) => {
    const res = [];
    let clay = null;
    rig.root.traverse((o) => { if (o.isSkinnedMesh && (/clay/.test(o.name + ' ' + (o.parent ? o.parent.name : '')) || o.geometry.getAttribute('_part'))) clay = o; });
    if (!clay || hb.things.length === 0) return res;
    // the one-mesh hand (the rough tier): only its clay's points are asked, never the cuff's, the nails' or the shadow hand's
    const part = clay.geometry.getAttribute('_part');
    const mainTop = (() => {
      const r = clay.geometry.userData.shadowHand, ix = clay.geometry.getIndex();
      if (!r || !ix) return Infinity;
      let top = -1;
      for (let i = 0; i < r.main; i++) top = Math.max(top, ix.getX(i));
      return top;
    })();
    const isClay = (i) => i <= mainTop && (!part || Math.round(part.getX(i)) === 0);
    clay.skeleton.update();
    const V = rig.root.position.constructor, M = rig.root.matrixWorld.constructor;
    const v = new V(), l = new V(), inv = new M();
    const n = clay.geometry.getAttribute('position').count;
    const world = new Float32Array(n * 3);
    const rest = clay.geometry.getAttribute('position'), si = clay.geometry.getAttribute('skinIndex'), sw = clay.geometry.getAttribute('skinWeight');
    const handInv = new M();
    /** The bone with the most weight on a point of the clay. */
    const boneOf = (i) => {
      let best = 0, bw = -1;
      for (let k = 0; k < 4; k++) { const wgt = sw.getComponent(i, k); if (wgt > bw) { bw = wgt; best = si.getComponent(i, k); } }
      const b = clay.skeleton.bones[best];
      return b ? b.name : String(best);
    };
    for (let i = 0; i < n; i++) { clay.getVertexPosition(i, v); v.applyMatrix4(clay.matrixWorld); world[i * 3] = v.x; world[i * 3 + 1] = v.y; world[i * 3 + 2] = v.z; }
    for (const m of hb.things) {
      const t = m.userData.spec;
      if (t.kind === 'bench.slab') continue;
      m.updateMatrixWorld(true);
      inv.copy(m.matrixWorld).invert();
      let deepest = 0, over1 = 0, near = 0, deepestI = -1;
      const byBone = {};
      for (let i = 0; i < n; i++) {
        if (!isClay(i)) continue;
        l.set(world[i * 3], world[i * 3 + 1], world[i * 3 + 2]).applyMatrix4(inv);
        let d; // signed distance: negative inside
        if (t.shape === 'disc') {
          const dr = Math.hypot(l.x, l.z) - t.size[0] / 2, dy = Math.abs(l.y) - t.size[1] / 2;
          d = dr > 0 || dy > 0 ? Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) : Math.max(dr, dy);
        } else {
          const qx = Math.abs(l.x) - t.size[0] / 2, qy = Math.abs(l.y) - t.size[1] / 2, qz = Math.abs(l.z) - t.size[2] / 2;
          d = qx > 0 || qy > 0 || qz > 0 ? Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) : Math.max(qx, qy, qz);
        }
        if (d < 0.02) near++;
        if (-d > deepest) { deepest = -d; deepestI = i; }
        if (d < -0.001) { over1++; const b = boneOf(i); byBone[b] = (byBone[b] || 0) + 1; }
      }
      const out = { thing: t.kind, deepestMm: Number((deepest * 1000).toFixed(2)), pointsOver1mm: over1, pointsWithin20mm: near };
      if (deepestI >= 0 && deepest > 0.001) {
        // where the deepest point is: in the hand's own frame now, where it lies in the model at rest, and the bone that carries it most
        const mm = (x) => Number((x * 1000).toFixed(1));
        handInv.copy(rig.root.matrixWorld).invert();
        l.set(world[deepestI * 3], world[deepestI * 3 + 1], world[deepestI * 3 + 2]).applyMatrix4(handInv);
        out.deepestInHandMm = [mm(l.x), mm(l.y), mm(l.z)];
        out.deepestAtRestMm = [mm(rest.getX(deepestI)), mm(rest.getY(deepestI)), mm(rest.getZ(deepestI))];
        out.deepestBone = boneOf(deepestI);
        out.pointsOver1mmByBone = byBone;
      }
      if (near > 0) res.push(out);
    }
    return res;
  };
  /** Where each bone of a hand is in the room now. */
  hb.bones = (rig) => { const o = {}; const V = rig.root.position.constructor; for (const [k, b] of Object.entries(rig.bones)) { const p = new V(); b.getWorldPosition(p); o[k] = [p.x, p.y, p.z]; } return o; };
})();
`;

// ---------------------------------------------------------------- the run
const started = now();
const summary: Record<string, unknown> = { commit: commitNamed, tier, preset, seed, frame, handsDir, smallShadows, sleeve: sleeveAsked || "as the shot says", studio: { mmPerPx: MM * 1000, z: STUDIO_Z, y: STUDIO_Y, camBack: CAM_BACK }, seatCam: SEAT_CAM, shots: {} };
const clayPose = buildSync({ entryPoints: [resolve(root, "src/hands/clay-pose.ts")], bundle: true, format: "iife", globalName: "vrPokerClayPose", write: false }).outputFiles[0]!.text;

const runPage = async (which: "studio" | "seat", shots: Shot[]) => {
  if (shots.length === 0) return;
  const size = which === "studio" ? { width: W, height: H } : { width: SEAT_W, height: SEAT_H };
  const { page, close, consoleLines } = await openPage({ ...size, tier, seed, query: { preset, bench: which === "studio" ? "card" : "men", lamp: "1" } });
  try {
    await page.evaluate(async ({ preset, seed }: { preset: string; seed: number }) => {
      const t = await (window as any).vrPoker.makeTake({ preset, seed });
      await (window as any).vrPoker.loadTake(t.text);
    }, { preset, seed });
    await page.evaluate((f: number) => (window as any).vrPoker.still("room.v1", f), frame);
    await page.addScriptTag({ content: clayPose });
    await page.addScriptTag({ content: HELPER });
    const need = { left: Math.max(0, ...shots.map((s) => s.hands.filter((h) => h.side === "left").length)), right: Math.max(0, ...shots.map((s) => s.hands.filter((h) => h.side === "right").length)) };
    const loaded: Record<string, unknown> = {};
    for (const side of ["left", "right"] as const) {
      if (need[side] === 0) continue;
      const b64 = readFileSync(resolve(handsDir, `${side}-hand.${tier}.glb`)).toString("base64");
      await page.evaluate((b: string) => { (window as any).vrPokerHB.b64 = b; }, b64);
      for (let i = 0; i < need[side]; i++) {
        loaded[`${side}.${i}`] = await page.evaluate(async (side: string) => {
          const raw = atob((window as any).vrPokerHB.b64);
          const bytes = new Uint8Array(raw.length);
          for (let j = 0; j < raw.length; j++) bytes[j] = raw.charCodeAt(j);
          return (window as any).vrPokerHB.load(side, bytes);
        }, side);
      }
    }
    await page.evaluate(() => { (window as any).vrPokerHB.b64 = null; (window as any).vrPokerHB.hideStandIns(); });
    (summary as any)[`${which}Loaded`] = loaded;
    if (poke.length > 0) await page.evaluate((js: string) => { new Function("hb", js)((window as any).vrPokerHB); }, poke);
    for (const shot of shots) {
      const t0 = now();
      const res = await page.evaluate(async ({ shot, frame, wantMask, maskParts }: { shot: Shot; frame: number; wantMask: boolean; maskParts: boolean }) => {
        const hb = (window as any).vrPokerHB;
        hb.hideStandIns();
        hb.setThings(shot.things);
        const hands = hb.setHands(shot.hands);
        (window as any).vrPoker.setCamera(shot.cam.place, shot.cam.aim, shot.cam.fov);
        const dataUrl = await (window as any).vrPoker.still("room.v1", frame);
        const stats = (window as any).vrPoker.stats();
        let maskUrl: string | null = null;
        if (wantMask) { hb.flat(true, maskParts); maskUrl = await (window as any).vrPoker.still("room.v1", frame); hb.flat(false); }
        // the cards drawn as the table's own, and how (ruling B1320, 5)
        const own = hb.things.filter((m: any) => m.userData.tablesOwn);
        const tablesOwnCards = own.length ? { cards: own.length, ...own[0].userData.tablesOwn } : null;
        return { dataUrl, maskUrl, stats, hands, tablesOwnCards };
      }, { shot, frame, wantMask, maskParts });
      const file = resolve(outDir, `${shot.name}_${tier}.png`);
      writeFileSync(file, pngOf(res.dataUrl));
      if (res.maskUrl) writeFileSync(resolve(outDir, `${shot.name}_${tier}.mask.png`), pngOf(res.maskUrl));
      // where a shot's marked points fall on its frame, pixels (a plain pinhole: the camera has no roll)
      const fwd = norm(sub(shot.cam.aim, shot.cam.place)), right = norm(cross(fwd, UP)), upward = cross(right, fwd);
      const focal = size.height / 2 / Math.tan((shot.cam.fov * Math.PI) / 360);
      const dot = (u: Vec3, v: Vec3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const marks = shot.marks
        ? Object.fromEntries(Object.entries(shot.marks).map(([k, p]) => { const d = sub(p, shot.cam.place); const z = dot(d, fwd); return [k, [Math.round(size.width / 2 + (dot(d, right) / z) * focal), Math.round(size.height / 2 - (dot(d, upward) / z) * focal)]]; }))
        : null;
      const rec = {
        ...record({ what: `the hands' fixed test view ${shot.name}`, marks, tier, preset, seed, frame, handsDir, smallShadows, sleeve: sleeveAsked || "as the shot says", view: shot.name, page: which, camera: shot.cam, mmPerPx: shot.mmPerPx ?? null, note: shot.note ?? null, hands: shot.hands.map((h, i) => ({ ...h, ...res.hands[i] })), things: shot.things.map((t) => ({ kind: t.kind, shape: t.shape, size: t.size, pose: t.pose })), stats: res.stats, seconds: Number(seconds(t0).toFixed(1)) }),
        commit: commitNamed,
        tablesOwnCards: res.tablesOwnCards,
      };
      writeFileSync(file + ".record.json", JSON.stringify(rec, null, 2) + "\n");
      (summary.shots as any)[shot.name] = { file: `${shot.name}_${tier}.png`, seconds: rec.seconds, calls: res.stats?.perSample?.calls, triangles: res.stats?.perSample?.triangles, hands: res.hands };
      const worst = Math.max(0, ...res.hands.flatMap((h: any) => Object.values(h.tipErrs as Record<string, number>)));
      const deep = Math.max(0, ...res.hands.flatMap((h: any) => h.inside.map((x: any) => x.deepestMm)));
      console.log(`[views] ${shot.name} (${tier}): ${seconds(t0).toFixed(1)} s, worst tip error ${worst} mm, deepest clay in a thing ${deep} mm`);
    }
    for (const l of consoleLines.filter((l: string) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
  } finally {
    await close();
  }
};

// THE SLEEVE'S LINE. A hand whose shot gives no forearm is posed as the game poses it: the library aims its sleeve at
// the elbow by the seat (src/hands/sleeve.ts). A hand set out alone for the lens (the studio page, and the frames
// held near the eye, whose forearms were laid level by hand) has no seat to come from: its sleeve runs straight on.
// --sleeve straight|aimed asks for one or the other in every shot (a before and after pair).
const SLEEVE_STRAIGHT: Pose = { p: [0, 0, 0], q: [0, 0, 0, 1] };
for (const s of SHOTS) {
  const straight = sleeveAsked === "straight" || (sleeveAsked !== "aimed" && (s.page === "studio" || s.name.startsWith("near_") || s.name.startsWith("close_")));
  if (straight) s.hands = s.hands.map((h) => (h.forearm ? h : { ...h, forearm: SLEEVE_STRAIGHT }));
}
await runPage("studio", SHOTS.filter((s) => s.page === "studio"));
await runPage("seat", SHOTS.filter((s) => s.page === "seat"));
summary.madeSeconds = Number(seconds(started).toFixed(1));
writeFileSync(resolve(outDir, `summary_${tier}.json`), JSON.stringify(summary, null, 2) + "\n");
console.log(`[views] done in ${seconds(started).toFixed(1)} s -> ${outDir}`);
