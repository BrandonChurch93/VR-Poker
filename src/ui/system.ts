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
import { boxOfPlacement, eyesView, overlaps, placeCaption, rectOfBox, stillGood, stillInView, turn, turnedTo, type Box, type Placement, type PlacerInput } from "./placer";
import { ui } from "./tuning";

export const PRESS_HELP = "watch.help";

/** B1473 (3): switch between Trial (a) ("band": speaker-side third) and Trial (b) ("world": world-anchored before chest at far rim). */
let captionAnchorMode: "band" | "world" = "band";
export function setCaptionAnchorMode(mode: "band" | "world"): void {
  captionAnchorMode = mode;
}
export function getCaptionAnchorMode(): "band" | "world" {
  if (typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search).get("captionMode");
    if (q === "world") return "world";
    if (q === "band") return "band";
  }
  return captionAnchorMode;
}

/** B1473 (3)(b): world-anchored plate under its speaker, before his chest at the table's far rim, clear of faces, hands, cards, and money. */
export function placeWorldAnchoredCaption(
  world: World,
  speaker: ManName,
  eyes: ReturnType<typeof eyesView>,
  widthCaps: number,
  heightCaps: number,
  faces: Box[],
  obstacles: Box[],
  tableObstacles: Box[],
  cards: Box | null,
  c: ShowcaseConfig,
): Omit<NonNullable<Caption["place"]>, "sinceTick"> {
  const pose = manPose(world, speaker, c);
  const rimR = c.seat.tableDiameterM * 0.5;
  // Unit vector from table center (0, 0) toward speaker's chest.
  const cx = pose.chest[0];
  const cz = pose.chest[2];
  const clen = Math.hypot(cx, cz) || 1;
  const ux = cx / clen;
  const uz = cz / clen;
  // Base anchor: directly above the table's far rim before his chest, between hand height (0.79) and chin (~1.08).
  const baseX = ux * rimR;
  const baseZ = uz * rimR;
  const baseY = Math.min(pose.neck[1] - 0.11, Math.max(c.seat.tableHeightM + 0.22, pose.chest[1] + 0.08));
  // Fixed world-anchored size: cap height from the player's nominal seat distance so the plate stays anchored in room size.
  const seatEye: Vec3 = [0, c.seat.eyeHeightM, c.seat.tableDiameterM * 0.5 + 0.26];
  const distFromSeat = Math.hypot(baseX - seatEye[0], baseY - seatEye[1], baseZ - seatEye[2]);
  const capM = distFromSeat * Math.tan((c.captions.textHeightDegrees * Math.PI) / 180) * 0.85;
  const wM = widthCaps * capM;
  const hM = heightCaps * capM;
  // Tangent along the table rim for gentle lateral avoidance if a hand rises.
  const tx = -uz;
  const tz = ux;
  const blockers: Box[] = [...faces, ...obstacles, ...tableObstacles, ...(cards ? [cards] : [])];
  const blockerRects = blockers.map((b) => rectOfBox(eyes, b)).filter((r): r is NonNullable<typeof r> => r !== null);

  let best: Omit<NonNullable<Caption["place"]>, "sinceTick"> | null = null;
  let bestScore = Infinity;
  // Candidate offsets: stay right at the far rim before the chest, nudging slightly in y or along the rim if needed.
  const dyList = [0, 0.03, -0.03, 0.06, -0.06, 0.09, -0.09];
  const dtList = [0, 0.06, -0.06, 0.12, -0.12, 0.18, -0.18];
  const drList = [0, 0.05, -0.05];
  for (const dr of drList) {
    for (const dy of dyList) {
      for (const dt of dtList) {
        const p: Vec3 = [
          baseX + ux * dr + tx * dt,
          Math.max(c.seat.tableHeightM + hM * 0.55, Math.min(pose.neck[1] - hM * 0.52, baseY + dy)),
          baseZ + uz * dr + tz * dt,
        ];
        const q = turnedTo(eyes.eye, p);
        const cand: Omit<NonNullable<Caption["place"]>, "sinceTick"> = { p, q, widthM: wM, heightM: hM, atEdge: false };
        const pr = rectOfBox(eyes, boxOfPlacement(cand));
        if (!pr) continue;
        let hitArea = 0;
        for (const br of blockerRects) {
          const ox = Math.max(0, Math.min(pr.x1, br.x1) - Math.max(pr.x0, br.x0));
          const oy = Math.max(0, Math.min(pr.y1, br.y1) - Math.max(pr.y0, br.y0));
          hitArea += ox * oy;
        }
        const score = hitArea * 1e6 + Math.abs(dy) * 2 + Math.abs(dt) + Math.abs(dr) * 1.5;
        if (score < bestScore) {
          bestScore = score;
          best = cand;
          if (hitArea === 0 && dy === 0 && dt === 0 && dr === 0) return cand;
        }
      }
    }
  }
  return (
    best ?? {
      p: [baseX, baseY, baseZ],
      q: turnedTo(eyes.eye, [baseX, baseY, baseZ]),
      widthM: wM,
      heightM: hM,
      atEdge: false,
    }
  );
}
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

/** Per-world caption placement state: active slide targets and last full pose-check signature so steady captions don't re-solve poses every tick. */
interface WorldUiCache {
  slideTargets: Map<string, { target: Placement; startedTick: number }>;
  softBlocked: Map<string, string>;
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
        cache.lastCheckTick = tick;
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
        const anchorMode = getCaptionAnchorMode();
        if (anchorMode === "world") {
          for (const d of due) {
            const wp = placeWorldAnchoredCaption(
              drawn,
              d.caption.speaker,
              eyes,
              d.input.widthCaps,
              d.input.heightCaps,
              faces,
              obstacles,
              tableObstacles,
              cards,
              c,
            );
            d.caption.place = { ...wp, sinceTick: d.caption.place?.sinceTick ?? tick };
            now.push(d.caption);
          }
        } else {
        for (const d of due) {
          const old = d.caption.place;
          const blk = softBlocked.get(d.caption.lineId);
          const allowSoft = blk === "soft";
          const allowTable = blk === "obs";
          const heldAge = old ? tick - old.sinceTick : MIN_HOLD_TICKS;
          if (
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
          } else {
            if (old) kept.set(d.caption, old);
            d.caption.place = null;
          }
        }
        for (const d of due) {
          if (!d.caption.place) {
            const old = kept.get(d.caption);
            // B1418 (3): A plate is first drawn in the place it will hold. If an already-hanging plate
            // occupying this speaker's preferred slot frees within WAIT_TOP_SLOT_TICKS (e.g. next tick),
            // wait for that slot instead of briefly flashing in a fallback spot.
            if (!old && takenMeta.length > 0) {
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
            let found: Placement;
            let slideSince = cached ? cached.startedTick : tick;
            if (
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
              const laFaces = getLookaheadFaces();
              found = placeCaption({ ...d.input, faces: laFaces, taken }, c);
              const clearsAllFaces = (pl: Placement, faceList: Box[]): boolean => {
                const br = rectOfBox(d.input.view, boxOfPlacement(pl));
                if (!br) return true;
                for (let i = 0; i < faceList.length; i++) {
                  const hr = rectOfBox(d.input.view, faceList[i]);
                  if (hr && overlaps(br, hr)) return false;
                }
                return true;
              };
              if (laFaces !== d.input.faces && (!stillInView(d.input.view, found) || !clearsAllFaces(found, d.input.faces))) {
                found = placeCaption({ ...d.input, taken }, c);
              }
              const steppedFaces = MEN.map((m) => headBox(world, m, c));
              if (!clearsAllFaces(found, steppedFaces)) {
                const retry = placeCaption({ ...d.input, faces: [...laFaces, ...steppedFaces], taken }, c);
                if (stillInView(d.input.view, retry) && clearsAllFaces(retry, d.input.faces) && clearsAllFaces(retry, steppedFaces)) {
                  found = retry;
                } else {
                  found = placeCaption({ ...d.input, faces: [...d.input.faces, ...steppedFaces], taken }, c);
                }
              }
              if (!found.forced) slideTargets.set(d.caption.lineId, { target: found, startedTick: slideSince });
              else slideTargets.delete(d.caption.lineId);
            }
            if (found.softHit) softBlocked.set(d.caption.lineId, "soft");
            else if (found.obstacleHit) softBlocked.set(d.caption.lineId, "obs");
            else softBlocked.delete(d.caption.lineId);
            const sameSpot =
              old !== undefined &&
              Math.hypot(found.p[0] - old.p[0], found.p[1] - old.p[1], found.p[2] - old.p[2]) < 1e-3;
            if (sameSpot && old && clearOfSteppedAndDrawnFaces(old) && stillInView(d.input.view, old)) {
              slideTargets.delete(d.caption.lineId);
              d.caption.place = old;
            } else if ((found.forced || found.softHit) && old && clearOfSteppedAndDrawnFaces(old) && stillGood({ ...d.input, softObstacles: [], taken }, old)) {
              slideTargets.delete(d.caption.lineId);
              d.caption.place = old;
            } else if (found.obstacleHit && old && clearOfSteppedAndDrawnFaces(old) && stillGood({ ...d.input, tableObstacles: [], taken }, old)) {
              slideTargets.delete(d.caption.lineId);
              d.caption.place = old;
            } else if (old && stillInView(d.input.view, old)) {
              const stepped = slidePlacement(d.input.view.eye, old, found, slideSince);
              const arrived =
                Math.hypot(stepped.p[0] - found.p[0], stepped.p[1] - found.p[1], stepped.p[2] - found.p[2]) < 1e-3;
              const steppedClearOfSteppedHeads = clearOfSteppedAndDrawnFaces(stepped);
              if (
                arrived ||
                !steppedClearOfSteppedHeads ||
                !stillGood(
                  {
                    ...d.input,
                    tableObstacles: found.obstacleHit ? [] : d.input.tableObstacles,
                    softObstacles: found.softHit ? [] : d.input.softObstacles,
                    taken,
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
