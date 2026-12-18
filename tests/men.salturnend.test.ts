// PROPOSED, PRIVATE (sal2, the lead's B11166, Dec 17, 2026). Not in any list of vite.config.ts; the lead owns its approval.
//
// A TURN ASKED AS THE RIDDEN PAYMENT ENDS BEGINS OUT OF THE PAYMENT AS IT IS DRAWN. As tests/men.salraiserun.test.ts:
// the game orders Sal "top up" and "raise" on one step, the run gives the raise its share and the raise rides his
// rest to the tick it ends on when it is ordered alone (the lead's B11082). His slice names that tick as the
// raise's end between his steps, and from it, for the drawers, a rest come out of the payment.
//
// MADE UP HERE, and nothing else: a turn to the player put into his inbox by hand for the step the ridden raise
// ends on, and for the steps 4, 8 and 16 ticks after it. No night of seeds 3, 9, 22 asks one there (MEASURED: the
// next of his after the rides are a puff 216 ticks, a turn 128 ticks and a sip 72 ticks later). The other turn of
// his rest, "turn to a man", is asked the same way at the end of the seed 22 raise, to Vince and to Donnie (MEASURED
// on the ONE diff, rough: his elbow 90.1 mm on that tick with either).
//
// MEASURED on B v4 + P v6 + R v2 (the ONE diff on 0cc6d2226), rough, the step of his right elbow (forearm_R) on the
// tick the turn begins: seed 9 asked at the end (30984) 91.1 mm; seed 22 asked at the end (34296) 90.1 mm, 4 ticks
// later 104.3 mm, 8 later 119.2 mm, 16 later 117.3 mm with the wrist 90.0 mm; 32 later 17.4 mm. The parent (B v4
// alone) and head with the raise whole (seed 3): none over 60 mm.
//
// The bars: the turn begins on the step it was asked for (as in the parent's night); from that step for
// BEFORES_STEPS steps of his no step of his right wrist or elbow is over 60 mm (BAR_MM, the wrists' own bar); the
// stacks of the raise are let go inside the raise as named and the table never says the move was cut before its let
// go; and the money is the game's. No clock is said here but the ticks the game and the givers say themselves.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { BEFORES_STEPS } from "../src/scenes/sal/puppet/system";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

type Man = { action: string; variant: number; actionSince: number; actionUntil: number; inbox: unknown[] };
type View = { potStacks: number; seats: Record<string, { stacks: number }> };
const TURN = "turn to the player";
const MAN = "turn to a man";
// B11263. Check the skinned hand, not just its joint and the place the
// payment animation asked for. Use the table's visible boxes: the world
// can have landed a stack before the player sees it arrive.
function rightSkin(root: THREE.Object3D) {
  const names = new Set(["forearm_R", "hand_R",
    ...["thumb", "index", "middle", "ring", "little"].flatMap(f => [1, 2, 3].map(i => f + "_" + i + "_R"))]);
  const picks: {mesh: THREE.SkinnedMesh; vertices: number[]}[] = [];
  root.traverse(o => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
    if (!si || !sw) return;
    const vertices: number[] = [];
    for (let v = 0; v < si.count; ++v) {
      let weight = 0;
      for (let j = 0; j < 4; ++j) {
        if (names.has(mesh.skeleton.bones[si.getComponent(v, j)]?.name ?? "")) weight += sw.getComponent(v, j);
      }
      if (weight > 0.01) vertices.push(v);
    }
    if (vertices.length) picks.push({mesh, vertices});
  });
  const [x, y, z] = kindOf("stack").size;
  const radius = Math.hypot(x, y, z) / 2;
  const point = new THREE.Vector3(), local = new THREE.Vector3();
  const result = { vertices: picks.reduce((n, g) => n + g.vertices.length, 0), frames: 0, boxes: 0, mm: 0, id: "", tick: -1 };
  return { result, check(w: World) {
    const boxes = w.things.list.flatMap(o => {
      if (!o || o.kind !== "stack") return [];
      const shown = drawnOnMove(w, o, w.tick);
      if (shown ? shown.hidden || (shown.part !== "landed" && shown.part !== "stands") : o.where !== "table") return [];
      const {p, q} = shown ?? o;
      return [{id: o.id, centre: new THREE.Vector3(...p), inv: new THREE.Quaternion(...q).invert()}];
    });
    ++result.frames;
    result.boxes += boxes.length;
    const top = Math.max(...boxes.map(b => b.centre.y)) + radius;
    for (const {mesh, vertices} of picks) {
      mesh.skeleton.update();
      for (const v of vertices) {
        mesh.getVertexPosition(v, point).applyMatrix4(mesh.matrixWorld);
        if (point.y > top) continue;
        for (const b of boxes) {
          if (point.distanceToSquared(b.centre) >= radius * radius) continue;
          local.subVectors(point, b.centre).applyQuaternion(b.inv);
          const mm = 1000 * Math.min(x / 2 - Math.abs(local.x), y / 2 - Math.abs(local.y), z / 2 - Math.abs(local.z));
          if (mm > result.mm) Object.assign(result, {mm, id: b.id, tick: w.tick});
        }
      }
    }
  }};
}
// The raise that follows his top up is looked for from FROM; AFTER is how many ticks after its end the turn is asked.
const CASES = [
  { tier: "rough", seed: 9, from: 30700, after: 0 },
  { tier: "rough", seed: 22, from: 34000, after: 0 },
  { tier: "rough", seed: 22, from: 34000, after: 4 },
  { tier: "rough", seed: 22, from: 34000, after: 8 },
  { tier: "rough", seed: 22, from: 34000, after: 16 },
  { tier: "film", seed: 9, from: 30700, after: 0 },
  { tier: "film", seed: 22, from: 34000, after: 8 },
  { tier: "rough", seed: 22, from: 34000, after: 0, turn: MAN, args: ["Vince", 5] },
  { tier: "rough", seed: 22, from: 34000, after: 0, turn: MAN, args: ["Donnie", 5] },
  ...["Vince", "Donnie"].flatMap(name => [4, 8, 16, 32].map(after => ({
    tier: after === 8 || after === 32 ? "film" : "rough", seed: 22, from: 34000, after, turn: MAN, args: [name, 5]
  }))),
] as ReadonlyArray<{ tier: "rough" | "film"; seed: number; from: number; after: number; turn?: string; args?: (string | number)[] }>;

describe("a turn asked as Sal's ridden raise ends begins out of the raise as it is drawn (B11166)", () => {
  for (const c of CASES) {
    const turn = c.turn ?? TURN;
    const args = c.args ?? ["You", 5, 1];
    it(`${c.tier} seed ${c.seed}: a ${turn} (${args.join(", ")}) asked ${c.after} ticks after the raise that follows his top up ends`, async () => {
      await readTheList();
      const s = await seatThree(c.tier);
      const sal = s.men.Sal as unknown as { root: THREE.Object3D; drawAt(w: World, t: number): unknown };
      const off = registerSalHandSteps(sal as never, config);
      try {
        const skin = rightSkin(sal.root);
        const night = startNight({ preset: "night.first", mode: "capture", seed: c.seed, autoplay: true });
        const w = night.engine.world as World;
        const k = config.clock.tickHz / config.clock.puppetStepHz;
        const hand = sal.root.getObjectByName("hand_R")!, fore = sal.root.getObjectByName("forearm_R")!;
        const P = new THREE.Vector3(), E = new THREE.Vector3(), lastP = new THREE.Vector3(), lastE = new THREE.Vector3();
        const view = (): View => w.game.view as unknown as View;
        let raise: { since: number; until: number } | null = null;
        let ask = 0, began = -1, drawnBefore = false, lastAction = "";
        const steps: { t: number; wrist: number; elbow: number }[] = [];
        const paid = new Map<string, { touch: number; letGo: number; cuts: number[] }>();
        const TO = c.from + 1200;
        while (w.tick < TO && !w.game.over && (raise === null || w.tick < ask + (BEFORES_STEPS + 6) * k)) {
          night.engine.step(1);
          const t = w.tick;
          if (t < c.from) continue;
          const m = (w.men as never as Record<string, Man>).Sal!;
          if (!raise && m.action === "raise" && lastAction === "top up") {
            // The end his slice names between his steps: with the ride, the tick the raise is drawn to.
            raise = { since: m.actionSince, until: m.actionUntil };
            ask = raise.until + c.after;
            console.log(`TURNEND ${c.tier} seed ${c.seed} ${t} Sal "raise" #${m.variant} ${m.actionSince}..${m.actionUntil}; the turn is asked for the step ${ask}`);
          }
          lastAction = m.action;
          if (!raise) continue;
          // By hand, as the game's own happening comes: in his inbox before the step it is read on.
          if (t === ask - 2) m.inbox.push({ action: turn, args: [...args] });
          if (began < 0 && m.action === turn) { began = m.actionSince; console.log(`TURNEND ${c.tier} seed ${c.seed} ${t} Sal "${m.action}" ${m.actionSince}..${m.actionUntil}`); }
          const list = w.things.list as Thing[];
          for (const o of list) {
            if (o.kind !== "stack" || o.data?.mvSeat !== "Sal") continue;
            const sm = stepsOnMove(list, o);
            if (!sm || sm.move.kind !== "raise" || sm.move.actionSince !== raise.since) continue;
            const r = paid.get(o.id) ?? { touch: sm.steps.touch, letGo: sm.steps.letGo, cuts: [] };
            r.touch = sm.steps.touch; r.letGo = sm.steps.letGo;
            // A cut the table goes by: before the let go (src/scenes/table/handsteps.ts, `move.cutAt < steps.letGo`).
            if (sm.move.cutAt !== null && sm.move.cutAt < sm.steps.letGo && !r.cuts.includes(sm.move.cutAt)) r.cuts.push(sm.move.cutAt);
            paid.set(o.id, r);
          }
          if (t < raise.until - 2 * k) continue;
          sal.drawAt(w, t);
          sal.root.updateMatrixWorld(true);
          if (t >= raise.until) skin.check(w);
          hand.getWorldPosition(P); fore.getWorldPosition(E);
          if (drawnBefore) steps.push({ t, wrist: P.distanceTo(lastP) * 1000, elbow: E.distanceTo(lastE) * 1000 });
          lastP.copy(P); lastE.copy(E); drawnBefore = true;
        }
        expect(raise, "a raise of his that follows his top up").not.toBeNull();
        const r = raise!;
        console.log("TURNBOX", c.tier, c.seed, args[0], c.after, JSON.stringify(skin.result));
        expect(skin.result.vertices).toBeGreaterThan(0);
        expect(skin.result.frames).toBeGreaterThanOrEqual(BEFORES_STEPS * k);
        expect(skin.result.boxes).toBeGreaterThan(skin.result.frames);
        expect.soft(skin.result.mm, "penetration of standing stack (mm), same limit as body-wholestep").toBeLessThanOrEqual(2);
        expect(began, `the turn begins on the step it was asked for, ${ask}`).toBe(ask);
        const read = steps.filter((x) => x.t >= ask && x.t < ask + BEFORES_STEPS * k);
        expect(read.length, "ticks read from the step the turn begins").toBe(BEFORES_STEPS * k);
        const wrist = read.reduce((a, x) => (x.wrist > a.wrist ? x : a));
        const elbow = read.reduce((a, x) => (x.elbow > a.elbow ? x : a));
        console.log(`TURNEND ${c.tier} seed ${c.seed} raise ${r.since}..${r.until}, turn asked +${c.after}, begun ${began}: from it for ${BEFORES_STEPS} steps the right wrist's longest step ${wrist.wrist.toFixed(1)} mm (tick ${wrist.t}), the right elbow's ${elbow.elbow.toFixed(1)} mm (tick ${elbow.t}); by step, wrist/elbow: ${read.filter((x) => (x.t - ask) % k === 0).map((x) => `${x.wrist.toFixed(1)}/${x.elbow.toFixed(1)}`).join(" ")}`);
        expect.soft(elbow.elbow, `his right elbow's longest step from the turn's first step, mm (tick ${elbow.t})`).toBeLessThanOrEqual(BAR_MM);
        expect.soft(wrist.wrist, `his right wrist's longest step from the turn's first step, mm (tick ${wrist.t})`).toBeLessThanOrEqual(BAR_MM);
        // The payment itself is what it was: let go inside the raise as named, never cut before its let go.
        expect(paid.size, "the stacks he pays in that raise").toBeGreaterThan(0);
        for (const [id, x] of paid) {
          console.log(`TURNEND ${c.tier} seed ${c.seed} ${id}: touch +${x.touch - r.since} let go +${x.letGo - r.since}; cut before its let go at ${JSON.stringify(x.cuts)}`);
          expect.soft(x.letGo, `${id}: his hand lets it go inside his raise (${r.since}..${r.until}), let go ${x.letGo}`).toBeLessThan(r.until);
          expect.soft(x.cuts, `${id}: the table says his move was cut before its let go at`).toEqual([]);
        }
        // The money: none made, none lost (read where tests/men.salraiserun.test.ts reads it, 222 ticks after the raise began).
        while (w.tick < r.since + 222 && !w.game.over) night.engine.step(1);
        const count: Record<string, number> = {};
        for (const o of w.things.list as Thing[]) if (o.kind === "stack") { const key = `${o.owner ?? "none"}/${o.where}`; count[key] = (count[key] ?? 0) + 1; }
        console.log(`TURNEND ${c.tier} seed ${c.seed} at ${w.tick}: pot ${view().potStacks}, Sal ${view().seats.Sal!.stacks}; stacks: ${Object.entries(count).map(([key, n]) => `${key} ${n}`).join(", ")}`);
        const stacksOf = (who: string | null, where: string): number => (w.things.list as Thing[]).filter((o) => o.kind === "stack" && (o.owner ?? null) === who && o.where === where).length;
        expect(stacksOf(null, "air"), "no stack of the pot still in the air").toBe(0);
        expect(stacksOf(null, "table"), "the pot's stacks on the table are the game's pot").toBe(view().potStacks);
        expect(stacksOf("Sal", "table"), "Sal's stacks on the table are the game's count of his money").toBe(view().seats.Sal!.stacks);
      } finally { off(); }
    }, 600_000);
  }
});
