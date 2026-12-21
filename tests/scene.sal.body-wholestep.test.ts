// SAL'S BODY DOES NOT MOVE BETWEEN ITS WHOLE STEPS, HIS FACE DRAWN SMOOTH (the lead's B2864, Dec 7, 2026:
// "B1298 (4) eased the mouth, lids, brows and laugh between the 15 Hz steps; it was not to move the body between
// its steps. ... the body's reads of the face (the shoulders' turn and the breath on the chest, and any other
// term of the face the body takes) are taken at the body's whole step whether the face is stepped or smooth; the
// face's own shapes stay eased. Row first, from your probe, on the page's own draw (stepped = false): Sal's left
// hold and right hold move 0 mm on every off-step tick of night.first seed 2 (bar 0.01 mm)").
//
// What it reads: the night as the engine alone plays it (autoplay) with the list read (its ticks are the page's),
// Sal joined from the rough files and drawn alone by his scene's own `drawAt` on EVERY TICK with his face drawn
// smooth (`stepped: false`, what src/scenes/sal/built/index.ts hands him on the page since e8f72fa8e). On each
// tick: his left hold and his right hold (body.holds.L, body.holds.R) in the room, against the tick before.
// An off-step tick: one that is not a whole number of puppet steps from the start of his action
// (src/scenes/men/lookhold.ts, `sinceBodyStep`).
// THE BAR, the lead's, said here and not tuned toward: on every off-step tick each hold goes no further than
// 0.01 mm from the tick before.
// THE TICKS THE TABLE'S MONEY MOVES HIS RIGHT HAND ON (the lead's B2877 (2), Dec 7, 2026), told apart BY MEASURE
// ONLY, never by a list of ticks: (i) the top of the money in his stacks' place (src/scenes/sal/built/man.ts,
// `moneyTopInSalsPlace`, the number his right hand is lifted clear of) differs from the tick before, and (ii) his
// right hold's move on that tick is no larger than that change plus 0.01 mm. Each such tick is printed with its
// line, the move, the top's change and the move's share along up, and counted; it is not barred. "Not (a) [the
// lift read at his body's whole step]: his hand would stand in the money for up to 3 ticks after a stack grows; a
// hand that rises on the tick the money lands is the lesser thing." Every other off-step tick stays at 0.01 mm,
// and his left hold on every one.
// THE LIFT IS NOT ONE TO ONE WITH THE TOP (a clearance curve, `liftBlendClearance`): MEASURED seed 2, the move
// against the top's change: 3.81 against 4.0 mm, 5.41, 4.76 and 5.50 against 6.0 mm. Both are printed.
// THE LEAD'S B2905 (Dec 7, 2026), three things cut by measure, never by a list of ticks:
// (B) (ii) is read along up: "the move's part along up is no larger than the top's change plus 0.1 mm; the sideways
//     part printed, no bar" (seed 1987, ticks 81,797 and 81,805: 6.05 and 6.07 mm up against a top 6.00 mm higher).
// (A) THE MONEY ROWS. A tick is the money's when a value his right hand reads from the table changed on it: that
//     top, or the set of his standing things the clear reads (src/scenes/sal/built/sip.ts,
//     `clearRightStandingProps`: `roll.Sal.0` and every `stack.Sal.*` whose `where` is "table", by its place and
//     turn), or, since the mend, a stack of his or his roll is on a way to or from his place
//     (src/scenes/sal/built/moneyway.ts, `moneyOnWay`). A tick the set changed on with the top unchanged is not
//     barred in the whole-step rows; it is printed there with what changed and it is the money rows': "the right
//     hold's move in one tick that is from the money (the clear and the lift) is no larger than 5 mm". MEASURED
//     before the mend: the clear met a stack whole on the tick its `where` turns from air to table (17.61 mm at
//     seed 2 tick 28,701; 8.50 and 68.55 mm at seed 1987 ticks 104,195 and 104,207), and the hold fell 42.29 mm
//     (seed 3, tick 57,555) and 33.69 mm (seed 1987, tick 80,255) in one tick when money left his place; over 5 mm
//     on 3 of 5, 35 of 39 and 20 of 23 money ticks of seeds 2, 1987 and 3. The money rows read the off-step ticks
//     alone: on a whole step the move is his body's step too.
//     THE MEND (the lead's road (2): "the clear and the lift read a stack of his from the tick its path begins, at
//     the place it will stand, eased over the path's ticks, so his hand has given way before the stack lands; when
//     money leaves his place the hold comes down by no more than 5 mm a tick"): man.ts mixes the clear's two
//     numbers (the elbow's swivel, the hand's lift) by each stack's share of its path, and the lift's top and room
//     by the same share. MEASURED with it, 7:25 to 7:32 PM MT, Dec 7: 0 money ticks over 5 mm of 145, 916 and 553;
//     the largest 1.42, 4.28 and 2.80 mm. The top these rows read is the eased one (`moneyTopWithWay`).
//     THE SECOND HALF of the lead's rule ("no point of his hand, cuff or forearm inside a standing stack's box"):
//     the box rows below, committed before the mend (46d68c99b) and read again with it: a point inside on 0 ticks
//     of the three nights, the least room 2.89, 0.10 and 1.46 mm. The 0.10 mm (seed 1987, tick 104,199,
//     stack.Sal.52) is the mixed clear's guard: where numbers between two clear answers stand in a standing box,
//     the mix is taken toward the answer with every stack on a way read whole until no point is in a box.
//     NOT in these rows: the stacks he has won, which stand in his place under another man's id (a row and a mend
//     of their own, the lead's B3077 (2)). THEIR MEND (the lead's B3169 (3), B3288 (3); Dec 8, 2026): the clear
//     reads a stack standing in his stacks' place whatever its id, and a stack on a way to or from his place, at
//     the WORLD's place (sip.ts, man.ts). MEASURED with it on seeds 2, 1987 and 3: a point inside a won stack as
//     the table DRAWS it on 0, 0 and 1 tick, the deepest 0.99 mm (seed 3, stack.You.13, tick 23,243), none over
//     the 2 mm bar (before: 4, 120 and 182 ticks, 0, 52 and 132 over 2 mm, 2.99 mm at the most), so the two
//     marks of seeds 1987 and 3 are struck; his own stacks' least room 5.93, 2.77 and 3.43 mm. A mend that read
//     the DRAWN place (two scratch builds) read 0 ticks inside but moved his hold and elbow over 5 mm on off-step
//     ticks, and is not taken.
// (A2) HIS RIGHT ELBOW (the lead's B3098 (5), Dec 7, 2026: "the elbow's 11.03 mm a tick gets a row of its own: a
//     reading, NOT MET by name, no bar made up"). The joint his right forearm turns about (`forearm_R`), in the
//     room, against the tick before, on the off-step ticks. On the money's ticks (told as his hold's are) the mend
//     swivels it by a stack's share on every tick of the stack's way, with his hold nearly still: MEASURED 7:59 to
//     8:05 PM MT: moved on 152 of 668, 918 of 1,760 and 553 of 1,209 such ticks; over 5 mm on 1, 8 and 6; the
//     largest 5.70, 11.03 and 12.56 mm (seed 3, tick 82,243, his hold 0.75 mm on it). The row asks the one bar his
//     body has between its steps (0.01 mm, B2864) and is NOT MET by name; no bar of its own is set. What it was
//     before the mend is UNKNOWN (not read). On every other off-step tick his elbow stands (0 over 0.01 mm of
//     53,055, 89,971 and 75,418): a row beside it, at pass as it stands.
//     The box rows read his arm again on a tick his elbow moved with his hold standing (they did not before this
//     commit; MEASURED the same with it: a point inside on 0 ticks, least room 2.89, 0.10 and 1.46 mm).
//     WHAT THE ROW ASKS NOW (the lead's B4541, Dec 8, 2026: "The three rows ... become one plain row per seed
//     that reads what you measured: on a money off-step tick his right elbow moves over 0.01 mm only on a tick
//     where his right hold moves, and no further than his hold on that tick. The 5 mm rows of the hold and of
//     the elbow stay beside it untouched."). The reading above stands as it was read and is asked no longer: a
//     standstill of his elbow at 0.01 mm on the money's ticks was NEVER SET AS A BAR (B3098 (5): "a reading,
//     NOT MET by name, no bar made up") and is not asked while B2905 (A) lets his hold move on those ticks.
//     MEASURED Dec 8 (the run's log closed 8:40 PM MT), on 3cad4a32 by a scratch copy of this file (seeds 2, 1987, 3): his
//     elbow moves over 0.01 mm on 134, 893 and 529 of the money's off-step ticks; his hold stands (0.01 mm) on 0,
//     0 and 0 of them; his elbow goes further than his hold on 0, 0 and 0; the elbow's largest 0.89, 2.47 and
//     1.31 mm. The three marks (expected fail) come off with this row. SEEN RED by a scratch change of man.ts,
//     never committed, that turns his right upper arm about the line from his shoulder to his hold on every tick
//     a stack or his roll is on a way (the elbow moves, the hold does not): seed 2's row fell on a value, 801
//     ticks with his hold standing (the first: elbow 2.309 mm, hold 0.000 mm at tick 3570) and 134 further than it.
//     THE ELBOW'S OWN BAR (the lead's B3224 (2), Dec 7, 2026): "on the money's ticks the elbow moves no more than
//     5 mm in a tick, the hold's own bar, since a jump of 12 mm at the elbow in one tick shows at the seat as a
//     jerk of the sleeve. A trial bar: a row red first on your tip (red at 5.70, 11.03, 12.56 mm), named NOT MET
//     until a mend passes it." By parts (MEASURED 9:39 PM MT, one tick a seed): the move is the clear's swivel
//     (held at the tick before's it leaves 0.01, 0.33 and 0.81 mm); the lift 0 to 0.5 mm of it.
//     THE STACKS HE HAS WON (the lead's B3077 (2), B3123): a stack won from another man keeps that man's id and
//     stands in his stacks' place; the clear reads `stack.Sal.*` alone. The row reads them where the table DRAWS
//     them (`drawnOnMove`, his hand's steps registered as on the page), not where the world has them: a stack on
//     a move of his is drawn at rest 26 ticks before to 44 after the world's path is done (MEASURED by a scratch,
//     8:19 to 8:35 PM MT, Dec 7, seeds 2, 1987, 3; his let go is 56 ticks before to 40 after the world's end; no
//     touch is named at his seat). MEASURED 8:38 to 8:45 PM MT: a point inside a drawn won stack's box on 4, 120
//     and 182 ticks, deeper than 2 mm on 0, 52 and 132, the deepest 0.83, 2.99 and 2.99 mm: NOT MET by name on
//     seeds 1987 and 3; at pass on seed 2 as it stands. The world's count is printed beside it (8, 123, 184 ticks
//     inside; 4, 58, 123 over 2 mm): 4, 6 and 9 of its ticks are of a stack the world has standing and the table
//     does not draw there yet. A stack of HIS drawn standing where the world does not have it standing (521,
//     1,633 and 577 ticks with one): a point inside on 0 ticks; a reading, printed, no row.
// (C) THE TALK ROWS. His left hold over 0.01 mm on an off-step tick that stands (0.01 mm) when the tick is drawn
//     again with the world's talk as it stood the tick before is the talk's: the step's face of B2350 (4) is read
//     from this tick's world, not from his last step's. Seed 1987, tick 110,119, 0.023 mm, in a sip: it was
//     NOT MET until the talk as it stood on his step was told again to that face (built/steptalk.ts; the mark
//     taken off by the lead's word, B4394 (b), Dec 8, 2026). What that telling does not tell is said there.
// (D) THE DECK'S TICKS (the lead's B8585 and B8600, Dec 16, 2026: "Yes to interpolating the actual drawn deck hand
//     to the table's existing tick"; "Prove the exception from a real lift/reach to last let go only: check the
//     actual drawn hold against the deck/carrier path and step cap on those ticks, retain existing 0.01 mm for
//     every other applicable off-step and body part, no blanket exclusions or looser limits"). In his deal the
//     deck rides his left hold and the table draws it on every tick, so his left hold is drawn on every tick it
//     carries (src/scenes/sal/built/dealride.ts). A tick is the deck's BY MEASURE ONLY, never by a list of ticks
//     or by his action's name alone: (i) a card of a move of his is drawn riding his hand (`drawnOnMove`, part
//     "rides") on this tick and on the tick before, (ii) every such card went with his drawn left hold: its
//     place against the hold changed by no more than 0.01 mm, the bar's own number, and (iii) the hold went no
//     further than the table's step cap (`STEPS.stepMostM`, 60 mm). A tick of the empty reach before the lift
//     (the cards lie still: (ii) fails by the hold's own move) and every tick after the last card is let go
//     (no card rides) stay at 0.01 mm. Counted and printed; his right hold, his elbow and every other row are
//     as they were.
// NOT what it reads: his head's turn, his eyes and his face's shapes (they are eased); Vince and Donnie; the table.
//
// MEASURED before the mend (the probe of 2:31 to 2:43 PM MT, Dec 7, on the scratch merge a684281f2, seed 2, the
// left hold alone): 429 off-step ticks over 5 mm, 5,384 from 1 to 5 mm, 47,067 under 1 mm, 660 still; the largest
// 17.53 mm at tick 8,642 ("gather the cards"); with his face drawn in its steps 0 of 53,540.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { moneyTopInSalsPlace, seatSal } from "../src/scenes/sal/built/man";
import { moneyOnWay, moneyTopWithWay } from "../src/scenes/sal/built/moneyway";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { TransferControls, Transfers } from "./B16979/transfers";
import { KEYS_ACTION } from "../src/scenes/sal/built/keys";
import { readTheList } from "../src/sound/testing/listread";

/** The furthest a hold may go in one tick between two steps of his body, mm (the lead's B2864). */
const HOLD_MOST_MM = 0.01;
/** On a tick the money's top changes: the most his right hold's move along up may pass that change by, mm (the lead's B2905 (B)). */
const UP_OVER_TOP_MM = 0.1;
/** The furthest his right hold may go in one tick for the money, mm (the lead's B2905 (A)). */
const MONEY_MOST_MM = 5;
/** The deepest a point of his right forearm, cuff or hand may stand inside a standing stack's box, mm (B1344 (3)'s own bar, tests/scene.sal.sip-glass: "0 steps > 2 mm"). */
const BOX_MOST_MM = 2;
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** Seed, the least off-step ticks the night must give, the rows' limit in ms (seed 2's was set with the row; never lengthened), the talk row is NOT MET, the won stacks' row is NOT MET. */
const NIGHTS = [
  [2, 40_000, 300_000, false, false],
  [1987, 70_000, 480_000, false, false],
  [3, 60_000, 480_000, false, false],
] as const;

interface HoldRead { over: number; over5: number; mid: number; most: number; where: string; first: string[] }
interface NightRead {
  transfers: Transfers;
  controls?: TransferControls;
  ticks: number;
  off: number;
  left: HoldRead;
  right: HoldRead;
  /** Right hold, the top changed, the move along up within the change: printed, counted. */
  byTop: string[];
  /** Right hold, the clear's set changed with the top unchanged: printed, counted; the money rows'. */
  bySet: string[];
  /** Every off-step tick of the money's on which his right hold moved over 0.01 mm: the move, mm, and where. */
  money: { mm: number; where: string; /** The tick is the money's by what the table DRAWS too (B3161 (3)). */ drawn: boolean; /** Every thing on a way his hand reads on the tick is hidden by the table, and nothing standing changed, in the world or drawn (B3206 (3)). */ hiddenWay: boolean }[];
  /** Left hold, over 0.01 mm, standing with the talk of the tick before. */
  byTalk: string[];
  /** Left hold, over 0.01 mm, on a tick the deck rides it and goes with it (B8600): the ticks, the hold's largest move, the largest change of a riding card against the hold, mm. */
  byDeck: { ticks: number; most: number; where: string; drift: number; first: string[] };
  /** The points of his right forearm, cuff and hand inside a standing stack's box of his, on every tick drawn. */
  inBox: { points: number; ticks: number; over0: number; overBar: number; deepest: number; where: string; byAction: Map<string, { ticks: number; deepest: number; where: string }>; first: string[]; /** The least room between a point and a box, mm, over the night (the measure is not blind: it reads his arm at the money). */ closest: number; closestWhere: string };
  /** The same against every stack standing in his stacks' place whatever its id (a stack won from another man keeps that man's id; the clear of B1344 (3) reads `stack.Sal.*` alone). */
  /** The same against a stack of his on the last tick of its way, at the place it will stand. */
  landing: { stacks: number; over0: number; overBar: number; deepest: number; where: string };
  /** His right elbow (the joint `forearm_R` turns about) on the off-step ticks: the money's, and every other. */
  elbow: { money: ElbowRead; other: ElbowRead };
  /** His right elbow's move on his body's whole-step ticks (the lead's B3246 (1)): a print, no bar. */
  elbowStep: { money: StepRead; other: StepRead };
  inPlaceBox: { stacks: number; over0: number; overBar: number; deepest: number; where: string; first: string[]; closest: number; closestWhere: string };
  /** The same against every stack under another man's id DRAWN standing in his stacks' place (the table's `drawnOnMove`, his hand's steps registered as on the page). */
  drawnWon: { stacks: number; over0: number; overBar: number; deepest: number; where: string; first: string[]; closest: number; closestWhere: string; byAction: Map<string, number> };
  /** The same against a stack of HIS drawn standing where the world does not have it standing (it is drawn late or early): a reading. */
  drawnOwn: { ticks: number; over0: number; overBar: number; deepest: number; where: string };
}
interface StepRead { ticks: number; over5: number; most: number; where: string }
interface ElbowRead {
  ticks: number; over: number; over1: number; over5: number; most: number; where: string; first: string[];
  /** B4541: of `over`, the ticks his right hold stood on (0.01 mm), and those it moved on and his elbow went further than it. */
  alone: number; further: number; apart: string[];
}
interface Standing { id: string; where?: string; p: readonly number[]; q: readonly number[] }

/** One night read once for all its rows (the rows of a seed share it; each row run alone reads it within its own limit). */
const nights = new Map<number, Promise<NightRead>>();
const nightOf = (seed: number): Promise<NightRead> => {
  let read = nights.get(seed);
  if (!read) {
    read = readNight(seed);
    nights.set(seed, read);
  }
  return read;
};

const readNight = async (seed: number): Promise<NightRead> => {
  await readTheList();
  const man = await joinFromDisk("rough", { stepped: false });
  seatSal(man, config);
  // His hand's steps, registered as the page registers them (src/scenes/sal/built/index.ts): the table draws a
  // stack on a move of his by them (`drawnOnMove`). The drawer of his body does not read them.
  const unregSteps = registerSalHandSteps(man, config);
  expect(man.stepped, "his face is drawn smooth, as on the page").toBe(false);
  const left = man.body.holds.L as THREE.Object3D;
  const right = man.body.holds.R as THREE.Object3D;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const wasL = new THREE.Vector3(), wasR = new THREE.Vector3(), at = new THREE.Vector3();
  const elbow = man.root.getObjectByName("forearm_R");
  expect(elbow, "his right forearm's bone").toBeTruthy();
  const wasE = new THREE.Vector3(), atE = new THREE.Vector3();
  const blankElbow = (): ElbowRead => ({ ticks: 0, over: 0, over1: 0, over5: 0, most: 0, where: "", first: [], alone: 0, further: 0, apart: [] });
  const blank = (): HoldRead => ({ over: 0, over5: 0, mid: 0, most: 0, where: "", first: [] });
  const out: NightRead = { transfers: new Transfers(HOLD_MOST_MM), ticks: 0, off: 0, left: blank(), right: blank(), byTop: [], bySet: [], money: [], byTalk: [], byDeck: { ticks: 0, most: 0, where: "", drift: 0, first: [] }, inBox: { points: 0, ticks: 0, over0: 0, overBar: 0, deepest: 0, where: "", byAction: new Map(), first: [], closest: Infinity, closestWhere: "" }, inPlaceBox: { stacks: 0, over0: 0, overBar: 0, deepest: 0, where: "", first: [], closest: Infinity, closestWhere: "" }, landing: { stacks: 0, over0: 0, overBar: 0, deepest: 0, where: "" }, drawnWon: { stacks: 0, over0: 0, overBar: 0, deepest: 0, where: "", first: [], closest: Infinity, closestWhere: "", byAction: new Map() }, drawnOwn: { ticks: 0, over0: 0, overBar: 0, deepest: 0, where: "" }, elbow: { money: blankElbow(), other: blankElbow() }, elbowStep: { money: { ticks: 0, over5: 0, most: 0, where: "" }, other: { ticks: 0, over5: 0, most: 0, where: "" } } };
  // THE SECOND HALF OF THE MONEY ROWS (the lead's B2905 (A), B2926 (2)): every point of the drawn skin that his right
  // forearm, cuff or hand carries (a weight over 0.01 on one of the 17 bones of B1344 (3), as tests/scene.sal.sip-glass
  // picks them), against the box of every stack of his standing on the table (`where` "table"; the stack kind's own
  // size, turned as the stack is, no margin). A point's depth: how far it stands inside the nearest face of the box.
  // The least room between a point and a box is read with it (points within 30 mm of a box), so the row says what
  // it saw when it reads 0.
  const groups = armPoints(man.root);
  out.inBox.points = groups.reduce((n, g) => n + g.count, 0);
  const PAD = 0.03;
  const half = kindOf("stack").size.map((v) => v / 2) as [number, number, number];
  const boundR = Math.hypot(half[0], half[2]);
  const qInv = new THREE.Quaternion(), loc = new THREE.Vector3();
  const inHisPlace = (t: Standing): boolean => t.p[0] >= -0.45 && t.p[0] <= -0.04 && t.p[2] >= -0.46 && t.p[2] <= -0.12;
  type Deep = { mm: number; id: string; room: number; roomId: string; n: number };
  // `others` false: the stacks the clear reads (`stack.Sal.*` standing anywhere on the table). True: the stacks
  // standing in his stacks' place under another id (moneyTopInSalsPlace's own box).
  const deepestInAStack = (others: boolean): Deep => deepestIn(world.things.list.filter((t) => t && t.where === "table" && t.kind === "stack" && (others ? !t.id.startsWith("stack.Sal.") && inHisPlace(t) : t.id.startsWith("stack.Sal."))));
  const deepestIn = (stacks: readonly Standing[]): Deep => {
    if (stacks.length === 0) return { mm: 0, id: "", room: Infinity, roomId: "", n: 0 };
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const t of stacks) {
      x0 = Math.min(x0, t.p[0] - boundR); x1 = Math.max(x1, t.p[0] + boundR);
      y0 = Math.min(y0, t.p[1] - half[1]); y1 = Math.max(y1, t.p[1] + half[1]);
      z0 = Math.min(z0, t.p[2] - boundR); z1 = Math.max(z1, t.p[2] + boundR);
    }
    const near: [number, number, number][] = [];
    for (const g of groups) {
      g.mesh.skeleton.update();
      worldPoints(g, (wx, wy, wz) => {
        if (wx < x0 - PAD || wx > x1 + PAD || wy < y0 - PAD || wy > y1 + PAD || wz < z0 - PAD || wz > z1 + PAD) return;
        near.push([wx, wy, wz]);
      });
    }
    let deep = 0, id = "", room = Infinity, roomId = "";
    if (near.length === 0) return { mm: 0, id, room, roomId, n: stacks.length };
    for (const t of stacks) {
      qInv.set(t.q[0], t.q[1], t.q[2], t.q[3]).invert();
      for (const [wx, wy, wz] of near) {
        if (Math.abs(wy - t.p[1]) >= half[1] + PAD || Math.abs(wx - t.p[0]) >= boundR + PAD || Math.abs(wz - t.p[2]) >= boundR + PAD) continue;
        loc.set(wx - t.p[0], wy - t.p[1], wz - t.p[2]).applyQuaternion(qInv);
        const ex = Math.abs(loc.x) - half[0], ey = Math.abs(loc.y) - half[1], ez = Math.abs(loc.z) - half[2];
        // Outside: the way to the box. Inside: minus the way to its nearest face.
        const away = ex <= 0 && ey <= 0 && ez <= 0 ? Math.max(ex, ey, ez) : Math.hypot(Math.max(ex, 0), Math.max(ey, 0), Math.max(ez, 0));
        if (away < room) {
          room = away;
          roomId = t.id;
        }
        if (-away > deep) {
          deep = -away;
          id = t.id;
        }
      }
    }
    return { mm: deep * 1000, id, room: room * 1000, roomId, n: stacks.length };
  };
  // THE STACKS AS THE TABLE DRAWS THEM (the lead's B3077 (2), B3123; the reading of 8:19 to 8:35 PM MT, Dec 7).
  // A stack on a move of his is drawn by his hand's steps, not where the world has it: it stands where it lay
  // until his hand's touch, rides his hold, and lands after his let go (src/scenes/table/onmove.ts). MEASURED:
  // drawn at rest 13 to 44 ticks after the world's path is done on a push of his, 21 before to 44 after on a
  // pull. `won`: every stack under another man's id drawn standing (not hidden; standing before the touch,
  // landed, or at rest where the world has it) in his stacks' place. `own`: a stack of his drawn standing
  // where the world does not have it standing.
  // THE MONEY'S TICKS AS DRAWN (the lead's B3161 (2), (3)): `onMove` counts the things of his money the table
  // draws on a move on this tick (`drawnOnMove` gives a place: waiting for his hand, riding it, going, or landed
  // before the world's thing is at rest), not hidden: a stack of his, his roll, or a stack whose drawn place,
  // world's place, place before the move or way's end is in his stacks' place. `set`: what of it is drawn standing.
  // A thing of his money the table draws where the world has it (`drawnOnMove` gives none: no stamp, as his roll,
  // or no steps) is drawn moving on a tick its place differs from the tick before's, and is counted too (the
  // lead's B3206 (3), B3230 (1): MEASURED 9:58 to 10:03 PM MT by a scratch: on seed 3, ticks 57,557 to 57,575, his
  // hand comes down as roll.Sal.0 is drawn leaving, 5 to 16 mm a tick; this row had counted those 15 ticks as
  // "nothing of his money drawn on a move", and 3 of seed 1987 on which his ante stack.Sal.20 is drawn moving).
  const drawnAtWas = new Map<string, string>();
  const drawnStanding = (): { won: Standing[]; own: Standing[]; sig: string; onMove: number; set: string } => {
    const won: Standing[] = [], own: Standing[] = [];
    let sig = "", onMove = 0, set = "";
    const inPlaceXZ = (x: number, z: number): boolean => x >= -0.45 && x <= -0.04 && z >= -0.46 && z <= -0.12;
    for (const t of world.things.list) {
      if (!t || (t.kind !== "stack" && t.id !== "roll.Sal.0")) continue;
      const dr = drawnOnMove(world, t, world.tick);
      const standsWorld = t.where === "table";
      {
        const at = dr ? dr.p : t.p;
        const d = t.data ?? {};
        const his = t.id === "roll.Sal.0" || t.id.startsWith("stack.Sal.") || inPlaceXZ(at[0], at[2]) || inPlaceXZ(t.p[0], t.p[2]) || inPlaceXZ(Number(d.mvFx), Number(d.mvFz)) || (d.path === true && inPlaceXZ(Number(d.toX), Number(d.toZ)));
        const key = `${at[0]},${at[1]},${at[2]}`;
        const movedAsWorld = !dr && drawnAtWas.has(t.id) && drawnAtWas.get(t.id) !== key;
        drawnAtWas.set(t.id, key);
        if (his && (dr ? !dr.hidden : movedAsWorld)) onMove++;
        if (his && (dr ? !dr.hidden && (dr.part === "stands" || dr.part === "landed") : standsWorld)) set += `${t.id}:${at[0].toFixed(5)},${at[1].toFixed(5)},${at[2].toFixed(5)};`;
      }
      if (t.kind !== "stack") continue;
      if (dr ? dr.hidden || (dr.part !== "stands" && dr.part !== "landed") : !standsWorld) continue;
      const p = dr ? dr.p : t.p, q = dr ? dr.q : t.q;
      const st: Standing = { id: t.id, p: [p[0], p[1], p[2]], q: [q[0], q[1], q[2], q[3]] };
      const mine = t.id.startsWith("stack.Sal.");
      if (!mine ? !inHisPlace(st) : !dr || (standsWorld && Math.hypot(p[0] - t.p[0], p[1] - t.p[1], p[2] - t.p[2]) <= 1e-5)) continue;
      (mine ? own : won).push(st);
      sig += `${t.id}:${p[0].toFixed(5)},${p[1].toFixed(5)},${p[2].toFixed(5)};`;
    }
    return { won, own, sig, onMove, set };
  };
  let drawnOnMoveWas = 0;
  let drawnSetWas = "";
  let drawnWonWas: Deep = { mm: 0, id: "", room: Infinity, roomId: "", n: 0 };
  let drawnOwnWas: Deep = { mm: 0, id: "", room: Infinity, roomId: "", n: 0 };
  let drawnSigWas = "";
  let boxWas: Deep = { mm: 0, id: "", room: Infinity, roomId: "", n: 0 };
  let placeWas: Deep = { mm: 0, id: "", room: Infinity, roomId: "", n: 0 };
  let placeSetWas = "";
  let clearWayWas = 0;
  const transfers = out.transfers;
  if (seed === 3) out.controls = new TransferControls();
  const note = (r: HoldRead, mm: number, said: string): void => {
    r.over++;
    if (mm > 5) r.over5++;
    else if (mm >= 1) r.mid++;
    if (r.first.length < 8) r.first.push(said);
  };
  // What the clear reads of the table (sip.ts, clearRightStandingProps): his roll and his stacks standing on it.
  const clearReads = (t: { id: string; kind: string; p: readonly number[] }): boolean => t.id === "roll.Sal.0" || t.id.startsWith("stack.Sal.") || (t.kind === "stack" && inHisPlace({ id: t.id, p: t.p, q: [] }));
  const standing = (): Map<string, Standing> => {
    const m = new Map<string, Standing>();
    for (const t of world.things.list) {
      if (!t || t.where !== "table" || !clearReads(t)) continue;
      m.set(t.id, { id: t.id, where: t.where, p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] });
    }
    return m;
  };
  const changed = (was: Map<string, Standing>, now: Map<string, Standing>): string[] => {
    const said: string[] = [];
    for (const [id, n] of now) {
      const w = was.get(id);
      if (!w) {
        const t = wasAll.get(id);
        said.push(`${id} now standing (where ${t ? `"${t.where}"` : "nowhere"} the tick before${t ? `, moved ${(Math.hypot(n.p[0]! - t.p[0]!, n.p[1]! - t.p[1]!, n.p[2]! - t.p[2]!) * 1000).toFixed(2)} mm, ${((n.p[1]! - t.p[1]!) * 1000).toFixed(2)} of it up` : ""})`);
      } else if (w.p.some((x, i) => x !== n.p[i]) || w.q.some((x, i) => x !== n.q[i])) {
        said.push(`${id} moved ${(Math.hypot(n.p[0]! - w.p[0]!, n.p[1]! - w.p[1]!, n.p[2]! - w.p[2]!) * 1000).toFixed(2)} mm`);
      }
    }
    for (const id of was.keys()) if (!now.has(id)) said.push(`${id} no longer standing`);
    return said;
  };
  // Where each of his roll and stacks was the tick before, standing or not (for the print alone).
  let wasAll = new Map<string, Standing>();
  const all = (): Map<string, Standing> => {
    const m = new Map<string, Standing>();
    for (const t of world.things.list) {
      if (!t || (!clearReads(t) && !wasAll.has(t.id))) continue;
      m.set(t.id, { id: t.id, where: t.where, p: [t.p[0], t.p[1], t.p[2]], q: [] });
    }
    return m;
  };
  const talkNow = (): typeof world.talk => ({ ...world.talk, started: structuredClone(world.talk.started), speaking: structuredClone(world.talk.speaking), coming: structuredClone(world.talk.coming) });
  let talkWas = talkNow();
  let setWas = standing();
  let topWas = 0;
  let has = false;
  while (!world.game.over) {
    night.engine.step(1);
    out.ticks++;
    const s = world.men.Sal;
    const offStep = sinceBodyStep(world.tick, s.actionSince, K) > 0;
    if (offStep) out.off++;
    // The top the lift reads (the draw's own, moneyway.ts): the standing money's, or higher a thing's on its way.
    const way = moneyOnWay(world.things.list, world.tick);
    const top = moneyTopWithWay(moneyTopInSalsPlace(world), way, config.seat.tableHeightM);
    const topMm = (top - topWas) * 1000;
    // The clear's part of the way: a stack of his or his roll on it, on this tick or the one before.
    const clearWay = way.filter((m) => m.id === "roll.Sal.0" || m.kind === "stack").length;
    const set = standing();
    const allNow = all();
    const shown = man.drawAt(world, world.tick);
    const where = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, line ${s.lineId ?? "none"}`;
    // B16979: check every consecutive card pair, even if the hold stands.
    const leftNow = left.getWorldPosition(new THREE.Vector3());
    const rode = transfers.readDeck(world, leftNow, wasL, offStep);
    out.controls?.deck(rode, world, leftNow, wasL, offStep);
    right.getWorldPosition(at);
    elbow!.getWorldPosition(atE);
    const elbowMm = has ? atE.distanceTo(wasE) * 1000 : 0;
    const sets = changed(setWas, set);
    const clears = sets.length > 0 || clearWay > 0 || clearWayWas > 0;
    const drawn = drawnStanding();
    const drawnMoney = drawn.onMove > 0 || drawnOnMoveWas > 0 || drawn.set !== drawnSetWas;
    // Every thing on a way his hand reads on this tick (the lift's and the clear's: `moneyOnWay`) is hidden by the
    // table, and nothing standing changed, in the world (what the clear reads) or drawn.
    const hiddenWay = way.length > 0 && sets.length === 0 && drawn.set === drawnSetWas && way.every((m) => {
      const t = world.things.list.find((x) => x && x.id === m.id);
      const dr = t ? drawnOnMove(world, t, world.tick) : null;
      return !!dr && dr.hidden;
    });
    drawnOnMoveWas = drawn.onMove;
    drawnSetWas = drawn.set;
    // The key plan, not moving money, owns this arm only when the drawer
    // actually applies the plan. The free hand gets only its entry transition.
    const money = topMm !== 0 || clears;
    const onKeys = transfers.readKeys(world, shown.order.includes("slide"), at, at.distanceTo(wasR) * 1000,
      leftNow.distanceTo(wasL) * 1000, elbowMm, offStep, money);
    if (transfers.keys.started > transfers.keys.finished || s.action === KEYS_ACTION)
      out.controls?.keys(world, shown.order.includes("slide"), at, at.distanceTo(wasR) * 1000,
        leftNow.distanceTo(wasL) * 1000, elbowMm, offStep, money);
    if (has && offStep && !onKeys && money) {
      transfers.money.world++;
      if (drawnMoney) transfers.money.drawn++;
    }
    if (has && !offStep) {
      // His body's whole-step ticks (B3246 (1)): his elbow's move, the money's ticks told as on the off-step ones.
      const w = topMm !== 0 || clears ? out.elbowStep.money : out.elbowStep.other;
      w.ticks++;
      if (elbowMm > MONEY_MOST_MM) w.over5++;
      if (elbowMm > w.most) {
        w.most = elbowMm;
        w.where = `${where}, his hold ${(at.distanceTo(wasR) * 1000).toFixed(2)} mm on it`;
      }
    }
    if (has && offStep && !onKeys) {
      // His right elbow: the money's ticks (as his hold's are told: the top or the clear's set changed, or a stack
      // of his is on a way) and every other off-step tick.
      const e = topMm !== 0 || clears ? out.elbow.money : out.elbow.other;
      e.ticks++;
      if (elbowMm > HOLD_MOST_MM) {
        e.over++;
        if (elbowMm > MONEY_MOST_MM) e.over5++;
        else if (elbowMm >= 1) e.over1++;
        if (e.first.length < 6) e.first.push(`${elbowMm.toFixed(2)} mm at ${where}`);
        // B4541: his hold on the same tick. Standing: the elbow moved alone. Moving: the elbow no further than it.
        const holdMm = at.distanceTo(wasR) * 1000;
        if (holdMm <= HOLD_MOST_MM) e.alone++;
        else if (elbowMm > holdMm) e.further++;
        if ((holdMm <= HOLD_MOST_MM || elbowMm > holdMm) && e.apart.length < 6) e.apart.push(`elbow ${elbowMm.toFixed(3)} mm, hold ${holdMm.toFixed(3)} mm at ${where}`);
      }
      if (elbowMm > e.most) {
        e.most = elbowMm;
        e.where = `${where}, his hold ${(at.distanceTo(wasR) * 1000).toFixed(2)} mm on it`;
      }
    }
    if (has && offStep && !onKeys) {
      const mm = at.distanceTo(wasR) * 1000;
      const r = out.right;
      if (mm > HOLD_MOST_MM) {
        const up = (at.y - wasR.y) * 1000;
        const side = Math.hypot(at.x - wasR.x, at.z - wasR.z) * 1000;
        if (topMm !== 0 || clears) out.money.push({ mm, where, drawn: drawnMoney, hiddenWay });
        if (topMm !== 0 && !clears && Math.abs(up) <= Math.abs(topMm) + UP_OVER_TOP_MM) {
          out.byTop.push(`${where}: the move ${mm.toFixed(2)} mm, the top's change ${topMm.toFixed(2)} mm, along up ${up.toFixed(2)} mm (share ${(up / mm).toFixed(3)}), sideways ${side.toFixed(2)} mm`);
        } else if (clears) {
          out.bySet.push(`${where}: the move ${mm.toFixed(2)} mm, along up ${up.toFixed(2)} mm, sideways ${side.toFixed(2)} mm, the top's change ${topMm.toFixed(2)} mm; what the clear reads: ${sets.length ? `changed: ${sets.join(", ")}` : "standing unchanged"}, ${clearWay} on a way (${clearWayWas} the tick before)`);
        } else {
          note(r, mm, `${mm.toFixed(2)} mm at ${where} (the top's change ${topMm.toFixed(2)} mm, along up ${up.toFixed(2)} mm)`);
        }
      }
      if (mm > r.most) {
        r.most = mm;
        r.where = where;
      }
    }
    // Read again only when his right hold or his right elbow moved (the clear may swivel his elbow with his hand
    // standing) or the set of his standing stacks changed (and on every whole step):
    // on the other ticks his arm and the stacks stand as they did, and the depth is the tick before's.
    const placeSet = world.things.list.filter((t) => t && t.where === "table" && t.kind === "stack" && !t.id.startsWith("stack.Sal.") && inHisPlace(t)).map((t) => t.id).join(",");
    const armMoved = !has || !offStep || at.distanceTo(wasR) * 1000 > HOLD_MOST_MM || elbowMm > HOLD_MOST_MM;
    if (armMoved || sets.length > 0 || placeSet !== placeSetWas) {
      boxWas = deepestInAStack(false);
      placeWas = deepestInAStack(true);
    }
    // The drawn boxes: read again when his arm moved or what is drawn standing changed (a stack, or its place).
    if (armMoved || drawn.sig !== drawnSigWas) {
      drawnWonWas = deepestIn(drawn.won);
      drawnOwnWas = deepestIn(drawn.own);
    }
    drawnSigWas = drawn.sig;
    {
      const b = out.drawnWon;
      if (drawnWonWas.n > b.stacks) b.stacks = drawnWonWas.n;
      if (drawnWonWas.room < b.closest) {
        b.closest = drawnWonWas.room;
        b.closestWhere = `${drawnWonWas.room.toFixed(2)} mm from ${drawnWonWas.roomId} at ${where}`;
      }
      if (drawnWonWas.mm > 0) {
        b.over0++;
        const said = `${drawnWonWas.mm.toFixed(2)} mm in ${drawnWonWas.id} at ${where}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step`;
        if (drawnWonWas.mm > BOX_MOST_MM) {
          b.overBar++;
          b.byAction.set(s.action, (b.byAction.get(s.action) ?? 0) + 1);
          if (b.first.length < 6) b.first.push(said);
        }
        if (drawnWonWas.mm > b.deepest) {
          b.deepest = drawnWonWas.mm;
          b.where = said;
        }
      }
      const o = out.drawnOwn;
      if (drawn.own.length > 0) o.ticks++;
      if (drawnOwnWas.mm > 0) {
        o.over0++;
        if (drawnOwnWas.mm > BOX_MOST_MM) o.overBar++;
        if (drawnOwnWas.mm > o.deepest) {
          o.deepest = drawnOwnWas.mm;
          o.where = `${drawnOwnWas.mm.toFixed(2)} mm in ${drawnOwnWas.id} at ${where}`;
        }
      }
    }
    placeSetWas = placeSet;
    clearWayWas = clearWay;
    // A stack of his on the last tick of its way (the tick before it stands), at the place it will stand: how deep
    // his arm's points stand in its box there (B2905 (A): his hand has given way before the stack lands).
    {
      const last = way.filter((m) => m.coming && m.share >= 1 && m.id.startsWith("stack.Sal."));
      if (last.length > 0) {
        const d = deepestIn(last);
        const b = out.landing;
        b.stacks += last.length;
        if (d.mm > 0) b.over0++;
        if (d.mm > BOX_MOST_MM) b.overBar++;
        if (d.mm > b.deepest) {
          b.deepest = d.mm;
          b.where = `${d.mm.toFixed(2)} mm in ${d.id} at ${where}`;
        }
      }
    }
    {
      const b = out.inPlaceBox;
      if (placeWas.n > b.stacks) b.stacks = placeWas.n;
      if (placeWas.room < b.closest) {
        b.closest = placeWas.room;
        b.closestWhere = `${placeWas.room.toFixed(2)} mm from ${placeWas.roomId} at ${where}`;
      }
      if (placeWas.mm > 0) {
        b.over0++;
        const said = `${placeWas.mm.toFixed(2)} mm in ${placeWas.id} at ${where}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step`;
        if (placeWas.mm > BOX_MOST_MM) {
          b.overBar++;
          if (b.first.length < 6) b.first.push(said);
        }
        if (placeWas.mm > b.deepest) {
          b.deepest = placeWas.mm;
          b.where = said;
        }
      }
    }
    out.inBox.ticks++;
    if (boxWas.room < out.inBox.closest) {
      out.inBox.closest = boxWas.room;
      out.inBox.closestWhere = `${boxWas.room.toFixed(2)} mm from ${boxWas.roomId} at ${where}`;
    }
    if (boxWas.mm > 0) {
      const b = out.inBox;
      b.over0++;
      const said = `${boxWas.mm.toFixed(2)} mm in ${boxWas.id} at ${where}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step`;
      if (boxWas.mm > BOX_MOST_MM) {
        b.overBar++;
        if (b.first.length < 6) b.first.push(said);
        const a = b.byAction.get(s.action) ?? { ticks: 0, deepest: 0, where: "" };
        a.ticks++;
        if (boxWas.mm > a.deepest) {
          a.deepest = boxWas.mm;
          a.where = said;
        }
        b.byAction.set(s.action, a);
      }
      if (boxWas.mm > b.deepest) {
        b.deepest = boxWas.mm;
        b.where = said;
      }
    }
    wasR.copy(at);
    wasE.copy(atE);
    if (has && offStep && !(onKeys && world.tick === s.actionSince + 1 && s.action === KEYS_ACTION)) {
      const mm = leftNow.distanceTo(wasL) * 1000;
      const r = out.left;
      // The deck's tick (D): a card rode on both ticks and every such card went with the hold.
      const drift = transfers.currentDrift;
      if (mm > HOLD_MOST_MM && rode > 0 && drift <= HOLD_MOST_MM && mm <= STEPS.stepMostM * 1000) {
        const d = out.byDeck;
        d.ticks++;
        d.drift = Math.max(d.drift, drift);
        if (mm > d.most) {
          d.most = mm;
          d.where = where;
        }
        if (d.first.length < 3) d.first.push(`${mm.toFixed(2)} mm at ${where}, ${rode} cards riding, against the hold ${drift.toFixed(4)} mm`);
      } else if (mm > HOLD_MOST_MM) {
        // The tick drawn again with the talk as it stood the tick before (the drawer keeps nothing between two draws).
        man.drawAt({ ...world, talk: talkWas }, world.tick);
        left.getWorldPosition(at);
        const then = at.distanceTo(wasL) * 1000;
        if (then <= HOLD_MOST_MM) {
          const parts = (["started", "speaking", "coming", "said"] as const).filter((key) => JSON.stringify(world.talk[key]) !== JSON.stringify(talkWas[key]));
          out.byTalk.push(`${mm.toFixed(4)} mm at ${where}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step; with the talk of the tick before ${then.toFixed(4)} mm; of the talk changed on this tick: ${parts.join(", ") || "none of started, speaking, coming, said"}`);
        } else {
          note(r, mm, `${mm.toFixed(2)} mm at ${where} (with the talk of the tick before ${then.toFixed(2)} mm)`);
        }
      }
      if (mm > r.most) {
        r.most = mm;
        r.where = where;
      }
    }
    wasL.copy(leftNow);
    topWas = top;
    setWas = set;
    wasAll = allNow;
    talkWas = talkNow();
    has = true;
  }
  unregSteps();
  man.dispose();
  console.log("B16979", seed, transfers.deck, transfers.keys, transfers.money, transfers.errors);
  for (const [side, r] of [["left", out.left], ["right", out.right]] as const) {
    console.log(
      `BODY WHOLESTEP seed ${seed}, his ${side} hold: ${out.ticks} ticks read, ${out.off} off-step; over ${HOLD_MOST_MM} mm and not told apart on ${r.over} of them (over 5 mm ${r.over5}, 1 to 5 mm ${r.mid}); the largest move of all ${r.most.toFixed(2)} mm at ${r.where}${r.first.length ? `; the first: ${r.first.join("; ")}` : ""}`,
    );
  }
  console.log(`BODY WHOLESTEP seed ${seed}, his right hold on the ticks the money's top in his stacks' place changes, the move along up within the change and ${UP_OVER_TOP_MM} mm (the lift is a clearance curve, not one to one with the top; the sideways part has no bar): ${out.byTop.length}${out.byTop.length ? `: ${out.byTop.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, his right hold on the ticks the clear's set of his standing things changes with the top unchanged (the money rows'): ${out.bySet.length}${out.bySet.length ? `: ${out.bySet.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, his left hold on the off-step ticks the deck rides it and goes with it (a card drawn riding on the tick and the one before, each within ${HOLD_MOST_MM} mm of its place against the drawn hold, the hold within ${STEPS.stepMostM * 1000} mm): ${out.byDeck.ticks}; the hold's largest move ${out.byDeck.most.toFixed(2)} mm at ${out.byDeck.where || "none"}; a riding card against the hold at the most ${out.byDeck.drift.toFixed(4)} mm${out.byDeck.first.length ? `; the first: ${out.byDeck.first.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, his left hold on the ticks it stands with the talk of the tick before (the talk rows'): ${out.byTalk.length}${out.byTalk.length ? `: ${out.byTalk.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, the points of his right forearm, cuff and hand inside a standing stack's box of his: ${out.inBox.points} points, ${out.inBox.ticks} ticks read; the least room between a point and a box ${out.inBox.closestWhere || "none within 30 mm"}; a point inside on ${out.inBox.over0}; deeper than ${BOX_MOST_MM} mm on ${out.inBox.overBar}; the deepest ${out.inBox.deepest.toFixed(2)} mm${out.inBox.where ? ` (${out.inBox.where})` : ""}${out.inBox.overBar ? `; by his action: ${[...out.inBox.byAction].map(([a, v]) => `"${a}" ${v.ticks} ticks, the deepest ${v.where}`).join(" | ")}; the first: ${out.inBox.first.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, the same points inside the box of a stack standing in his stacks' place under another man's id (the clear reads them where the world has them, B3169 (3)): ${out.inPlaceBox.stacks} such stacks at the most at once; the least room ${out.inPlaceBox.closestWhere || "none within 30 mm"}; a point inside on ${out.inPlaceBox.over0} ticks; deeper than ${BOX_MOST_MM} mm on ${out.inPlaceBox.overBar}; the deepest ${out.inPlaceBox.deepest.toFixed(2)} mm${out.inPlaceBox.where ? ` (${out.inPlaceBox.where})` : ""}${out.inPlaceBox.first.length ? `; the first: ${out.inPlaceBox.first.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, the same points inside the box of a stack under another man's id DRAWN standing in his stacks' place (the table's drawnOnMove, his hand's steps registered): ${out.drawnWon.stacks} such stacks at the most at once; the least room ${out.drawnWon.closestWhere || "none within 30 mm"}; a point inside on ${out.drawnWon.over0} ticks; deeper than ${BOX_MOST_MM} mm on ${out.drawnWon.overBar}${out.drawnWon.overBar ? ` (by his action: ${[...out.drawnWon.byAction].map(([a, n]) => `"${a}" ${n}`).join(", ")})` : ""}; the deepest ${out.drawnWon.deepest.toFixed(2)} mm${out.drawnWon.where ? ` (${out.drawnWon.where})` : ""}${out.drawnWon.first.length ? `; the first: ${out.drawnWon.first.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, the same points inside the box of a stack of his DRAWN standing where the world does not have it standing (a reading; no row): ${out.drawnOwn.ticks} ticks with such a stack; a point inside on ${out.drawnOwn.over0}; deeper than ${BOX_MOST_MM} mm on ${out.drawnOwn.overBar}; the deepest ${out.drawnOwn.deepest.toFixed(2)} mm${out.drawnOwn.where ? ` (${out.drawnOwn.where})` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, the same points inside the box of a stack of his on the last tick of its way, at the place it will stand: ${out.landing.stacks} such stacks; a point inside on ${out.landing.over0} ticks; deeper than ${BOX_MOST_MM} mm on ${out.landing.overBar}; the deepest ${out.landing.deepest.toFixed(2)} mm${out.landing.where ? ` (${out.landing.where})` : ""}`);
  for (const [which, w] of [["the money's", out.elbowStep.money], ["every other", out.elbowStep.other]] as const) {
    console.log(`BODY WHOLESTEP seed ${seed}, his right elbow on ${which} WHOLE-STEP ticks (a print, no bar; B3246 (1)): ${w.ticks} ticks; over ${MONEY_MOST_MM} mm on ${w.over5}; the largest ${w.most.toFixed(2)} mm${w.where ? ` at ${w.where}` : ""}`);
  }
  for (const [which, e] of [["the money's", out.elbow.money], ["every other", out.elbow.other]] as const) {
    console.log(`BODY WHOLESTEP seed ${seed}, his right elbow on ${which} off-step ticks: ${e.ticks} ticks; moved over ${HOLD_MOST_MM} mm on ${e.over} (over 5 mm ${e.over5}, 1 to 5 mm ${e.over1}), his right hold standing (${HOLD_MOST_MM} mm) on ${e.alone} of those and moving less than his elbow on ${e.further}; the largest ${e.most.toFixed(2)} mm${e.where ? ` at ${e.where}` : ""}${e.first.length ? `; the first: ${e.first.join(" | ")}` : ""}`);
  }
  return out;
};

interface ArmPoints { mesh: THREE.SkinnedMesh; count: number; pos: Float32Array; idx: Uint16Array; wt: Float32Array }
/** The 17 bones of B1344 (3) (src/scenes/sal/built/sip.ts, RIGHT_ARM_PROP_BONES): his right forearm (the cuff rides it) and his right hand. */
const RIGHT_ARM_BONES: ReadonlySet<string> = new Set(["forearm_R", "hand_R", ...["index", "little", "middle", "ring", "thumb"].flatMap((f) => [1, 2, 3].map((n) => `${f}_${n}_R`))]);
/** Every point of a skinned mesh under `root` that one of those bones carries with a weight over 0.01 (as tests/scene.sal.sip-glass picks them). */
const armPoints = (root: THREE.Object3D): ArmPoints[] => {
  const groups: ArmPoints[] = [];
  const p = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh || !m.skeleton) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight"), gp = m.geometry.getAttribute("position");
    if (!si || !sw || !gp) return;
    const picked: number[] = [];
    for (let i = 0; i < si.count; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) if (RIGHT_ARM_BONES.has(m.skeleton.bones[si.getComponent(i, j)]?.name ?? "")) sum += sw.getComponent(i, j);
      if (sum > 0.01) picked.push(i);
    }
    if (picked.length === 0) return;
    const n = picked.length;
    const pos = new Float32Array(n * 3), idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) {
      const vi = picked[v]!;
      p.fromBufferAttribute(gp, vi).applyMatrix4(m.bindMatrix);
      pos[v * 3] = p.x;
      pos[v * 3 + 1] = p.y;
      pos[v * 3 + 2] = p.z;
      for (let j = 0; j < 4; j++) {
        idx[v * 4 + j] = si.getComponent(vi, j);
        wt[v * 4 + j] = sw.getComponent(vi, j);
      }
    }
    groups.push({ mesh: m, count: n, pos, idx, wt });
  });
  return groups;
};
const _skin = new THREE.Matrix4(), _pt = new THREE.Vector3();
/** Each of those points in the room, as the skin is drawn: matrixWorld * bindMatrixInverse * (the bones' weighted sum on the bound point). The skeleton is updated by the caller. */
const worldPoints = (g: ArmPoints, each: (x: number, y: number, z: number) => void): void => {
  const bm = g.mesh.skeleton.boneMatrices!;
  _skin.multiplyMatrices(g.mesh.matrixWorld, g.mesh.bindMatrixInverse);
  for (let v = 0; v < g.count; v++) {
    const bx = g.pos[v * 3]!, by = g.pos[v * 3 + 1]!, bz = g.pos[v * 3 + 2]!;
    let sx = 0, sy = 0, sz = 0;
    for (let j = 0; j < 4; j++) {
      const w = g.wt[v * 4 + j]!;
      if (w === 0) continue;
      const o = g.idx[v * 4 + j]! * 16;
      sx += w * (bm[o]! * bx + bm[o + 4]! * by + bm[o + 8]! * bz + bm[o + 12]!);
      sy += w * (bm[o + 1]! * bx + bm[o + 5]! * by + bm[o + 9]! * bz + bm[o + 13]!);
      sz += w * (bm[o + 2]! * bx + bm[o + 6]! * by + bm[o + 10]! * bz + bm[o + 14]!);
    }
    _pt.set(sx, sy, sz).applyMatrix4(_skin);
    each(_pt.x, _pt.y, _pt.z);
  }
};

describe("Sal's body between its whole steps, his face drawn smooth (B2864)", () => {
  for (const [seed, least, limit, talkNotMet, wonNotMet] of NIGHTS) {
    it(
      `night.first seed ${seed}: off-step holds within ${HOLD_MOST_MM} mm apart from measured money, talk, lifted deck and registered key transfer`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        const { deck, keys, errors } = n.transfers;
        expect(errors).toEqual([]);
        expect(deck.started).toBeGreaterThan(0);
        expect(deck.started).toBe(n.transfers.deals);
        expect(deck.waiting).toBeGreaterThan(0);
        expect(deck.lifted).toBe(deck.started);
        expect(deck.finished).toBe(deck.started);
        expect(deck.pairs).toBeGreaterThan(0);
        expect(deck.off).toBeGreaterThan(0);
        expect(deck.drift).toBeLessThanOrEqual(HOLD_MOST_MM);
        expect(deck.maxStep).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
        expect(keys.finished).toBe(keys.started);
        if (seed === 3) {
          expect(keys.finished, "actual lost ring: reach, touch, grab, ride, release, home").toBe(1);
          expect(keys.carried).toBeGreaterThan(1);
          expect(keys.coincident, "money and key reach overlap").toBeGreaterThan(0);
          const { slip, missed, separated } = n.controls!;
          console.log("negative controls", slip.errors[0], missed.errors, separated.errors);
          expect(slip.errors.some(x => x.includes("drift"))).toBe(true);
          expect(missed.errors.some(x => x.includes("missing key tick"))).toBe(true);
          expect(separated.errors.some(x => x.includes("lost key contact"))).toBe(true);
        }
        expect(n.byDeck.ticks, "off-step ticks the deck rode his left hold and went with it: the measure read some").toBeGreaterThan(0);
        expect(n.left.over, `his left hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the talk's or the deck's; the first: ${n.left.first.join("; ")}`).toBe(0);
        expect(n.right.over, `his right hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the money's; the first: ${n.right.first.join("; ")}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: his right hold's move in one off-step tick that is from the money (the clear and the lift) is no larger than ${MONEY_MOST_MM} mm (B2905 (A))`,
      async () => {
        const n = await nightOf(seed);
        const over = n.money.filter((m) => m.mm > MONEY_MOST_MM).sort((a, b) => b.mm - a.mm);
        const most = n.money.reduce<(typeof n.money)[number] | null>((m, x) => (!m || x.mm > m.mm ? x : m), null);
        console.log(`BODY WHOLESTEP seed ${seed}, the money's off-step ticks his right hold moved on: ${n.money.length}; the largest ${most ? `${most.mm.toFixed(2)} mm at ${most.where}` : "none"}; over ${MONEY_MOST_MM} mm: ${over.length}${over.length ? `: ${over.map((m) => `${m.mm.toFixed(2)} mm at ${m.where}`).join(" | ")}` : ""}`);
        expect(n.transfers.money.world, "money ticks, including stationary holds").toBeGreaterThan(0);
        if (seed === 2) expect(n.money.length, "standing hand despite money motion").toBe(0);
        else expect(n.money.length, "live moving money control").toBeGreaterThan(0);
        expect(over.length, `the money's off-step ticks his right hold went over ${MONEY_MOST_MM} mm on; the largest: ${over[0] ? `${over[0].mm.toFixed(2)} mm at ${over[0].where}` : "none"}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: on every tick drawn no point of his right forearm, cuff or hand stands deeper than ${BOX_MOST_MM} mm inside the box of a stack of his standing on the table (B1344 (3), the second half of the money rows; the deepest printed)`,
      async () => {
        const n = await nightOf(seed);
        expect(n.inBox.ticks, "ticks read").toBe(n.ticks);
        expect(n.inBox.points, "points of his right forearm, cuff and hand read").toBeGreaterThan(500);
        expect(n.inBox.closest, "the least room between a point and a standing stack's box, mm: the measure read his arm at his money").toBeLessThan(30);
        expect(n.inBox.overBar, `ticks with a point deeper than ${BOX_MOST_MM} mm inside a standing stack's box; the deepest: ${n.inBox.where}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: on an off-step tick that is the money's his right elbow moves over ${HOLD_MOST_MM} mm only on a tick where his right hold moves, and no further than his hold on that tick (the lead's B4541, after B3098 (5))`,
      async () => {
        const n = await nightOf(seed);
        const e = n.elbow.money;
        expect(e.ticks, "the money's off-step ticks read").toBeGreaterThan(0);
        expect(e.ticks).toBe(n.transfers.money.world);
        if (seed === 2) expect(e.over, "no isolated elbow corrections").toBe(0);
        else expect(e.over, "live moving elbow control").toBeGreaterThan(0);
        expect(e.alone, `the money's off-step ticks his right elbow moved over ${HOLD_MOST_MM} mm on with his right hold standing; the first: ${e.apart.join(" | ")}`).toBe(0);
        expect(e.further, `the money's off-step ticks his right elbow moved further than his right hold on; the first: ${e.apart.join(" | ")}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: his right elbow's move in one off-step tick that is the money's is no larger than ${MONEY_MOST_MM} mm (the lead's B3224 (2): the hold's own bar; a trial bar)`,
      async () => {
        const n = await nightOf(seed);
        const e = n.elbow.money;
        expect(e.ticks, "the money's off-step ticks read").toBeGreaterThan(0);
        expect(e.over5, `the money's off-step ticks his right elbow moved over ${MONEY_MOST_MM} mm on; the largest: ${e.most.toFixed(2)} mm at ${e.where}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: his right elbow goes no further than ${HOLD_MOST_MM} mm on every off-step tick that is not the money's (B2864: his body does not move between its whole steps)`,
      async () => {
        const n = await nightOf(seed);
        const e = n.elbow.other;
        expect(e.ticks, "off-step ticks read").toBeGreaterThan(least);
        expect(e.over, `off-step ticks, not the money's, his right elbow moved over ${HOLD_MOST_MM} mm on; the largest: ${e.most.toFixed(2)} mm at ${e.where}; the first: ${e.first.join(" | ")}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: his right hold's move in one off-step tick that is the money's as the table DRAWS it (a thing of his money drawn moving, by his hand's steps or where the world has it on its way, on the tick or the one before, or what is drawn standing of it changed) is no larger than ${MONEY_MOST_MM} mm (B3161 (2), (3)); the world's telling is printed beside it and is not the bar`,
      async () => {
        const n = await nightOf(seed);
        const seen = n.money.filter((m) => m.drawn);
        const unseen = n.money.filter((m) => !m.drawn).sort((a, b) => b.mm - a.mm);
        const hid = n.money.filter((m) => m.hiddenWay).sort((a, b) => b.mm - a.mm);
        const over = seen.filter((m) => m.mm > MONEY_MOST_MM).sort((a, b) => b.mm - a.mm);
        const most = seen.reduce<(typeof seen)[number] | null>((m, x) => (!m || x.mm > m.mm ? x : m), null);
        console.log(`BODY WHOLESTEP seed ${seed}, the money's off-step ticks his right hold moved on, told by what the table DRAWS: ${seen.length} of the world's ${n.money.length}; the largest ${most ? `${most.mm.toFixed(2)} mm at ${most.where}` : "none"}; over ${MONEY_MOST_MM} mm: ${over.length}. The world's money ticks his hold moved on that this telling does not count (nothing of his money drawn moving on the tick or the one before, and nothing drawn standing changed; a reading, no bar): ${unseen.length} ticks${unseen.length ? `, over 1 mm ${unseen.filter((m) => m.mm > 1).length}, the largest ${unseen[0]!.mm.toFixed(2)} mm at ${unseen[0]!.where}; the first: ${n.money.filter((m) => !m.drawn).slice(0, 6).map((m) => `${m.mm.toFixed(2)} mm at ${m.where}`).join(" | ")}` : ""}. His hold moved on a tick on which every thing on a way his hand reads is hidden by the table and nothing standing changed, in the world or drawn (a reading, no bar; such a tick may be counted above for another thing drawn moving): ${hid.length} ticks${hid.length ? `, over 1 mm ${hid.filter((m) => m.mm > 1).length}, the largest ${hid[0]!.mm.toFixed(2)} mm at ${hid[0]!.where}; the first: ${n.money.filter((m) => m.hiddenWay).slice(0, 6).map((m) => `${m.mm.toFixed(2)} mm at ${m.where}`).join(" | ")}` : ""}`);
        expect(n.transfers.money.drawn, "drawn money ticks, including stationary holds").toBeGreaterThan(0);
        if (seed === 2) expect(seen.length, "standing hand despite visible money motion").toBe(0);
        else expect(seen.length, "live moving drawn money control").toBeGreaterThan(0);
        expect(over.length, `the drawn money's off-step ticks his right hold went over ${MONEY_MOST_MM} mm on; the largest: ${over[0] ? `${over[0].mm.toFixed(2)} mm at ${over[0].where}` : "none"}`).toBe(0);
      },
      limit,
    );

    (wonNotMet ? it.fails : it)(
      `night.first seed ${seed}: on every tick drawn no point of his right forearm, cuff or hand stands deeper than ${BOX_MOST_MM} mm inside the box of a stack he has won (another man's id), drawn standing in his stacks' place as the table draws it${wonNotMet ? ": NOT MET (B3077 (2)): the clear reads stack.Sal.* alone, and reads the world's place, not the drawn one" : ""}`,
      async () => {
        const n = await nightOf(seed);
        expect(n.drawnWon.stacks, "stacks under another man's id drawn standing in his stacks' place, at the most at once").toBeGreaterThan(0);
        expect(n.drawnWon.closest, "the least room between a point and such a stack's box, mm: the measure read his arm at them").toBeLessThan(30);
        expect(n.drawnWon.overBar, `ticks with a point deeper than ${BOX_MOST_MM} mm inside the drawn box of a stack he has won; the deepest: ${n.drawnWon.where}; the first: ${n.drawnWon.first.join(" | ")}`).toBe(0);
      },
      limit,
    );

    (talkNotMet ? it.fails : it)(
      `night.first seed ${seed}: his left hold stands on every off-step tick whatever the talk does on it${talkNotMet ? ": NOT MET (B2905 (C)): tick 110,119, 0.023 mm in a sip: the step's face (B2350 (4)) is read from the talk of the tick drawn, not of his last step" : ""}`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        expect(n.byTalk.length, `off-step ticks his left hold went over ${HOLD_MOST_MM} mm on that stand with the talk of the tick before: ${n.byTalk.join("; ")}`).toBe(0);
      },
      limit,
    );
  }
});
