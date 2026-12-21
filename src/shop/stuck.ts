// A DART THAT STICKS (kit/13-SHOP.md, section 5, `darts`: "They stick in the dartboard, the plaster, a crate or the
// rail, or bounce out to the floor."). THE SHOP'S HALF, AND ONLY HALF OF IT.
//
// Before this no dart stuck: the table bounces every thing off the wall, and the shop can send away only a whole
// order (world.shop.gone names an order's uid: all three darts of a purchase), not one dart.
//
// HERE, from the world alone:
//   1. A bought dart in the air, going STICK.speedMps or faster, whose middle on this tick has gone through the
//      FACE OF THE ROOM AS THE ROOM IS DRAWN (the dartboard's face, the back wall's, the left wall's:
//      src/scenes/room, `places` and `shell`), no flatter than STICK.slantDeg off straight; or that the table says
//      HIT a crate or the rail so, or LANDED on one (thrown down into it); is ASKED OF THE TABLE on that tick: its id is said in world.shop.usedUp (the word
//      the table reads for the launched rocket, src/scenes/table/bought.ts).
//      WHY THE ROOM'S FACES AND NOT THE TABLE'S ROW "hit ... on wall": MEASURED Dec 15, 2026 (night.later, seed 1987,
//      a dart from over the felt at 9 m/s): the table turns a thing back at ITS OWN box (src/scenes/table/layout.ts,
//      ROOM: x -2.0 to 2.0, z -2.3 to 2.1), which is not the room's (shell: x -1.3 to 2.5, z -2.0 to 2.0). Its row
//      said the dart hit the wall at z -2.294: 0.31 m BEHIND the dartboard's face (z -1.97). The table's box is the
//      table's to mend; a dart that sticks is stopped at the face that is drawn.
//   2. On the next tick, IF THE TABLE HAS SET THAT DART AWAY, the dart is stuck: a row of world.shop.stuck holds its
//      id, the pose it stands at (its point STICK.deepM in what it hit, its shaft back along the way it came) and
//      what it is in. The drawer shows it there (placeStuckInList, as the launched rocket is shown), and the sound
//      "a dart sticks" is asked for (darts.board in the dartboard, darts.wall in anything else). One in the
//      BULLSEYE (STICK.bullShare) raises `use.darts.bull` while the night is on (script/shop_events.json: "A dart
//      the player threw sticks in the bullseye of the dartboard"; every bought dart that flies is the player's).
//   3. IF THE TABLE HAS NOT set it away, nothing is stuck and nothing sounds: the dart goes on and bounces, as before,
//      and it is not asked again until it has come down (the back wall is 30 mm behind the board's face: MEASURED
//      Dec 15, 2026, a dart thrown by the hand was named on two ticks running before this).
//
// THE TABLE'S HALF (the table's first builder, 519fbec2f8, Dec 15, 2026: src/scenes/table/bought.ts, stepBought): a
// bought thing named in `usedUp` by itself, in no hand, is set away on that tick. With it a dart sticks in the game
// (tests/shop.stuck.test.ts row (2) and tests/shop.catch.test.ts row (4) hold the real table to it; the rows that
// say "the table's half played by the test's hand" play it themselves and stand on any table).
//
// NOT HERE: a stuck dart cannot be pulled out (it is no thing of the table's any more); a slow or glancing dart
// bounces as before. A DART AT A MAN: see CATCH below (Sal and Vince catch it, Vince throws it into the bull). Every number is this builder's (Dec 15, 2026), the lead's to move.
import type { Quat, Thing, Vec3, World } from "../core/world";
import { places as roomPlaces, shell as roomShell } from "../scenes/room/index";
import { appendDrawnThing, boughtUidOf, MAX_DRAWN_THINGS } from "./things";

export const STICK = {
  /** A dart sticks at this speed or faster, metres a second (a lob falls out). */
  speedMps: 3,
  /** It sticks coming no flatter than this off straight into what it hits, degrees. */
  slantDeg: 60,
  /** How deep its point stands in what it hit, metres. */
  deepM: 0.008,
  /** How many stuck darts are kept (the oldest goes): three purchases' worth. */
  most: 9,
  /** From the dart's middle to its point, metres: half the length of the table's kind `dart` (140 mm). */
  halfLongM: 0.07,
  /** How far the dart's middle is from what it hit when the table says the hit, metres (half its 12 mm box). */
  hitOffM: 0.006,
  /**
   * How far past where the table stopped a dart at a wall its way is carried on to find the face it was going to,
   * metres: the table stops a thing its own radius before a wall (the dart's: half its length, 70 mm), and the
   * dartboard's face stands 30 mm before the back wall.
   */
  wallReachM: 0.15,
  /**
   * The bullseye, as a share of the dartboard's radius: the outer bull of the board as the room paints it
   * (src/scenes/room/dartboard.ts, R_OUTER_BULL; tests/shop.stuck.test.ts reads that line and holds this to it).
   */
  bullShare: 0.078,
} as const;

/**
 * A DART THROWN AT A MAN (kit/13-SHOP.md, section 5: "A dart thrown at a man never sticks in him: he catches it, or
 * it bounces off his jacket"; script/moments.json, G3.m03 to G3.m05: Sal "he catches it"; Vince "he catches it and
 * throws it into the bullseye without looking, then says it"; Donnie "it bounces off his jacket").
 * THE SHOP'S HALF, as the stick's: the dart that hit Sal or Vince is named to the table in world.shop.usedUp; on the
 * next tick, IF THE TABLE HAS SET IT AWAY, it is caught (the sound catch.palm in place of darts.bounce). Vince's is
 * then thrown: after CATCH.holdSeconds it flies CATCH.flySeconds from where he caught it and stands in the bull
 * (a row of world.shop.stuck with `by`, `from` and `fromTick`; the sound darts.board; no use.darts.bull: kit/addenda/
 * 001-shop-lines.md, "the dart Vince throws in the act of G3.05 does not raise it"). His line G3.05 lands "a beat"
 * after the hit (config talk gapSeconds, 0.75 s): hold and flight together are under it.
 * NOT HERE: no man's hand or arm moves for the catch or the throw (the men's); Sal keeps what he caught (it is not
 * drawn again). Every number is this builder's (Dec 15, 2026), the lead's to move.
 */
export const CATCH = {
  /** Who catches a dart thrown at him. */
  men: ["Sal", "Vince"] as readonly string[],
  /** Vince throws it this long after he caught it, seconds. */
  holdSeconds: 0.4,
  /** His throw flies this long, seconds. */
  flySeconds: 0.2,
  /** How far from the board's middle his dart stands, metres (the painted inner bull is 8.6 mm). */
  offM: 0.005,
  /** Sal's caught dart is shown where he caught it this long, seconds; then he has put it by (it is not drawn again). */
  salShowSeconds: 1,
} as const;

/** First tick on which the caught dart is no longer shown. */
export const salDartAwayTick = (since: number, tickHz: number): number =>
  since + Math.max(1, Math.round(CATCH.salShowSeconds * tickHz));

/**
 * A DART A MAN HOLDS (the lead's B8185 and B8190, Dec 15, 2026: "Vince's held dart between accepted catch and
 * release visible in world.shop (id, from, since or throwTick, drawn at from) before its current fromTick"; "dart
 * catch including Sal's contact"). One row of world.shop.dartHeld from the tick the table has set the caught dart
 * away: `from` is where the dart was on that tick (the place of the contact, where the man's hand is to be: the
 * men's and the lead's), `q` its turn there. Vince's row stands until `throwTick` (the tick his row of
 * world.shop.stuck begins, its fromTick); Sal's until `awayTick`. The shop draws the dart at `from` while the row
 * stands (placeDartsHeldInList). No collision, no force: the dart is away in world.things all the while.
 */
export interface DartHeld {
  id: string;
  man: "Vince" | "Sal";
  from: Vec3;
  q: [number, number, number, number];
  since: number;
  throwTick?: number;
  awayTick?: number;
}

export type StuckIn = "dartboard" | "wall" | "crate" | "rail";
/** One stuck dart: its id in world.things (where it is `away`), where it stands, what it is in, since when. */
export interface StuckDart {
  id: string;
  p: Vec3;
  q: Quat;
  on: StuckIn;
  tick: number;
  /** Only on a dart in the dartboard's bullseye (its point within STICK.bullShare of the board's radius of its middle). */
  bull?: true;
  /**
   * Only on the dart Vince caught and threw (CATCH): `from` where its middle was when he threw it, on tick
   * `fromTick`; it is drawn on the straight way from there and stands at `p` from `tick` on.
   */
  by?: "Vince";
  from?: Vec3;
  fromTick?: number;
}
/** A dart a man was asked to catch, and what came of it. */
export interface DartCatch {
  id: string;
  man: string;
}
/** What is kept between ticks: where each loose dart was on the tick before, and the darts asked of the table. */
export interface StickMemory {
  was: Map<string, { p: Vec3; tick: number }>;
  asked: Map<string, StuckDart>;
  /** Darts asked of the table that it did not set away: not asked again while they are still in the air. */
  refused: Set<string>;
  /** Catches to ask on this tick (askCatch), and the ones asked on the tick before. */
  toCatch: DartCatch[];
  catching: DartCatch[];
  /** Darts Vince holds, each with the tick he throws it on and where he has it; and his darts in the air. */
  held: DartHeld[];
  flying: StuckDart[];
}
export const newStickMemory = (): StickMemory => ({ was: new Map(), asked: new Map(), refused: new Set(), toCatch: [], catching: [], held: [], flying: [] });
/** A bought dart the player threw hit a man who catches (CATCH.men): asked of the table on this tick's sticksStep. */
export const askCatch = (mem: StickMemory, id: string, man: string): void => {
  if (CATCH.men.includes(man) && !mem.toCatch.some((c) => c.id === id)) mem.toCatch.push({ id, man });
};
/** Where Vince's dart stands: its point CATCH.offM from the board's middle (turned by the tick), come straight from `from`. */
export const vinceThrowPose = (from: Vec3, tick: number): { p: Vec3; q: Quat } => {
  const a = tick * 2.399963;
  const at: Vec3 = [BOARD.at[0] + CATCH.offM * Math.cos(a), BOARD.at[1] + CATCH.offM * Math.sin(a), BOARD.faceZ];
  let d: Vec3 = [0, 0, -1];
  if (finite3(from)) {
    const way: Vec3 = [at[0] - from[0], at[1] - from[1], at[2] - from[2]];
    const far = len(way);
    // From behind the face or from no distance: straight in.
    if (far > 1e-6 && way[2] / far < -0.2) d = [way[0] / far, way[1] / far, way[2] / far];
  }
  const back = STICK.halfLongM - STICK.deepM;
  return { p: [at[0] - d[0] * back, at[1] - d[1] * back, at[2] - d[2] * back], q: turnPointTo(d) };
};

const BOARD: { at: Vec3; radius: number; faceZ: number } = (() => {
  const row = roomPlaces.find((p) => p.id === "dartboard") as { at?: readonly number[]; size?: readonly number[] } | undefined;
  const at: Vec3 = row?.at ? [row.at[0]!, row.at[1]!, row.at[2]!] : [-0.465, 1.75, roomShell.zBack + 0.015];
  return { at, radius: row?.size ? row.size[0]! / 2 : 0.225, faceZ: at[2] + (row?.size ? row.size[2]! / 2 : 0.015) };
})();
/** The dartboard as the room draws it: its middle, its radius, and where its face stands (z, toward the room). */
export const DARTBOARD: Readonly<{ at: Vec3; radius: number; faceZ: number }> = BOARD;
/** Whether a place (its x and y) is in the dartboard's bullseye (the outer bull and all within it). */
export const inBull = (at: Vec3): boolean => Math.hypot(at[0] - BOARD.at[0], at[1] - BOARD.at[1]) <= BOARD.radius * STICK.bullShare;
/** Whether a place (its x and y) is on the dartboard's round face. */
export const onDartboard = (at: Vec3): boolean => Math.hypot(at[0] - BOARD.at[0], at[1] - BOARD.at[1]) <= BOARD.radius;

const finite3 = (p: unknown): p is Vec3 => Array.isArray(p) && p.length >= 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
const len = (v: Vec3): number => Math.hypot(v[0], v[1], v[2]);
/** The turn that brings a thing's own +z (the dart's point) to the unit way `d`: the shortest one. */
export const turnPointTo = (d: Vec3): Quat => {
  // from (0,0,1) to d: axis (0,0,1) x d = (-d.y, d.x, 0), w = 1 + d.z
  const w = 1 + d[2];
  if (w < 1e-9) return [0, 1, 0, 0]; // straight back: half a turn about the upright
  const n = Math.hypot(-d[1], d[0], w);
  return [-d[1] / n, d[0] / n, 0, w / n];
};
/**
 * The turn of a dart that stands at `q`, once its point is brought to the unit way `d` by the shortest turn from
 * where its point is now: the roll about its own length is the one it flew with (it does not jump as it sticks).
 */
export const turnDartTo = (q: Quat, d: Vec3): Quat => {
  // The point now: q turns the dart's own +z.
  const [x, y, z, w] = q;
  const a: Vec3 = [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  let r: Quat;
  const dot = a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
  if (1 + dot < 1e-9) {
    // Flights first: half a turn about the upright, or about the room's x where the dart stands upright.
    const up: Vec3 = Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const k = up[0] * a[0] + up[1] * a[1] + up[2] * a[2];
    const ax: Vec3 = [up[0] - a[0] * k, up[1] - a[1] * k, up[2] - a[2] * k];
    const n = len(ax);
    r = [ax[0] / n, ax[1] / n, ax[2] / n, 0];
  } else {
    const c: Vec3 = [a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]];
    const n = Math.hypot(c[0], c[1], c[2], 1 + dot);
    r = [c[0] / n, c[1] / n, c[2] / n, (1 + dot) / n];
  }
  // r after q.
  const out: Quat = [
    r[3] * x + r[0] * w + r[1] * z - r[2] * y,
    r[3] * y - r[0] * z + r[1] * w + r[2] * x,
    r[3] * z + r[0] * y - r[1] * x + r[2] * w,
    r[3] * w - r[0] * x - r[1] * y - r[2] * z,
  ];
  const m = Math.hypot(out[0], out[1], out[2], out[3]);
  return m > 1e-9 ? [out[0] / m, out[1] / m, out[2] / m, out[3] / m] : turnPointTo(d);
};

/**
 * The pose a dart sticks at, or null where it does not stick: `at` the place the table says it hit, `from` where its
 * middle was on the tick before, `after` its speed after the bounce (the way it was turned back tells which way the
 * face it hit looks).
 */
export const stuckPose = (at: Vec3, from: Vec3, after: Vec3, tickHz: number): { p: Vec3; q: Quat } | null => {
  if (!finite3(at) || !finite3(from) || !finite3(after)) return null;
  const way: Vec3 = [at[0] - from[0], at[1] - from[1], at[2] - from[2]];
  const far = len(way);
  if (!(far > 1e-6)) return null;
  const d: Vec3 = [way[0] / far, way[1] / far, way[2] / far];
  // The face's own way out: the change of the dart's speed at the bounce.
  const before: Vec3 = [d[0] * far * tickHz, d[1] * far * tickHz, d[2] * far * tickHz];
  const turned: Vec3 = [after[0] - before[0], after[1] - before[1], after[2] - before[2]];
  const t = len(turned);
  if (!(t > 1e-6)) return null;
  const out: Vec3 = [turned[0] / t, turned[1] / t, turned[2] / t];
  const straight = -(d[0] * out[0] + d[1] * out[1] + d[2] * out[2]);
  if (!(straight >= Math.cos((STICK.slantDeg * Math.PI) / 180))) return null;
  // The point: on the face (the middle stood hitOffM off it), then deepM in along the dart's own way.
  const back = STICK.halfLongM - STICK.deepM - STICK.hitOffM / straight;
  return { p: [at[0] - d[0] * back, at[1] - d[1] * back, at[2] - d[2] * back], q: turnPointTo(d) };
};

/**
 * The face of the room a dart's middle went through between the tick before (`from`) and now (`now`), and the pose
 * it sticks at there; null where it went through none, or too flat. The dartboard's face first, then the back wall,
 * then the left wall (the table's own box stops a thing before the room's right and near walls).
 */
export const stuckInRoom = (from: Vec3, now: Vec3): { p: Vec3; q: Quat; on: StuckIn; at: Vec3 } | null => {
  if (!finite3(from) || !finite3(now)) return null;
  const way: Vec3 = [now[0] - from[0], now[1] - from[1], now[2] - from[2]];
  const far = len(way);
  if (!(far > 1e-6)) return null;
  const d: Vec3 = [way[0] / far, way[1] / far, way[2] / far];
  const least = Math.cos((STICK.slantDeg * Math.PI) / 180);
  /** Through the plane `axis` = `c` going toward less of it (`more`: toward more of it): the place on the plane, or null. */
  const through = (axis: 0 | 2, c: number, more = false): Vec3 | null => {
    if (more ? !(from[axis] < c && now[axis] >= c) : !(from[axis] > c && now[axis] <= c)) return null;
    const k = (from[axis] - c) / (from[axis] - now[axis]);
    return [from[0] + way[0] * k, from[1] + way[1] * k, from[2] + way[2] * k];
  };
  const stand = (at: Vec3, on: StuckIn, straight: number): { p: Vec3; q: Quat; on: StuckIn; at: Vec3 } | null => {
    if (!(straight >= least)) return null;
    const back = STICK.halfLongM - STICK.deepM;
    return { p: [at[0] - d[0] * back, at[1] - d[1] * back, at[2] - d[2] * back], q: turnPointTo(d), on, at };
  };
  const board = through(2, BOARD.faceZ);
  if (board && onDartboard(board)) return stand(board, "dartboard", -d[2]);
  const inRoomUp = (y: number): boolean => y >= 0 && y <= roomShell.ceiling;
  const back = through(2, roomShell.zBack);
  if (back && inRoomUp(back[1]) && back[0] >= roomShell.xLeft && back[0] <= roomShell.xRight) return stand(back, "wall", -d[2]);
  const left = through(0, roomShell.xLeft);
  if (left && inRoomUp(left[1]) && left[2] >= roomShell.zBack && left[2] <= roomShell.zOutside) return stand(left, "wall", -d[0]);
  // The right wall and the near one (the table's walls are the room's shell since Dec 15, 2026, so a thing gets there).
  const right = through(0, roomShell.xRight, true);
  if (right && inRoomUp(right[1]) && right[2] >= roomShell.zBack && right[2] <= roomShell.zOutside) return stand(right, "wall", d[0]);
  const nearWall = through(2, roomShell.zOutside, true);
  if (nearWall && inRoomUp(nearWall[1]) && nearWall[0] >= roomShell.xLeft && nearWall[0] <= roomShell.xRight) return stand(nearWall, "wall", d[2]);
  return null;
};

const stuckOf = (world: Readonly<World>): StuckDart[] => {
  const s = (world.shop as { stuck?: StuckDart[] } | undefined)?.stuck;
  return Array.isArray(s) ? s : [];
};
/** The stuck darts of the world (world.shop.stuck), oldest first. */
export const stuckDartsOf = (world: Readonly<World>): readonly StuckDart[] => stuckOf(world);

/**
 * One tick of the darts. Reads the world and `mem`; writes only `mem`. `ask`: the darts to name in
 * world.shop.usedUp on this tick; `stuck`: the darts asked on the tick before that the table has set away.
 */
// Nothing asked and nothing stuck: the same empty answer on every such tick (no array is made). Never written into.
const NO_IDS: string[] = [];
const NO_DARTS: StuckDart[] = [];
const NO_CATCHES: DartCatch[] = [];
/**
 * What a tick of the darts says. `caught`: the catches asked on the tick before that the table has set away;
 * `missed`: the ones it has not (the dart bounced off him, as before); `landed`: Vince's darts that stand in the
 * bull from this tick on.
 */
export interface DartsOfTick {
  ask: string[];
  stuck: StuckDart[];
  caught: DartCatch[];
  missed: DartCatch[];
  landed: StuckDart[];
}
const NOTHING: DartsOfTick = { ask: NO_IDS, stuck: NO_DARTS, caught: NO_CATCHES, missed: NO_CATCHES, landed: NO_DARTS };
export const sticksStep = (world: Readonly<World>, tick: number, tickHz: number, mem: StickMemory): DartsOfTick => {
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  // A room with no dart in it (most ticks of most nights): nothing is read further and nothing is made.
  let any = mem.asked.size > 0 || mem.toCatch.length > 0 || mem.catching.length > 0 || mem.held.length > 0 || mem.flying.length > 0;
  for (let i = 0; !any && i < list.length; i++) any = list[i]?.kind === "dart" && list[i]!.where !== "away";
  if (!any) return NOTHING;
  let stuck: StuckDart[] = NO_DARTS;
  if (mem.asked.size > 0) {
    stuck = [];
    for (const [id, row] of mem.asked) {
      const t = list.find((x) => x && x.id === id);
      if (t && t.where === "away") stuck.push(row);
      else if (t) mem.refused.add(id);
    }
    mem.asked.clear();
  }
  let ask: string[] = NO_IDS;
  // The catches asked on the tick before: caught where the table has set the dart away. Vince holds his to throw it.
  let caught: DartCatch[] = NO_CATCHES;
  let missed: DartCatch[] = NO_CATCHES;
  if (mem.catching.length > 0) {
    for (const c of mem.catching) {
      const t = list.find((x) => x && x.id === c.id);
      if (t && t.where === "away") {
        if (caught === NO_CATCHES) caught = [];
        caught.push(c);
        const from: Vec3 = finite3(t.p) ? [t.p[0], t.p[1], t.p[2]] : [BOARD.at[0], BOARD.at[1], BOARD.faceZ + 1];
        const q: DartHeld["q"] = Array.isArray(t.q) && t.q.length === 4 && t.q.every(Number.isFinite) ? [t.q[0], t.q[1], t.q[2], t.q[3]] : [0, 0, 0, 1];
        if (c.man === "Vince") mem.held.push({ id: c.id, man: "Vince", from, q, since: tick, throwTick: tick + Math.max(1, Math.round(CATCH.holdSeconds * tickHz)) });
        else if (c.man === "Sal") mem.held.push({ id: c.id, man: "Sal", from, q, since: tick, awayTick: salDartAwayTick(tick, tickHz) });
      } else {
        if (missed === NO_CATCHES) missed = [];
        missed.push(c);
      }
    }
    mem.catching.length = 0;
  }
  // The catches of this tick: the dart is named to the table.
  if (mem.toCatch.length > 0) {
    for (const c of mem.toCatch) {
      const t = list.find((x) => x && x.id === c.id);
      if (!t || t.kind !== "dart" || t.where === "away" || t.heldBy !== null || typeof t.data?.bought !== "string") {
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
  // Vince throws: the dart is in the air from this tick, a row of the world's from now, and stands flySeconds on.
  let landed: StuckDart[] = NO_DARTS;
  for (let i = mem.held.length - 1; i >= 0; i--) {
    const h = mem.held[i]!;
    if (h.throwTick === undefined) {
      // Sal's: shown until awayTick, then his (it is not thrown and not drawn again).
      if (tick >= (h.awayTick ?? tick)) mem.held.splice(i, 1);
      continue;
    }
    if (tick < h.throwTick) continue;
    mem.held.splice(i, 1);
    const stands = tick + Math.max(1, Math.round(CATCH.flySeconds * tickHz));
    const pose = vinceThrowPose(h.from, stands);
    const row: StuckDart = { id: h.id, p: pose.p, q: pose.q, on: "dartboard", tick: stands, by: "Vince", from: h.from, fromTick: tick };
    if (stuck === NO_DARTS) stuck = [];
    stuck.push(row);
    mem.flying.push(row);
  }
  for (let i = mem.flying.length - 1; i >= 0; i--) {
    const row = mem.flying[i]!;
    if (tick < row.tick) continue;
    mem.flying.splice(i, 1);
    if (landed === NO_DARTS) landed = [];
    landed.push(row);
  }
  const asks = (t: Thing, pose: { p: Vec3; q: Quat; at?: Vec3 }, on: StuckIn): void => {
    if (ask === NO_IDS) ask = [];
    ask.push(t.id);
    // The dart keeps the roll it flew with: its own turn, its point brought to the way it came (the pose's).
    const q = pose.q;
    const way: Vec3 = [2 * (q[0] * q[2] + q[3] * q[1]), 2 * (q[1] * q[2] - q[3] * q[0]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])];
    const own = Array.isArray(t.q) && t.q.length >= 4 && t.q.every((v) => Number.isFinite(v)) && Math.hypot(t.q[0], t.q[1], t.q[2], t.q[3]) > 1e-6;
    const row: StuckDart = { id: t.id, p: pose.p, q: own ? turnDartTo(t.q, way) : pose.q, on, tick: tick + 1 };
    // The bullseye: where the point met the board's face.
    if (on === "dartboard" && pose.at && inBull(pose.at)) row.bull = true;
    mem.asked.set(t.id, row);
  };
  const wasOf = (t: Thing): Vec3 | null => {
    const from = mem.was.get(t.id);
    return from && from.tick === tick - 1 ? from.p : null;
  };
  const loose = (t: Thing | undefined): t is Thing => Boolean(t) && t!.kind === "dart" && t!.where !== "away" && t!.heldBy === null && typeof t!.data?.bought === "string" && finite3(t!.p) && !mem.refused.has(t!.id);
  // Through a face of the room as it is drawn.
  for (const t of list) {
    if (!loose(t) || t.where !== "air" || ask.includes(t.id)) continue;
    const from = wasOf(t);
    if (!from || !(Math.hypot(t.p[0] - from[0], t.p[1] - from[1], t.p[2] - from[2]) * tickHz >= STICK.speedMps)) continue;
    const pose = stuckInRoom(from, t.p);
    if (pose) asks(t, pose, pose.on);
  }
  // On a crate or the rail, by the table's own row (those solids are the table's, where they are drawn): into a
  // side ("hit") or down into the top ("landed": the table's word for a thing coming down on the rail or a crate).
  for (const row of rows) {
    if (!row || (row.what !== "hit" && row.what !== "landed") || (row.on !== "crate" && row.on !== "rail")) continue;
    if (!(Number.isFinite(row.speed) && row.speed >= STICK.speedMps) || !finite3(row.at)) continue;
    const t = list.find((x) => x && x.id === row.id);
    if (!loose(t) || ask.includes(t.id)) continue;
    const from = wasOf(t);
    const pose = from ? stuckPose(row.at, from, t.v, tickHz) : null;
    if (pose) asks(t, pose, row.on);
  }
  // ON A WALL, BY THE TABLE'S OWN ROW "hit" on "wall" (Dec 15, 2026: the table's walls are the room's own shell now,
  // so a dart is stopped its own radius before the plaster and its middle never goes through a face; before, the
  // table's box stood behind the room's faces and the loop above alone met them). The dart's own way, from its
  // middle on the tick before to where the table stopped it, is carried on STICK.wallReachM to the face: the
  // dartboard's first, then the four walls. Where that meets none (the doorway's side, the alcove, a keg, the shelf:
  // all said "wall" by the table) it stands where the table stopped it, by the turn of its speed (stuckPose).
  for (const row of rows) {
    if (!row || row.what !== "hit" || row.on !== "wall") continue;
    if (!(Number.isFinite(row.speed) && row.speed >= STICK.speedMps) || !finite3(row.at)) continue;
    const t = list.find((x) => x && x.id === row.id);
    if (!loose(t) || ask.includes(t.id)) continue;
    const from = wasOf(t);
    if (!from) continue;
    const way: Vec3 = [row.at[0] - from[0], row.at[1] - from[1], row.at[2] - from[2]];
    const far = len(way);
    if (!(far > 1e-6)) continue;
    const k = STICK.wallReachM / far;
    const inRoom = stuckInRoom(from, [row.at[0] + way[0] * k, row.at[1] + way[1] * k, row.at[2] + way[2] * k]);
    if (inRoom) {
      asks(t, inRoom, inRoom.on);
      continue;
    }
    const bare = stuckPose(row.at, from, t.v, tickHz);
    if (bare) asks(t, bare, "wall");
  }
  // Where each loose dart is now, for the next tick (a row is written into, not made anew; one left from an older tick is not read).
  for (const t of list) {
    // A refused dart may be asked again once it has come down or is in a hand again.
    if (mem.refused.size > 0 && t && t.kind === "dart" && (t.where !== "air" || t.heldBy !== null)) mem.refused.delete(t.id);
    if (!t || t.kind !== "dart" || t.where === "away" || t.heldBy !== null || !finite3(t.p)) continue;
    const have = mem.was.get(t.id);
    if (have) (have.p[0] = t.p[0]), (have.p[1] = t.p[1]), (have.p[2] = t.p[2]), (have.tick = tick);
    else mem.was.set(t.id, { p: [t.p[0], t.p[1], t.p[2]], tick });
  }
  return ask === NO_IDS && stuck === NO_DARTS && caught === NO_CATCHES && missed === NO_CATCHES && landed === NO_DARTS ? NOTHING : { ask, stuck, caught, missed, landed };
};

// Both poses keep the dart's ordinary purchase priority. Unlike a launched
// rocket, neither may displace a print, another purchase or a grip.
const appendDart = (list: Thing[], t: Thing, p: Vec3, q: Quat): boolean => {
  if (list.length === MAX_DRAWN_THINGS && boughtUidOf(t) === null) return false;
  const drawn: Thing = { ...t, p, q, v: [0, 0, 0], w: [0, 0, 0], heldBy: null, asleep: true, where: "floor" };
  appendDrawnThing(list, drawn);
  return list[list.length - 1] === drawn;
};

/**
 * Puts the stuck darts into the drawer's list of things, each at the pose it stuck at (as the launched rocket is
 * put there, src/shop/rocket.ts): a dart is shown only while its row in world.things is `away`. `tick`: the tick
 * drawn (Vince's thrown dart is on its way until it stands; with no tick it is shown where it stands). `list` is the
 * list of this draw (it is written into; the thing in world.things is not); `all` is world.things.list. Returns
 * how many were put in.
 */
export const placeStuckInList = (list: Thing[], stuck: readonly StuckDart[], all?: readonly Thing[] | null, tick?: number): number => {
  if (stuck.length === 0 || !Array.isArray(all)) return 0;
  let put = 0;
  for (const row of stuck) {
    if (!row || !finite3(row.p) || list.length > MAX_DRAWN_THINGS || list.some((t) => t.id === row.id)) continue;
    const t = all.find((x) => x && x.id === row.id);
    if (!t || t.where !== "away" || t.kind !== "dart") continue;
    // Vince's dart in the air (CATCH): on the straight way from where he threw it, until the tick it stands.
    let p: Vec3 = row.p;
    if (row.by === "Vince" && finite3(row.from) && typeof row.fromTick === "number" && typeof tick === "number" && tick < row.tick && row.tick > row.fromTick) {
      const u = Math.max(0, Math.min(1, (tick - row.fromTick) / (row.tick - row.fromTick)));
      p = [row.from[0] + (row.p[0] - row.from[0]) * u, row.from[1] + (row.p[1] - row.from[1]) * u, row.from[2] + (row.p[2] - row.from[2]) * u];
    }
    if (appendDart(list, t, p, row.q)) put += 1;
  }
  return put;
};

/** world.shop.dartHeld as it stands: the darts the men hold; an empty list where the world has none. */
export const dartsHeldOf = (world: Readonly<World>): readonly DartHeld[] => {
  const rows = (world.shop as unknown as { dartHeld?: unknown } | undefined)?.dartHeld;
  return Array.isArray(rows) ? (rows as DartHeld[]) : NO_HELD;
};
const NO_HELD: readonly DartHeld[] = [];

/**
 * Puts the darts the men hold into the drawer's list, each at its row's `from` and `q` (as placeStuckInList does
 * the stuck ones): shown only while the dart's row in world.things is `away`. `list` is written into; the thing in
 * world.things is not. Returns how many were put in.
 */
export const placeDartsHeldInList = (list: Thing[], held: readonly DartHeld[], all?: readonly Thing[] | null): number => {
  if (held.length === 0 || !Array.isArray(all)) return 0;
  let put = 0;
  for (const row of held) {
    if (!row || !finite3(row.from) || list.length > MAX_DRAWN_THINGS || list.some((t) => t.id === row.id)) continue;
    const t = all.find((x) => x && x.id === row.id);
    if (!t || t.where !== "away" || t.kind !== "dart") continue;
    if (appendDart(list, t, [row.from[0], row.from[1], row.from[2]], row.q)) put += 1;
  }
  return put;
};
