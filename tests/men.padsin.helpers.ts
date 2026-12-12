// A SCRATCH COPY of tests/men.reach.helpers.ts (the lead's B6914 (1), Dec 12, 2026), with one count added and nothing
// else changed: the pads against the felt on every tick of a push clip, by the part of the push (`padsWays`). Not a
// helper of record; it stands on a scratch branch and is read by tests/men.padsin.test.ts alone. Nothing is offered.
// The measure of Vince's and Donnie's reach and giver (src/scenes/men/reach.ts) on a night: used by
// tests/men.reach.test.ts and by the proof's tool (pipeline/look/bench/men_pace/proofs/b795_giver/giver.ts).
// A night here is THE PAGE'S night: the sound's list is read before it starts (`readTheList`), as the lead's
// B810 (2) rules; without it a night runs on silent lengths and is another night from tick 4,780 on (seed 2).
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { PUSH_KINDS, PUSH_STEPS, registerReach, TOP, type Reach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { forgetNoSteps, noSteps } from "../src/scenes/table/handsteps";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

export const MEN = ["Vince", "Donnie"] as const;
export type Man = (typeof MEN)[number];
export type Tier = "rough" | "film";

interface Built {
  root: THREE.Object3D;
  bones: THREE.Object3D[];
  drawAt(world: World, tick: number): { now: { name: string; step: number; as: string } };
}
export interface Seated {
  tier: Tier;
  men: Record<Man, Built>;
  reach: Record<Man, Reach>;
  /**
   * Registers the two givers anew. The table keeps the steps it was given by thing, first tick and action's
   * tick (`asked` in src/scenes/table/handsteps.ts), not by the action's variant, and forgets them only when a
   * giver is registered: a second night in one process has the first night's steps for a move with the same
   * three (MEASURED Dec 5: hand.whole seeds 5 and 9 after seed 2, the ante's stack given the steps of another
   * clip). So every night here begins with this.
   */
  enter(): void;
  /** Takes the two givers away again. */
  leave(): void;
}

/** Both men from the files on disk, on their seats, their reaches made and their givers registered. */
export const seatMen = async (tier: Tier): Promise<Seated> => {
  const held = new Map<string, unknown>();
  const lines = {
    get: (id: string | null | undefined) => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return (held.get(id) ?? null) as never;
    },
  };
  const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.${tier}.glb`);
  const vb = await parseGlb(file("vince", "body"));
  const vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier, head: headOf("Vince", tier, vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body"));
  const dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", tier, dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config);
  const rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  let off: (() => void)[] = [];
  const leave = (): void => {
    off.forEach((f) => f());
    off = [];
  };
  const enter = (): void => {
    leave();
    off = [registerReach(rv), registerReach(rd)];
  };
  enter();
  return { tier, men: { Vince: vince as unknown as Built, Donnie: donnie as unknown as Built }, reach: { Vince: rv, Donnie: rd }, enter, leave };
};

/** One stack of a man's on a push (ante, bet, call, raise). Metres and ticks. -1: not seen. */
export interface StackRow {
  seed: number;
  man: Man;
  kind: string;
  /** His action for the move as the stamp has it, and its variant. */
  action: string;
  variant: number;
  id: string;
  nth: number;
  of: number;
  first: number;
  since: number;
  from: number[];
  /** "hand": the giver gave steps. "alone": the table sent it alone (his action was written late). "none": no steps. */
  steps: "hand" | "alone" | "none";
  touch: number;
  letGo: number;
  cutAt: number | null;
  /** What was drawn on the tick of the touch: "vince.action.call.1@3". */
  drawnAtTouch: string;
  /** At the touch: the nearest point of a pad of the drawn right hand to the drawn stack; the giver's hold to it. */
  padTouch: number;
  holdTouch: number;
  /** From the touch to the let go, the most of the same two. */
  padMost: number;
  holdMost: number;
  /** The drawn stack's longest step in a tick, and where ("goes@66": the part and the tick after its first). */
  stepMost: number;
  stepMostAt: string;
  /** Its last step that was not nought while in the hand, its step on the last tick in the hand, and its first step alone. */
  lastMoveIn: number;
  lastIn: number;
  firstAlone: number;
  /** How far it went alone, and in how many ticks. */
  alone: number;
  aloneTicks: number;
  /** Ticks before the touch on which it was drawn elsewhere than where it lay. */
  movedBefore: number;
}

/** THE SCRATCH COUNT: one push of a man's, and its ticks with a pad's point under the felt's top inside the rail, by part. */
export type PadsPart = "in" | "held" | "after" | "gone" | "other";
export interface PadsWay {
  seed: number;
  man: Man;
  since: number;
  action: string;
  clip: string;
  /** A stack of his on this push was stamped more than a tick after the action began (a held payment). */
  heldPay: boolean;
  touchAt: number;
  letGoAt: number;
  /** Drawn ticks of the push clip, and those with a pad's point under, by part: in (before the first touch), held (the helper's own: a touch to its let go), after (past the last let go, a stack still on its move), gone (no stack of his on the move any more), other. */
  ticks: Record<PadsPart, number>;
  under: Record<PadsPart, number>;
  mostM: Record<PadsPart, number>;
  inFirst: number;
  inLast: number;
  /** (B6937 (1)) Ticks with a pad's point under the rail's DRAWN face (mesh table.rail of the tier's own table file), by part; the deepest; the most points on one tick; the first and last such tick before the first touch. */
  rail: Record<PadsPart, number>;
  railMostM: Record<PadsPart, number>;
  railPts: Record<PadsPart, number>;
  railFirst: number;
  railLast: number;
}
/** (B6937 (4)) One top up of a man's: the drawn ticks of its clip, those with a pad's point under the felt's top inside the rail (the helper's reading), and those with one under the rail's drawn face. */
export interface TopUpWay {
  seed: number;
  man: Man;
  since: number;
  clip: string;
  ticks: number;
  under: number;
  underMostM: number;
  underPts: number;
  underFirst: number;
  underLast: number;
  rail: number;
  railMostM: number;
  railPts: number;
  railFirst: number;
  railLast: number;
}
/** THE RAIL AS DRAWN (the probe's reader of B6933 (1), with its faces kept by direction so that a whole night can be read): mesh table.rail of public/models/table/table.<tier>.glb, an unmoved child of the scene, one primitive, float points, 16-bit indices; thrown by name if not. */
interface Rail { tris: Float64Array; n: number; by: number[][] }
const RAIL_SECTORS = 180;
const sectorOf = (x: number, z: number): number => Math.min(RAIL_SECTORS - 1, Math.max(0, Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * RAIL_SECTORS)));
const railsRead = new Map<Tier, Rail>();
const railOf = (set: Tier): Rail => {
  const have = railsRead.get(set);
  if (have) return have;
  const b = readFileSync(repoPath("public", "models", "table", `table.${set}.glb`));
  const jlen = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + jlen).toString("utf8")) as { nodes: Record<string, unknown>[]; scenes: { nodes: number[] }[]; meshes: { primitives: { attributes: { POSITION: number }; indices: number }[] }[]; accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[]; bufferViews: { byteOffset?: number; byteStride?: number }[] };
  const bin = b.subarray(20 + jlen + 8);
  const at = json.nodes.findIndex((n) => n.name === "table.rail");
  const node = json.nodes[at];
  if (!node || !json.scenes[0]!.nodes.includes(at) || node.matrix || node.translation || node.rotation || node.scale) throw new Error(`table.${set}.glb: table.rail is not an unmoved child of the scene`);
  const prims = json.meshes[node.mesh as number]!.primitives;
  if (prims.length !== 1) throw new Error(`table.${set}.glb: table.rail has ${prims.length} primitives`);
  const pa = json.accessors[prims[0]!.attributes.POSITION]!, ia = json.accessors[prims[0]!.indices]!;
  const pv = json.bufferViews[pa.bufferView]!, iv = json.bufferViews[ia.bufferView]!;
  if (pa.componentType !== 5126 || pa.type !== "VEC3" || pv.byteStride || ia.componentType !== 5123) throw new Error(`table.${set}.glb: table.rail is not float points with 16-bit indices`);
  const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0), i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
  const tris = new Float64Array(ia.count * 3);
  for (let k = 0; k < ia.count; k++) {
    const v = bin.readUInt16LE(i0 + 2 * k);
    for (let c = 0; c < 3; c++) tris[3 * k + c] = bin.readFloatLE(p0 + 12 * v + 4 * c);
  }
  const n = ia.count / 3;
  const by: number[][] = Array.from({ length: RAIL_SECTORS }, () => []);
  for (let k = 0; k < n; k++) {
    // The sectors a face lies over: from its corners' directions, the short way round, and one more on each side.
    const a = [0, 1, 2].map((c) => Math.atan2(tris[9 * k + 3 * c + 2]!, tris[9 * k + 3 * c]!));
    let lo = Math.min(...a), hi = Math.max(...a);
    if (hi - lo > Math.PI) {
      const up = a.map((x) => (x < 0 ? x + 2 * Math.PI : x));
      lo = Math.min(...up);
      hi = Math.max(...up);
    }
    const step = (2 * Math.PI) / RAIL_SECTORS;
    const from = Math.floor((lo + Math.PI) / step) - 1, to = Math.floor((hi + Math.PI) / step) + 1;
    for (let q = from; q <= to; q++) by[((q % RAIL_SECTORS) + RAIL_SECTORS) % RAIL_SECTORS]!.push(k);
  }
  const rail = { tris, n, by };
  railsRead.set(set, rail);
  return rail;
};
/** The rail's faces on the upright line through a place: how many, the highest and the lowest, metres. */
export const railFacesAt = (set: Tier, x: number, z: number): { n: number; top: number; low: number } => {
  const rail = railOf(set);
  let n = 0, top = -Infinity, low = Infinity;
  const t = rail.tris;
  for (const k of rail.by[sectorOf(x, z)]!) {
    const o = 9 * k;
    const ax = t[o]!, ay = t[o + 1]!, az = t[o + 2]!, bx = t[o + 3]!, by = t[o + 4]!, bz = t[o + 5]!, cx = t[o + 6]!, cy = t[o + 7]!, cz = t[o + 8]!;
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-14) continue;
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue;
    const y = u * ay + v * by + w * cy;
    n++;
    if (y > top) top = y;
    if (y < low) low = y;
  }
  return { n, top, low };
};
/** How many of these points are under the rail's drawn face (and over its under face where it has one), and the deepest, metres. */
const underRail = (set: Tier, pts: readonly number[][]): { n: number; deep: number } => {
  let n = 0, deep = 0;
  for (const q of pts) {
    const r = Math.hypot(q[0]!, q[2]!);
    if (r <= 0.515 || r >= 0.601) continue;
    const f = railFacesAt(set, q[0]!, q[2]!);
    if (f.n < 1 || q[1]! >= f.top || (f.n > 1 && q[1]! <= f.low)) continue;
    n++;
    deep = Math.max(deep, f.top - q[1]!);
  }
  return { n, deep };
};
export interface NightMeasure {
  padsWays?: PadsWay[];
  topUps?: TopUpWay[];
  seed: number;
  preset: string;
  over: boolean;
  endTick: number;
  rows: StackRow[];
  noSteps: [string, number][];
  /** Drawings of a push clip, and those between a touch and its let go. */
  drawings: number;
  inHand: number;
  /** The elbow's or the wrist's joint under the felt's top inside the rail's ring: in the hand's time, and at any time of a push clip. */
  piercesInHand: string[];
  piercesElse: string[];
  /** Drawings between a touch and its let go with a point of a pad under the felt's top, by man, and the deepest. */
  padsUnder: Record<Man, number>;
  padsUnderMostM: Record<Man, number>;
  /** The wrist's joint's longest step in a tick through push clips, by man. */
  wristStepMostM: Record<Man, number>;
  wristStepMostAt: Record<Man, string>;
  /**
   * The hand's ways in to its stacks: the wrist's steps on the drawn steps of a push clip up to its first touch,
   * a stack of his on the move. By man, a row a way in; `unseen`: first steps of a way in whose tick before
   * could not be drawn (0, or the rows are short).
   */
  wayIn: Record<Man, { ways: WayIn[]; unseen: number }>;
  /**
   * THE ACTION'S FIRST TICK (the lead's B3063 (3), B3103, Dec 7, 2026). By man, over his pushes that got stacks of
   * their own (stamped with the action on the tick after it began): `stamped`, those whose stacks already carried
   * the table's stamp of the move, and no `mvSince`, on the action's first tick; `stampedLater`, of them, those
   * whose reach's share (the draw's own `reached.share`) on the first tick is not the share of the tick after (the
   * same step of the clip); `unstamped`, those with no stamp on the first tick (the move is said on that very
   * tick), and `unstampedLater` of them alike.
   */
  firstTick: Record<Man, { reaches: number; stamped: number; stampedLater: number; unstamped: number; unstampedLater: number; first: string[] }>;
}

/** One way in of a hand to its stacks. Metres. */
export interface WayIn {
  at: string;
  clip: string;
  /** The wrist's steps (ticks it moved on), their sum, the longest. */
  steps: number;
  wayM: number;
  mostM: number;
  over60: number;
  /** Each step of the wrist in order, metres, and the clip's step it arrived on. */
  each: number[];
  on: number[];
  /** A stack on the move carries another action than the one he is doing (he was topping up when it was asked: no reach for it yet, B843 (3)). */
  foreign: boolean;
  /** How far over the felt the highest of the stacks stands. */
  highestM: number;
  /** How many steps later than the clip's the first touch comes (src/scenes/men/reach.ts, rule (a)), and the way it is counted from: his home pose's wrist to the wrist at the touch. */
  late: number;
  closedM: number;
  /** How far the wrist stood from his home pose's wrist on the tick before the way. */
  startM: number;
}

/** A way in's even step: its length by the clip's drawn steps it went on (a step's share can arrive on two ticks: the tick the action begins and the tick after, when his stacks are stamped). */
export const evenStepM = (w: WayIn): number => w.wayM / Math.max(1, new Set(w.on).size);

/** The puppet's actions that play a push clip: he is drawn through them here from their first tick, so the tick before his stacks are stamped is seen. */
const PUSH_ACTIONS: ReadonlySet<string> = new Set(["ante", "call", "raise", "push a bet"]);
// The actions the first tick's read counts: the four above and "match the keys", which plays the push-a-bet clip
// with stacks of his own (Dec 8, 2026: the wrist's row counted Vince's one of seed 3, tick 98,900, and this read
// left it out; the lead's B3307 (3) (c)). The rows' own list above is as it was.
// Seen on Dec 8: with the action alone added the one of Vince's was still left out, since on its first tick no
// stack of his is in the world yet and the tick was passed over before this read; the read is made there too now.
const FIRST_TICK_ACTIONS: ReadonlySet<string> = new Set([...PUSH_ACTIONS, "match the keys"]);

const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/**
 * Runs a night of the page and measures every push stack of the two men against what is drawn: to the night's
 * end with the men's own play of the player's seat, or for `ticks` ticks as the preset plays it.
 */
export const measureNight = async (seated: Seated, preset: string, seed: number, ticks?: number): Promise<NightMeasure> => {
  const v = new THREE.Vector3();
  const pads = {} as Record<Man, { s: THREE.SkinnedMesh; i: number }[]>;
  const joint = {} as Record<Man, { elbow: THREE.Object3D; wrist: THREE.Object3D }>;
  for (const m of MEN) {
    const list: { s: THREE.SkinnedMesh; i: number }[] = [];
    seated.men[m].root.traverse((o) => {
      const s = o as THREE.SkinnedMesh;
      if (!s.isSkinnedMesh) return;
      const si = s.geometry.getAttribute("skinIndex");
      const sw = s.geometry.getAttribute("skinWeight");
      for (let i = 0; i < si.count; i++) {
        let b = 0;
        for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
        if (PAD.test(s.skeleton.bones[si.getComponent(i, b)]!.name)) list.push({ s, i });
      }
    });
    pads[m] = list;
    joint[m] = { elbow: seated.men[m].bones.find((o) => o.name === "forearm_R")!, wrist: seated.men[m].bones.find((o) => o.name === "hand_R")! };
  }
  const railR = TABLE.feltRadius + TABLE.railRise;
  const feltY = TABLE.feltY;
  forgetNoSteps();
  seated.enter();
  await readTheList();
  const night = startNight({ preset: preset as never, seed, mode: "capture", ...(ticks === undefined ? { autoplay: true } : {}) });
  const until = ticks === undefined ? 400000 : ticks;
  const out: NightMeasure = { seed, preset, over: false, endTick: 0, rows: [], noSteps: [], drawings: 0, inHand: 0, piercesInHand: [], piercesElse: [], padsUnder: { Vince: 0, Donnie: 0 }, padsUnderMostM: { Vince: 0, Donnie: 0 }, wristStepMostM: { Vince: 0, Donnie: 0 }, wristStepMostAt: { Vince: "", Donnie: "" }, wayIn: { Vince: { ways: [], unseen: 0 }, Donnie: { ways: [], unseen: 0 } }, firstTick: { Vince: { reaches: 0, stamped: 0, stampedLater: 0, unstamped: 0, unstampedLater: 0, first: [] }, Donnie: { reaches: 0, stamped: 0, stampedLater: 0, unstamped: 0, unstampedLater: 0, first: [] } } };
  const firstWas: Record<Man, { since: number; action: string; stamped: boolean; share: number } | null> = { Vince: null, Donnie: null };
  const padsWays = new Map<string, PadsWay>();
  out.padsWays = [];
  const topUps = new Map<string, TopUpWay>();
  out.topUps = [];
  const open = new Map<string, StackRow & { prev: number[] | null; prevPart: string; landed: boolean }>();
  const wristWas: Record<Man, number[] | null> = { Vince: null, Donnie: null };
  const sliceWas: Record<Man, unknown> = { Vince: null, Donnie: null };
  const wayOpen: Record<Man, WayIn | null> = { Vince: null, Donnie: null };
  const waySince: Record<Man, number> = { Vince: -1, Donnie: -1 };
  const world = (): World => night.engine.world as World;
  for (let n = 0; n < until && !world().game.over; n++) {
    night.engine.step(1);
    const w = world();
    for (const who of MEN) {
      const sliceBefore = sliceWas[who];
      sliceWas[who] = structuredClone((w.men as unknown as Record<string, unknown>)[who]);
      const mine = w.things.list.filter((t: Thing) => t && t.data && t.data.mvSeat === who && PUSH_KINDS.has(t.data.mvKind as never));
      const live = mine.filter((t) => !open.get(`${t.id}|${t.data.mvFirst}`)?.landed);
      if (live.length === 0 && !PUSH_ACTIONS.has(String((w.men as unknown as Record<string, { action: string }>)[who]!.action))) {
        wristWas[who] = null;
        // "match the keys" with no stack of his in the world yet, on its first tick: the first tick's read alone
        // is made (the reach's share as drawn); the rows' own measures stay off this tick as they were.
        const sl = (w.men as unknown as Record<string, { action: string; actionSince: number }>)[who]!;
        if (FIRST_TICK_ACTIONS.has(sl.action) && sl.actionSince === w.tick) {
          const shown = seated.men[who].drawAt(w, w.tick) as { reached?: { share: number } | null };
          firstWas[who] = { since: w.tick, action: sl.action, stamped: false, share: shown.reached ? shown.reached.share : 0 };
        }
        continue;
      }
      const man = seated.men[who];
      // The wrist on the tick before, where he was not drawn on it: his slice of that tick is kept, and drawn now.
      if (!wristWas[who] && sliceBefore) {
        man.drawAt({ ...w, tick: w.tick - 1, men: { ...w.men, [who]: sliceBefore } } as World, w.tick - 1);
        man.root.updateMatrixWorld(true);
        joint[who].wrist.getWorldPosition(v);
        wristWas[who] = [v.x, v.y, v.z];
      }
      const shown = man.drawAt(w, w.tick) as { now: { name: string; step: number; as: string }; drawn: { name: string; step: number }; reached?: { share: number } | null };
      const now = shown.now;
      {
        // The action's first tick and the tick after: the stamp on his stacks, and the reach's share drawn.
        const sl = (w.men as unknown as Record<string, { action: string; actionSince: number }>)[who]!;
        const share = shown.reached ? shown.reached.share : 0;
        const was = firstWas[who];
        if (was && w.tick === was.since + 1 && sl.actionSince === was.since && mine.some((t) => t.data.mvSince === was.since)) {
          const f = out.firstTick[who];
          const later = Math.abs(share - was.share) > 1e-9;
          f.reaches++;
          if (was.stamped) f.stamped++;
          else f.unstamped++;
          if (later && was.stamped) f.stampedLater++;
          if (later && !was.stamped) f.unstampedLater++;
          if (later && was.stamped && f.first.length < 4) f.first.push(`seed ${seed} tick ${was.since}, his "${was.action}": share ${was.share.toFixed(3)} on the first tick, ${share.toFixed(3)} on the tick after`);
        }
        firstWas[who] = FIRST_TICK_ACTIONS.has(sl.action) && sl.actionSince === w.tick ? { since: w.tick, action: sl.action, stamped: mine.some((t) => typeof t.data.mvSince !== "number" && typeof t.data.mvFirst === "number"), share } : null;
      }
      man.root.updateMatrixWorld(true);
      const seen = new Set<THREE.Skeleton>();
      const pts: number[][] = [];
      for (const q of pads[who]) {
        if (!seen.has(q.s.skeleton)) {
          q.s.skeleton.update();
          seen.add(q.s.skeleton);
        }
        q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
        pts.push([v.x, v.y, v.z]);
      }
      const held = live.some((t) => {
        const r = open.get(`${t.id}|${t.data.mvFirst}`);
        return !!r && r.steps === "hand" && w.tick >= r.touch && w.tick <= r.letGo;
      });
      joint[who].wrist.getWorldPosition(v);
      const wristAt = [v.x, v.y, v.z];
      if (now.as === "PLAYS" && PUSH_STEPS[now.name]) {
        // THE SCRATCH COUNT (B6914 (1)): the pads against the felt on this tick, by the part of the push. Read before the rows of this tick are.
        const sl = (w.men as unknown as Record<string, { action: string; actionSince: number }>)[who]!;
        const key = `${who}|${sl.actionSince}`;
        let pw = padsWays.get(key);
        if (!pw) {
          const z = (): Record<PadsPart, number> => ({ in: 0, held: 0, after: 0, gone: 0, other: 0 });
          pw = { seed, man: who, since: sl.actionSince, action: sl.action, clip: now.name, heldPay: false, touchAt: Infinity, letGoAt: -Infinity, ticks: z(), under: z(), mostM: z(), inFirst: -1, inLast: -1, rail: z(), railMostM: z(), railPts: z(), railFirst: -1, railLast: -1 };
          padsWays.set(key, pw);
          out.padsWays!.push(pw);
        }
        for (const t of live) {
          if (typeof t.data.mvSince === "number" && typeof t.data.mvFirst === "number" && t.data.mvSince === sl.actionSince && t.data.mvFirst - t.data.mvSince > 1) pw.heldPay = true;
          const r = open.get(`${t.id}|${t.data.mvFirst}`);
          if (r && r.steps === "hand" && r.touch >= 0) {
            pw.touchAt = Math.min(pw.touchAt, r.touch);
            pw.letGoAt = Math.max(pw.letGoAt, r.letGo);
          }
        }
        const part: PadsPart = held ? "held" : w.tick < pw.touchAt ? "in" : w.tick > pw.letGoAt ? (live.length > 0 ? "after" : "gone") : "other";
        pw.ticks[part]++;
        let lowY = Infinity;
        for (const q of pts) if (q[1]! < feltY && Math.hypot(q[0]!, q[2]!) < railR && q[1]! < lowY) lowY = q[1]!;
        if (lowY < Infinity) {
          pw.under[part]++;
          pw.mostM[part] = Math.max(pw.mostM[part], feltY - lowY);
          if (part === "in") {
            if (pw.inFirst < 0) pw.inFirst = w.tick;
            pw.inLast = w.tick;
          }
        }
        // (B6937 (1)) The same tick against the rail as drawn.
        const rr = underRail(seated.tier, pts);
        if (rr.n > 0) {
          pw.rail[part]++;
          pw.railMostM[part] = Math.max(pw.railMostM[part], rr.deep);
          pw.railPts[part] = Math.max(pw.railPts[part], rr.n);
          if (part === "in") {
            if (pw.railFirst < 0) pw.railFirst = w.tick;
            pw.railLast = w.tick;
          }
        }
      } else if (now.as === "PLAYS" && /top-up/.test(now.name)) {
        // (B6937 (4)) The ticks of a top up's clip: the pads against the felt as the helper reads them, and against the rail as drawn.
        const sl = (w.men as unknown as Record<string, { action: string; actionSince: number }>)[who]!;
        const key = `${who}|${sl.actionSince}|${now.name}`;
        let tu = topUps.get(key);
        if (!tu) {
          tu = { seed, man: who, since: sl.actionSince, clip: now.name, ticks: 0, under: 0, underMostM: 0, underPts: 0, underFirst: -1, underLast: -1, rail: 0, railMostM: 0, railPts: 0, railFirst: -1, railLast: -1 };
          topUps.set(key, tu);
          out.topUps!.push(tu);
        }
        tu.ticks++;
        let n = 0, lowY = Infinity;
        for (const q of pts) if (q[1]! < feltY && Math.hypot(q[0]!, q[2]!) < railR) { n++; if (q[1]! < lowY) lowY = q[1]!; }
        if (n > 0) {
          tu.under++;
          tu.underMostM = Math.max(tu.underMostM, feltY - lowY);
          tu.underPts = Math.max(tu.underPts, n);
          if (tu.underFirst < 0) tu.underFirst = w.tick;
          tu.underLast = w.tick;
        }
        const rr = underRail(seated.tier, pts);
        if (rr.n > 0) {
          tu.rail++;
          tu.railMostM = Math.max(tu.railMostM, rr.deep);
          tu.railPts = Math.max(tu.railPts, rr.n);
          if (tu.railFirst < 0) tu.railFirst = w.tick;
          tu.railLast = w.tick;
        }
      }
      if (live.length > 0 && now.as === "PLAYS" && PUSH_STEPS[now.name]) {
        // The way in: the drawn steps up to the clip's first touch.
        if (shown.drawn.step <= PUSH_STEPS[now.name]![0]![0]) {
          const sl = (w.men as unknown as Record<string, { action: string; actionSince: number }>)[who]!;
          if (!wristWas[who]) out.wayIn[who].unseen++;
          else {
            let way = wayOpen[who];
            if (!way || waySince[who] !== sl.actionSince) {
              way = { at: `seed ${seed} tick ${w.tick} ${now.name}, his action "${sl.action}"`, clip: now.name, steps: 0, wayM: 0, mostM: 0, over60: 0, each: [], on: [], foreign: false, highestM: 0, late: 0, closedM: 0, startM: far(wristWas[who]!, [...seated.reach[who].homeWrist]) };
              wayOpen[who] = way;
              waySince[who] = sl.actionSince;
              out.wayIn[who].ways.push(way);
            }
            const d = far(wristAt, wristWas[who]!);
            if (d > 1e-6) {
              way.steps++;
              way.each.push(d);
              way.on.push(now.step);
              way.wayM += d;
              way.mostM = Math.max(way.mostM, d);
              if (d > 0.06) way.over60++;
            }
            if (live.some((t) => t.data.mvSince !== undefined && (t.data.mvSince !== sl.actionSince || t.data.mvAction !== sl.action))) way.foreign = true;
            way.highestM = Math.max(way.highestM, ...live.map((t) => Number(t.data.mvFy) - feltY));
            const top = live.find((t) => t.data.mvSince === sl.actionSince && TOP.every((key) => typeof t.data[key] === "number"));
            const late = seated.reach[who].lateOf(now.name, top ? [Number(top.data[TOP[0]]), Number(top.data[TOP[1]]), Number(top.data[TOP[2]])] : null);
            if (late) {
              way.late = late.late;
              way.closedM = late.wayM;
            }
          }
        }
        out.drawings++;
        if (held) out.inHand++;
        for (const [name, b] of [["elbow", joint[who].elbow], ["wrist", joint[who].wrist]] as const) {
          b.getWorldPosition(v);
          if (Math.hypot(v.x, v.z) < railR && v.y < feltY) (held ? out.piercesInHand : out.piercesElse).push(`seed ${seed} ${who} ${name} tick ${w.tick} ${now.name} step ${now.step}, ${((feltY - v.y) * 1000).toFixed(1)} mm under`);
        }
        if (held) {
          const under = pts.filter((p) => p[1]! < feltY && Math.hypot(p[0]!, p[2]!) < railR);
          if (under.length) {
            out.padsUnder[who]++;
            out.padsUnderMostM[who] = Math.max(out.padsUnderMostM[who], feltY - Math.min(...under.map((p) => p[1]!)));
          }
        }
        if (wristWas[who] && far(wristAt, wristWas[who]!) > out.wristStepMostM[who]) {
          out.wristStepMostM[who] = far(wristAt, wristWas[who]!);
          out.wristStepMostAt[who] = `seed ${seed} tick ${w.tick} ${now.name} step ${now.step}${held ? ", a stack in the hand" : ""}`;
        }
      } else if (now.as === "PLAYS" && PUSH_STEPS[now.name]) {
        // A push clip drawn with none of his stacks on the move (they landed, or went before it with a top up):
        // read too (the lead's B853 (2): "with a stack or without"; B965 (1): a wrist under the felt was read
        // or not by whether the stacks were still on their way).
        out.drawings++;
        for (const [name, b] of [["elbow", joint[who].elbow], ["wrist", joint[who].wrist]] as const) {
          b.getWorldPosition(v);
          if (Math.hypot(v.x, v.z) < railR && v.y < feltY) out.piercesElse.push(`seed ${seed} ${who} ${name} tick ${w.tick} ${now.name} step ${now.step}, ${((feltY - v.y) * 1000).toFixed(1)} mm under, no stack on the move`);
        }
      }
      wristWas[who] = wristAt;
      for (const t of live) {
        const key = `${t.id}|${t.data.mvFirst}`;
        const on = stepsOnMove(w.things.list, t);
        const d = drawnOnMove(w, t, w.tick);
        const p: number[] = d ? [...d.p] : [...t.p];
        const part: string = d ? d.part : "world";
        let r = open.get(key);
        if (!r) {
          r = { seed, man: who, kind: String(t.data.mvKind), action: "", variant: -1, id: t.id, nth: Number(t.data.mvNth), of: Number(t.data.mvOf), first: Number(t.data.mvFirst), since: -1, from: [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)], steps: "none", touch: -1, letGo: -1, cutAt: null, drawnAtTouch: "", padTouch: -1, holdTouch: -1, padMost: 0, holdMost: 0, stepMost: 0, stepMostAt: "", lastMoveIn: -1, lastIn: -1, firstAlone: -1, alone: 0, aloneTicks: 0, movedBefore: 0, prev: null, prevPart: "", landed: false };
          open.set(key, r);
          out.rows.push(r);
        }
        if (typeof t.data.mvSince === "number" && r.since < 0) {
          r.since = t.data.mvSince;
          r.action = String(t.data.mvAction);
          r.variant = Number(t.data.mvVariant);
        }
        if (on && r.touch < 0) {
          r.steps = on.alone ? "alone" : "hand";
          r.touch = on.steps.touch;
          r.letGo = on.steps.letGo;
          r.cutAt = on.move.cutAt;
        }
        const dp = Math.min(...pts.map((q) => far(q, p)));
        if (on && r.steps === "hand") {
          const hold = on.steps.holdAt(w.tick);
          if (w.tick === r.touch) {
            r.padTouch = dp;
            r.holdTouch = far(hold, p);
            r.drawnAtTouch = `${now.name}@${shown.drawn.step}`;
          }
          if (w.tick < r.touch && far(p, r.from) > 1e-9) r.movedBefore++;
          if (part === "rides") {
            r.padMost = Math.max(r.padMost, dp);
            r.holdMost = Math.max(r.holdMost, far(hold, p));
          }
        }
        if (r.prev) {
          const st = far(p, r.prev);
          if (st > r.stepMost) {
            r.stepMost = st;
            r.stepMostAt = `${part}@${w.tick - r.first}`;
          }
          if (part === "rides") {
            r.lastIn = st;
            if (st > 1e-9) r.lastMoveIn = st;
          } else if (r.prevPart === "rides") r.firstAlone = st;
          if (part !== "rides" && part !== "stands" && r.lastIn >= 0 && st > 1e-9) {
            r.alone += st;
            r.aloneTicks++;
          }
        }
        if (part === "landed" || (d === null && !t.data.path && w.tick > r.first + 4)) r.landed = true;
        r.prev = p;
        r.prevPart = part;
      }
    }
  }
  out.over = world().game.over;
  out.endTick = world().tick;
  out.noSteps = [...noSteps];
  return out;
};

const mm = (x: number): string => (x * 1000).toFixed(1);

/** The sums of some nights for one man, as lines to print and numbers to hold to. */
export const sumOf = (who: Man, nights: readonly NightMeasure[]) => {
  const mine = nights.flatMap((n) => n.rows.filter((r) => r.man === who));
  const got = mine.filter((r) => r.steps === "hand" && r.padTouch >= 0);
  const most = (f: (r: StackRow) => number, list = got): number => list.reduce((a, r) => Math.max(a, f(r)), 0);
  const jumps = got.filter((r) => r.firstAlone >= 0 && r.firstAlone > r.lastIn + 1e-9);
  const jumpsOverLastMove = got.filter((r) => r.firstAlone >= 0 && r.firstAlone > r.lastMoveIn + 1e-9);
  const alone = got.map((r) => r.alone).sort((a, b) => a - b);
  const sum = {
    stacks: mine.length,
    seen: got.length,
    alone: mine.filter((r) => r.steps === "alone").length,
    none: mine.filter((r) => r.steps === "none"),
    touchNotSeen: mine.filter((r) => r.steps === "hand" && r.padTouch < 0).length,
    padTouchMost: most((r) => r.padTouch),
    holdTouchMost: most((r) => r.holdTouch),
    padMost: most((r) => r.padMost),
    holdMost: most((r) => r.holdMost),
    stepMost: most((r) => r.stepMost, mine),
    over60: mine.filter((r) => r.stepMost > 0.06).length,
    movedBefore: mine.filter((r) => r.movedBefore > 0).length,
    jumps: jumps.length,
    jumpsOverLastMove: jumpsOverLastMove.length,
    lastMoveInMost: most((r) => r.lastMoveIn),
    firstAloneMost: most((r) => r.firstAlone),
    aloneLeast: alone[0] ?? 0,
    aloneMedian: alone[alone.length >> 1] ?? 0,
    aloneMost: alone[alone.length - 1] ?? 0,
    aloneTicksMost: most((r) => r.aloneTicks),
    notAtTouchStep: got.filter((r) => {
      const [name, step] = r.drawnAtTouch.split("@");
      return !PUSH_STEPS[name!]?.some(([touch]) => touch === Number(step) || r.touch === r.first);
    }).length,
  };
  const byClip = new Map<string, number>();
  for (const r of got) byClip.set(r.drawnAtTouch, (byClip.get(r.drawnAtTouch) ?? 0) + 1);
  const lines = [
    `${who}: stacks on a push ${sum.stacks}; with the hand's steps and seen at the touch ${sum.seen}; sent alone by the table ${sum.alone}; no steps ${sum.none.length}${sum.none.length ? ` (his action at the move: ${[...new Set(sum.none.map((r) => r.action || "not written"))].join(", ")})` : ""}; touch not seen ${sum.touchNotSeen}`,
    `  at the touch: nearest pad to the stack most ${mm(sum.padTouchMost)} mm (over 30: ${got.filter((r) => r.padTouch > 0.03).length}), the giver's hold to it most ${mm(sum.holdTouchMost)} mm`,
    `  from the touch to the let go: nearest pad most ${mm(sum.padMost)} mm (over 30: ${got.filter((r) => r.padMost > 0.03).length}), the giver's hold most ${mm(sum.holdMost)} mm; drawn elsewhere before the touch ${sum.movedBefore}`,
    `  the stack's longest step in a tick ${mm(sum.stepMost)} mm (stacks with one over 60: ${sum.over60})`,
    `  at the let go: first step alone most ${mm(sum.firstAloneMost)} mm; last step in the hand that was not nought most ${mm(sum.lastMoveInMost)} mm; first alone longer than the step on the last tick in the hand ${sum.jumps} of ${sum.seen}, longer than the last step in the hand that was not nought ${sum.jumpsOverLastMove} of ${sum.seen}`,
    `  alone it goes ${mm(sum.aloneLeast)} to ${mm(sum.aloneMost)} mm, median ${mm(sum.aloneMedian)} mm, in at most ${sum.aloneTicksMost} ticks`,
    `  drawn at the touch: ${[...byClip].sort().map(([a, b]) => `${a.replace(/^.*action\./, "")} x${b}`).join(", ")}`,
  ];
  return { sum, lines };
};

export const TSV_HEAD = "seed\tman\tkind\taction\tvariant\tid\tnth\tof\tfirst\tfirst_minus_since\tfrom_x\tfrom_y\tfrom_z\tsteps\ttouch_minus_first\tletgo_minus_touch\tcut\tdrawn_at_touch\tpad_at_touch_mm\thold_at_touch_mm\tpad_most_in_hand_mm\thold_most_in_hand_mm\tstep_most_mm\tstep_most_at\tlast_step_in_hand_not_nought_mm\tstep_on_last_tick_in_hand_mm\tfirst_step_alone_mm\talone_mm\talone_ticks\tticks_drawn_elsewhere_before_touch";
export const tsvOf = (r: StackRow): string =>
  [r.seed, r.man, r.kind, r.action, r.variant, r.id, r.nth, r.of, r.first, r.since < 0 ? "" : r.first - r.since, ...r.from.map((x) => x.toFixed(4)), r.steps, r.touch < 0 ? "" : r.touch - r.first, r.touch < 0 ? "" : r.letGo - r.touch, r.cutAt ?? "", r.drawnAtTouch, mm(r.padTouch), mm(r.holdTouch), mm(r.padMost), mm(r.holdMost), mm(r.stepMost), r.stepMostAt, mm(r.lastMoveIn), mm(r.lastIn), mm(r.firstAlone), mm(r.alone), r.aloneTicks, r.movedBefore].join("\t");
