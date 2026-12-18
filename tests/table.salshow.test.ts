// SAL'S FAN WAITS IN HIS HOLD FOR THE STEP OF HIS SHOW THAT LAYS IT (the men's ask of Dec 15, 2026, by the lead's
// B8053: "then Sal fan"). His performance "sal.action.show-his-cards.1" is 45 puppet steps and lays his cards at
// its step 25; the table laid them on the game's hand_shown, so played he would lift and turn an empty hand
// (src/scenes/sal/built/played.ts, NOT_YET).
//
// WHAT IS ASKED (src/scenes/table/cards.ts: SAL_SHOW, holdSalShow, stepSalShow), in night.first, seed 2, the
// player played by the game, the sound's list read, stepped to Sal's first show (hand_shown on tick 8,308):
//   1. with no step named (SAL_SHOW.layStep null, as it was until the performance was played) his cards are
//      laid on the tick after hand_shown, face up, as before: nothing is changed;
//   2. with step 25 named and his action as long as the performance (45 steps): his five cards stay in his fan,
//      face down, through the tick 13 before the step's; they are laid face up 12 ticks before it; on the tick
//      before the step's and on the step's tick each lies in its place of his row, face up, on the table; no
//      card lies there on the tick before that;
//   3. RESTATED Dec 15, 2026, 10:33 PM MT by the men's ask (10:34 PM MT: they cannot write the whole length on
//      the action's first tick; their puppet writes 18 steps and lengthens it to 45 on the puppet step at +72).
//      It was: "his action as it is today (18 steps: it ends before the step): laid no later than the tick he
//      begins" (MEASURED then: laid +1). It is two rows now:
//      3a. the action written 18 steps long and lengthened to 45 on the tick of its step 18, as the men's
//          puppet does: the same as row 2, to the tick (in his fan through 13 before the step's, laid 12 before,
//          lying on the tick before it and on it);
//      3b. the action 18 steps long and never lengthened (today's): his cards stay in his fan while it plays and
//          are laid face up within a puppet step and a tick of its end, long before the step's tick: no card
//          waits for a step that does not come;
//   4. with step 25 named and the show cut at its step 10 (his action ended there): his cards are laid face up
//      within a puppet step and a tick of the cut (RESTATED with 3: it was "on the tick after the cut", MEASURED
//      then +41 from hand_shown; the end is read a puppet step late so that the men's lengthening on the tick
//      of the old end is not taken for an end), and lie in his row a way's ticks later; the mark is on no card
//      on any of the 1,500 ticks read after that.
//   5. THE CARDS MEET HIS ACTUAL HAND (the lead's B8113): row 2 again with Sal built from this machine's disk
//      (rough) and the table drawn each tick: from the tick after hand_shown through 12 before the step's, each
//      of his five cards is drawn as its card of the fan at the left hold of his body as drawn on that tick
//      (to 0.01 mm), and on the step's tick each is drawn flat in its place of his row (to 1 mm).
// HOW ROW 2 AND 4 ARE MADE: the men's action lasts 18 puppet steps today. The test writes the performance's 45
// steps (row 2) or the cut (row 4) into his state on the tick he begins; the men's commit that plays the
// performance makes the length itself. STATED, not shown here: that commit sets SAL_SHOW.layStep.
// WHAT THIS DOES NOT SHOW: how the show looks (nothing is drawn here; the drawer has a card of his fan in his
// left hold and one on its way on the line to it, tests/table.carryfan.test.ts); a show cut by an action that
// has his fan on the felt; Vince's or Donnie's show (theirs are their own: src/scenes/men/holds.ts); any seed
// but 2. Ticks are asserted; nothing is timed.
// MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Thing, Vec3, World } from "../src/core/world";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SHOW_LAY_STEP } from "../src/scenes/sal/built/played";
import { SAL } from "../src/scenes/sal/character";
import { FAN_WAY_TICKS, SAL_SHOW, fanCardPose, rowCardPose, salFanHoldAt, system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 2;
/** The step the tree names, read before any row writes its own. */
const NAMED = SAL_SHOW.layStep;
const PER_STEP = clockNumbers().tickHz / clockNumbers().puppetStepHz;
/** The step of "sal.action.show-his-cards.1" that lays his cards, and the performance's steps (the men's numbers). */
const LAY_STEP = 25;
const SHOW_STEPS = 45;
const TICKS_MOST = 12000;
/** A card lies in its place of the row within this, metres (the cards of his row lie on one another: MEASURED 0.3 and 0.6 mm over the felt's place once they have settled). */
const LIES_M = 0.001;

interface Tick { tick: number; spots: string[]; faceUp: boolean[]; where: string[]; off: number; marked: number }
/** `shown` is the game's hand_shown itself: its hand, his hand's kind and name, and his five cards in the order of the event. */
interface Show { shownAt: number; shown: { hand: number; handKind: string; name: string; cards: string } | null; began: number; until: number; ticks: Map<number, Tick> }

const salsCards = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal");
const offRow = (t: Thing): number => {
  const p = rowCardPose("Sal", Number(t.data.slot), true).p;
  return Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]);
};

/** Steps the night through Sal's first show and `after` ticks more. `onBegin` may write his state on the tick he begins. */
const readShow = async (onBegin: ((world: World) => void) | null, onTick: ((world: World, began: number) => void) | null = null, after = 260, onStepped: ((world: World) => void) | null = null): Promise<Show> => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world: World = n.engine.world;
  const show: Show = { shownAt: -1, shown: null, began: -1, until: -1, ticks: new Map() };
  while (world.tick < TICKS_MOST && !world.game.over) {
    n.engine.step(1);
    const tick = world.tick;
    if (show.shownAt < 0) for (const e of world.game.happenings) if (e.kind === "hand_shown" && e.seat === "Sal") {
      show.shownAt = tick;
      show.shown = { hand: e.hand, handKind: e.handKind, name: e.name, cards: e.cards.map((c) => `${c.rank}${c.suit}`).join(" ") };
    }
    if (show.shownAt < 0) continue;
    const sal = world.men.Sal;
    if (show.began < 0 && sal.action === "show his cards" && sal.actionSince >= show.shownAt - PER_STEP) {
      show.began = sal.actionSince;
      onBegin?.(world);
      show.until = world.men.Sal.actionUntil;
    }
    if (show.began >= 0) onTick?.(world, show.began);
    onStepped?.(world);
    const cards = salsCards(world);
    show.ticks.set(tick, {
      tick,
      spots: cards.map((t) => String(t.data.spot)),
      faceUp: cards.map((t) => t.data.faceUp === true),
      where: cards.map((t) => t.where),
      off: cards.reduce((most, t) => Math.max(most, offRow(t)), 0),
      marked: world.things.list.filter((t) => t.kind === "card" && "showFrom" in t.data).length,
    });
    if (tick >= show.shownAt + after) break;
  }
  return show;
};
const all = (list: readonly unknown[], v: unknown): boolean => list.length === 5 && list.every((x) => x === v);
const firstLaid = (s: Show): number => [...s.ticks.values()].find((t) => all(t.spots, "row"))?.tick ?? -1;
const firstLying = (s: Show): number => [...s.ticks.values()].find((t) => all(t.spots, "row") && all(t.faceUp, true) && all(t.where, "table") && t.off <= LIES_M)?.tick ?? -1;

describe("Sal's fan and the step of his show that lays it", () => {
  // RESTATED Dec 16, 2026 (the lead's B8305): the performance is played now and the commit that plays it named
  // the step (16: the puppet step on which his body draws the file's step 25, played.ts SHOW_LAY_STEP;
  // tests/men.salshowplays.test.ts reads that night). Each row here names its own step, as before, and the
  // number the tree names is put back after each.
  afterEach(() => {
    SAL_SHOW.layStep = NAMED;
  });

  it("no step named: his cards are laid on the tick after hand_shown, face up, as before", async () => {
    expect(NAMED, "the step the tree names").toBe(SHOW_LAY_STEP);
    SAL_SHOW.layStep = null;
    const s = await readShow(null);
    // RESTATED Dec 18, 2026 (the lead's B11801): the show is named by the game's event, not by its tick of the
    // night. The tick was 8308 until the talk dropped a call of the player's turn that the player had already
    // answered (src/talk/engine.ts, TURN_CALLS). With that rule, the same five cards are shown 300 ticks earlier,
    // at 8008. Turning off just that cancellation restored the 8308 show in the Dec 18 control. This checks the
    // identity of the show and its timing relative to the event, not that every intervening action stayed the same.
    expect(s.shown, "Sal's first show of the night: hand 1, his pair of sevens, these five").toEqual({ hand: 1, handKind: "pair", name: "pair of sevens", cards: "10h 6h 7c 2s 7d" });
    expect(s.began - s.shownAt, "he begins \"show his cards\" on the tick his hand is shown").toBe(0);
    expect(all(s.ticks.get(s.shownAt)!.spots, "fan"), "in his fan on the tick of hand_shown").toBe(true);
    expect(firstLaid(s), "laid on the tick after hand_shown").toBe(s.shownAt + 1);
    expect(all(s.ticks.get(s.shownAt + 1)!.faceUp, true), "face up").toBe(true);
    console.log(`MEASURED no step named: hand_shown ${s.shownAt}, he begins +${s.began - s.shownAt} for ${(s.until - s.began) / PER_STEP} steps, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt}`);
  }, 120000);

  it("step 25 named, the action as long as the performance: his fan stays in his hold, is laid 12 ticks before the step's tick and lies face up in his row on the tick before it and on it", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const s = await readShow((world) => {
      world.men.Sal.actionUntil = world.men.Sal.actionSince + SHOW_STEPS * PER_STEP;
    });
    const at = s.began + LAY_STEP * PER_STEP;
    expect(s.began, "he begins within a puppet step of hand_shown").toBeGreaterThanOrEqual(s.shownAt);
    expect(s.began, "he begins within a puppet step of hand_shown").toBeLessThanOrEqual(s.shownAt + PER_STEP);
    expect(s.until - s.began, "his action is the performance's 45 steps").toBe(SHOW_STEPS * PER_STEP);
    const inFan: number[] = [];
    for (let t = s.shownAt; t <= at - FAN_WAY_TICKS; t++) {
      const k = s.ticks.get(t)!;
      // The table reads the game's happenings on the step after the game's: the mark is on from the tick after hand_shown.
      if (!all(k.spots, "fan") || !all(k.faceUp, false) || (t > s.shownAt && k.marked !== 5)) inFan.push(t);
    }
    expect(inFan, "ticks from hand_shown to 12 before the step's on which a card is out of his fan, face up or unmarked").toEqual([]);
    expect(firstLaid(s), "laid a way's ticks before the step's tick, less the tick the world is drawn after its step").toBe(at - FAN_WAY_TICKS + 1);
    expect(all(s.ticks.get(firstLaid(s))!.faceUp, true), "laid face up").toBe(true);
    expect(firstLying(s), "each lies in its place of his row from the tick before the step's (the way takes no step on the tick his body steps)").toBe(at - 1);
    const on = s.ticks.get(at)!;
    expect([all(on.spots, "row"), all(on.faceUp, true), all(on.where, "table"), on.off <= LIES_M], "on the step's tick: in his row, face up, on the table, in place").toEqual([true, true, true, true]);
    expect(s.ticks.get(at - 2)!.off, "two ticks before the step's a card is still on its way, metres").toBeGreaterThan(0.005);
    expect(on.marked, "no card is marked once they are laid").toBe(0);
    console.log(`MEASURED step 25 named, 45 steps: hand_shown ${s.shownAt}, he begins +${s.began - s.shownAt}; in his fan through +${at - FAN_WAY_TICKS - s.shownAt}; laid +${firstLaid(s) - s.shownAt} (step's tick less ${at - firstLaid(s)}); lying +${firstLying(s) - s.shownAt} (step's tick less ${at - firstLying(s)}); ${(s.ticks.get(at - 2)!.off * 1000).toFixed(2)} mm from the row 2 ticks before the step's`);
  }, 120000);

  it("step 25 named, Sal built and the table drawn: while they wait his five cards are drawn as the fan at the left hold of his body, and on the step's tick flat in his row", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const sal = await builtSal({
      standIn: (): never => {
        throw new Error("a stand-in was asked for: the built files did not load");
      },
      load: () => joinSalFromDisk("rough"),
    })(SAL, stage, ctx);
    try {
      expect(builtSalState().drawn, "Sal is built").toBe("built");
      await tableSystem.build!(stage, ctx);
      let every: THREE.InstancedMesh | null = null;
      root.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
      });
      expect(every, "the table's one mesh of cards").not.toBeNull();
      const mesh = every! as THREE.InstancedMesh;
      const drawn = (id: string): { p: Vec3; face: Vec3 } => {
        const rows = mesh.userData.rows as string[];
        const place = (mesh.userData.place as (row: number) => number[])(rows.indexOf(id));
        return { p: [place[12]!, place[13]!, place[14]!], face: [place[4]!, place[5]!, place[6]!] };
      };
      const off = new Map<number, number>();
      const fromHold = new Map<number, number>();
      const flat = new Map<number, number>();
      const holdL = builtSalState().man!.body.holds.L as THREE.Object3D;
      const at = new THREE.Vector3();
      // His left hold and his cards as drawn, tick by tick: the fan goes with the turn of his hand (below).
      const holdAt = new Map<number, { p: THREE.Vector3; q: THREE.Quaternion }>();
      const cardsAt = new Map<number, THREE.Vector3[]>();
      const s = await readShow(
        (world) => {
          world.men.Sal.actionUntil = world.men.Sal.actionSince + SHOW_STEPS * PER_STEP;
        },
        null,
        260,
        (world) => {
          const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
          sal.draw(world, f);
          tableSystem.draw!(world, f);
          root.updateMatrixWorld(true);
          holdL.getWorldPosition(at);
          const hold = salFanHoldAt([at.x, at.y, at.z]);
          const cards = salsCards(world).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
          let worst = 0;
          let far = 0;
          let row = 0;
          let least = 1;
          cards.forEach((t, i) => {
            const d = drawn(t.id);
            const want = fanCardPose(hold, i, cards.length).p;
            worst = Math.max(worst, Math.hypot(d.p[0] - want[0], d.p[1] - want[1], d.p[2] - want[2]));
            far = Math.max(far, Math.hypot(d.p[0] - at.x, d.p[1] - at.y, d.p[2] - at.z));
            const lies = rowCardPose("Sal", Number(t.data.slot), true).p;
            row = Math.max(row, Math.hypot(d.p[0] - lies[0], d.p[1] - lies[1], d.p[2] - lies[2]));
            least = Math.min(least, Math.abs(d.face[1]));
          });
          off.set(world.tick, worst);
          fromHold.set(world.tick, far);
          holdAt.set(world.tick, { p: at.clone(), q: holdL.getWorldQuaternion(new THREE.Quaternion()).normalize() });
          cardsAt.set(world.tick, cards.map((t) => new THREE.Vector3(...drawn(t.id).p)));
          flat.set(world.tick, row <= LIES_M && least > 0.99 ? 1 : 0);
        },
      );
      const step = s.began + LAY_STEP * PER_STEP;
      let worst = 0;
      let far = 0;
      // CHANGED CLAIM (the lead's B8503 and B8654, Dec 16, 2026). While they wait each card was held to be its
      // card of the UPRIGHT fan at the place of his left hold (`salFanHoldAt`: the hold's place, not its turn), so
      // the turn of his wrist was drawn on his hand and not on his cards. The fan goes with his hand's turn now
      // (cards.ts, `salShowFanHoldAt`). What is held: on the tick his hand is shown it is that upright fan, as
      // before; from then each card is where the turn his hold has made since carries it, worked here from his
      // hold and the cards as they were drawn on that tick: on every tick his hold has stood a step's ticks less
      // one (the turn of one of his steps is taken over the ticks of the step) to the same 0.01 mm; on every
      // other tick no further behind than the turn of that step alone took its place round his hold (the hold's
      // own way is taken at once), and on each tick his hold stands no further behind than on the tick before.
      const notUpright = off.get(s.shownAt)!;
      expect(notUpright, "on the tick his hand is shown a card is its card of the upright fan at his left hold, metres").toBeLessThan(1e-5);
      const shown = { hold: holdAt.get(s.shownAt)!, cards: cardsAt.get(s.shownAt)! };
      const turnOf = (a: THREE.Quaternion, b: THREE.Quaternion): number => {
        const d = a.clone().invert().multiply(b);
        return 2 * Math.atan2(Math.hypot(d.x, d.y, d.z), Math.abs(d.w));
      };
      const notInHold: string[] = [];
      const behind: string[] = [];
      let stood = 0, stands = 0, turned = 0, upright = 0, lag = 0;
      let turnWent = 0, fromWas = 0;
      for (let t = s.shownAt + 1; t <= step - FAN_WAY_TICKS; t++) {
        const hold = holdAt.get(t)!;
        const before = holdAt.get(t - 1)!;
        stood = hold.p.distanceTo(before.p) < 5e-5 && turnOf(before.q, hold.q) < 2e-4 ? stood + 1 : 0;
        const since = hold.q.clone().multiply(shown.hold.q.clone().invert());
        const want = shown.cards.map((c) => c.clone().sub(shown.hold.p).applyQuaternion(since).add(hold.p));
        const here = cardsAt.get(t)!;
        const from = Math.max(...here.map((c, n) => c.distanceTo(want[n]!)));
        if (stood === 0) {
          // The turn of this step alone: each card's place by the turn his hold had made a tick ago, at his hold of now.
          const sinceBefore = before.q.clone().multiply(shown.hold.q.clone().invert());
          turnWent = Math.max(...shown.cards.map((c, n) => c.clone().sub(shown.hold.p).applyQuaternion(sinceBefore).add(hold.p).distanceTo(want[n]!)));
        }
        worst = stood >= PER_STEP - 1 ? Math.max(worst, from) : worst;
        lag = Math.max(lag, from);
        far = Math.max(far, fromHold.get(t)!);
        upright = Math.max(upright, off.get(t)!);
        turned = Math.max(turned, (turnOf(shown.hold.q, hold.q) * 180) / Math.PI);
        if (stood >= PER_STEP - 1) {
          stands += 1;
          if (!(from < 1e-5)) notInHold.push(`${t}: ${(from * 1000).toFixed(3)} mm`);
        }
        if (!(from <= turnWent + 1e-6)) behind.push(`${t}: ${(from * 1000).toFixed(2)} mm behind, the turn of the step took the place ${(turnWent * 1000).toFixed(2)} mm`);
        if (stood >= 1 && !(from <= fromWas + 1e-6)) behind.push(`${t}: ${(from * 1000).toFixed(2)} mm behind with his hold standing, ${(fromWas * 1000).toFixed(2)} mm the tick before`);
        fromWas = from;
      }
      expect(notInHold, "ticks of the wait his hold has stood on which a card is not drawn where his hold's turn carries it").toEqual([]);
      expect(behind, "ticks of the wait on which a card is further behind than the turn of the step took its place, or falls further behind while his hold stands").toEqual([]);
      expect(stands, "ticks of the wait on which his hold has stood").toBeGreaterThanOrEqual(12);
      expect(turned, "the most his hold is turned from the showing while they wait, degrees: the turn of his wrist is in this").toBeGreaterThan(90);
      expect(far, "a card's middle from his left hold while they wait, metres").toBeLessThan(0.15);
      expect([flat.get(step - 1), flat.get(step)], "drawn flat in his row on the tick before the step's and on it").toEqual([1, 1]);
      expect(flat.get(step - 2), "and still on its way two ticks before").toBe(0);
      console.log(`MEASURED Sal built (rough), drawn: ${step - FAN_WAY_TICKS - s.shownAt} ticks of the wait; on the tick of the showing each card ${(notUpright * 1000).toFixed(4)} mm from its place in the upright fan at his left hold; on the ${stands} ticks his hold has stood ${PER_STEP - 1} ticks or more each card within ${(worst * 1000).toFixed(4)} mm of where the turn of his hold since the showing carries it (his hold turned ${turned.toFixed(1)} degrees at the most; a card ${(upright * 1000).toFixed(1)} mm at the most from where the upright fan had it); on the other ticks ${(lag * 1000).toFixed(1)} mm behind at the most; at most ${(far * 1000).toFixed(1)} mm from the hold; drawn flat in his row from +${step - 1 - s.shownAt}`);
    } finally {
      sal.dispose?.();
    }
  }, 240000);

  it("step 25 named, the action written 18 steps and lengthened to 45 on the tick of its step 18 (as the men's puppet does): the same as with the whole length from the start", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    let written = -1;
    const s = await readShow(null, (world, began) => {
      // (the men's step of the tick began + written: from then his slice names the same action, lengthened)
      if (written < 0) written = world.men.Sal.actionUntil - began;
      if (world.tick >= began + written && world.tick < began + SHOW_STEPS * PER_STEP) {
        world.men.Sal.action = "show his cards";
        world.men.Sal.actionSince = began;
        world.men.Sal.actionUntil = began + SHOW_STEPS * PER_STEP;
      }
    });
    expect(written, "ticks of the action as the men write it today").toBeLessThan(LAY_STEP * PER_STEP);
    const step = s.began + LAY_STEP * PER_STEP;
    const early = [...s.ticks.values()].filter((t) => t.tick > s.shownAt && t.tick < step - FAN_WAY_TICKS && !(all(t.spots, "fan") && all(t.faceUp, false))).map((t) => t.tick);
    expect(early, "ticks before the lay on which a card of his is not in his fan face down").toEqual([]);
    expect(firstLaid(s), "laid 12 ticks before the step's tick (seen on the tick after)").toBe(step - FAN_WAY_TICKS + 1);
    expect(firstLying(s), "lying face up in his row from the tick before the step's").toBe(step - 1);
    expect(all(s.ticks.get(step)!.spots, "row") && all(s.ticks.get(step)!.faceUp, true) && s.ticks.get(step)!.off <= LIES_M, "lying on the step's tick").toBe(true);
    console.log(`MEASURED step 25 named, ${written / PER_STEP} steps lengthened to ${SHOW_STEPS} on the tick of step ${written / PER_STEP}: in his fan through +${step - FAN_WAY_TICKS - s.shownAt}, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt} (the step's tick +${step - s.shownAt})`);
  }, 120000);

  it("step 25 named, the action 18 steps and never lengthened (today's): his cards stay in his fan while it plays and are laid face up within a puppet step and a tick of its end", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const s = await readShow(null);
    expect(s.until - s.began, "today's action ends before the step that lays").toBeLessThan(LAY_STEP * PER_STEP);
    const during = [...s.ticks.values()].filter((t) => t.tick > s.shownAt && t.tick <= s.until && !(all(t.spots, "fan") && all(t.faceUp, false))).map((t) => t.tick);
    expect(during, "ticks of his action on which a card of his is not in his fan face down").toEqual([]);
    expect(firstLaid(s), "laid after his action's end").toBeGreaterThan(s.until);
    expect(firstLaid(s), "and within a puppet step and a tick of it").toBeLessThanOrEqual(s.until + PER_STEP + 1);
    expect(firstLaid(s), "long before the step's tick").toBeLessThan(s.began + LAY_STEP * PER_STEP - FAN_WAY_TICKS);
    expect(all(s.ticks.get(firstLaid(s))!.faceUp, true), "face up").toBe(true);
    expect(firstLying(s), "lying within a way and a puppet step of that").toBeLessThanOrEqual(firstLaid(s) + FAN_WAY_TICKS + PER_STEP);
    console.log(`MEASURED step 25 named, today's ${(s.until - s.began) / PER_STEP} steps never lengthened: he begins +${s.began - s.shownAt}, his action ends +${s.until - s.shownAt}, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt}`);
  }, 120000);

  it("step 25 named, the show cut at its step 10: his cards are laid face up within a puppet step and a tick of the cut and lie in his row a way later; no card is marked after that", async () => {
    SAL_SHOW.layStep = LAY_STEP;
    const CUT = 10 * PER_STEP;
    const s = await readShow(
      (world) => {
        world.men.Sal.actionUntil = world.men.Sal.actionSince + SHOW_STEPS * PER_STEP;
      },
      (world, began) => {
        if (world.tick === began + CUT && world.men.Sal.action === "show his cards") world.men.Sal.actionUntil = world.tick;
      },
      1500,
    );
    const cut = s.began + CUT;
    expect(all(s.ticks.get(cut)!.spots, "fan"), "in his fan on the tick of the cut").toBe(true);
    expect(firstLaid(s), "laid after the cut").toBeGreaterThan(cut);
    expect(firstLaid(s), "and within a puppet step and a tick of it").toBeLessThanOrEqual(cut + PER_STEP + 1);
    expect(all(s.ticks.get(firstLaid(s))!.faceUp, true), "face up").toBe(true);
    expect(firstLying(s), "lying within a way and a puppet step of that").toBeLessThanOrEqual(firstLaid(s) + FAN_WAY_TICKS + PER_STEP);
    const marked = [...s.ticks.values()].filter((t) => t.tick > firstLaid(s) && t.marked > 0).map((t) => t.tick);
    expect(marked, "ticks after the lay on which any card is marked").toEqual([]);
    console.log(`MEASURED step 25 named, cut at step 10: cut +${cut - s.shownAt}, laid +${firstLaid(s) - s.shownAt}, lying +${firstLying(s) - s.shownAt}; ${s.ticks.size} ticks read, none marked after the lay`);
  }, 120000);
});
