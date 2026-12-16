/**
 * SAL'S OWN EXCHANGE: THE CARDS HE GIVES UP ARE IN HIS LEFT HAND UNTIL IT LETS THEM GO (the lead's B8546, B8682
 * and B8698, Dec 16, 2026; src/scenes/sal/swap.ts, src/scenes/table/salswap.ts).
 *
 * Read from what is drawn: a night is played to Sal's first exchange of cards, and from the tick before it every
 * tick the built Sal and the table are drawn on each tier; his left hold is read off his body and each card off the
 * table's one mesh of cards. Nothing here asks the code where a card should be.
 *
 * WHAT IS HELD
 *  - Until its let go each card he gives up is in his fan in his left hand: it sits to his left hold as it sat on
 *    the tick before the game's event, to 1 mm, while that hold moves.
 *  - The let go is on the tick swap.ts names, inside the first puppet step of his action (his hand has not moved to the deck) and before the
 *    first fresh card leaves it; the card then goes to the pile alone (the release) and lies there before the
 *    first fresh card lands.
 *  - No such card's middle goes over 60 mm in a tick and none turns over 30 degrees in a tick, from the event until
 *    it lies (the house bars for a thing a man moves).
 *  - Nothing of the game or of the deal is moved: with the switch on and off the game's happenings are on the same
 *    ticks, his actions begin and end on the same ticks, and the cards he keeps and his fresh cards are drawn in
 *    the same places on every tick.
 *  - No card is twice in the world; a night drawn only on some ticks draws those ticks the same.
 *  - His action cut before a let go: what is left in his hand is let go on that tick, and nothing stays marked.
 * A headset is UNKNOWN: this is the unit's drawer in node.
 */
import * as THREE from "three";
import { beforeAll, describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { SAL_SWAP, SWAP_ACTION, SWAP_LET_GO_TICKS } from "../src/scenes/sal/swap";
import { system as tableSystem } from "../src/scenes/table";
import { STEPS } from "../src/scenes/table/handsteps";
import { salGivesUp, stepSalSwap } from "../src/scenes/table/salswap";

const K = 4;
const MOST_TICKS = 20_000;
const TURN_MOST_DEG = 30;

interface CardAt { spot: string; m: number[] }
interface Row { tick: number; action: string; since: number; until: number; hold: THREE.Vector3; cards: Map<string, CardAt>; marked: number }
interface Night { event: number; since: number; until: number; before: string[]; gives: string[]; fresh: string[]; rows: Row[]; happenings: string[]; actions: string[]; world: World }

describe.each(["rough", "film"] as const)("Sal's own exchange on %s: the cards he gives up, as drawn (B8546, B8682, B8698)", (tier) => {
  let sal: { draw: (world: World, f: FrameInfo) => void };
  let root: THREE.Group;
  let mesh: THREE.InstancedMesh;
  let holdL: THREE.Object3D;

  beforeAll(async () => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    sal = (await builtSal({ standIn: (): never => { throw new Error("stand-in asked"); }, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx)) as never;
    await tableSystem.build!(stage, ctx);
    root.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh; });
    holdL = (builtSalState().man! as unknown as { body: { holds: { L: THREE.Object3D } } }).body.holds.L;
  }, 300_000);

  const drawnOf = (id: string): number[] => {
    const rows = mesh.userData.rows as string[];
    return [...(mesh.userData.place as (row: number) => number[])(rows.indexOf(id))];
  };

  /** Plays the night of `seed` to Sal's first exchange and through his action. `drawOn`: the ticks after the event that are drawn (all when left out). `cutAt`: ticks after the event on which the test stops (the world is given back as it stands). */
  const play = (seed: number, on: boolean, drawOn?: readonly number[], stopAt?: number): Night => {
    SAL_SWAP.on = on;
    try {
      const engine = createEngine({ seed, systems: makeSystems({}).systems, autoplay: true });
      const world = engine.world as World;
      const night: Night = { event: -1, since: -1, until: -1, before: [], gives: [], fresh: [], rows: [], happenings: [], actions: [], world };
      let was = "";
      for (let i = 0; i < MOST_TICKS; i++) {
        const hisBefore = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal").map((t) => t.id);
        engine.step(1);
        const tick = world.tick;
        for (const h of world.game.happenings as GameEvent[]) night.happenings.push(`${tick} ${h.kind}`);
        const me = world.men.Sal;
        const doing = `${me.action}.${me.variant} ${me.actionSince} ${me.actionUntil}`;
        if (doing !== was) night.actions.push((was = doing));
        if (night.event < 0) {
          const e = (world.game.happenings as GameEvent[]).find((h) => h.kind === "cards_swapped" && (h as { seat: string }).seat === "Sal" && (h as { count: number }).count > 0);
          if (!e) continue;
          night.event = tick;
          night.before = hisBefore;
        }
        if (night.since < 0 && me.action === SWAP_ACTION && me.actionSince >= night.event - K) { night.since = me.actionSince; night.until = me.actionUntil ?? -1; }
        const his = world.things.list.filter((t: Thing) => t.kind === "card" && t.data.seat === "Sal").map((t) => t.id);
        if (night.until < 0 || tick <= night.until) for (const id of night.before) if (!his.includes(id) && !night.gives.includes(id)) night.gives.push(id);
        for (const id of his) if (!night.before.includes(id) && !night.fresh.includes(id)) night.fresh.push(id);
        if (!drawOn || drawOn.includes(tick - night.event)) {
          const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false };
          sal.draw(world, f);
          tableSystem.draw!(world, f);
          root.updateMatrixWorld(true);
          const cards = new Map<string, CardAt>();
          for (const id of [...night.before, ...night.fresh]) {
            const t = world.things.list.find((x) => x.id === id);
            if (t) cards.set(id, { spot: String(t.data.spot), m: drawnOf(id) });
          }
          night.rows.push({ tick, action: me.action, since: me.actionSince, until: me.actionUntil ?? -1, hold: holdL.getWorldPosition(new THREE.Vector3()), cards, marked: world.things.list.filter((t) => salGivesUp(t)).length });
        }
        if (stopAt !== undefined && tick - night.event >= stopAt) break;
        if (night.until > 0 && tick > night.until + 24) break;
      }
      return night;
    } finally {
      SAL_SWAP.on = true;
    }
  };

  const placeOf = (m: readonly number[]): THREE.Vector3 => new THREE.Vector3(m[12], m[13], m[14]);
  const turnOf = (m: readonly number[]): THREE.Quaternion => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().fromArray(m as number[]));
  /** Where the hold is in the card's own frame, metres: how the card sits to the hold. */
  const sitsAt = (m: readonly number[], hold: THREE.Vector3): THREE.Vector3 => hold.clone().applyMatrix4(new THREE.Matrix4().fromArray(m as number[]).invert());

  for (const seed of [2, 1987]) {
    test(`seed ${seed}: each card he gives up is in his left hand until its let go, then goes to the pile inside the house bars`, () => {
      const night = play(seed, true);
      expect(night.event, "he exchanges cards in this night").toBeGreaterThan(0);
      expect(night.since - night.event, "his action begins within a puppet step of the game's event").toBeLessThanOrEqual(K);
      expect(night.until - night.since, "his action is 20 puppet steps, as it was").toBe(20 * K);
      expect(night.gives.length).toBeGreaterThan(0);
      const rowAt = (tick: number): Row => night.rows.find((r) => r.tick === tick)!;
      const firstFresh = night.since + 10 * K;
      const told: string[] = [];
      const over: string[] = [];
      let mostStep = 0, mostTurn = 0, mostOff = 0;
      const order = [...night.gives].sort((a, b) => night.rows.findIndex((r) => r.cards.get(a)!.spot === "discards") - night.rows.findIndex((r) => r.cards.get(b)!.spot === "discards"));
      order.forEach((id, nth) => {
        const letGo = night.rows.find((r) => r.cards.get(id)!.spot === "discards")!.tick;
        // Drawn: the tick after the one swap.ts names (the table's step of a tick is drawn as the next).
        expect(letGo - night.since, `${id}: let go on the tick swap.ts names`).toBe(SWAP_LET_GO_TICKS[nth]! + 1);
        expect(letGo, `${id}: let go inside his hand's first puppet step, before it moves to the deck`).toBeLessThan(night.since + K);
        // In his hand: it sits to his hold as it sat on the tick of the event (drawn before the table's next step).
        const sat = sitsAt(rowAt(night.event).cards.get(id)!.m, rowAt(night.event).hold);
        let moved = 0;
        for (const r of night.rows) {
          if (r.tick <= night.event || r.tick >= letGo) continue;
          expect(r.cards.get(id)!.spot, `${id} tick ${r.tick}: in his fan`).toBe("fan");
          const off = sitsAt(r.cards.get(id)!.m, r.hold).distanceTo(sat);
          if (off > mostOff) mostOff = off;
          expect(off, `${id} tick ${r.tick}: sits in his left hand as it sat`).toBeLessThanOrEqual(0.001);
          moved = Math.max(moved, r.hold.distanceTo(rowAt(night.event).hold));
        }
        // The house bars, from the event until it lies.
        let lies = -1;
        const series: string[] = [];
        for (let i = 1; i < night.rows.length; i++) {
          const a = night.rows[i - 1]!, b = night.rows[i]!;
          if (b.tick <= night.event) continue;
          const step = placeOf(a.cards.get(id)!.m).distanceTo(placeOf(b.cards.get(id)!.m));
          const turn = THREE.MathUtils.radToDeg(turnOf(a.cards.get(id)!.m).angleTo(turnOf(b.cards.get(id)!.m)));
          if (step > mostStep) mostStep = step;
          if (turn > mostTurn) mostTurn = turn;
          if (b.tick >= letGo && b.tick < letGo + 30) series.push(`${(step * 1000).toFixed(0)}/${turn.toFixed(0)}`);
          if (step > STEPS.stepMostM + 1e-9) over.push(`${id} tick ${b.tick} (+${b.tick - night.since}): its middle's step ${(step * 1000).toFixed(1)} mm`);
          if (turn > TURN_MOST_DEG + 1e-6) over.push(`${id} tick ${b.tick} (+${b.tick - night.since}): its turn ${turn.toFixed(1)} degrees`);
          if (b.tick > letGo && step > 1e-7) lies = b.tick;
        }
        const end = night.rows[night.rows.length - 1]!;
        expect(lies, `${id}: it lies before the first fresh card leaves his hand`).toBeLessThan(firstFresh);
        const way = placeOf(rowAt(letGo).cards.get(id)!.m).distanceTo(placeOf(end.cards.get(id)!.m));
        console.log(`MEASURED seed ${seed} ${id} from its let go, mm/degrees a tick: ${series.join(" ")}`);
        told.push(`${id} in his hand ${letGo - night.event} ticks while his hold went ${(moved * 1000).toFixed(0)} mm, let go +${letGo - night.since}, alone ${(way * 1000).toFixed(0)} mm, lies +${lies + 1 - night.since}`);
      });
      expect(over, "ticks over the house bars (60 mm, 30 degrees)").toEqual([]);
      console.log(`MEASURED seed ${seed}, his exchange of ${night.gives.length} on tick ${night.event} (action ${night.since} to ${night.until}): ${told.join("; ")}. Most off his hold in hand ${(mostOff * 1000).toFixed(2)} mm; most step ${(mostStep * 1000).toFixed(1)} mm a tick (bar 60); most turn ${mostTurn.toFixed(1)} degrees a tick (bar 30).`);
    }, 600_000);
  }

  test("seed 2: with the switch on and off the game, his actions, the cards he keeps and his fresh cards are the same on every tick; off, nothing waits", () => {
    const on = play(2, true), off = play(2, false);
    expect(on.happenings, "the game's happenings and their ticks").toEqual(off.happenings);
    expect(on.actions, "his actions and their ticks").toEqual(off.actions);
    expect([on.event, on.since, on.until]).toEqual([off.event, off.since, off.until]);
    expect(on.fresh).toEqual(off.fresh);
    expect([...on.gives].sort()).toEqual([...off.gives].sort());
    expect(off.rows.every((r) => r.marked === 0), "off: no card waits in his hand").toBe(true);
    const kept = on.before.filter((id) => !on.gives.includes(id));
    let most = 0, compared = 0;
    expect(on.rows.length).toBe(off.rows.length);
    for (let i = 0; i < on.rows.length; i++) {
      const a = on.rows[i]!, b = off.rows[i]!;
      expect(a.tick).toBe(b.tick);
      for (const id of [...kept, ...on.fresh]) {
        const x = a.cards.get(id), y = b.cards.get(id);
        expect(!!x, `${id} tick ${a.tick}: in the world on and off alike`).toBe(!!y);
        if (!x || !y) continue;
        compared++;
        most = Math.max(most, placeOf(x.m).distanceTo(placeOf(y.m)), turnOf(x.m).angleTo(turnOf(y.m)));
      }
    }
    expect(compared).toBeGreaterThan(on.rows.length * (kept.length + on.fresh.length) - on.fresh.length * 2 - 1);
    expect(most, "the cards he keeps and his fresh cards, place (m) and turn (rad), on and off").toBeLessThanOrEqual(1e-6);
    // No card twice, and 52 of them, on every tick drawn.
    const ids = on.world.things.list.filter((t) => t.kind === "card").map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(52);
    expect(on.rows[on.rows.length - 1]!.marked, "nothing waits when his action is over").toBe(0);
    console.log(`MEASURED seed 2, on against off: ${on.happenings.length} happenings and ${on.actions.length} actions of his on the same ticks; ${kept.length} kept and ${on.fresh.length} fresh cards drawn the same on ${on.rows.length} ticks (most ${most.toExponential(1)}).`);
  }, 600_000);

  test("seed 2: a night drawn only on some ticks draws them as the night drawn on every tick", () => {
    const whole = play(2, true);
    const some = [3, 7, 10, 14, 18, 22, 30];
    const part = play(2, true, some);
    expect(part.rows.map((r) => r.tick - part.event)).toEqual(some);
    let most = 0;
    for (const r of part.rows) {
      const w = whole.rows.find((x) => x.tick === r.tick)!;
      for (const id of whole.gives) most = Math.max(most, placeOf(r.cards.get(id)!.m).distanceTo(placeOf(w.cards.get(id)!.m)));
    }
    expect(most, "the cards he gives up, metres").toBeLessThanOrEqual(1e-9);
  }, 600_000);

  test("seed 2: his action cut before a let go: what is left in his hand is let go on that tick", () => {
    // Stopped the tick after the event: all he gives up still wait.
    const night = play(2, true, [], 1);
    const world = night.world;
    const waiting = world.things.list.filter((t) => salGivesUp(t));
    expect(waiting.length, "cards wait in his hand the tick after the event").toBeGreaterThan(0);
    const cut = { ...world.men.Sal, action: "idle", variant: 0, actionSince: world.tick + 1, actionUntil: world.tick + 1 + 40 };
    stepSalSwap(world.things, cut, world.tick + 1, clockNumbers(), K);
    expect(world.things.list.filter((t) => salGivesUp(t)).length, "nothing stays marked").toBe(0);
    for (const t of waiting) {
      expect(t.data.spot, `${t.id}: on its way to the pile`).toBe("discards");
      expect(t.data.mvSeat, `${t.id}: under his name`).toBe("Sal");
      expect(t.data.mvKind).toBe("discard");
      expect(t.data.mvAlone, `${t.id}: alone, no giver asked`).toBe(true);
    }
  }, 600_000);
});
