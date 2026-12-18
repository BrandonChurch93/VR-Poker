/**
 * SAL'S SHOW FAN TURNS WITH HIS HAND (the lead's B8503, Dec 16, 2026: "take Sal's show fan through the turn and
 * laydown, including fingers and film"; the first two todos of tests/men.salshowplays.test.ts).
 *
 * Read from what is drawn: the night of seed 1 is played to the hand Sal shows two pair on (A9.13, as
 * tests/men.salshowplays.test.ts finds it), and from that tick on every tick the built rough Sal and the table are
 * drawn, his left hold and the bones of his left fingers are read off his body, and each of his five cards off the
 * table's one mesh of cards. Nothing here asks the code where a card should be: where his hand's turn carries a
 * card is worked here, from his hold and the card as they were drawn on the tick his hand was shown.
 *
 * WHAT IS HELD
 *  - In his hand the fan goes with the turn of his hand: on the last tick before his body steps again each card
 *    is where the turn of his hold since the showing carries it; between two steps it is behind by no more than
 *    his hand's own step took it, and by less on each tick.
 *  - No card's middle goes over 60 mm in a tick and none turns over 30 degrees in a tick, from the showing until
 *    the five lie (the house bars for a thing a man moves).
 *  - The faces are turned from the player's eyes when the hand is shown and toward them before the cards are laid.
 *  - No bone of a finger of his left hand passes through a card.
 * WHAT IS NOT (the todos at the end, with what was MEASURED)
 */
import * as THREE from "three";
import { beforeAll, describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { Ctx, FrameInfo, Pose, Stage, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { performanceAt } from "../src/scenes/sal/built/played";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { salFanHoldAt, salShowFanHoldAt, showSinceOf, showTurnShare } from "../src/scenes/table/cards";
import { kindOf } from "../src/scenes/table/kinds";

const clock = clockNumbers(config);
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const SEED = 1;
const HUNT = 40_000;
const AFTER = 80;
/** The house bars for a thing a man moves: its middle in a tick, mm, and its turn in a tick, degrees. */
const STEP_MOST_MM = 60;
const TURN_MOST_DEGREES = 30;
/**
 * The turn between two turns, radians. Not THREE's `angleTo`: that takes the arc cosine of the dot of the two,
 * and a turn read off a body's matrix is not quite of length 1, so it read 0.033 to 0.051 degrees between a hold
 * and itself (MEASURED Dec 16, 2026 on the lead's 26956e550b36: the hold against the same hold on the tick of
 * the showing 0.0333 degrees), which is over the 0.01 degrees asked here. This is right to under 1e-6 degrees.
 */
const turnBetween = (a: THREE.Quaternion, b: THREE.Quaternion): number => {
  const d = a.clone().normalize().invert().multiply(b.clone().normalize());
  return 2 * Math.atan2(Math.hypot(d.x, d.y, d.z), Math.abs(d.w));
};
/** The player's eyes at the table (src/scenes/table/layout.ts, eyesOf("You")). */
const EYES = new THREE.Vector3(0, 1.2, 0.898);
const CARD = kindOf("card").size;
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;

interface Row {
  after: number; name: string; fileStep: number;
  /** S in his fan and shown, f in his fan, w on its way down, r in his row. */
  spots: string;
  /** Ticks since his hold last moved (0 on the tick it steps). */
  stillFor: number;
  holdStep: number; holdTurn: number;
  /** The most over his five, mm and degrees: a card's step in the tick, its turn in the tick, how far it is from where the turn of his hold carries it, and how far that place went in the tick. */
  step: number; turn: number; off: number; offTurn: number; carried: number;
  /** The cosine between a card's face and the line from it to the player's eyes: the least and the most of the five. */
  faceLeast: number; faceMost: number;
  /** Bones of his left fingers that pass through a card, and the nearest bone to a card, mm, with its finger. */
  through: number; near: number; nearFinger: string;
}
/** `shown` is the game's hand_shown itself (its hand, name and five cards); `began` the tick his "show his cards" begins after it. */
const read: { tick: number; shown: { hand: number; name: string; cards: string } | null; began: number; rows: Row[] } = { tick: -1, shown: null, began: -1, rows: [] };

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
    type Drawn = { p: THREE.Vector3; q: THREE.Quaternion };
    const drawn = (id: string): Drawn => {
      const rows = mesh.userData.rows as string[];
      const m = new THREE.Matrix4().fromArray((mesh.userData.place as (row: number) => number[])(rows.indexOf(id)));
      const p = new THREE.Vector3(), q = new THREE.Quaternion();
      m.decompose(p, q, new THREE.Vector3());
      return { p, q };
    };
    const man = builtSalState().man! as unknown as { root: THREE.Object3D; clips: ReadonlyMap<string, unknown>; body: { holds: { L: THREE.Object3D } } };
    const names = new Set(man.clips.keys());
    const holdL = man.body.holds.L;
    const bone = (name: string): THREE.Object3D => {
      const o = man.root.getObjectByName(name);
      if (!o) throw new Error(`no bone ${name}`);
      return o;
    };
    const joints = FINGERS.map((f) => [1, 2, 3].map((k) => bone(`${f}_${k}_L`)));
    // A bone against a card's sheet: how near it comes, and whether it goes through the sheet inside its edges.
    const boneAt = (a: THREE.Vector3, b: THREE.Vector3, c: Drawn): { far: number; through: boolean } => {
      const back = c.q.clone().invert();
      const A = a.clone().sub(c.p).applyQuaternion(back), B = b.clone().sub(c.p).applyQuaternion(back);
      const hx = CARD[0] / 2, hz = CARD[2] / 2;
      let far = Infinity;
      for (let k = 0; k <= 10; k++) {
        const P = A.clone().lerp(B, k / 10);
        far = Math.min(far, Math.hypot(Math.max(0, Math.abs(P.x) - hx), Math.abs(P.y), Math.max(0, Math.abs(P.z) - hz)));
      }
      let through = false;
      if (A.y * B.y < 0) {
        const P = A.clone().lerp(B, A.y / (A.y - B.y));
        through = Math.abs(P.x) < hx && Math.abs(P.z) < hz;
      }
      return { far, through };
    };

    const engine = createEngine({ seed: SEED, systems: makeSystems({}).systems, autoplay: true });
    const world = engine.world as World;
    const his = (): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    let ref: { p: THREE.Vector3; q: THREE.Quaternion; cards: Drawn[] } | null = null;
    let was: Drawn[] | null = null, wasWant: THREE.Vector3[] | null = null;
    let wasHold: { p: THREE.Vector3; q: THREE.Quaternion } | null = null;
    let stillFor = 0;
    for (let i = 0; i < HUNT + AFTER; i++) {
      engine.step(1);
      if (read.tick < 0) {
        const e = (world.game.happenings as GameEvent[]).find((h) => h.kind === "hand_shown" && h.seat === "Sal" && h.handKind === "two_pair");
        if (!e) continue;
        read.tick = world.tick;
        if (e.kind === "hand_shown") read.shown = { hand: e.hand, name: e.name, cards: e.cards.map((c) => `${c.rank}${c.suit}`).join(" ") };
        i = HUNT;
      }
      if (read.began < 0 && world.men.Sal.action === "show his cards" && world.men.Sal.actionSince >= read.tick) read.began = world.men.Sal.actionSince;
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      const hold = { p: holdL.getWorldPosition(new THREE.Vector3()), q: holdL.getWorldQuaternion(new THREE.Quaternion()) };
      const cards = his();
      const now = cards.map((t) => drawn(t.id));
      if (!ref) ref = { ...hold, cards: now };
      const holdStep = wasHold ? hold.p.distanceTo(wasHold.p) * 1000 : 0;
      const holdTurn = wasHold ? (turnBetween(hold.q, wasHold.q) * 180) / Math.PI : 0;
      stillFor = holdStep > 0.05 || holdTurn > 0.01 ? 0 : stillFor + 1;
      // Where the turn his hold has made since the showing carries each card.
      const R = hold.q.clone().multiply(ref.q.clone().invert());
      const want = now.map((_, n) => ref!.cards[n]!.p.clone().sub(ref!.p).applyQuaternion(R).add(hold.p));
      let step = 0, turn = 0, off = 0, offTurn = 0, carried = 0, faceLeast = 1, faceMost = -1;
      now.forEach((c, n) => {
        if (was) {
          step = Math.max(step, c.p.distanceTo(was[n]!.p) * 1000);
          turn = Math.max(turn, (turnBetween(c.q, was[n]!.q) * 180) / Math.PI);
        }
        if (wasWant) carried = Math.max(carried, want[n]!.distanceTo(wasWant[n]!) * 1000);
        off = Math.max(off, c.p.distanceTo(want[n]!) * 1000);
        offTurn = Math.max(offTurn, (turnBetween(c.q, R.clone().multiply(ref!.cards[n]!.q)) * 180) / Math.PI);
        const cos = new THREE.Vector3(0, 1, 0).applyQuaternion(c.q).dot(EYES.clone().sub(c.p).normalize());
        faceLeast = Math.min(faceLeast, cos);
        faceMost = Math.max(faceMost, cos);
      });
      let through = 0, near = Infinity, nearFinger = "";
      joints.forEach((finger, fi) => {
        const j = finger.map((o) => o.getWorldPosition(new THREE.Vector3()));
        // The last bone has no joint at its end: it is taken as long as the one before it.
        const pts = [...j, j[2]!.clone().add(j[2]!.clone().sub(j[1]!))];
        for (const c of now)
          for (let k = 0; k < 3; k++) {
            const g = boneAt(pts[k]!, pts[k + 1]!, c);
            if (g.through) through += 1;
            if (g.far < near) { near = g.far; nearFinger = FINGERS[fi]!; }
          }
      });
      const played = performanceAt(world.men.Sal, world.tick, K, names);
      read.rows.push({
        after: world.tick - read.tick, name: played.name, fileStep: played.step,
        spots: cards.map((t) => (t.data.spot === "fan" ? (typeof t.data.showFrom === "number" ? "S" : "f") : typeof t.data.fanUp === "number" ? "w" : "r")).join(""),
        stillFor, holdStep, holdTurn, step, turn, off, offTurn, carried, faceLeast, faceMost, through, near: near * 1000, nearFinger,
      });
      was = now; wasWant = want; wasHold = hold;
    }
  } finally {
    (sal as { dispose?: () => void }).dispose?.();
  }
}, 900_000);

/**
 * What is wrong with a reading as THE show the rows are of (none: []): the game's hand_shown of Sal's before the
 * rows, hand 4, his two pair of kings and jacks, exactly these five in the event's order, and "show his cards"
 * begun on the event's tick or within a puppet step after it (the lead's B11801 and B11834, Dec 18, 2026).
 */
const SHOW = { hand: 4, name: "two pair, kings and jacks", cards: "11s 11h 7c 13c 13s" } as const;
const showFaults = (shown: { hand: number; name: string; cards: string } | null, tick: number, began: number): string[] => {
  const faults: string[] = [];
  if (shown === null || !(tick > 0)) faults.push("no hand_shown of Sal's before the rows");
  else {
    if (shown.hand !== SHOW.hand) faults.push(`hand ${shown.hand}, not ${SHOW.hand}`);
    if (shown.name !== SHOW.name) faults.push(`"${shown.name}", not "${SHOW.name}"`);
    if (shown.cards !== SHOW.cards) faults.push(`cards ${shown.cards}, not ${SHOW.cards}`);
  }
  if (!(began - tick >= 0)) faults.push(`he begins ${began - tick} ticks from the show: before it, or never`);
  else if (!(began - tick < K)) faults.push(`he begins ${began - tick} ticks after the show: a puppet step or more`);
  return faults;
};
const inHand = (): Row[] => read.rows.filter((x) => x.spots === "SSSSS");
const onWay = (): Row[] => read.rows.filter((x) => x.spots.includes("w"));
const at = (rows: Row[], key: "step" | "turn" | "off" | "offTurn"): Row => rows.reduce((m, x) => (x[key] > m[key] ? x : m));

describe("the rule alone, with no body and no pictures", () => {
  const pose = (p: [number, number, number], axis: [number, number, number], degrees: number): Pose => {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis).normalize(), (degrees * Math.PI) / 180);
    return { p, q: [q.x, q.y, q.z, q.w] };
  };
  test("on the tick of the showing it is the upright fan at his hold's place, as his hand has it then; a whole step's turn carries the fan's turn and its place round the hold; a share of it is between", () => {
    const from = pose([0.1, 0.9, -0.4], [0, 1, 0], 20);
    const up = salFanHoldAt(from.p);
    const same = salShowFanHoldAt(from, from);
    for (let k = 0; k < 3; k++) expect(same.p[k]).toBeCloseTo(up.p[k]!, 9);
    expect(new THREE.Quaternion(...same.q).angleTo(new THREE.Quaternion(...up.q))).toBeLessThan(1e-6);
    // His hold moved and turned a quarter turn about the line across the table.
    const hold = pose([0.15, 1.0, -0.35], [1, 0, 0], 90);
    const R = new THREE.Quaternion(...hold.q).multiply(new THREE.Quaternion(...from.q).invert());
    const whole = salShowFanHoldAt(hold, from);
    const want = new THREE.Vector3(...up.p).sub(new THREE.Vector3(...from.p)).applyQuaternion(R).add(new THREE.Vector3(...hold.p));
    expect(new THREE.Vector3(...whole.p).distanceTo(want)).toBeLessThan(1e-9);
    expect(new THREE.Quaternion(...whole.q).angleTo(R.clone().multiply(new THREE.Quaternion(...up.q)))).toBeLessThan(1e-6);
    // A hold that has not turned since the showing carries the upright fan as it is: only its place goes with the hold.
    const moved = salShowFanHoldAt({ p: hold.p, q: from.q }, from);
    const upThere = salFanHoldAt(hold.p);
    expect(new THREE.Vector3(...moved.p).distanceTo(new THREE.Vector3(...upThere.p))).toBeLessThan(1e-9);
    expect(new THREE.Quaternion(...moved.q).angleTo(new THREE.Quaternion(...upThere.q))).toBeLessThan(1e-6);
    // Half of the step's turn from the hold of the step before: half the angle, and the place still at the hold.
    const half = salShowFanHoldAt(hold, from, from, 0.5);
    const angle = (new THREE.Quaternion(...half.q).angleTo(new THREE.Quaternion(...up.q)) * 180) / Math.PI;
    const wholeAngle = (new THREE.Quaternion(...whole.q).angleTo(new THREE.Quaternion(...up.q)) * 180) / Math.PI;
    expect(angle).toBeCloseTo(wholeAngle / 2, 6);
    const pivot = Math.hypot(up.p[0] - from.p[0], up.p[1] - from.p[1], up.p[2] - from.p[2]);
    expect(Math.hypot(half.p[0] - hold.p[0], half.p[1] - hold.p[1], half.p[2] - hold.p[2])).toBeCloseTo(pivot, 9);
    // A share that is no number, or past the ends, is the whole turn or none of the step's.
    expect(salShowFanHoldAt(hold, from, from, Number.NaN)).toEqual(whole);
    expect(salShowFanHoldAt(hold, from, from, 7)).toEqual(whole);
    expect(salShowFanHoldAt(hold, from, from, -1).q.map((v) => +v.toFixed(9))).toEqual(up.q.map((v) => +v.toFixed(9)));
  });
  test("the share of a step's turn: a quarter on the tick his body steps, the whole on the tick before his next step; which card is a show's card", () => {
    expect([0, 1, 2, 3, 4, 5].map((t) => showTurnShare(100, 100 + t, 4))).toEqual([
      { ago: 1, share: 0.25 }, { ago: 2, share: 0.5 }, { ago: 3, share: 0.75 }, { ago: 4, share: 1 }, { ago: 1, share: 0.25 }, { ago: 2, share: 0.5 },
    ]);
    // A tick before his action's start counts back the same way; a clock with no step, or no number, takes the whole turn.
    expect(showTurnShare(100, 99, 4)).toEqual({ ago: 4, share: 1 });
    expect(showTurnShare(100, 107, 1)).toEqual({ ago: 1, share: 1 });
    expect(showTurnShare(Number.NaN, 107, 4)).toEqual({ ago: 4, share: 1 });
    const card = (data: Record<string, unknown>): Thing => ({ data }) as unknown as Thing;
    expect(showSinceOf(card({ showFrom: 12 }))).toBe(12);
    expect(showSinceOf(card({ fanShow: 30, fanAt: 44 }))).toBe(30);
    expect(showSinceOf(card({ fanAt: 44 }))).toBeNull();
    expect(showSinceOf(card({ showFrom: Number.NaN }))).toBeNull();
    expect(showSinceOf(null)).toBeNull();
  });
});

describe("A9.13 drawn: Sal's five from the showing to the row", () => {
  test("the night has it: five of his in his fan and shown, then on their way down, then in his row", () => {
    expect(read.tick).toBeGreaterThan(0);
    // The show is named by the game's event, not by its tick of the night (the lead's B11801, Dec 18, 2026): seed 1,
    // hand 4, his two pair of kings and jacks, these five; and he begins "show his cards" within a puppet step of it.
    expect(read.shown, "which show the rows below are of").toEqual({ hand: 4, name: "two pair, kings and jacks", cards: "11s 11h 7c 13c 13s" });
    expect(read.began - read.tick, "ticks from hand_shown to the tick he begins").toBeGreaterThanOrEqual(0);
    expect(read.began - read.tick, "ticks from hand_shown to the tick he begins").toBeLessThan(K);
    expect(showFaults(read.shown, read.tick, read.began), "the show the rows below are of, and his onset").toEqual([]);
    const order = read.rows.map((x) => x.spots).filter((s, i, all) => i === 0 || s !== all[i - 1]);
    expect(order).toEqual(["fffff", "SSSSS", "wwwww", "rrrrr"]);
    expect(inHand().length).toBeGreaterThanOrEqual(12 * K);
  });

  test("in his hand the fan goes with the turn of his hand: where his hold's turn carries it on the last tick of each of his steps, behind by less than the step on the ticks between and nearer on each", () => {
    const rows = inHand();
    const settled = rows.filter((x) => x.stillFor >= K - 1);
    const stepping = rows.filter((x) => x.stillFor === 0);
    const turned = rows[rows.length - 1]!.offTurn;
    const worst = at(rows, "off");
    console.log(
      `MEASURED A9.13 fan in his hand (+${rows[0]!.after} to +${rows[rows.length - 1]!.after}, ${rows.length} ticks, ${stepping.length} on which his hold steps): on the ${settled.length} ticks his hold has stood ${K - 1} ticks or more a card is at the most ${at(settled, "off").off.toFixed(4)} mm and ${at(settled, "offTurn").offTurn.toFixed(4)} degrees from where the turn of his hold carries it; ` +
        `on the tick his hold steps at the most ${worst.off.toFixed(1)} mm and ${at(rows, "offTurn").offTurn.toFixed(1)} degrees behind (+${worst.after}, ${worst.name} step ${worst.fileStep}, where that place itself went ${worst.carried.toFixed(1)} mm in the tick); by the ticks of his steps: ${stepping.filter((x) => x.off > 1).map((x) => `+${x.after} ${x.off.toFixed(0)} of ${x.carried.toFixed(0)}`).join(", ")}; left of the whole turn on the last tick ${turned.toFixed(4)} degrees`,
    );
    expect(settled.length).toBeGreaterThanOrEqual(12);
    expect(settled.filter((x) => !(x.off < 0.01) || !(x.offTurn < 0.01)).map((x) => `+${x.after} ${x.off} mm ${x.offTurn} degrees`), "ticks his hold has stood on which a card is not where its turn carries it").toEqual([]);
    // On the tick his hold steps a card is behind by less than that step took its place in his hand.
    expect(stepping.filter((x) => !(x.off <= x.carried + 1e-6)).map((x) => `+${x.after} ${x.off} mm behind, the step ${x.carried} mm`)).toEqual([]);
    // And it comes on: on each tick his hold stands it is no further behind than on the tick before.
    // RESTATED Dec 18, 2026 (the lead's B11801), for the one tick he begins on and nothing else. His hold goes a
    // little on that tick, before the first step of the performance: 0.7699 mm when the show fell two ticks before
    // it (a step by the 0.05 mm above, judged by the row before this), 0.0416 mm now that it falls three before
    // (under 0.05 mm, so a tick his hold "stood"). On both a card is 0.00001 mm from where that carries it
    // (MEASURED on both trees), which is under the grain of a float32 place a metre from the room's middle
    // (0.00006 mm) and over the 0.000001 mm asked of a hold that has not moved at all. So on the tick he begins,
    // and only if his hold did move on it, a card is asked what a step's tick is asked (behind by no more than its
    // place went) and to be within GRAIN_MM. Every other tick is asked exactly what it was.
    const GRAIN_MM = 1e-4;
    const beginsMoving = (x: Row): boolean => x.after === read.began - read.tick && x.holdStep > 0 && x.off <= x.carried + 1e-6 && x.off < GRAIN_MM;
    const fell = rows.filter((x, i) => i > 0 && x.stillFor >= 1 && !(x.off <= rows[i - 1]!.off + 1e-6) && !beginsMoving(x));
    expect(fell.map((x) => `+${x.after}`), "ticks his hold stood on which a card fell further behind").toEqual([]);
    // And on the tick he begins itself, whichever of the two rules above judges it (the lead's B11834): a card is
    // within GRAIN_MM of where his hold carries it. A card left at its pose of the tick before is off by what its
    // place went (MEASURED 0.0416 mm and 0.7699 mm on the two nights); the real cards are 0.000009 mm off on both.
    const begun = rows.find((x) => x.after === read.began - read.tick);
    expect(begun, "the tick he begins is one of the ticks his five are in his hand").toBeDefined();
    expect(begun!.off, "on the tick he begins, a card from where his hold carries it, mm").toBeLessThan(GRAIN_MM);
    // His hold does turn in this action, so the rows above say something: a quarter turn or more from the showing.
    const most = Math.max(...read.rows.filter((x) => x.spots === "SSSSS").map((x) => x.faceMost - rows[0]!.faceMost));
    expect(most).toBeGreaterThan(1);
  });

  test("no card's middle goes over 60 mm in a tick and none turns over 30 degrees in a tick, from the showing until the five lie", () => {
    const rows = read.rows.filter((x) => x.after >= 1);
    const hand = inHand(), way = onWay();
    const S = at(rows, "step"), T = at(rows, "turn");
    console.log(
      `MEASURED A9.13 card steps: in his hand the longest step of a card's middle ${at(hand, "step").step.toFixed(1)} mm (+${at(hand, "step").after}, his hold ${at(hand, "step").holdStep.toFixed(1)} mm in that tick) and the largest turn ${at(hand, "turn").turn.toFixed(1)} degrees (+${at(hand, "turn").after}); ` +
        `on the way down (+${way[0]!.after} to +${way[way.length - 1]!.after}) ${at(way, "step").step.toFixed(1)} mm (+${at(way, "step").after}) and ${at(way, "turn").turn.toFixed(1)} degrees (+${at(way, "turn").after}); over all of +1 to +${rows[rows.length - 1]!.after}: ${S.step.toFixed(1)} mm (+${S.after}) and ${T.turn.toFixed(1)} degrees (+${T.after}); the bars ${STEP_MOST_MM} mm and ${TURN_MOST_DEGREES} degrees`,
    );
    expect(rows.filter((x) => x.step > STEP_MOST_MM).map((x) => `+${x.after} ${x.step.toFixed(1)} mm`)).toEqual([]);
    expect(rows.filter((x) => x.turn > TURN_MOST_DEGREES).map((x) => `+${x.after} ${x.turn.toFixed(1)} degrees`)).toEqual([]);
  });

  test("the faces: turned from the player's eyes on the tick his hand is shown, toward them on the last tick before his cards are laid, and still on the first tick of their way down", () => {
    const rows = inHand();
    const first = rows[0]!, last = rows[rows.length - 1]!, down = onWay()[0]!;
    const turnsUp = rows.find((x) => x.faceLeast > 0);
    console.log(
      `MEASURED A9.13 faces (the cosine between a card's face and the line from it to the player's eyes, the least and the most of his five): +${first.after} ${first.faceLeast.toFixed(2)} to ${first.faceMost.toFixed(2)}; all five toward the eyes from +${turnsUp?.after} (${turnsUp?.name} step ${turnsUp?.fileStep}); on the last tick in his hand +${last.after} ${last.faceLeast.toFixed(2)} to ${last.faceMost.toFixed(2)}; on the first of the way down +${down.after} ${down.faceLeast.toFixed(2)} to ${down.faceMost.toFixed(2)}`,
    );
    expect(first.faceMost).toBeLessThan(0);
    expect(last.faceLeast).toBeGreaterThan(0);
    expect(down.faceLeast).toBeGreaterThan(0);
    // Once all five are toward the eyes they stay so for as long as his hand has them.
    expect(rows.filter((x) => turnsUp && x.after > turnsUp.after && !(x.faceLeast > 0)).map((x) => `+${x.after}`)).toEqual([]);
  });

  test("his fingers: no bone of a finger of his left hand passes through a card on any tick from the showing until the five lie", () => {
    const rows = read.rows.filter((x) => x.after >= 1 && x.spots !== "rrrrr");
    const hand = inHand();
    const settled = hand.filter((x) => x.stillFor >= K - 1);
    const nearest = hand.reduce((m, x) => (x.near < m.near ? x : m));
    const settledNear = settled.reduce((m, x) => (x.near < m.near ? x : m));
    const settledFar = settled.reduce((m, x) => (x.near > m.near ? x : m));
    console.log(
      `MEASURED A9.13 fingers (the three bones of each finger of his left hand against the sheet of each card, +1 to +${rows[rows.length - 1]!.after}): bones through a card ${rows.reduce((n, x) => n + x.through, 0)}; in his hand the nearest bone to a card ${nearest.near.toFixed(0)} mm (${nearest.nearFinger}, +${nearest.after}, a tick his hold steps: ${nearest.stillFor === 0}); on the ticks his hold has stood ${settledNear.near.toFixed(0)} to ${settledFar.near.toFixed(0)} mm (${settledNear.nearFinger}); no bone touches a card`,
    );
    expect(rows.filter((x) => x.through > 0).map((x) => `+${x.after} ${x.through}`)).toEqual([]);
  });
});

describe("A9.13: what is not held here", () => {
  test.todo("his fingers close on the fan: MEASURED Dec 16, 2026, the nearest bone of a finger is 27 mm from a card while his hold stands (the index; the thumb 39, the middle 34, the ring 52, the little 70 on the file's steps 0 to 13): the fan stands in the hollow of his cupped hand and no finger touches it (salFanHoldAt's place from the hold)");
  test.todo("his hand lays them: MEASURED the cards leave his hand 12 ticks before the file's lay step and lie in his row a tick before it, where his hold is 160 mm from where its turn would have a card and the nearest finger bone 102 mm from a card");
  test.todo("the same on film, and with the player's own hands at the table");
});
