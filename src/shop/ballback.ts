// THE BALL A MAN CATCHES AND GIVES BACK (kit/13-SHOP.md, section 5: "It bounces off floor, felt, wall and men. A
// man it reaches may catch it and throw it back"; script/moments.json, G3.m07: Donnie catches the ball, "he throws
// it back when he has said it"; G3.m09: Vince catches the ball, "he rolls it back across the felt";
// kit/addenda/001-shop-lines.md: "Donnie and Vince catch a ball that comes within reach of a free hand ...
// otherwise it bounces off the man. Sal never catches it. What within reach means is the build's measure, logged.").
//
// THE MEASURE OF "WITHIN REACH OF A FREE HAND" (this builder's, Dec 15, 2026, the lead's to move): the place the
// table says the ball hit him is no farther than BALL_CATCH.reachM from one of his two hands as his own system
// writes them (world.men.<man>.handL, handR), and he does nothing with his hands on that tick (his `action` is
// "idle"). A man whose system writes no hands catches nothing. Off his head (0.6 m from a hand on the rail) it
// bounces; at his chest or belly it is caught.
//
// THE SHOP'S HALF, as the dart's (src/shop/stuck.ts, CATCH): the ball is named to the table in world.shop.usedUp;
// on the next tick, IF THE TABLE HAS SET IT AWAY, it is caught (the use with `freeHandInReach`: catch.palm and
// use.ball.catch.<man>, src/shop/items.ts), else it bounced off him as before (hit.body, use.ball.hit.<man>).
// While he has it the shop draws it in his hand (world.shop.ballHeld, placeHeldBallsInList). Then it is given
// back: named for one tick in world.shop.back with the place and the speed it leaves him with.
// THE TABLE'S HALF (src/scenes/table/bought.ts, stepBought; the table's bc714a3941 of Dec 15, 2026): a thing named
// in world.shop.back that is bought and away is set in the air at `p` with speed `v`, awake, in no hand, on the
// table's next step. The shop keeps the ball in his hand as drawn until the table has done so.
// VINCE ROLLS IT (the lead's B8045): where the felt's edge leaves no free way he sets it down where his arm reaches
// and rolls it the short free way that ends inside the player's reach (BALL_CATCH.roll.armM, shortRollOf).
// NOT HERE: no man's arm moves for the catch or the throw (the men's); which of his hands holds a thing of his own
// is not read (a hand at rest on the rail is taken as free).
import type { Thing, Vec3, World } from "../core/world";
import { SHOP_EVENT } from "../talk/data";
import { appendDrawnThing, boughtUidOf, MAX_DRAWN_THINGS } from "./things";

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** The ball's fall, metres a second squared (the table's own: SIM.gravity of src/scenes/table/things.ts; tests/shop.ballback.test.ts holds the two equal). */
export const BALL_FALL_MPS2 = 9.81;

/** Which hand of a man's: the names of world.men.<man>'s own rows. */
export type HandSide = "handL" | "handR";

export const BALL_CATCH = {
  /** Who catches a ball (Sal never: kit/addenda/001-shop-lines.md). */
  men: ["Donnie", "Vince"] as readonly string[],
  /** How far from a hand of his the place it hit him may be, metres. */
  reachM: 0.45,
  /** The ball is drawn this far over the hand that has it, metres (its own radius, 30 mm, and a finger). */
  inHandUpM: 0.04,
  /**
   * A man whose hand at rest does not lie open under that place: his ball is drawn `upM` over the hand's place and
   * `inM` toward the middle of the table (under 0: away from it), by the hand of his that has it. MEASURED Dec 15,
   * 2026 in stills from the side, level with the hand (night.later, seed 1987; Donnie tick 700, Vince tick 580).
   * Donnie's handL hangs from the wrist, its top 0.85 m over the floor, his cuff round the hand's place: at
   * inHandUpM the ball was wholly inside the cuff and not seen. His handR lies flat, its top 0.82 m: at handL's
   * numbers the ball hung 30 mm over it. Vince's handR lies flat on the rail, its back 0.846 m over the floor from
   * 90 mm outside the hand's place to 19 mm inside it: at inHandUpM two thirds of the ball were inside his wrist.
   * These are the catch positions at rest. During the give, the drawing of the
   * ball and the solve for that hand both use heldBallAt, including on a seek.
   */
  inHandOf: {
    Donnie: { handL: { upM: 0.09, inM: 0.04 }, handR: { upM: 0.06, inM: 0.025 } },
    Vince: { handR: { upM: 0.085, inM: -0.02 } },
  } as Readonly<Record<string, Readonly<Partial<Record<HandSide, { upM: number; inM: number }>>>>>,
  /**
   * A man who has the ball in one hand of his whichever hand it came to (who catches is still by the nearer hand).
   * Vince: MEASURED in the same stills, his handL is raised from the wrist, its back on edge, the hand's place at
   * the underside of his cuff: no place on it for a ball to lie.
   */
  handOf: { Vince: "handR" } as Readonly<Record<string, HandSide>>,
  /** The least time a man has it before he gives it back, seconds. */
  holdSeconds: 0.8,
  /**
   * Donnie gives it back when he has said his line of the catch: he waits this long for that line to begin, from
   * the catch or from the last tick ANY man's line was under way (the talk says one line after another: his line of
   * the catch does not begin while Sal's is said), and has the ball never longer than `mostHoldSeconds`.
   * MEASURED Dec 15, 2026, night.later, seed 1987. Silent lengths (Node, no list read): his line of the catch began
   * 90 ticks after the line before it ended. The list read (the page's night: every line lasts its voice file):
   * Sal's lines ran to 201 ticks after the catch and Donnie's line began on the next tick; with the wait counted
   * from his own lines alone he threw it 81 ticks BEFORE he said it.
   */
  lineWaitSeconds: 2,
  mostHoldSeconds: 9,
  /**
   * DONNIE THROWS IT: it leaves him this far over the hand that had it and this far toward the middle of the table
   * (clear of the rail and of himself), and is `flySeconds` in the air to `to`: in front of the player's chest, over
   * the rail's near edge (the player's head is at 0, 1.2, 0.9 as he sits).
   */
  throw: { upM: 0.24, inM: 0.1, to: [0, 0.98, 0.7] as Vec3, flySeconds: 0.55 },
  /**
   * VINCE ROLLS IT: it is set on the felt this far in from the felt's edge before him and rolls at `mps` toward
   * `toward`, a place on the felt before the player (level; the pot in the middle is passed 0.3 m off).
   */
  roll: {
    inFromEdgeM: 0.09,
    overFeltM: 0.031,
    toward: [0, 0.4] as [number, number],
    mps: 1.4,
    /**
     * THE FELT IS NOT BARE (MEASURED Dec 15, 2026, night.later, seed 1987: from before his hand straight at the
     * player the ball climbed his own stacks and stopped at the ashtray, 0.20 m on). He sets it down where it runs
     * farthest free: of these places round the felt from before his hand (degrees, toward the player first) and
     * these places along the player's edge (metres to the side of `toward`), the pair whose straight way is longest
     * before the first thing that stands on the felt; among equals the first named. A thing lower than `overM` over
     * the felt (a card, a paper) is rolled over and not counted; `clearM` is kept between the ball and a thing.
     */
    roundDeg: [0, 12, -12, 24, -24, 36, -36] as readonly number[],
    sideM: [0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24] as readonly number[],
    overM: 0.004,
    clearM: 0.005,
    /**
     * A way free this far is as good as any longer one, metres. WHERE NO WAY OF THEM IS FREE THIS FAR (or to its
     * own end, where that is nearer), HE DOES NOT ROLL IT: he throws it as Donnie does (`throw`, from over the hand
     * that had it). MEASURED before this (Dec 15, 2026, night.later, seed 1987, 113 things on the felt, the best
     * way free 0.00 m): the rolled ball climbed his own pile and stopped at the ashtray 0.20 m on.
     */
    farM: 0.45,
    /** The way is walked in steps this long, metres. */
    stepM: 0.004,
    ballRadiusM: 0.03,
    /**
     * THE SHORT ROLL (the lead's B8045, Dec 15, 2026: "Use scripted roll for Vince if that is in script"; it is,
     * script/moments.json G3.m09). MEASURED before it, night.later and night.first, seed 1987, 18 ticks of 18: no
     * way above was free and he threw it every time. Where none of them is free he now sets the ball down on a free
     * place of the felt no farther than `armM` from the hand that had it (level) and rolls it along a way that is
     * free to its end, at the speed that stops it there (`slowMps2`: the table's own slowing of a ball on the felt,
     * its kind's drag times the fall; tests/shop.ballback.test.ts holds the two equal). The way is at least
     * `leastM` long, stops `shortM` before the first thing on it, and ENDS INSIDE THE PLAYER'S REACH (the table's
     * dashed line, handed in by the caller); of all such ways the one that ends nearest `toward`, among equals the
     * least stretch of his arm, then the first tried; a way that does not bring the ball nearer `toward` by
     * `backShare` of its length is no way back and is not taken. Places are tried on a grid of `gridM`, ways in `ways`
     * directions round, ends each `endStepM`; `edgeM` is kept to the felt's edge. Only where there is no such way
     * (or no reach is handed in) does he still throw it. STATED numbers, this builder's, the lead's to move.
     */
    armM: 0.4,
    gridM: 0.02,
    ways: 36,
    backShare: 0.5,
    leastM: 0.12,
    shortM: 0.03,
    endStepM: 0.02,
    edgeM: 0.04,
    mostM: 0.7,
    slowMps2: 0.15 * 9.81,
  },
} as const;

/** A ball a man was asked to catch: its id, the man, the hand of his it came to. */
export interface BallCatch {
  id: string;
  man: string;
  hand: Vec3;
}
/** A ball caught at `p`. The carry is visual only: it never puts a second ball on
 * the table, nor does it predict when Donnie will be allowed to let go. */
export interface BallHeld {
  id: string;
  man: string;
  p: Vec3;
  hand: Vec3;
  since: number;
  carry?: { from: number; to: number; p: Vec3; how: "roll" | "throw"; side: HandSide };
  backTick?: number;
  /**
   * From `backTick` on: where it leaves him and how fast (the row of world.shop.back, kept here for the drawer and
   * the men's hands; the lead's B8190). The ball is drawn at `back.p` from that tick until the table has it.
   */
  back?: { p: Vec3; v: Vec3; how: "throw" | "roll" };
  /** Donnie's: his line of the catch was seen coming or under way; the last tick a line of his was under way. */
  lineSeen?: boolean;
  spokeAt?: number;
}
/** One ball given back: where it leaves him and how fast (the table's to make real). */
export interface BallBack {
  id: string;
  p: Vec3;
  v: Vec3;
}
export interface BallMemory {
  toCatch: BallCatch[];
  catching: BallCatch[];
  held: BallHeld[];
}
export const newBallMemory = (): BallMemory => ({ toCatch: [], catching: [], held: [] });

/**
 * The hand of his that takes the ball, or null: the nearer of world.men.<man>.handL and handR to `at` where that is
 * no farther than BALL_CATCH.reachM, he is one of BALL_CATCH.men and he is idle; for a man of BALL_CATCH.handOf,
 * that hand of his where either is within reach.
 */
export const ballCatchHand = (world: Readonly<World>, man: string, at: unknown): Vec3 | null => {
  if (!BALL_CATCH.men.includes(man) || !finite3(at)) return null;
  const row = (world.men as unknown as Record<string, { action?: unknown; handL?: unknown; handR?: unknown; cards?: string; carried?: { hand: string }[] } | undefined> | undefined)?.[man];
  if (!row || row.action !== "idle") return null;
  let best: Vec3 | null = null;
  let far: number = BALL_CATCH.reachM;
  const left = row.cards === "held" || row.carried?.some(c => c.hand === "L") ? null : row.handL;
  const right = row.carried?.some(c => c.hand === "R") ? null : row.handR;
  for (const hand of [left, right]) {
    if (!finite3(hand)) continue;
    const d = Math.hypot(hand[0] - at[0], hand[1] - at[1], hand[2] - at[2]);
    if (d <= far) (far = d), (best = [hand[0], hand[1], hand[2]]);
  }
  const own = BALL_CATCH.handOf[man];
  const his = own === "handR" ? right : own === "handL" ? left : undefined;
  if (best !== null && finite3(his)) return [his[0], his[1], his[2]];
  return best;
};

/** Where the table says this thing hit this man on this tick (its row "hit" of world.things.happened), or null. */
export const ballHitAt = (world: Readonly<World>, id: string, man: string): Vec3 | null => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  for (const row of rows) if (row && row.what === "hit" && row.id === id && row.on === man && finite3(row.at)) return row.at;
  return null;
};

/** A bought ball the player threw came within reach of a free hand of a man who catches: asked of the table on this tick's ballStep. */
export const askBallCatch = (mem: BallMemory, id: string, man: string, hand: Vec3): void => {
  if (BALL_CATCH.men.includes(man) && finite3(hand) && !mem.toCatch.some((c) => c.id === id) && !mem.held.some((h) => h.id === id)) mem.toCatch.push({ id, man, hand: [hand[0], hand[1], hand[2]] });
};

/**
 * A thing that stands on the felt, as the roll reads it: its middle on the felt and how far it reaches from there,
 * metres. A box has its two half sizes and its turn about the upright (cos, sin) as well, and is met by its own
 * outline (the table's own sum, src/scenes/table/things.ts, footprintHolds); `r` is then half its diagonal.
 */
export interface FeltThing {
  x: number;
  z: number;
  r: number;
  box?: { hx: number; hz: number; c: number; s: number };
}

/** Whether a ball with its middle at (px, pz) is within the kept clearance of the thing. */
const meets = (o: FeltThing, px: number, pz: number): boolean => {
  const R = BALL_CATCH.roll.ballRadiusM + BALL_CATCH.roll.clearM;
  const dx = px - o.x;
  const dz = pz - o.z;
  const far = o.r + R;
  if (dx * dx + dz * dz > far * far) return false;
  if (!o.box) return true;
  const lx = dx * o.box.c - dz * o.box.s;
  const lz = dx * o.box.s + dz * o.box.c;
  return Math.abs(lx) <= o.box.hx + R && Math.abs(lz) <= o.box.hz + R;
};

/**
 * How far a ball set at `from` runs along the unit way `d` before it meets the first of `things`, no farther than
 * `most`: walked in steps of BALL_CATCH.roll.stepM (the answer is a whole number of steps, or `most`). A ball set
 * down on a thing runs 0.
 */
export const freeRun = (from: readonly [number, number], d: readonly [number, number], most: number, things: readonly FeltThing[]): number => {
  const step = BALL_CATCH.roll.stepM;
  for (let i = 0; i * step < most; i++) {
    const px = from[0] + d[0] * i * step;
    const pz = from[1] + d[1] * i * step;
    for (const o of things) if (meets(o, px, pz)) return i * step;
  }
  return most;
};

/** Whether a place on the felt (x, z) is within the player's reach as he sits (the table's own line, handed in). */
export type InReach = (x: number, z: number) => boolean;

/**
 * The short roll (BALL_CATCH.roll.armM and what follows it): where the ball is set down, how fast it leaves, where
 * it stops and how far his arm is stretched for it; null where no way of them is free.
 */
export const shortRollOf = (hand: Readonly<Vec3>, feltY: number, feltRadius: number, things: readonly FeltThing[], inReach: InReach): { p: Vec3; v: Vec3; lenM: number; end: [number, number]; armM: number } | null => {
  const r = BALL_CATCH.roll;
  const R = r.ballRadiusM + r.clearM;
  const most = feltRadius - r.edgeM;
  const n = Math.ceil(feltRadius / r.gridM);
  let best: { from: [number, number]; d: [number, number]; len: number; end: [number, number]; off: number; arm: number } | null = null;
  const onWay: FeltThing[] = [];
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = i * r.gridM;
      const z = j * r.gridM;
      if (Math.hypot(x, z) > most) continue;
      const arm = Math.hypot(x - hand[0], z - hand[2]);
      if (arm > r.armM) continue;
      let set = true;
      for (const o of things) if (meets(o, x, z)) { set = false; break; }
      if (!set) continue;
      for (let k = 0; k < r.ways; k++) {
        const a = (k * 2 * Math.PI) / r.ways;
        const d: [number, number] = [Math.cos(a), Math.sin(a)];
        // Only what lies along this way can be met on it (the same answer as freeRun over all of them).
        onWay.length = 0;
        for (const o of things) {
          const ox = o.x - x;
          const oz = o.z - z;
          const along = ox * d[0] + oz * d[1];
          if (Math.abs(ox * d[1] - oz * d[0]) <= o.r + R && along >= -(o.r + R) && along <= r.mostM + o.r + R) onWay.push(o);
        }
        const free = freeRun([x, z], d, r.mostM, onWay);
        const reach = (free + 1e-9 >= r.mostM ? r.mostM : free - r.shortM) + 1e-9;
        for (let len = r.leastM; len <= reach; len += r.endStepM) {
          const end: [number, number] = [x + d[0] * len, z + d[1] * len];
          if (Math.hypot(end[0], end[1]) > most) break;
          if (!inReach(end[0], end[1])) continue;
          const off = Math.hypot(end[0] - r.toward[0], end[1] - r.toward[1]);
          // It is rolled BACK: the way brings it nearer the player by `backShare` of its length at the least.
          if (Math.hypot(x - r.toward[0], z - r.toward[1]) - off < r.backShare * len) continue;
          if (best === null || off < best.off - 1e-9 || (off <= best.off + 1e-9 && arm < best.arm - 1e-9)) best = { from: [x, z], d, len, end, off, arm };
        }
      }
    }
  }
  if (best === null) return null;
  const mps = Math.min(r.mps, Math.sqrt(2 * r.slowMps2 * best.len));
  return { p: [best.from[0], feltY + r.overFeltM, best.from[1]], v: [best.d[0] * mps, 0, best.d[1] * mps], lenM: best.len, end: best.end, armM: best.arm };
};

/**
 * How the ball leaves the man who had it at `hand` (the hand's own place, not the ball's): Donnie's throw, Vince's
 * roll, his short roll where the felt leaves the roll no free way (BALL_CATCH.roll.farM) and `inReach` is handed
 * in, and his throw where there is no short roll either. `things`: what stands on the felt (the roll's; none:
 * straight from before his hand at `toward`). `how` says which it is; `freeM`, how far the best way of the roll
 * was free; `end`, where a short roll stops.
 */
export const ballBackOf = (man: string, hand: Vec3, feltY: number, feltRadius: number, things: readonly FeltThing[] = NO_FELT, inReach?: InReach): { p: Vec3; v: Vec3; freeM?: number; how: "throw" | "roll"; end?: [number, number] } => {
  let freeM: number | undefined;
  if (man === "Vince") {
    const r = BALL_CATCH.roll;
    const flat = Math.hypot(hand[0], hand[2]);
    const R = feltRadius - r.inFromEdgeM;
    const bearing = flat > 1e-6 ? Math.atan2(hand[2], hand[0]) : 0;
    // Round the felt toward the player (toward `toward`): the sign of the turn that brings the place nearer it.
    const nearer = (deg: number): number => Math.hypot(R * Math.cos(bearing + (deg * Math.PI) / 180) - r.toward[0], R * Math.sin(bearing + (deg * Math.PI) / 180) - r.toward[1]);
    const turn = nearer(1) <= nearer(-1) ? 1 : -1;
    let best: { p: Vec3; v: Vec3; freeM: number; wantM: number } | null = null;
    for (const deg of r.roundDeg) {
      const a = bearing + (turn * deg * Math.PI) / 180;
      const from: [number, number] = [R * Math.cos(a), R * Math.sin(a)];
      for (const side of r.sideM) {
        const way: [number, number] = [r.toward[0] + side - from[0], r.toward[1] - from[1]];
        const len = Math.hypot(way[0], way[1]);
        if (len <= 1e-6) continue;
        const d: [number, number] = [way[0] / len, way[1] / len];
        const want = Math.min(len, r.farM);
        const free = freeRun(from, d, want, things);
        if (best === null || free > best.freeM + 1e-9) best = { p: [from[0], feltY + r.overFeltM, from[1]], v: [d[0] * r.mps, 0, d[1] * r.mps], freeM: free, wantM: want };
      }
    }
    if (best !== null && best.freeM + 1e-9 >= best.wantM) return { p: best.p, v: best.v, freeM: best.freeM, how: "roll" };
    freeM = best === null ? 0 : best.freeM;
    // No way from the felt's edge is free: the short roll, from where his arm reaches.
    const near = inReach ? shortRollOf(hand, feltY, feltRadius, things, inReach) : null;
    if (near !== null) return { p: near.p, v: near.v, freeM: near.lenM, how: "roll", end: near.end };
    // No way on the felt at all: he throws it.
  }
  const t = BALL_CATCH.throw;
  const flat = Math.hypot(hand[0], hand[2]);
  const inX = flat > 1e-6 ? -hand[0] / flat : 0;
  const inZ = flat > 1e-6 ? -hand[2] / flat : 0;
  const p: Vec3 = [hand[0] + inX * t.inM, hand[1] + t.upM, hand[2] + inZ * t.inM];
  const s = t.flySeconds;
  const v: Vec3 = [(t.to[0] - p[0]) / s, (t.to[1] - p[1]) / s + (BALL_FALL_MPS2 * s) / 2, (t.to[2] - p[2]) / s];
  return freeM === undefined ? { p, v, how: "throw" } : { p, v, freeM, how: "throw" };
};
const NO_FELT: readonly FeltThing[] = [];

/** What the roll asks of the table's kinds (src/scenes/table/kinds.ts), handed in by the caller: a kind's shape and full size, a rotation's turn about the upright. */
export interface FeltKinds {
  kindOf: (kind: string) => { shape: "disc" | "box"; size: Vec3 } | undefined;
  yawOf: (q: Thing["q"]) => number;
  /** The player's reach on the felt (the short roll ends inside it); none handed in: no short roll. */
  inReach?: InReach;
}

/**
 * What stands on the felt in this world, but for the thing `but`: every thing of world.things that is on the table,
 * in no hand, within the felt, and higher over it than BALL_CATCH.roll.overM. A disc reaches half its width; a box
 * is met by its own outline, turned as it lies.
 */
export const feltThingsOf = (world: Readonly<World>, but: string, feltY: number, feltRadius: number, kinds: FeltKinds): FeltThing[] => {
  const out: FeltThing[] = [];
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  for (const t of list) {
    if (!t || t.id === but || t.where !== "table" || t.heldBy !== null || !finite3(t.p)) continue;
    if (Math.hypot(t.p[0], t.p[2]) > feltRadius) continue;
    const kind = kinds.kindOf(t.kind);
    if (!kind) continue;
    if (t.p[1] + kind.size[1] / 2 < feltY + BALL_CATCH.roll.overM) continue;
    if (kind.shape === "disc") out.push({ x: t.p[0], z: t.p[2], r: Math.max(kind.size[0], kind.size[2]) / 2 });
    else {
      const yaw = kinds.yawOf(t.q);
      out.push({ x: t.p[0], z: t.p[2], r: Math.hypot(kind.size[0], kind.size[2]) / 2, box: { hx: kind.size[0] / 2, hz: kind.size[2] / 2, c: Math.cos(yaw), s: Math.sin(yaw) } });
    }
  }
  return out;
};

const NO_IDS: string[] = [];
const NO_CATCHES: BallCatch[] = [];
const NO_BACKS: BallBack[] = [];
/**
 * What a tick of the balls says. `ask`: the balls to name in world.shop.usedUp on this tick. `caught`: the catches
 * asked on the tick before that the table has set away; `missed`: the ones it has not (the ball bounced off him).
 * `back`: the balls given back on this tick (world.shop.back, for this one tick). `changed`: the list of held
 * balls is other than it was (the caller writes it to the world).
 */
export interface BallsOfTick {
  ask: string[];
  caught: BallCatch[];
  missed: BallCatch[];
  back: BallBack[];
  changed: boolean;
}
const NOTHING: BallsOfTick = { ask: NO_IDS, caught: NO_CATCHES, missed: NO_CATCHES, back: NO_BACKS, changed: false };

// Accepted catches dispatch on the very tick the held row starts. Only that
// catch's answer completes the wait, not his part in another exchange. Older
// recordings lack the cause tick but still identify the moment.
const catchMoment = SHOP_EVENT.get("use.ball.catch.donnie")?.moment;
const saysCatchLine = (world: Readonly<World>, man: string, since: number): boolean => {
  const talk = world.talk as World["talk"] | undefined;
  if (!talk || !catchMoment) return false;
  for (const list of [talk.coming, talk.speaking, talk.started]) {
    if (!Array.isArray(list)) continue;
    for (const line of list) {
      if (line && line.speaker === man && line.what === "line" && line.cutTick === null && line.startTick >= since &&
          line.momentId === catchMoment && (line.setOffTick === undefined || line.setOffTick === since)) return true;
    }
  }
  return false;
};
/** A line of any man's is under way (not cut): his line of the catch waits for it. */
const lineUnderWay = (world: Readonly<World>): boolean => {
  const list = (world.talk as World["talk"] | undefined)?.speaking;
  if (!Array.isArray(list)) return false;
  for (const line of list) if (line && line.what === "line" && line.cutTick === null) return true;
  return false;
};

/**
 * Which hand of his is at `hand`: the nearer of world.men.<man>.handL and handR (handL where he has neither or they
 * are as near).
 */
export const ballHandSide = (world: Readonly<World>, man: string, hand: Readonly<Vec3>): HandSide => {
  const row = (world.men as unknown as Record<string, { handL?: unknown; handR?: unknown } | undefined> | undefined)?.[man];
  const far = (h: unknown): number => (finite3(h) ? Math.hypot(h[0] - hand[0], h[1] - hand[1], h[2] - hand[2]) : Infinity);
  return row && far(row.handR) < far(row.handL) ? "handR" : "handL";
};

/**
 * Where the ball a man has is drawn: over the hand that has it (BALL_CATCH.inHandUpM, or the man's own inHandOf
 * for that hand, `side`).
 */
export const ballInHandAt = (man: string, hand: Readonly<Vec3>, side: HandSide = "handL"): Vec3 => {
  const own = BALL_CATCH.inHandOf[man]?.[side];
  if (!own) return [hand[0], hand[1] + BALL_CATCH.inHandUpM, hand[2]];
  const far = Math.hypot(hand[0], hand[2]);
  const k = far > 1e-9 ? own.inM / far : 0;
  return [hand[0] - hand[0] * k, hand[1] + own.upM, hand[2] - hand[2] * k];
};

/** The same point on the last shop tick in the two drawings. A short lead-in
 * lets the fingers turn first. A shallow arc clears the piles on the way to
 * a roll. A throw is held cocked while the speaker finishes. */
export const carryShare = (h: Readonly<BallHeld>, tick: number): number => {
  if (h.back) return 1;
  const c = h.carry;
  if (!c || tick <= c.from) return 0;
  if (tick >= c.to) return 1;
  const t = (tick - c.from) / (c.to - c.from);
  return t < 0.06 ? t * t / 0.1128 : t > 0.94 ? 1 - (1 - t) ** 2 / 0.1128 : (t - 0.03) / 0.94;
};

export const heldBallAt = (h: Readonly<BallHeld>, tick: number): Vec3 => {
  if (h.back && finite3(h.back.p)) return h.back.p;
  const c = h.carry;
  if (!c || tick <= c.from) return h.p;
  if (tick >= c.to) return c.p;
  const u = carryShare(h, tick);
  return [
    h.p[0] + (c.p[0] - h.p[0]) * u,
    h.p[1] + (c.p[1] - h.p[1]) * u + (c.how === "roll" ? 0.19 : 0.048) * u * (1 - u),
    h.p[2] + (c.p[2] - h.p[2]) * u,
  ];
};

/**
 * One tick of the balls. Reads the world and `mem`; writes only `mem` (mem.held is the list for world.shop.ballHeld).
 * `feltY`, `feltRadius`: the table's own (src/scenes/table/layout.ts, TABLE), handed in by the caller.
 */
export const ballStep = (
  world: Readonly<World>,
  tick: number,
  tickHz: number,
  mem: BallMemory,
  feltY: number,
  feltRadius: number,
  kinds?: FeltKinds,
): BallsOfTick => {
  if (mem.toCatch.length === 0 && mem.catching.length === 0 && mem.held.length === 0) return NOTHING;
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  let ask: string[] = NO_IDS;
  let caught: BallCatch[] = NO_CATCHES;
  let missed: BallCatch[] = NO_CATCHES;
  let back: BallBack[] = NO_BACKS;
  let changed = false;
  // The catches asked on the tick before: caught where the table has set the ball away.
  if (mem.catching.length > 0) {
    for (const c of mem.catching) {
      const t = list.find((x) => x && x.id === c.id);
      if (t && t.where === "away") {
        if (caught === NO_CATCHES) caught = [];
        caught.push(c);
        mem.held.push({ id: c.id, man: c.man, p: ballInHandAt(c.man, c.hand, ballHandSide(world, c.man, c.hand)), hand: [c.hand[0], c.hand[1], c.hand[2]], since: tick });
        changed = true;
      } else {
        if (missed === NO_CATCHES) missed = [];
        missed.push(c);
      }
    }
    mem.catching.length = 0;
  }
  // The catches of this tick: the ball is named to the table.
  if (mem.toCatch.length > 0) {
    for (const c of mem.toCatch) {
      const t = list.find((x) => x && x.id === c.id);
      if (!t || t.kind !== "ball" || t.where === "away" || t.heldBy !== null || typeof t.data?.bought !== "string") {
        if (missed === NO_CATCHES) missed = [];
        missed.push(c);
        continue;
      }
      if (ask === NO_IDS) ask = [];
      ask.push(c.id);
      mem.catching.push(c);
    }
    mem.toCatch.length = 0;
  }
  // The balls the men have: given back when the hold is over; out of the list once the table has them in the air.
  const least = Math.max(1, Math.round(BALL_CATCH.holdSeconds * tickHz));
  const most = Math.max(least, Math.round(BALL_CATCH.mostHoldSeconds * tickHz));
  const wait = Math.max(least, Math.round(BALL_CATCH.lineWaitSeconds * tickHz));
  for (let i = mem.held.length - 1; i >= 0; i--) {
    const h = mem.held[i]!;
    const t = list.find((x) => x && x.id === h.id);
    if (!t || t.where !== "away") {
      mem.held.splice(i, 1);
      changed = true;
      continue;
    }
    if (h.backTick !== undefined) continue;
    const held = tick - h.since;
    if (held > 0 && !h.carry) {
      // Plan once, not once per drawing. Recheck the real felt at release:
      // the player may have put something in the way during the wind-up.
      const roll = h.man === "Vince" && kinds;
      const { p, how } = ballBackOf(h.man, h.hand, feltY, feltRadius,
        roll ? feltThingsOf(world, h.id, feltY, feltRadius, roll) : NO_FELT, roll ? roll.inReach : undefined);
      h.carry = { p, how, side: ballHandSide(world, h.man, h.hand),
        from: h.since + Math.round(least * (how === "roll" ? 1 / 6 : 1 / 2)), to: h.since + least };
      changed = true;
    }
    if (held < least) continue;
    if (h.man === "Donnie" && held < most) {
      if (saysCatchLine(world, h.man, h.since)) {
        h.lineSeen = true;
        continue;
      }
      if (!h.lineSeen) {
        if (lineUnderWay(world)) h.spokeAt = tick;
        if (tick - Math.max(h.since, h.spokeAt ?? 0) < wait) continue;
      }
    }
    h.backTick = tick;
    changed = true;
    if (back === NO_BACKS) back = [];
    const { p, v, how } = ballBackOf(h.man, h.hand, feltY, feltRadius, h.man === "Vince" && kinds ? feltThingsOf(world, h.id, feltY, feltRadius, kinds) : NO_FELT, h.man === "Vince" && kinds ? kinds.inReach : undefined);
    h.back = { p: [p[0], p[1], p[2]], v: [v[0], v[1], v[2]], how };
    back.push({ id: h.id, p, v });
  }
  return ask === NO_IDS && caught === NO_CATCHES && missed === NO_CATCHES && back === NO_BACKS && !changed ? NOTHING : { ask, caught, missed, back, changed };
};

/** The balls the men have, as the world keeps them (world.shop.ballHeld; absent while none is held). */
export const heldBallsOf = (world: Readonly<World>): readonly BallHeld[] => {
  const rows = (world.shop as unknown as { ballHeld?: unknown } | undefined)?.ballHeld;
  return Array.isArray(rows) ? (rows as BallHeld[]) : NO_HELD;
};
const NO_HELD: readonly BallHeld[] = [];

/**
 * Puts the balls the men have into the drawer's list of things, each in the hand that has it (as a stuck dart is
 * put there, src/shop/stuck.ts): a ball is shown only while its row in world.things is `away`. `list` is the list of
 * this draw (it is written into; the thing in world.things is not); `all` is world.things.list. Returns how many
 * were put in. `most`: the most things the drawer shows.
 */
export const placeHeldBallsInList = (list: Thing[], held: readonly BallHeld[], all: readonly Thing[] | null | undefined, most: number, tick = -Infinity): number => {
  if (held.length === 0 || !Array.isArray(all)) return 0;
  let put = 0;
  for (const row of held) {
    const full = most === MAX_DRAWN_THINGS && list.length === MAX_DRAWN_THINGS;
    if (!row || !finite3(row.p) || (!full && list.length >= most) || list.some((t) => t.id === row.id)) continue;
    const t = all.find((x) => x && x.id === row.id);
    if (!t || t.where !== "away" || t.kind !== "ball") continue;
    // Given back and not yet the table's: where it leaves him (`back.p`), not where his hand had it.
    const drawn: Thing = { ...t, p: heldBallAt(row, tick), v: [0, 0, 0], w: [0, 0, 0], heldBy: null, asleep: true, where: "floor" };
    if (full) {
      // At the real drawer cap the catch keeps its purchase priority, not a launched rocket's.
      if (boughtUidOf(t) === null) continue;
      appendDrawnThing(list, drawn);
      if (list[list.length - 1] !== drawn) continue;
    } else list.push(drawn);
    put += 1;
  }
  return put;
};
