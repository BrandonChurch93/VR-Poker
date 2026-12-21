// B15070 paid stroke unchanged. Aim short for the comparison, with the same
// grip, release step and open follow-through. Read positions, never set them.
import { expect, it } from "vitest";
import { Quaternion, Triangle, Vector3, type Object3D } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { MEN_SOLIDS } from "../../src/scenes/table/things";
import { KINDS } from "../../src/scenes/table/kinds";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import steps from "../../src/scenes/sal/built/headsteps.json";
import { BALL_ON_HEAD_M } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";
import { stroke } from "./stroke";

const radius = KINDS.ball.size[0] / 2;
const keysFor: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const target = MEN_SOLIDS.find(m => m.name === "Sal")!;
const orient = (b: Object3D) => b.getWorldQuaternion(new Quaternion()).normalize();
const deg = (a: Quaternion, b: Quaternion) => a.angleTo(b) * 180 / Math.PI;
const v = (a: number[]) => new Vector3().fromArray(a);
const event = "use.ball.head.sal";
// Surface distance to the deformed first head skin, including its skirt;
// not the buffered shop volume, not a swept continuous collision test.
function gap(man: BuiltSal, at: Vector3) {
  const mesh = man.head.skins[0]!.mesh, g = mesh.geometry;
  const vertices = Array.from({ length: g.attributes.position!.count }, (_, i) =>
    mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld));
  const get = (i: number) => vertices[g.index ? g.index.getX(i) : i]!;
  const tri = new Triangle(), closest = new Vector3();
  let min = Infinity;
  for (let i = 0; i < (g.index?.count ?? vertices.length); i += 3) {
    tri.set(get(i), get(i + 1), get(i + 2)).closestPointToPoint(at, closest);
    const d = closest.distanceTo(at);
    if (d < min) min = d;
  }
  return (min - radius) * 1000;
}

for (const tier of ["rough", "film"] as const) it.each([
  ["deal", 1093, 1298], ["before_draw", 1299, 1504],
] as const)(tier + " %s occupied ball head rule", async (phase, take, hit) => {
  await readTheList();
  const run = async (aim: boolean) => {
    const man = await joinFromDisk(tier, { stepped: false });
    seatSal(man, config);
    const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, keys = pokerKeys();
    const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
    let swing: ReturnType<typeof stroke> | undefined, started = -1, asked = -1, release = -1;
    night.setSource({ name: hands.name, at(tick, world) {
      const input = hands.at(tick, world);
      if (tick === 292) input.presses.push("shop.buy:ball");
      swing?.feed(input.hands.left, tick - started);
      const { pending, stepNumber } = world.game;
      if (((tick >= 997 && tick < take) || tick > hit) && pending?.actor === "You" && stepNumber !== asked) {
        const key = [...(keysFor[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
        if (key) { input.presses.push(key); asked = stepNumber; }
      }
      return input;
    } });
    const pose = () => {
      const s = w.men.Sal, slice = s.headDrawn!, view = w.game.view!;
      const { face } = man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      const head = orient(man.body.head), p = v(steps.middleOwn).applyMatrix4(man.body.head.matrixWorld);
      const q = new Quaternion().fromArray(slice.q).normalize();
      const ball = w.things.list.find(t => t.kind === "ball")!;
      const at = v(ball.p);
      const levels = (origin: Vector3, turn: Quaternion) => {
        const local = at.clone().sub(origin).applyQuaternion(turn.clone().invert()).toArray();
        return [0, BALL_ON_HEAD_M].map(pad => Math.hypot(...local.map((x,i) => x / (slice.halfM[i]! + radius + pad))));
      };
      const geometry = aim && Math.abs(w.tick - hit) <= 3 ? {
        tick: w.tick, at: ball.p.slice(), proxy: levels(v(slice.p), q), drawn: levels(p, head),
        centerMM: p.distanceTo(v(slice.p)) * 1000, angleDeg: deg(head, q), skinGapMM: gap(man, at),
        postGapMM: (Math.hypot(at.x - target.x, at.z - target.z) - target.r - radius) * 1000,
      } : undefined;
      return { tick: w.tick, action: s.action, head, p, chest: orient(man.root.getObjectByName("chest")!), geometry,
        holds: JSON.stringify([man.body.holds.L.matrixWorld.elements, man.body.holds.R.matrixWorld.elements]),
        eyes: JSON.stringify(face.eyes), blink: [face.shapes.eyeBlinkLeft, face.shapes.eyeBlinkRight], brow: face.shapes.browDownLeft,
        temper: s.temper, startled: s.startledAt,
        state: JSON.stringify([s.actionSince, s.actionUntil, view.stage, view.potStacks, view.betStacks,
          Object.values(view.seats).map(x => [x.dollars, x.cards, x.putInThisHandStacks]),
          w.things.list.filter(t => ["card", "stack", "roll", "bill"].includes(t.kind)).map(t => [t.id, t.p, t.q, t.heldBy])]) };
    };
    const contacts: { tick: number; at: number[]; on?: string }[] = [], answers = new Set<number>();
    const rows: ReturnType<typeof pose>[] = [], receipts: string[] = [];
    try {
      while (w.tick <= 1730) {
        const tick = w.tick, ball = w.things.list.find(t => t.kind === "ball");
        if (tick === take) hands.add([{ do: "take", hand: "left", thing: ball!.id }, { do: "wait", seconds: .4 }]);
        if (tick > take && !swing && hands.idle()) {
          expect(w.hands.left.holds).toBe(ball!.id);
          started = tick;
          swing = stroke("left", w.hands.left.wrist, ball!.p, aim ? target : { x: 0, z: 0, r: .02 });
        }
        engine.step(1);
        const s = w.men.Sal;
        if (s.action === "answer" && s.args.includes(event)) answers.add(s.actionSince);
        if (tick > take && w.hands.more.left.letGoAt === tick && w.hands.more.left.lastHeld === ball?.id) release = tick;
        for (const h of w.things.happened) if (h.what === "hit" && h.id === ball?.id && MEN_SOLIDS.some(m => m.name === h.on))
          contacts.push({ tick, at: [...h.at], on: h.on });
        for (const e of w.game.happenings) if (e.kind === "thing_done" && e.name.startsWith("use.ball."))
          receipts.push(e.name + "@" + e.tick);
        if (w.tick >= hit - 3 && w.tick <= hit + 20) rows.push(pose());
      }
      return { rows, report: { started, release, contacts, receipts, answers: [...answers] } };
    } finally { man.dispose(); }
  };
  const a = await run(true), b = await run(false);
  const delta = a.rows.map((f,i) => {
    const g = b.rows[i]!;
    return { offset: f.tick - hit, action: f.action, head: deg(f.head, g.head), centerMM: f.p.distanceTo(g.p) * 1000,
      chest: deg(f.chest, g.chest), holds: f.holds === g.holds, eyes: f.eyes === g.eyes,
      blink: [f.blink, g.blink], brow: [f.brow, g.brow], temper: [f.temper, g.temper], startled: f.startled,
      state: f.state === g.state && f.action === g.action };
  });
  console.log(JSON.stringify({ tier, phase, hit, thrown: a.report, miss: b.report, radius, pad: BALL_ON_HEAD_M,
    geometry: a.rows.flatMap(r => r.geometry ? [r.geometry] : []), delta }));
  expect(a.report.contacts.map(h => h.tick)).toEqual([hit]);
  expect(a.report.receipts).toEqual([event + "@" + (hit + 1)]);
  expect(a.report.answers).toEqual([1680]);
  expect(b.report.contacts).toEqual([]);
  expect(b.report.release).toBe(a.report.release);
}, 120000);
