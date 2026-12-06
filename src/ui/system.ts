// The ui system (src/core/CONTRACT.md, sections A and C): the one writer of world.ui. Each tick it
// reads the talk, the hands and the game and writes which captions show and where they hang, whether
// the help is open, the name of the player's hand, and which screen the page is on.
// init and step run with no browser; the drawing is in words3d.ts, loaded only by build.
import { copy } from "../copy";
import { readingFocusTarget, stepReadingFocus, type FocusRamp } from "../capture/focus";
import type { ManName } from "../game/events";
import { look, type ShowcaseConfig } from "../core/config";
import type { Caption, Ctx, FrameInfo, Inputs, Quat, Stage, System, Vec3, World } from "../core/world";
import { armAim, SLEEVE } from "../hands/sleeve";
import { CHARACTERS, headBox, manPose } from "../scenes/sal/puppet/api";
import { KINDS } from "../scenes/table/kinds";
import { captionParts, type CaptionPart } from "../talk/captions";
import { LINE } from "../talk/data";
import { captionSize, handNameSize } from "./cards";
import { boxOfPlacement, eyesView, overlaps, placeCaption, rectOfBox, startPlaceCaption, stillGood, stillInView, turn, turnedTo, type Box, type PlaceJob, type Placement, type PlacerInput } from "./placer";
import { ui } from "./tuning";

export const PRESS_HELP = "watch.help";
/** The names the hands' watch gives the two press-and-hold items (src/hands/system.ts), and the ui's names for them. */
const HELD: Record<string, "setSeat" | "leave"> = { seat: "setSeat", leave: "leave" };

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/**
 * The box no caption may cover: a man's head, his hair and what he has in his mouth, where his pose
 * puts them at the world's tick (the men's own answer, src/scenes/sal/puppet/api.ts). The ui's step
 * asks it of the tick that is drawn, one on from the tick being stepped.
 */
export const faceBox = (world: Readonly<World>, man: ManName, c: ShowcaseConfig): Box => headBox(world, man, c);

/** Extract both face boxes and hand/fan obstacle boxes from a single `manPose` pass per man (3 poses total instead of 9). */
const menFacesAndObstacles = (
  world: Readonly<World>,
  c: ShowcaseConfig,
  precomputedFaces?: Box[],
): { faces: Box[]; menHands: Box[]; obstacles: Box[]; tableObstacles: Box[] } => {
  const faces: Box[] = precomputedFaces ? precomputedFaces.slice() : [];
  const menHands: Box[] = [];
  const obstacles: Box[] = [];
  const tableObstacles: Box[] = [];
  for (let mi = 0; mi < MEN.length; mi++) {
    const man = MEN[mi];
    const p = manPose(world, man, c);
    if (!precomputedFaces) faces.push(headBox(world, man, c));
    const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
    const handRad = limb * 1.2;
    const hands: [Vec3, string | null][] = [
      [p.handL, p.holdsL],
      [p.handR, p.holdsR],
    ];
    for (const [hp, holds] of hands) {
      const holdingCards = holds === "cards" || holds === "card";
      const r = Math.max(handRad, holdingCards ? 0.075 : 0.055);
      const topExtra = holdingCards ? 0.07 : 0;
      obstacles.push({
        min: [hp[0] - r, hp[1] - r, hp[2] - r],
        max: [hp[0] + r, hp[1] + r + topExtra, hp[2] + r],
      });
      const tr = Math.max(limb, holdingCards ? 0.065 : 0.045);
      menHands.push({
        min: [hp[0] - tr, hp[1] - tr, hp[2] - tr],
        max: [hp[0] + tr, hp[1] + tr, hp[2] + tr],
      });
    }
  }
  for (const thing of world.things.list) {
    if (thing.where === "away") continue;
    const spot = thing.data.spot;
    if (thing.kind === "card") {
      if (thing.owner === "You") continue;
      if (spot !== "fan" && thing.where !== "hand" && thing.where !== "man") continue;
      const pad = 0.055;
      obstacles.push({
        min: [thing.p[0] - pad, thing.p[1] - pad, thing.p[2] - pad],
        max: [thing.p[0] + pad, thing.p[1] + pad, thing.p[2] + pad],
      });
      continue;
    }
    if (thing.where !== "table") continue;
    // B420 (2): keep captions clear of the lying ranking card, pot stacks/bills/rolls, and served order items in orderLandings.
    const isRankingCard = thing.kind === "ranking_card";
    const isPotMoney =
      (thing.kind === "stack" || thing.kind === "bill" || thing.kind === "roll") &&
      (spot === "pot" || thing.owner === "pot" || Math.hypot(thing.p[0], thing.p[2]) < 0.28);
    const inOrderLanding =
      thing.p[0] >= -0.51 && thing.p[0] <= 0.51 && thing.p[2] >= -0.101 && thing.p[2] <= 0.29;
    const isServedOrder =
      thing.kind === "house_card" ||
      thing.data.order != null ||
      thing.data.served != null ||
      (inOrderLanding && thing.kind !== "stack" && thing.kind !== "bill" && thing.kind !== "roll");
    if (!isRankingCard && !isPotMoney && !isServedOrder) continue;
    const sz = KINDS[thing.kind]?.size ?? [0.08, 0.08, 0.08];
    const hx = Math.max(0.025, sz[0] * 0.5 + 0.008);
    const hy = Math.max(0.012, sz[1] * 0.5 + 0.008);
    const hz = Math.max(0.025, sz[2] * 0.5 + 0.008);
    tableObstacles.push({
      min: [thing.p[0] - hx, thing.p[1] - hy, thing.p[2] - hz],
      max: [thing.p[0] + hx, thing.p[1] + hy, thing.p[2] + hz],
    });
  }
  return { faces, menHands, obstacles, tableObstacles };
};

/** Boxes around every man's two hands and every man's held card/fan (B401 1d, Fault 5). */
export const menHandsAndFansBoxes = (world: Readonly<World>, c: ShowcaseConfig): Box[] => menFacesAndObstacles(world, c).obstacles;

/** Boxes around the player's own left & right hands (wrist, palm/fingers, forearm and upper sleeve to SLEEVE.endM) and any player-held card (B555 4c, B1255 2, B1309 4). */
export const playerHandObstacles = (
  world: Readonly<World>,
  r = 0.065,
  wristOnly = false,
  c?: ShowcaseConfig,
): Box[] => {
  const out: Box[] = [];
  for (const side of ["left", "right"] as const) {
    const h = world.hands[side];
    if (!h?.wrist) continue;
    const wp = h.wrist.p;
    const pts: Vec3[] = [wp];
    if (!wristOnly) {
      const fwd = turn([0, 0, -0.09], h.wrist.q);
      pts.push([wp[0] + fwd[0], wp[1] + fwd[1], wp[2] + fwd[2]]);
    }
    for (const pt of pts) {
      out.push({
        min: [pt[0] - r, pt[1] - r, pt[2] - r],
        max: [pt[0] + r, pt[1] + r, pt[2] + r],
      });
    }
    if (!wristOnly) {
      // armAim returns forearm/upper poses in hand-local frame; transform the sleeve's own cross-section
      // (SLEEVE.endHalfWideM x SLEEVE.endHalfDeepM) through wrist.q into room space out to SLEEVE.endM (0.52 m).
      const aim = armAim(side, h.wrist, c);
      const pushRing = (pose: { p: Vec3; q: Quat }, z: number, hw: number, hd: number) => {
        let x0 = Infinity, y0 = Infinity, z0 = Infinity;
        let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
        for (const [lx, ly] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]] as const) {
          const inHand = turn([lx, ly, z], pose.q);
          const inRoom = turn([inHand[0] + pose.p[0], inHand[1] + pose.p[1], inHand[2] + pose.p[2]], h.wrist.q);
          const wx = inRoom[0] + wp[0], wy = inRoom[1] + wp[1], wz = inRoom[2] + wp[2];
          if (wx < x0) x0 = wx; if (wx > x1) x1 = wx;
          if (wy < y0) y0 = wy; if (wy > y1) y1 = wy;
          if (wz < z0) z0 = wz; if (wz > z1) z1 = wz;
        }
        out.push({ min: [x0, y0, z0], max: [x1, y1, z1] });
      };
      for (const z of [SLEEVE.forearmM * 0.35, SLEEVE.forearmM * 0.7, SLEEVE.forearmM]) {
        pushRing(aim.forearm, z, SLEEVE.endHalfWideM, SLEEVE.endHalfDeepM);
      }
      const upperLen = SLEEVE.endM - SLEEVE.forearmM;
      for (const z of [SLEEVE.forearmM + upperLen * 0.35, SLEEVE.forearmM + upperLen * 0.7, SLEEVE.endM]) {
        pushRing(aim.upper, z, SLEEVE.endHalfWideM, SLEEVE.endHalfDeepM);
      }
    }
  }
  for (const thing of world.things.list) {
    if (thing.where !== "hand") continue;
    const pad = 0.065;
    out.push({
      min: [thing.p[0] - pad, thing.p[1] - pad, thing.p[2] - pad],
      max: [thing.p[0] + pad, thing.p[1] + pad, thing.p[2] + pad],
    });
  }
  return out;
};

/** The box around the player's cards, wherever they are; null when he has none on the table or in his hands. */
export const playerCardsBox = (world: Readonly<World>): Box | null => {
  let box: Box | null = null;
  for (const thing of world.things.list) {
    if (thing.kind !== "card" || thing.owner !== "You" || thing.where === "away") continue;
    if (!box) box = { min: [...thing.p], max: [...thing.p] };
    for (let i = 0; i < 3; i++) {
      box.min[i] = Math.min(box.min[i], thing.p[i]);
      box.max[i] = Math.max(box.max[i], thing.p[i]);
    }
  }
  if (box) for (let i = 0; i < 3; i++) {
    box.min[i] -= ui.cardPadM;
    box.max[i] += ui.cardPadM;
  }
  return box;
};

/** Angle in degrees between the left watch dial's face normal (+y in wrist space) and the eye. */
export const watchAngleDeg = (world: Readonly<World>, eye: Vec3): number => {
  const wrist = world.hands.left.wrist;
  const out = turn([0, 1, 0], wrist.q);
  const to: Vec3 = [eye[0] - wrist.p[0], eye[1] - wrist.p[1], eye[2] - wrist.p[2]];
  const l = Math.hypot(to[0], to[1], to[2]);
  if (l <= 0) return 180;
  const cos = Math.max(-1, Math.min(1, (out[0] * to[0] + out[1] * to[1] + out[2] * to[2]) / l));
  return (Math.acos(cos) * 180) / Math.PI;
};

/** Is the watch's face turned to the eyes? The watch sits on the back of the left wrist, whose own y axis points out of it. */
const watchIsUp = (world: Readonly<World>, eye: Vec3): boolean => watchAngleDeg(world, eye) <= ui.watch.upWithinDegrees;

/** Per-world help-card forearm-fold state (Fault 6, B401 4a), kept internal to the UI unit without changing UiSlice. */
const helpFoldMap = new WeakMap<object, { foldedDown: boolean; foldSince: number }>();
export const helpFoldStateOf = (world: Readonly<World>): { foldedDown: boolean; foldSince: number } => {
  let st = helpFoldMap.get(world);
  if (!st) {
    st = { foldedDown: false, foldSince: 0 };
    helpFoldMap.set(world, st);
  }
  return st;
};

/** The rows of a caption, parted from its text. */
export const captionRows = (caption: Pick<Caption, "text">): string[] => caption.text.split("\n");

/** Cached caption parts and max plate size per spoken line (depends only on lineId, startTick, endTick, and config). */
interface CachedLineInfo {
  parts: CaptionPart[];
  texts: string[];
  maxW: number;
  maxH: number;
}
const lineInfoCache = new Map<string, CachedLineInfo>();
const getLineInfo = (lineId: string, startTick: number, endTick: number, c: ShowcaseConfig): CachedLineInfo | null => {
  const key = `${lineId}|${startTick}|${endTick}|${c.captions.charactersPerLine}|${c.captions.maxLines}|${c.captions.textHeightDegrees}`;
  const hit = lineInfoCache.get(key);
  if (hit) return hit;
  const row = LINE.get(lineId);
  if (!row) return null;
  const parts = captionParts(lineId, startTick, endTick, c);
  const texts: string[] = [];
  let maxW = 0;
  let maxH = 0;
  for (const p of parts) {
    const rows = p.rows.map(([from, to]) => row.spoken.slice(from, to));
    texts.push(rows.join("\n"));
    const s = captionSize(rows, c);
    if (s.widthCaps > maxW) maxW = s.widthCaps;
    if (s.heightCaps > maxH) maxH = s.heightCaps;
  }
  const info: CachedLineInfo = { parts, texts, maxW, maxH };
  if (lineInfoCache.size > 256) lineInfoCache.clear();
  lineInfoCache.set(key, info);
  return info;
};

interface PendingPlaceJob {
  job: PlaceJob;
  phase: "primary" | "noLookahead" | "steppedLa" | "steppedBase";
  startedTick: number;
  slideSince: number;
  input: PlacerInput;
  taken: Box[];
  laFaces: Box[];
  steppedFaces: Box[] | null;
  old: Caption["place"] | undefined;
  canKeepOldOnSoft: boolean;
}
/** Per-world caption placement state: active slide targets and last full pose-check signature so steady captions don't re-solve poses every tick. */
interface WorldUiCache {
  slideTargets: Map<string, { target: Placement; startedTick: number }>;
  softBlocked: Map<string, string>;
  pendingJobs: Map<string, PendingPlaceJob>;
  lastCheckTick: number;
  headP: Vec3;
  headQ: Quat;
  actionsKey: string;
  linesKey: string;
  cardsSig: string;
  lastMinFaceGap: number;
  rankingOpenLinear: number;
  refusalTurnKey: string;
  refusalCount: number;
  refusalText: string | null;
  refusalUntilTick: number;
  focusRamp: FocusRamp;
}
const uiCacheMap = new WeakMap<object, WorldUiCache>();
const uiCacheOf = (world: Readonly<World>): WorldUiCache => {
  let c = uiCacheMap.get(world);
  if (!c) {
    c = {
      slideTargets: new Map(),
      softBlocked: new Map(),
      pendingJobs: new Map(),
      lastCheckTick: -999,
      headP: [0, 0, 0],
      headQ: [0, 0, 0, 1],
      actionsKey: "",
      linesKey: "",
      cardsSig: "",
      lastMinFaceGap: 0,
      rankingOpenLinear: 0,
      refusalTurnKey: "",
      refusalCount: 0,
      refusalText: null,
      refusalUntilTick: -1,
      focusRamp: { blend: 0, nearM: 1.25 },
    };
    uiCacheMap.set(world, c);
  }
  return c;
};

const init = (world: World, ctx: Ctx): void => {
  // The capture switch (config captions.captureSwitch) may already have been set on the slice; it is kept.
  const on = world.ui ? world.ui.captionsOn : ctx.config.captions.on;
  world.ui = { captionsOn: on, captions: [], helpOpen: false, handName: null, watchUp: false, screen: "page", helpSince: 0, hold: null };
  (world.ui as { rankingOpen?: number; refusalLine?: string | null; focus?: FocusRamp }).rankingOpen = 0;
  (world.ui as { rankingOpen?: number; refusalLine?: string | null; focus?: FocusRamp }).refusalLine = null;
  (world.ui as { rankingOpen?: number; refusalLine?: string | null; focus?: FocusRamp }).focus = { blend: 0, nearM: 1.25 };
  uiCacheMap.set(world, {
    slideTargets: new Map(),
    softBlocked: new Map(),
    pendingJobs: new Map(),
    lastCheckTick: -999,
    headP: [0, 0, 0],
    headQ: [0, 0, 0, 1],
    actionsKey: "",
    linesKey: "",
    cardsSig: "",
    lastMinFaceGap: 0,
    rankingOpenLinear: 0,
    refusalTurnKey: "",
    refusalCount: 0,
    refusalText: null,
    refusalUntilTick: -1,
    focusRamp: { blend: 0, nearM: 1.25 },
  });
  helpFoldMap.set(world, { foldedDown: false, foldSince: 0 });
};

const MAX_SLIDE_DEG_PER_TICK = 0.75; // <= 45 deg/s; never jumps (> 1 deg in one tick), B405 item 4

const slidePlacement = (
  eye: Vec3,
  from: NonNullable<Caption["place"]>,
  to: { p: Vec3; q: [number, number, number, number]; widthM: number; heightM: number; atEdge: boolean },
  tick: number,
  maxDeg = MAX_SLIDE_DEG_PER_TICK,
): NonNullable<Caption["place"]> => {
  const ax = from.p[0] - eye[0];
  const ay = from.p[1] - eye[1];
  const az = from.p[2] - eye[2];
  const bx = to.p[0] - eye[0];
  const by = to.p[1] - eye[1];
  const bz = to.p[2] - eye[2];
  const la = Math.hypot(ax, ay, az);
  const lb = Math.hypot(bx, by, bz);
  if (la < 1e-6 || lb < 1e-6) return { ...to, sinceTick: tick };
  const dot = Math.max(-1, Math.min(1, (ax * bx + ay * by + az * bz) / (la * lb)));
  const deg = (Math.acos(dot) * 180) / Math.PI;
  if (deg <= maxDeg) return { ...to, sinceTick: tick };
  const t = maxDeg / deg;
  const p: Vec3 = [
    from.p[0] + (to.p[0] - from.p[0]) * t,
    from.p[1] + (to.p[1] - from.p[1]) * t,
    from.p[2] + (to.p[2] - from.p[2]) * t,
  ];
  // B872: turnedTo(eye, p) faces the plate toward the eyes (never mirrored from behind).
  const q = turnedTo(eye, p);
  const widthM = from.widthM + (to.widthM - from.widthM) * t;
  const heightM = from.heightM + (to.heightM - from.heightM) * t;
  return { p, q, widthM, heightM, atEdge: to.atEdge, sinceTick: tick };
};

const step = (world: World, inputs: Inputs, tick: number, ctx: Ctx): void => {
  const c = ctx.config;
  const u = world.ui;
  const view = world.game.view;
  u.screen = !world.game.started ? "page" : view && view.nightOver ? "over" : "seated";

  // The watch: one press opens the help, the next closes it.
  const presses = world.hands.presses;
  const foldSt = helpFoldStateOf(world);
  if (presses.includes(PRESS_HELP)) {
    u.helpOpen = !u.helpOpen;
    u.helpSince = tick;
    if (u.helpOpen) {
      const ang = watchAngleDeg(world, inputs.head.p);
      foldSt.foldedDown = ang > 40;
      foldSt.foldSince = tick;
    } else {
      foldSt.foldedDown = false;
      foldSt.foldSince = tick;
    }
  } else if (u.helpOpen) {
    // Fault 6 (B401 4a): outside the reading pose (> 40 deg off the eye) the card folds flat along the forearm;
    // inside 30 deg it stands again (0.25 s each way). helpOpen and handName do not change.
    const ang = watchAngleDeg(world, inputs.head.p);
    if (!foldSt.foldedDown && ang > 40) {
      foldSt.foldedDown = true;
      foldSt.foldSince = tick;
    } else if (foldSt.foldedDown && ang < 30) {
      foldSt.foldedDown = false;
      foldSt.foldSince = tick;
    }
  }
  // The hands say what a fingertip rests on and since when (world.hands.more.watch); the ui only shows it.
  const watch = world.hands.more ? world.hands.more.watch : null;
  const held = u.helpOpen && watch && watch.touching ? HELD[watch.touching] ?? null : null;
  u.hold = held && watch ? { item: held, fromTick: watch.touchingSince } : null;
  // The hands' own reading of the raised wrist is the one the watch answers to; with no hands state, the wrist's turn alone.
  u.watchUp = watch ? watch.up : watchIsUp(world, inputs.head.p);

  // The name of his hand shows under the fan while the help is open (kit/02-SUBJECT.md, Help). The game names it.
  u.handName = u.helpOpen && view ? view.seats.You.handName : null;

  // B485 (2, 3): Folded ranking card hinge (0 closed on table, 1 open in hand), eased 0.25 s each way.
  // Written to world.ui.rankingOpen (our own slice per src/core/CONTRACT.md); table/draw.ts reads it.
  const rkThing = world.things.list.find((t) => t.kind === "ranking_card");
  const rkHeld = rkThing ? rkThing.where === "hand" : false;
  const rkRate = 1 / Math.max(1, Math.round(0.25 * c.clock.tickHz));
  const cache = uiCacheOf(world);
  cache.rankingOpenLinear = Math.max(0, Math.min(1, cache.rankingOpenLinear + (rkHeld ? rkRate : -rkRate)));
  const s = cache.rankingOpenLinear;
  (u as { rankingOpen?: number }).rankingOpen = s * s * (3 - 2 * s);

  // B397 (d): Refusal line — shown for 3 s at the hand-name plate's place after two refused moves in one turn;
  // never shown on the first refusal; per-turn count resets when the turn passes.
  const turnKey = `${view?.handNumber ?? 0}|${view?.stage ?? ""}|${world.game.pending?.actor ?? ""}|${world.game.pending?.what ?? ""}`;
  const turnPassed =
    (cache.refusalTurnKey !== "" && turnKey !== cache.refusalTurnKey) ||
    world.game.happenings.some(
      (h) =>
        h.kind === "hand_started" ||
        h.kind === "hand_ended" ||
        h.kind === "turn_started" ||
        h.kind === "draw_turn_started" ||
        ((h.kind === "move" || h.kind === "cards_swapped" || h.kind === "ante_paid") && h.seat === "You"),
    );
  cache.refusalTurnKey = turnKey;
  if (turnPassed) {
    cache.refusalCount = 0;
    cache.refusalText = null;
    cache.refusalUntilTick = -1;
  }
  const refusalTicks = Math.max(1, Math.round(3 * ctx.clock.tickHz));
  for (const h of world.game.happenings) {
    if (h.kind !== "move_refused") continue;
    cache.refusalCount += 1;
    if (cache.refusalCount >= 2) {
      cache.refusalText = copy.world.refusal[h.reason] ?? copy.world.refusal.not_now;
      cache.refusalUntilTick = tick + refusalTicks;
    }
  }
  (u as { refusalLine?: string | null }).refusalLine =
    cache.refusalText !== null && tick < cache.refusalUntilTick ? cache.refusalText : null;

  // B542 (2) & B550 (3): Dynamic thin-lens reading focus (0.2 s to raised watch/help or looked-at player card, 0.2 s back).
  const focusTarget = readingFocusTarget(world, Boolean(cache.focusRamp.heldEngaged));
  (u as { focus?: FocusRamp }).focus = stepReadingFocus(
    cache.focusRamp,
    focusTarget.depthM,
    ctx.clock.tickHz,
    focusTarget.heldEngaged,
    focusTarget.maxInvDelta,
  );

  // Captions: every spoken line being said shows the part of its words that is due now.
  const before = u.captions;
  const now: Caption[] = [];
  if (u.captionsOn && world.talk.speaking.length) {
    const cache = uiCacheOf(world);
    const slideTargets = cache.slideTargets;
    // Resolve active caption parts first (cheap cached lookup; avoids calling `manPose` when captions are steady).
    const active: { caption: Caption; maxW: number; maxH: number; partIdx: number; effEndTick: number }[] = [];
    let linesKey = "";
    let allPlaced = true;
    for (const line of world.talk.speaking) {
      if (line.what !== "line" || (line.cutTick !== null && tick >= line.cutTick)) continue;
      const info = getLineInfo(line.lineId, line.startTick, line.endTick, c);
      if (!info) continue;
      const partIdx = info.parts.findIndex((p) => tick >= p.startTick && tick < p.endTick);
      if (partIdx < 0) continue;
      const part = info.parts[partIdx];
      const text = info.texts[partIdx];
      const old = before.find((b) => b.lineId === line.lineId);
      const place = old?.place ?? null;
      if (!place) allPlaced = false;
      linesKey += `${line.lineId}:${partIdx}|`;
      const effEndTick = line.cutTick !== null ? Math.min(line.cutTick, line.endTick) : line.endTick;
      active.push({
        caption: { lineId: line.lineId, speaker: line.speaker, text, fromTick: part.startTick, toTick: part.endTick, place },
        maxW: info.maxW,
        maxH: info.maxH,
        partIdx,
        effEndTick,
      });
    }
    if (active.length > 0) {
      const hp = inputs.head.p;
      const hq = inputs.head.q;
      const headMoved =
        Math.abs(hp[0] - cache.headP[0]) > 1e-4 ||
        Math.abs(hp[1] - cache.headP[1]) > 1e-4 ||
        Math.abs(hp[2] - cache.headP[2]) > 1e-4 ||
        Math.abs(hq[0] - cache.headQ[0]) > 1e-4 ||
        Math.abs(hq[1] - cache.headQ[1]) > 1e-4 ||
        Math.abs(hq[2] - cache.headQ[2]) > 1e-4 ||
        Math.abs(hq[3] - cache.headQ[3]) > 1e-4;
      const mSal = world.men.Sal;
      const mVince = world.men.Vince;
      const mDonnie = world.men.Donnie;
      const actionsKey = `${mSal.action}|${mVince.action}|${mDonnie.action}`;
      const anyActing = mSal.action !== "idle" || mVince.action !== "idle" || mDonnie.action !== "idle";
      const cards = playerCardsBox(world);
      const cardsSig = cards
        ? `${Math.round(cards.min[0] * 100)},${Math.round(cards.min[1] * 100)},${Math.round(cards.min[2] * 100)},${Math.round(cards.max[0] * 100)},${Math.round(cards.max[1] * 100)},${Math.round(cards.max[2] * 100)}`
        : "";
      const checkInterval = anyActing ? 3 : 6;
      const cheapNeedCheck =
        !allPlaced ||
        slideTargets.size > 0 ||
        cache.pendingJobs.size > 0 ||
        headMoved ||
        linesKey !== cache.linesKey ||
        actionsKey !== cache.actionsKey ||
        cardsSig !== cache.cardsSig ||
        tick - cache.lastCheckTick >= checkInterval;
      let faceNeedsCheck = false;
      let precomputedFaces: Box[] | undefined;
      // Only run per-tick headBox checks on intermediate ticks when a caption was within ~7 deg (0.12 rad)
      // of any man's face at lastCheckTick; a head cannot traverse > 0.12 tangent units in <= 6 ticks.
      if (!cheapNeedCheck && cache.lastMinFaceGap <= 0.12) {
        const eyesFast = eyesView(inputs.head, c);
        const drawnFast = { ...world, tick: tick + 1 };
        const fastFaces = MEN.map((m) => headBox(drawnFast, m, c));
        const fastFaceRects = fastFaces.map((f) => rectOfBox(eyesFast, f));
        for (const a of active) {
          const pl = a.caption.place;
          if (!pl) continue;
          const br = rectOfBox(eyesFast, boxOfPlacement(pl));
          if (!br) continue;
          for (let i = 0; i < fastFaceRects.length; i++) {
            const hr = fastFaceRects[i];
            if (hr && overlaps(br, hr)) {
              faceNeedsCheck = true;
              precomputedFaces = fastFaces;
              break;
            }
          }
          if (faceNeedsCheck) break;
        }
      }
      const needCheck = cheapNeedCheck || faceNeedsCheck;

      if (!needCheck) {
        for (const a of active) now.push(a.caption);
      } else {
        const hadPendingOnly =
          cache.pendingJobs.size > 0 &&
          allPlaced &&
          slideTargets.size === 0 &&
          !headMoved &&
          linesKey === cache.linesKey &&
          actionsKey === cache.actionsKey &&
          cardsSig === cache.cardsSig &&
          tick - cache.lastCheckTick < checkInterval &&
          !faceNeedsCheck;
        if (!hadPendingOnly) cache.lastCheckTick = tick;
        cache.headP = [hp[0], hp[1], hp[2]];
        cache.headQ = [hq[0], hq[1], hq[2], hq[3]];
        cache.actionsKey = actionsKey;
        cache.linesKey = linesKey;
        cache.cardsSig = cardsSig;

        const softBlocked = cache.softBlocked;

        // The view that is drawn: the head of this tick, as the capture aims its camera (Decision B29).
        const eyes = eyesView(inputs.head, c);
        // The men as they are drawn: this step's men, read at the tick the engine moves on to when the step ends
        // (the drawn world is that one). A head that moves this tick is then clear of the caption in the picture.
        const drawn = { ...world, tick: tick + 1 };
        const { faces, obstacles, tableObstacles } = menFacesAndObstacles(drawn, c, precomputedFaces);
        const softObstacles = playerHandObstacles(drawn, 0.065, false, c);
        // B1418 (3): Look ahead 30 ticks for any acting man so a freshly-hung or relocated plate clears
        // incoming head movement and stays put for at least 30 ticks without a short intermediate stop.
        const MIN_HOLD_TICKS = 30;
        const WAIT_TOP_SLOT_TICKS = 29;
        let lookaheadFacesCache: Box[] | null = null;
        const getLookaheadFaces = (): Box[] => {
          if (lookaheadFacesCache) return lookaheadFacesCache;
          const extra: Box[] = [];
          const imminentLean =
            view?.stage === "pot" ||
            (mSal.action === "deal" && mSal.actionUntil - tick <= 15);
          for (const m of MEN) {
            const st = world.men[m];
            if (st.action !== "idle" && st.action !== "play with his chain") {
              const limit = tick + MIN_HOLD_TICKS;
              for (let ft = tick + 3; ft <= limit; ft += 3) {
                extra.push(headBox({ ...world, tick: ft }, m, c));
              }
            }
            if (imminentLean) {
              const cur = faces[MEN.indexOf(m)];
              const cx = (cur.min[0] + cur.max[0]) * 0.5;
              const leanInX = cx > 0.1 ? -0.10 : cx < -0.1 ? 0.10 : 0;
              extra.push({
                min: [Math.min(cur.min[0], cur.min[0] + leanInX), cur.min[1], cur.min[2]],
                max: [Math.max(cur.max[0], cur.max[0] + leanInX), cur.max[1] + 0.04, cur.max[2] + 0.12],
              });
            }
          }
          lookaheadFacesCache = extra.length > 0 ? [...faces, ...extra] : faces;
          return lookaheadFacesCache;
        };
        // Two men may speak at once: a caption that already hangs keeps its place first, then each new
        // one is hung clear of the faces, the men's hands and held fans, the player's hands and forearms,
        // the player's cards and every caption hung before it.
        const sideBandOf = (speaker: ManName): "left" | "middle" | "right" =>
          speaker === "Vince" ? "left" : speaker === "Donnie" ? "right" : "middle";
        const due: { caption: Caption; effEndTick: number; input: PlacerInput }[] = active.map((a) => ({
          caption: a.caption,
          effEndTick: a.effEndTick,
          input: {
            view: eyes,
            speaker: faces[MEN.indexOf(a.caption.speaker)],
            faces,
            obstacles,
            tableObstacles,
            softObstacles,
            cards,
            widthCaps: a.maxW,
            heightCaps: a.maxH,
            sideBand: sideBandOf(a.caption.speaker),
          },
        }));
        // Prune slide targets and softBlocked state for lines no longer speaking.
        if (slideTargets.size > 0 || softBlocked.size > 0) {
          const activeIds = new Set(due.map((d) => d.caption.lineId));
          for (const id of slideTargets.keys()) if (!activeIds.has(id)) slideTargets.delete(id);
          for (const id of softBlocked.keys()) if (!activeIds.has(id)) softBlocked.delete(id);
        }
        // A caption stays where it hangs in the room. It is hung again only when it would leave the view
        // or come to lie over a face, the cards or another caption, or when its words change.
        const taken: Box[] = [];
        const takenMeta: { box: Box; effEndTick: number }[] = [];
        const kept = new Map<Caption, NonNullable<Caption["place"]>>();
        const clearOfSteppedAndDrawnFaces = (place: NonNullable<Caption["place"]>): boolean => {
          const br = rectOfBox(eyes, boxOfPlacement(place));
          if (!br) return true;
          for (let i = 0; i < MEN.length; i++) {
            const hrDrawn = rectOfBox(eyes, faces[i]);
            if (hrDrawn && overlaps(br, hrDrawn)) return false;
            const hrStep = rectOfBox(eyes, headBox(world, MEN[i], c));
            if (hrStep && overlaps(br, hrStep)) return false;
          }
          return true;
        };
        const clearOfHardNoMargin = (place: NonNullable<Caption["place"]>, allowSoft: boolean): boolean => {
          if (!stillInView(eyes, place)) return false;
          if (!clearOfSteppedAndDrawnFaces(place)) return false;
          const br = rectOfBox(eyes, boxOfPlacement(place));
          if (!br) return true;
          if (cards) {
            const cr = rectOfBox(eyes, cards);
            if (cr && overlaps(br, cr)) return false;
          }
          if (!allowSoft) {
            for (let i = 0; i < softObstacles.length; i++) {
              const sr = rectOfBox(eyes, softObstacles[i]);
              if (sr && overlaps(br, sr)) return false;
            }
          }
          for (let i = 0; i < taken.length; i++) {
            const tr = rectOfBox(eyes, taken[i]);
            if (tr && overlaps(br, tr)) return false;
          }
          return true;
        };
        for (const d of due) {
          const old = d.caption.place;
          const blk = softBlocked.get(d.caption.lineId);
          const allowSoft = blk === "soft";
          const allowTable = blk === "obs";
          const heldAge = old ? tick - old.sinceTick : MIN_HOLD_TICKS;
          if (
            !cache.pendingJobs.has(d.caption.lineId) &&
            old &&
            clearOfSteppedAndDrawnFaces(old) &&
            (stillGood(
              {
                ...d.input,
                tableObstacles: allowTable ? [] : d.input.tableObstacles,
                softObstacles: allowSoft ? [] : d.input.softObstacles,
                taken,
              },
              old,
            ) ||
              (heldAge < MIN_HOLD_TICKS && !headMoved && clearOfHardNoMargin(old, allowSoft)))
          ) {
            const box = boxOfPlacement(old);
            taken.push(box);
            takenMeta.push({ box, effEndTick: d.effEndTick });
            slideTargets.delete(d.caption.lineId);
            cache.pendingJobs.delete(d.caption.lineId);
          } else {
            if (old) kept.set(d.caption, old);
            d.caption.place = null;
          }
        }
        // Drop any pending placement job whose line is no longer active.
        if (cache.pendingJobs.size > 0) {
          const activeIds = new Set(due.map((d) => d.caption.lineId));
          for (const k of cache.pendingJobs.keys()) {
            if (!activeIds.has(k)) cache.pendingJobs.delete(k);
          }
        }
        for (const d of due) {
          if (!d.caption.place) {
            const old = kept.get(d.caption);
            // B1418 (3): A plate is first drawn in the place it will hold. If an already-hanging plate
            // occupying this speaker's preferred slot frees within WAIT_TOP_SLOT_TICKS (e.g. next tick),
            // wait for that slot instead of briefly flashing in a fallback spot.
            if (!old && takenMeta.length > 0 && !cache.pendingJobs.has(d.caption.lineId)) {
              const expiring = takenMeta.filter((tm) => {
                const rem = tm.effEndTick - tick;
                return rem >= 1 && rem <= WAIT_TOP_SLOT_TICKS && d.effEndTick - tick > rem + 15;
              });
              if (expiring.length > 0) {
                const persistentTaken = takenMeta.filter((tm) => !expiring.includes(tm)).map((tm) => tm.box);
                const ideal = placeCaption({ ...d.input, faces: getLookaheadFaces(), taken: persistentTaken }, c);
                const idealRect = rectOfBox(d.input.view, boxOfPlacement(ideal));
                const blockedByExpiring =
                  idealRect !== null &&
                  expiring.some((tm) => {
                    const tr = rectOfBox(d.input.view, tm.box);
                    return tr !== null && overlaps(idealRect, tr);
                  });
                if (blockedByExpiring) {
                  continue;
                }
              }
            }
            const cached = old ? slideTargets.get(d.caption.lineId) : undefined;
            // Reuse an in-flight slide target if it is still clear of all faces/obstacles/taken boxes;
            // only re-run `placeCaption` when the caption first comes up or its target is no longer clear.
            let found: Placement | null = null;
            let slideSince = cached ? cached.startedTick : tick;
            let applyInput = d.input;
            let applyTaken = taken;
            let applyOld = old;
            let usedPending = false;
            const existingPending = cache.pendingJobs.get(d.caption.lineId);
            if (
              !existingPending &&
              cached &&
              !cached.target.forced &&
              stillGood(
                {
                  ...d.input,
                  tableObstacles: cached.target.obstacleHit ? [] : d.input.tableObstacles,
                  softObstacles: cached.target.softHit ? [] : d.input.softObstacles,
                  taken,
                },
                cached.target,
              )
            ) {
              found = cached.target;
            } else {
              let pj = existingPending;
              if (!pj) {
                const laFaces = getLookaheadFaces();
                const canKeepOldOnSoft =
                  old !== undefined &&
                  clearOfSteppedAndDrawnFaces(old) &&
                  stillGood({ ...d.input, softObstacles: [], taken }, old);
                pj = {
                  job: startPlaceCaption({ ...d.input, faces: laFaces, taken: [...taken], skipSoft: canKeepOldOnSoft, skipForced: canKeepOldOnSoft }, c),
                  phase: "primary",
                  startedTick: tick,
                  slideSince,
                  input: d.input,
                  taken: [...taken],
                  laFaces,
                  steppedFaces: null,
                  old,
                  canKeepOldOnSoft,
                };
                cache.pendingJobs.set(d.caption.lineId, pj);
              }
              const clearsAllFaces = (pl: Placement, faceList: Box[]): boolean => {
                const br = rectOfBox(pj!.input.view, boxOfPlacement(pl));
                if (!br) return true;
                for (let i = 0; i < faceList.length; i++) {
                  const hr = rectOfBox(pj!.input.view, faceList[i]);
                  if (hr && overlaps(br, hr)) return false;
                }
                return true;
              };
              const oldSafeToHold =
                pj.old != null &&
                stillInView(eyes, pj.old) &&
                clearOfSteppedAndDrawnFaces(pj.old);
              const mustFinishNow = pj.old ? !oldSafeToHold : true;
              const runOneStep = (): Placement | null => {
                if (mustFinishNow) {
                  for (;;) {
                    const r = pj!.job.step();
                    if (r) return r;
                  }
                }
                const r = pj!.job.step();
                if (r) return r;
                // For a brand-new plate on its first tick, run Stage 1 (soft/table/plain) synchronously
                // so a second simultaneous speaker still appears on tick 0; only yield if it falls into `forced`.
                if (!pj!.old && tick === pj!.startedTick && pj!.phase === "primary") {
                  return pj!.job.step();
                }
                return null;
              };
              let stepRes = runOneStep();
              // Advance through retry phases (synchronously if mustFinishNow, otherwise yield across ticks <= 2).
              while (stepRes) {
                if (pj.phase === "primary") {
                  if (
                    pj.laFaces !== pj.input.faces &&
                    !(pj.canKeepOldOnSoft && (stepRes.forced || stepRes.softHit)) &&
                    (!stillInView(pj.input.view, stepRes) || !clearsAllFaces(stepRes, pj.input.faces))
                  ) {
                    pj.phase = "noLookahead";
                    pj.job = startPlaceCaption({ ...pj.input, taken: pj.taken, skipSoft: pj.canKeepOldOnSoft, skipForced: pj.canKeepOldOnSoft }, c);
                    stepRes = mustFinishNow ? runOneStep() : null;
                    continue;
                  }
                  if (!(pj.canKeepOldOnSoft && (stepRes.forced || stepRes.softHit))) {
                    const steppedFaces = pj.steppedFaces ?? MEN.map((m) => headBox(world, m, c));
                    pj.steppedFaces = steppedFaces;
                    if (!clearsAllFaces(stepRes, steppedFaces)) {
                      pj.phase = "steppedLa";
                      pj.job = startPlaceCaption({ ...pj.input, faces: [...pj.laFaces, ...steppedFaces], taken: pj.taken }, c);
                      stepRes = mustFinishNow ? runOneStep() : null;
                      continue;
                    }
                  }
                  found = stepRes;
                  break;
                } else if (pj.phase === "noLookahead") {
                  if (!(pj.canKeepOldOnSoft && (stepRes.forced || stepRes.softHit))) {
                    const steppedFaces = pj.steppedFaces ?? MEN.map((m) => headBox(world, m, c));
                    pj.steppedFaces = steppedFaces;
                    if (!clearsAllFaces(stepRes, steppedFaces)) {
                      pj.phase = "steppedLa";
                      pj.job = startPlaceCaption({ ...pj.input, faces: [...pj.laFaces, ...steppedFaces], taken: pj.taken }, c);
                      stepRes = mustFinishNow ? runOneStep() : null;
                      continue;
                    }
                  }
                  found = stepRes;
                  break;
                } else if (pj.phase === "steppedLa") {
                  const steppedFaces = pj.steppedFaces!;
                  if (stillInView(pj.input.view, stepRes) && clearsAllFaces(stepRes, pj.input.faces) && clearsAllFaces(stepRes, steppedFaces)) {
                    found = stepRes;
                    break;
                  }
                  pj.phase = "steppedBase";
                  pj.job = startPlaceCaption({ ...pj.input, faces: [...pj.input.faces, ...steppedFaces], taken: pj.taken, skipSoft: pj.canKeepOldOnSoft, skipForced: pj.canKeepOldOnSoft }, c);
                  stepRes = mustFinishNow ? runOneStep() : null;
                  continue;
                } else {
                  found = stepRes;
                  break;
                }
              }
              if (!found) {
                // Still slicing: keep existing plate in place if it was already hung; otherwise wait <= 2 ticks.
                if (pj.old) {
                  d.caption.place = pj.old;
                  const box = boxOfPlacement(pj.old);
                  taken.push(box);
                  takenMeta.push({ box, effEndTick: d.effEndTick });
                  now.push(d.caption);
                }
                continue;
              }
              cache.pendingJobs.delete(d.caption.lineId);
              applyInput = pj.input;
              applyTaken = pj.taken;
              applyOld = pj.old ?? undefined;
              slideSince = cached ? cached.startedTick : tick;
              usedPending = true;
              if (!found.forced) slideTargets.set(d.caption.lineId, { target: found, startedTick: slideSince });
              else slideTargets.delete(d.caption.lineId);
            }
            if (found.softHit) softBlocked.set(d.caption.lineId, "soft");
            else if (found.obstacleHit) softBlocked.set(d.caption.lineId, "obs");
            else softBlocked.delete(d.caption.lineId);
            const sameSpot =
              applyOld !== undefined &&
              Math.hypot(found.p[0] - applyOld.p[0], found.p[1] - applyOld.p[1], found.p[2] - applyOld.p[2]) < 1e-3;
            const oldClearsFaces = (pl: NonNullable<Caption["place"]>): boolean => {
              if (!usedPending) return clearOfSteppedAndDrawnFaces(pl);
              const br = rectOfBox(applyInput.view, boxOfPlacement(pl));
              if (!br) return true;
              for (let i = 0; i < applyInput.faces.length; i++) {
                const hr = rectOfBox(applyInput.view, applyInput.faces[i]);
                if (hr && overlaps(br, hr)) return false;
              }
              return clearOfSteppedAndDrawnFaces(pl);
            };
            if (sameSpot && applyOld && oldClearsFaces(applyOld) && stillInView(applyInput.view, applyOld)) {
              slideTargets.delete(d.caption.lineId);
              d.caption.place = applyOld;
            } else if ((found.forced || found.softHit) && applyOld && oldClearsFaces(applyOld) && stillGood({ ...applyInput, softObstacles: [], taken: applyTaken }, applyOld)) {
              slideTargets.delete(d.caption.lineId);
              d.caption.place = applyOld;
            } else if (found.obstacleHit && applyOld && oldClearsFaces(applyOld) && stillGood({ ...applyInput, tableObstacles: [], taken: applyTaken }, applyOld)) {
              slideTargets.delete(d.caption.lineId);
              d.caption.place = applyOld;
            } else if (applyOld && stillInView(applyInput.view, applyOld)) {
              const stepped = slidePlacement(applyInput.view.eye, applyOld, found, slideSince);
              const arrived =
                Math.hypot(stepped.p[0] - found.p[0], stepped.p[1] - found.p[1], stepped.p[2] - found.p[2]) < 1e-3;
              const steppedClearOfSteppedHeads = oldClearsFaces(stepped);
              if (
                arrived ||
                !steppedClearOfSteppedHeads ||
                !stillGood(
                  {
                    ...applyInput,
                    tableObstacles: found.obstacleHit ? [] : applyInput.tableObstacles,
                    softObstacles: found.softHit ? [] : applyInput.softObstacles,
                    taken: applyTaken,
                  },
                  stepped,
                )
              ) {
                d.caption.place = { p: found.p, q: found.q, widthM: found.widthM, heightM: found.heightM, atEdge: found.atEdge, sinceTick: slideSince };
              } else {
                d.caption.place = stepped;
              }
            } else {
              d.caption.place = { p: found.p, q: found.q, widthM: found.widthM, heightM: found.heightM, atEdge: found.atEdge, sinceTick: slideSince };
            }
            const placedBox = boxOfPlacement(d.caption.place);
            taken.push(placedBox);
            takenMeta.push({ box: placedBox, effEndTick: d.effEndTick });
          }
          now.push(d.caption);
        }
        // Compute minimum 2D gap between any active caption and any man's face so intermediate ticks can skip headBox when far away.
        let minFaceGap = Infinity;
        const faceRects = faces.map((f) => rectOfBox(eyes, f));
        for (const cap of now) {
          if (!cap.place) continue;
          const br = rectOfBox(eyes, boxOfPlacement(cap.place));
          if (!br) continue;
          for (let i = 0; i < faceRects.length; i++) {
            const hr = faceRects[i];
            if (!hr) continue;
            const gx = Math.max(0, Math.max(br.x0 - hr.x1, hr.x0 - br.x1));
            const gy = Math.max(0, Math.max(br.y0 - hr.y1, hr.y0 - br.y1));
            const g = Math.max(gx, gy);
            if (g < minFaceGap) minFaceGap = g;
          }
        }
        cache.lastMinFaceGap = minFaceGap;
      }
    }
  }
  u.captions = now;

  // B555 (4): Refusal plate uses the caption's own placer at look.lens.focusM, >= 24 px above 720 bottom,
  // and clear of every face, man's hand, player hand, held card, and active caption.
  const activeRefusal = (u as { refusalLine?: string | null }).refusalLine ?? null;
  if (activeRefusal) {
    const eyes = eyesView(inputs.head, c);
    const drawn = { ...world, tick: tick + 1 };
    const { faces, menHands } = menFacesAndObstacles(drawn, c);
    const pHands = playerHandObstacles(world, 0.065, true);
    const cards = playerCardsBox(world);
    const taken = now.filter((cap) => cap.place).map((cap) => boxOfPlacement(cap.place!));
    const size = handNameSize(activeRefusal);
    // B912 (6): anchor refusal plate beside the reaching hand (20–60 px from hand box at 1280x720),
    // on the side away from the men's faces, never over a face or active speech plate.
    const lWrist = world.hands.left?.wrist;
    const rWrist = world.hands.right?.wrist;
    const reachSide: "left" | "right" =
      lWrist && rWrist ? (lWrist.p[2] <= rWrist.p[2] ? "left" : "right") : lWrist ? "left" : "right";
    const reachWrist = reachSide === "left" ? lWrist : rWrist;
    let anchor: Box = {
      min: [-0.001, c.seat.tableHeightM + 0.28, -0.45],
      max: [0.001, c.seat.tableHeightM + 0.282, -0.448],
    };
    if (reachWrist) {
      const fwd = turn([0, 0, -0.09], reachWrist.q);
      const palm: Vec3 = [reachWrist.p[0] + fwd[0], reachWrist.p[1] + fwd[1], reachWrist.p[2] + fwd[2]];
      const awayX = reachSide === "left" ? -0.145 : 0.145;
      anchor = {
        min: [palm[0] + awayX - 0.001, palm[1] - 0.06, palm[2] - 0.001],
        max: [palm[0] + awayX + 0.001, palm[1] - 0.058, palm[2] + 0.001],
      };
    }
    const baseInput: PlacerInput = {
      view: eyes,
      speaker: anchor,
      faces,
      obstacles: [...menHands, ...pHands],
      cards,
      taken,
      widthCaps: size.widthCaps,
      heightCaps: size.heightCaps,
      distanceM: look.lens.focusM,
      bottomMarginDegrees: 2.4,
      ignoreHeldMargin: true,
      headRoomDegrees: 2.5,
    };
    let placed = placeCaption(baseInput, c);
    if (placed.forced) {
      // If table props (pot/served orders) leave no free slot, guarantee zero overlap with faces, hands, and held cards.
      const handsOnly: Box[] = [...pHands];
      for (const man of MEN) {
        const p = manPose(drawn, man, c);
        const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
        for (const [hp, holds] of [[p.handL, p.holdsL], [p.handR, p.holdsR]] as [Vec3, string | null][]) {
          const holdingCards = holds === "cards" || holds === "card";
          const r = Math.max(limb * 1.2, holdingCards ? 0.075 : 0.055);
          const topExtra = holdingCards ? 0.07 : 0;
          handsOnly.push({
            min: [hp[0] - r, hp[1] - r, hp[2] - r],
            max: [hp[0] + r, hp[1] + r + topExtra, hp[2] + r],
          });
        }
      }
      placed = placeCaption({ ...baseInput, obstacles: handsOnly }, c);
    }
    (u as { refusalPlace?: Placement | null }).refusalPlace = placed;
  } else {
    (u as { refusalPlace?: Placement | null }).refusalPlace = null;
  }
};

// The drawing, in a browser only: the file with three.js in it is loaded by build and by nothing else.
let words: { draw(world: Readonly<World>, frame: FrameInfo): void; ready: Promise<void> } | null = null;
const build = async (stage: Stage, ctx: Ctx): Promise<void> => {
  const { buildWords } = await import("./words3d");
  words = buildWords(stage, ctx);
  await words.ready;
};
const draw = (world: Readonly<World>, frame: FrameInfo): void => {
  if (words) words.draw(world, frame);
};

export const system: System = { name: "ui", slot: "ui", init, step, build, draw };
