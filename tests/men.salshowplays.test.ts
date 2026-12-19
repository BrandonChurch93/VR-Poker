// A9.13 (Sal, "The men show their hands", two pair; detail "laying them down"): HIS BODY PLAYS THE LAYDOWN AND HIS
// CARDS RIDE HIS HAND THROUGH IT (the lead's B8305, Dec 16, 2026: "Use existing action timing and actual stamps or
// measured targets, neither retime game nor add dummy triggers. Show what is visible at handoff, not just a
// selected clip"). Before: the row "show his cards" waited (src/scenes/sal/built/played.ts, NOT_YET), he held the
// home pose and the table laid his five down from a hand that stood still (MEASURED on d72d9e47cc11, seed 1: flat
// in his row 12 ticks after hand_shown).
// WHAT IS READ: the real engine and the real systems, seed 1, the made-up player, at Sal's first two pair (the
// night of tests/men.storyshow.test.ts: hand_shown read at world tick 28,122). Sal is built from this machine's
// disk (rough) and he and the table are drawn on every tick from the showing on. Every reading is a tick, a step
// of his body or a millimetre as drawn.
// THE PATH: the game's hand_shown for his seat -> his puppet starts "show his cards" (18 puppet steps, the game's
// own, not changed) -> played.ts names sal.action.show-his-cards.1 and leaves out nine of the ten steps it stands
// still in (SKIPPED_STEPS) -> the table keeps his fan in his left hold (cards.ts, SAL_SHOW.layStep 16) and lays it
// face up over the 12 ticks before the puppet step that draws the file's step 25 -> the talk says the line.
// NOT READ HERE: his fingers against each card; the turn of the fan's faces with his hand (the fan is drawn
// upright at his hold, as it always is; the file's turn of the wrist is drawn on his hand alone); film; any seed
// but 1; the player's own hands. Headset: UNKNOWN.
import * as THREE from "three";
import { beforeAll, describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { Ctx, FrameInfo, Stage, Thing, Vec3, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { paceSeconds } from "../src/game/gaps";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { NOT_YET, SHOW_FILE_LAY_STEP, SHOW_LAY_STEP, SKIPPED_STEPS, drawnStepOf, performanceAt, playedFor } from "../src/scenes/sal/built/played";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { FAN_WAY_TICKS, SAL_SHOW, rowCardPose, system as tableSystem } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";

const clock = clockNumbers(config);
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const SEED = 1;
const CLIP = "sal.action.show-his-cards.1";
/** The longest hunt for his two pair. MEASURED: found at world tick 28,122. */
const HUNT = 40_000;
/** Ticks read after the showing. MEASURED: his action ends 74 ticks after it, the line 86, pot_ended comes 90 after. */
const AFTER = 170;
/** A wrist goes no further than this in a tick, millimetres (src/scenes/men/nightwrists.tool.ts, BAR_MM). */
const WRIST_MOST_MM = 60;
/** A card lies in its place of the row within this, metres. */
const LIES_M = 0.002;

type Shown = Extract<GameEvent, { kind: "hand_shown" }>;
interface Row {
  after: number; action: string; since: number; until: number;
  /** What played.ts names for his state on the tick. */
  name: string; step: number; as: string;
  spots: string[]; faceUp: boolean[];
  /** The furthest a card is drawn from its card of the fan at his left hold, metres. */
  offFan: number;
  /** Ticks his left hold has stood: 0 on a tick it steps or turns. */
  stood: number;
  /** The furthest a card is drawn from its place of his row, metres; the least |y| of a card's face. */
  offRow: number; faceY: number;
  /** His left hold over the felt, the highest drawn card's middle over the felt, metres. */
  holdHigh: number; cardHigh: number;
  /** His left hold to the nearest drawn card's middle, metres. */
  holdNear: number;
  /** Each wrist's way since the tick before, millimetres. */
  stepL: number; stepR: number;
  events: string[]; lines: string[];
}
const read: { shown: Shown | null; tick: number; rows: Row[]; names: Set<string>; still: number; homeHigh: number; faces: string[]; line: { tick: number; end: number } | null } = { shown: null, tick: -1, rows: [], names: new Set(), still: -1, homeHigh: 0, faces: [], line: null };

// B12040 (the lead, Dec 18, 2026): what moved this showing from world tick 28122 to 28173, read once, in the hand
// it happens in. In hand 3 of seed 1 the made-up player pays his ante after both ante nudges. The second nudge
// line A1.11 is said on the tick of the game's nudge (src/talk/engine.ts: "talk.ante_nudge" off the game's
// ante.nudge) and no longer 60 ticks before it (the talk's own timer, as on 3f8f95a73), and the shuffle waits for
// the line's end (MEASURED, paired history of 3f8f95a73 and a97f8507ea75: 511 rows each, the same rows, the first
// difference at tick 16621; shuffle read at 17326 then, at 17377 now; every later row 51 ticks on, four rows 52).
const CAUSE_HAND = 3;
const cause: { called: number; nudge2: number; said: number; line: { tick: number; end: number } | null; paid: number; shuffle: number } = { called: -1, nudge2: -1, said: -1, line: null, paid: -1, shuffle: -1 };

const hisCards = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
const faceOf = (t: Thing) => `${(t.data as { rank?: number }).rank}${(t.data as { suit?: string }).suit}`;

beforeAll(async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const sal = await builtSal({ standIn: (): never => { throw new Error("a stand-in was asked for: the built files did not load"); }, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  try {
    if (builtSalState().drawn !== "built") throw new Error("Sal is not built");
    await tableSystem.build!(stage, ctx);
    let every: THREE.InstancedMesh | null = null;
    root.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh; });
    if (!every) throw new Error("the table's one mesh of cards was not found");
    const mesh = every as THREE.InstancedMesh;
    const drawn = (id: string): { p: Vec3; face: Vec3 } => {
      const rows = mesh.userData.rows as string[];
      const place = (mesh.userData.place as (row: number) => number[])(rows.indexOf(id));
      return { p: [place[12]!, place[13]!, place[14]!], face: [place[4]!, place[5]!, place[6]!] };
    };
    const man = builtSalState().man! as unknown as { root: THREE.Object3D; clips: ReadonlyMap<string, unknown>; body: { holds: { L: THREE.Object3D } }; drawAt: (w: World, t: number, o?: unknown) => unknown };
    read.names = new Set(man.clips.keys());
    const holdL = man.body.holds.L;
    const bones: Partial<Record<"L" | "R", THREE.Object3D>> = {};
    man.root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "hand_L") bones.L = o; else if ((o as THREE.Bone).isBone && o.name === "hand_R") bones.R = o; });
    if (!bones.L || !bones.R) throw new Error("no bone hand_L or hand_R");

    const engine = createEngine({ seed: SEED, systems: makeSystems({}).systems, autoplay: true });
    const world = engine.world as World;
    // The file's own steps, bare, before the night: how far anything of his hands goes in the steps left out.
    {
      const at = (step: number) => {
        man.drawAt(world, 0, { play: { name: CLIP, step } }); man.root.updateMatrixWorld(true);
        return [bones.L!, bones.R!, holdL].map((o) => o.getWorldPosition(new THREE.Vector3()));
      };
      const skip = SKIPPED_STEPS[CLIP]!;
      const first = at(skip.from - 1);
      let most = 0;
      for (let s = skip.from; s < skip.from + skip.count; s++) at(s).forEach((p, i) => { most = Math.max(most, p.distanceTo(first[i]!) * 1000); });
      read.still = most;
      read.homeHigh = at(0)[2]!.y - TABLE.feltY;
    }
    const was = { L: new THREE.Vector3(), R: new THREE.Vector3(), has: false };
    const at = new THREE.Vector3(), l = new THREE.Vector3(), r = new THREE.Vector3();
    // CHANGED CLAIM (the lead's B8503, Dec 16, 2026; the first todo below as it was). The fan was held to be the
    // upright fan at the place of his left hold on every tick (`salFanHoldAt`: the hold's place, not its turn),
    // and the todo said what that left out: the turn of his wrist was drawn on his hand and not on his cards. Now
    // the fan goes with his hand's turn from the tick his hand is shown (cards.ts, `salShowFanHoldAt`), so what is
    // held is that: each card where the turn his hold has made since the showing carries it, worked here from
    // his hold and the cards as they were drawn on that tick, on every tick his hold has stood K - 1 ticks or
    // more (the turn of one of his steps is taken over the K ticks of the step; the ticks between, the steps, the
    // faces and his fingers are held in tests/table.salshowturn.test.ts).
    let shownAs: { p: THREE.Vector3; q: THREE.Quaternion; cards: THREE.Vector3[] } | null = null;
    const heldAt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), has: false };
    let stood = 0;
    for (let i = 0; i < HUNT + AFTER; i++) {
      engine.step(1);
      const happenings = world.game.happenings as GameEvent[];
      for (const h of happenings) {
        if (h.hand !== CAUSE_HAND) continue;
        if (h.kind === "ante_called") cause.called = world.tick;
        else if (h.kind === "nudge_due" && h.about === "ante" && h.which === 2) cause.nudge2 = world.tick;
        else if (h.kind === "line_said" && h.line.lineId === "A1.11" && h.line.speaker === "Sal") cause.said = world.tick;
        else if (h.kind === "ante_paid" && h.seat === "You") cause.paid = world.tick;
        else if (h.kind === "shuffle_started") cause.shuffle = world.tick;
      }
      // The line's end is the talk's: read between this hand's ante call and its shuffle.
      if (cause.called >= 0 && cause.shuffle < 0) for (const line of world.talk.started) if (line.lineId === "A1.11" && line.speaker === "Sal") cause.line = { tick: world.tick, end: line.endTick };
      if (!read.shown) {
        const e = happenings.find((h): h is Shown => h.kind === "hand_shown" && h.seat === "Sal" && h.handKind === "two_pair");
        if (!e) continue;
        read.shown = e;
        read.tick = world.tick;
      }
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      holdL.getWorldPosition(at); bones.L.getWorldPosition(l); bones.R.getWorldPosition(r);
      const turned = holdL.getWorldQuaternion(new THREE.Quaternion());
      const cards = hisCards(world);
      if (!shownAs) shownAs = { p: at.clone(), q: turned.clone(), cards: cards.map((t) => new THREE.Vector3(...drawn(t.id).p)) };
      const shown = shownAs;
      const since = turned.clone().multiply(shown.q.clone().invert());
      // The turn between the two, not THREE's `angleTo`: a turn read off his body is not quite of length 1, and the
      // arc cosine reads 0.03 to 0.05 degrees between a hold and itself (MEASURED on the lead's 26956e550b36).
      const gone = heldAt.q.clone().normalize().invert().multiply(turned.clone().normalize());
      stood = heldAt.has && at.distanceTo(heldAt.p) < 5e-5 && 2 * Math.atan2(Math.hypot(gone.x, gone.y, gone.z), Math.abs(gone.w)) < 2e-4 ? stood + 1 : 0;
      heldAt.p.copy(at); heldAt.q.copy(turned); heldAt.has = true;
      let offFan = 0, offRow = 0, faceY = 1, cardHigh = 0, holdNear = Infinity;
      cards.forEach((t, n) => {
        const d = drawn(t.id);
        const want = shown.cards[n] ? shown.cards[n]!.clone().sub(shown.p).applyQuaternion(since).add(at) : null;
        if (want) offFan = Math.max(offFan, Math.hypot(d.p[0] - want.x, d.p[1] - want.y, d.p[2] - want.z));
        const lies = rowCardPose("Sal", Number(t.data.slot), true).p;
        offRow = Math.max(offRow, Math.hypot(d.p[0] - lies[0], d.p[1] - lies[1], d.p[2] - lies[2]));
        faceY = Math.min(faceY, Math.abs(d.face[1]));
        cardHigh = Math.max(cardHigh, d.p[1] - TABLE.feltY);
        holdNear = Math.min(holdNear, Math.hypot(d.p[0] - at.x, d.p[1] - at.y, d.p[2] - at.z));
      });
      const s = world.men.Sal;
      const now = performanceAt(s, world.tick, K, read.names);
      for (const line of world.talk.started) if (line.lineId === "A9.13" && line.speaker === "Sal") read.line = { tick: world.tick, end: line.endTick };
      read.rows.push({
        after: world.tick - read.tick, action: s.action, since: s.actionSince, until: s.actionUntil, name: now.name, step: now.step, as: now.as,
        spots: cards.map((t) => String(t.data.spot)), faceUp: cards.map((t) => t.data.faceUp === true), offFan, stood, offRow, faceY,
        holdHigh: at.y - TABLE.feltY, cardHigh, holdNear,
        stepL: was.has ? l.distanceTo(was.L) * 1000 : 0, stepR: was.has ? r.distanceTo(was.R) * 1000 : 0,
        events: happenings.map((h) => h.kind), lines: world.talk.started.map((x) => `${x.lineId} ${x.speaker}`),
      });
      was.L.copy(l); was.R.copy(r); was.has = true;
      if (world.tick - read.tick === SHOW_LAY_STEP * K + K) read.faces = cards.map(faceOf).sort();
      if (world.tick - read.tick >= AFTER) break;
    }
  } finally {
    (sal as { dispose?: () => void }).dispose?.();
  }
}, 240_000);

describe("A9.13: Sal's body plays the laydown", () => {
  const row = (after: number) => read.rows.find((x) => x.after === after)!;
  const began = () => read.rows.find((x) => x.action === "show his cards")!;
  /** Ticks after the showing on which his action begins, and on which the puppet step `step` of it is first drawn. */
  const b = () => began().since - read.tick;
  const stepAt = (step: number) => b() + step * K;
  const all = (list: readonly unknown[], v: unknown): boolean => list.length === 5 && list.every((x) => x === v);

  test("the row no longer waits: every variant of \"show his cards\" plays the file's one, and the table's step is the body's", () => {
    expect(Object.keys(NOT_YET)).toEqual([]);
    for (let v = 0; v < ACTIONS["show his cards"]!.variants; v += 1) expect(playedFor("show his cards", v, read.names)).toMatchObject({ kind: "PLAYS", name: CLIP });
    expect(drawnStepOf(CLIP, SHOW_LAY_STEP)).toBe(SHOW_FILE_LAY_STEP);
    expect(SAL_SHOW.layStep).toBe(SHOW_LAY_STEP);
    // The step that lays is inside the action the game gives (its seconds are the game's, read from the puppet).
    const steps = Math.round(ACTIONS["show his cards"]!.seconds([]) * clock.puppetStepHz);
    expect(SHOW_LAY_STEP).toBeLessThan(steps);
    console.log(`MEASURED A9.13 plays: "show his cards" is ${steps} puppet steps; the file's step ${SHOW_FILE_LAY_STEP} is drawn on his puppet step ${SHOW_LAY_STEP}`);
  });

  test("the steps left out are steps he stands still in: neither wrist nor his left hold moves in them", () => {
    console.log(`MEASURED A9.13 still steps: over the ${SKIPPED_STEPS[CLIP]!.count} steps left out (from the file's step ${SKIPPED_STEPS[CLIP]!.from}) his wrists and left hold stand within ${read.still.toFixed(2)} mm of the step before them`);
    expect(read.still).toBeLessThanOrEqual(0.5);
  });

  test("the game is not retimed: the showing, his action's 18 steps, the line and the pot's end are on the ticks they were", () => {
    expect(read.shown, `no two pair of Sal's in ${HUNT} ticks of seed ${SEED}`).not.toBeNull();
    const first = began();
    const ended = read.rows.find((x) => x.events.includes("pot_ended"));
    console.log(`MEASURED A9.13 ticks: hand_shown read at world tick ${read.tick}; "show his cards" +${b()} to +${first.until - read.tick}; the line +${read.line?.tick! - read.tick} to +${read.line?.end! - read.tick}; pot_ended +${ended?.after}`);
    // MEASURED before this change, on d72d9e47cc11 and on the stage (tests/men.storyshow.test.ts and a probe of Dec 16).
    // The one cause of the 51 ticks, held in hand 3 where it happens and counted from that hand's ante.
    expect(cause.called, "hand 3's ante was not called").toBeGreaterThan(0);
    expect(cause.nudge2, "the second ante nudge of hand 3").toBeGreaterThan(cause.called);
    expect(cause.said, "A1.11 is said, in hand 3, on the tick of the game's second ante nudge").toBe(cause.nudge2);
    expect(cause.line?.tick).toBe(cause.said);
    expect(cause.paid, "the made-up player's ante of hand 3 comes while the line is said").toBeGreaterThan(cause.line!.tick);
    expect(cause.paid).toBeLessThan(cause.line!.end);
    expect(cause.shuffle, "the shuffle of hand 3 waits for the line's end").toBe(cause.line!.end + 1);
    const waited = cause.shuffle - (cause.paid + Math.round(paceSeconds.beforeShuffle * clock.tickHz));
    expect(waited).toBe(51);
    expect(read.tick).toBe(28122 + waited);
    // 51 ticks are 12 of his puppet's steps and 3 ticks, so the showing is read 1 tick past a step of his (28173)
    // where it was read 2 ticks past one (28122). His action begins on his next step, as it did: 3 ticks on, not 2.
    expect(b()).toBe((K - (read.tick % K)) % K);
    expect(b()).toBe(3);
    expect(first.until - first.since).toBe(18 * K);
    expect(read.line!.tick - read.tick).toBe(15);
    expect(read.line!.end - read.tick).toBe(86);
    expect(ended?.after).toBe(90);
  });

  test("on every tick of the action his body is in the file's performance: steps 0 to 13, then 23 to 26, each for a step's ticks", () => {
    const first = began();
    const through = read.rows.filter((x) => x.after >= b() && x.after < first.until - read.tick);
    expect(through.length).toBe(18 * K);
    const want = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 23, 24, 25, 26];
    for (const x of through) {
      expect(x.action, `+${x.after}`).toBe("show his cards");
      expect([x.name, x.as], `+${x.after}`).toEqual([CLIP, "PLAYS"]);
      expect(x.step, `+${x.after}`).toBe(want[Math.floor((x.after - b()) / K)]);
    }
  });

  test("what moves: his left hand lifts the fan off its rest and the five cards go up with it, drawn as the fan at his hold", () => {
    const lay = stepAt(SHOW_LAY_STEP);
    const wait = read.rows.filter((x) => x.after >= 1 && x.after <= lay - FAN_WAY_TICKS);
    const top = wait.reduce((m, x) => (x.holdHigh > m.holdHigh ? x : m));
    const stands = wait.filter((x) => x.stood >= K - 1);
    const notInHold = wait.filter((x) => (x.stood >= K - 1 && !(x.offFan < 1e-5)) || !all(x.spots, "fan") || !all(x.faceUp, false)).map((x) => x.after);
    console.log(`MEASURED A9.13 lift: his left hold ${(read.homeHigh * 1000).toFixed(0)} mm over the felt at home, ${(top.holdHigh * 1000).toFixed(0)} mm at its highest (+${top.after}, the file's step ${top.step}); the highest card's middle then ${(top.cardHigh * 1000).toFixed(0)} mm over the felt; while they wait (+1 to +${lay - FAN_WAY_TICKS}) on the ${stands.length} ticks his hold has stood ${K - 1} ticks or more each card is drawn within ${(Math.max(...stands.map((x) => x.offFan)) * 1000).toFixed(4)} mm of where the turn of his hold since the showing carries it (on the ticks between at the most ${(Math.max(...wait.map((x) => x.offFan)) * 1000).toFixed(1)} mm behind), the nearest card's middle at most ${(Math.max(...wait.map((x) => x.holdNear)) * 1000).toFixed(0)} mm from the hold`);
    expect(notInHold, "ticks of the wait on which a card is not in his fan, face down in the world, drawn where his left hold's turn carries it").toEqual([]);
    expect(stands.length, "ticks of the wait on which his hold has stood").toBeGreaterThanOrEqual(12);
    expect(top.holdHigh - read.homeHigh, "his hold rises, metres").toBeGreaterThanOrEqual(0.1);
    expect(top.cardHigh - row(0).cardHigh, "the cards rise with it, metres").toBeGreaterThanOrEqual(0.1);
    expect(Math.max(...wait.map((x) => x.holdNear)), "a card's middle from his hold while they wait, metres").toBeLessThan(0.15);
  });

  test("the laydown: his five go down from his hand over the 12 ticks before the step that lays them, and lie face up in his row on it, inside the action and inside the line", () => {
    const lay = stepAt(SHOW_LAY_STEP);
    const first = began();
    const laid = read.rows.find((x) => all(x.spots, "row"))!;
    const lying = read.rows.find((x) => all(x.spots, "row") && all(x.faceUp, true) && x.offRow <= LIES_M && x.faceY > 0.99)!;
    const way = read.rows.filter((x) => x.after > lay - FAN_WAY_TICKS && x.after < lay);
    console.log(`MEASURED A9.13 laydown: laid +${laid.after}, drawn flat and face up in his row from +${lying.after} (the step's tick +${lay}, his action's end +${first.until - read.tick}); on the way down his left hold is ${way.map((x) => `+${x.after} ${(x.holdNear * 1000).toFixed(0)}`).join(", ")} mm from the nearest card's middle; on the step's tick his hold is ${(row(lay).holdHigh * 1000).toFixed(0)} mm over the felt and ${(row(lay).holdNear * 1000).toFixed(0)} mm from the nearest card's middle; before this change they lay at +12 with his hand at home`);
    expect(laid.after).toBe(lay - FAN_WAY_TICKS + 1);
    expect(lying.after).toBe(lay - 1);
    expect(lay).toBeLessThan(first.until - read.tick);
    expect(lying.after).toBeGreaterThan(read.line!.tick - read.tick);
    expect(lying.after).toBeLessThan(read.line!.end - read.tick);
    expect(read.faces).toEqual(read.shown!.cards.map((c) => `${c.rank}${c.suit}`).sort());
    // His hand comes down with them: lower on the step that lays than at the top of the lift.
    expect(row(lay).holdHigh).toBeLessThan(Math.max(...read.rows.map((x) => x.holdHigh)) - 0.05);
    // And they lie there to the end of what is read.
    for (const x of read.rows.filter((y) => y.after >= lying.after)) {
      expect(all(x.spots, "row") && all(x.faceUp, true), `+${x.after}`).toBe(true);
      expect(x.offRow, `+${x.after}`).toBeLessThanOrEqual(LIES_M);
    }
  });

  test("no wrist of his steps over the bar on any tick from the showing to the next action of the game, the way out of the show too", () => {
    // The next action of the game ("lean back", on pot_ended) is not this change's: MEASURED on d72d9e47cc11 before
    // it, his right wrist steps 104 mm at +126 and 93 mm at +130 inside sal.action.lean-back.3 (steps 9 and 10).
    const next = read.rows.find((x) => x.after > began().until - read.tick && x.action !== "idle")!;
    const mine = read.rows.filter((x) => x.after < next.after);
    const most = (rows: Row[], side: "stepL" | "stepR") => rows.reduce((m, x) => (x[side] > m[side] ? x : m));
    const L = most(mine, "stepL"), R = most(mine, "stepR");
    const later = read.rows.filter((x) => x.after >= next.after);
    const moved = mine.filter((x) => x.after >= began().until - read.tick && (x.stepL > 0.5 || x.stepR > 0.5));
    console.log(`MEASURED A9.13 wrists: from the showing to +${next.after} (${next.action}) the left wrist's longest step in a tick ${L.stepL.toFixed(1)} mm (+${L.after}, the file's step ${L.step}), the right's ${R.stepR.toFixed(1)} mm (+${R.after}); the bar ${WRIST_MOST_MM} mm; after his action's end (+${began().until - read.tick}) his wrists step on ${moved.map((x) => `+${x.after} L ${x.stepL.toFixed(0)} R ${x.stepR.toFixed(0)}`).join(", ")}; from +${next.after} on, not this change's: left ${most(later, "stepL").stepL.toFixed(1)} mm, right ${most(later, "stepR").stepR.toFixed(1)} mm (+${most(later, "stepR").after})`);
    expect(L.stepL).toBeLessThanOrEqual(WRIST_MOST_MM);
    expect(R.stepR).toBeLessThanOrEqual(WRIST_MOST_MM);
  });
});

describe("A9.13: what is not held here", () => {
  // The fan's faces turn with his hand: held now, here (the lift, above) and in tests/table.salshowturn.test.ts
  // (the lead's B8503 and B8654). His fingers stay open (the lead's B8532): no bone of a finger goes through a card
  // (held there), and none touches one: MEASURED there, the nearest 27 mm while his hold stands.
  test.todo("his fingers against each of the five as they go down: the hold is one point of his hand");
  test.todo("the same on film, and with the player's own hands at the table");
});
