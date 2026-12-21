import { it, expect } from "vitest";
import { Quaternion, type Object3D } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { TAKE_ACTION } from "../../src/scenes/sal/built/fine";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { samplesOf, verifyProxy } from "../B15079/proxy";

// Same purchases, pending moves, throw and quiet night as men.salanswercut.
// Measure the missing interval before that test draws the end of the take.
const cases = [[1746, 1982], [1794, 2082]] as const;
const answer = "use.ball.hit.sal";
const degrees = (x: Quaternion, y: Quaternion) => +(x.angleTo(y) * 180 / Math.PI).toFixed(4);
const orientation = (b: Object3D) => b.getWorldQuaternion(new Quaternion()).normalize();
for (const tier of ["rough", "film"] as const) it.each(cases)(tier + " lighter press %i: hit during payment", async (press, hit) => {
  await readTheList();
  const run = async (thrown: boolean) => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const sample = samplesOf(man);
    const off = registerSalHandSteps(man, config);
    const night = startNight({ preset: "night.later", seed: 1987 });
    const { engine } = night, w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    const before = new Set(w.things.list.map(t => t.id));
    let wait = 0, takes = 0, since = -1, until = -1, asked = -1, n = 0;
    let id: string | undefined;
    night.setSource({ name: "scripted", at(tick, world) {
      const input = hands.at(tick, world);
      if (n === 30) input.presses.push("shop.buy:ball");
      if (n++ === press) input.presses.push("shop.buy:lighter");
      const p = world.game.pending;
      if (wait <= 0 && p?.actor === "You") {
        input.presses.push(p.what === "draw" ? 'move:{"do":"knock"}' : p.what === "ante" ?
          'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
        wait = 60;
      }
      wait--;
      return input;
    } });
    const pose = (clear: boolean, input = w) => {
      const s = w.men.Sal;
      const frame = clear ? { ...w, men: { ...w.men, Sal: { ...s, startledAt: null } } } : input;
      const { face } = man.drawAt(frame, w.tick);
      man.root.updateMatrixWorld(true);
      return { proxy: sample(frame, !clear && input === w), head: orientation(man.body.head), chest: orientation(man.root.getObjectByName("chest")!),
        holds: JSON.stringify([man.body.holds.L.matrixWorld.elements, man.body.holds.R.matrixWorld.elements]),
        eyes: JSON.stringify(face.eyes), face: JSON.stringify([face.shapes, face.breath]) };
    };
    const rows: { tick: number; pose: ReturnType<typeof pose>; control: ReturnType<typeof pose>; state: string }[] = [];
    const contacts: number[] = [], answers = new Set<number>(), receipts: string[] = [];
    let last = -1;
    const negatives: number[] = [];
    try {
      while (w.tick < 2700) {
        const tick = w.tick;
        engine.step(1);
        const s = w.men.Sal;
        if (s.action === TAKE_ACTION && s.actionSince !== last) {
          last = s.actionSince;
          if (++takes === 2) { since = last; until = s.actionUntil; }
        }
        if (s.action === "answer" && s.args[0] === answer) answers.add(s.actionSince);
        if (!id) id = w.things.list.find(t => !before.has(t.id) && t.kind === "ball" && t.asleep)?.id;
        else if (thrown && since >= 0 && asked < 0 && tick >= since + 58) {
          const eyes = tablePort.layout(w).menEyes.Sal;
          hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
          asked = tick;
        }
        if (w.things.happened.some(h => h.id === id && h.what === "hit" && h.on === "Sal")) contacts.push(tick);
        for (const e of w.game.happenings) if (e.kind === "thing_done") receipts.push(e.name + "@" + e.tick);
        if (w.tick >= hit - 1 && w.tick <= hit + 20) {
          expect(s.action).toBe(TAKE_ACTION);
          const v = w.game.view!;
          const state = JSON.stringify([s.actionSince, s.actionUntil, v.stage, v.potStacks, v.betStacks,
            Object.values(v.seats).map(x => [x.dollars, x.cards, x.putInThisHandStacks]),
            w.things.list.filter(t => ["card", "stack", "roll", "bill"].includes(t.kind)).map(t => [t.id, t.p, t.q, t.heldBy])]);
          rows.push({ tick: w.tick, control: pose(true), pose: pose(false), state });
          if (thrown && w.tick === hit + 6) {
            // Negative draw-only counterfactuals of the exact peak frame.
            const control = rows.at(-1)!.control.head;
            const caught = { ...w.things, list: w.things.list.map(t => t.id === id ? { ...t, where: "man" as const } : t) };
            const noAnswer = { ...w.men, Sal: { ...s, inbox: [], queue: [] } };
            negatives.push(degrees(control, pose(false, { ...w, things: caught }).head),
              degrees(control, pose(false, { ...w, men: noAnswer }).head));
          }
        }
      }
      return { rows, summary: { contacts, answers: [...answers], receipts, since, until, negatives } };
    } finally { off(); man.dispose(); }
  };
  const a = await run(true), b = await run(false);
  const delta = a.rows.map(({ tick, pose: p, control: c, state }, i) => {
    const q = b.rows[i]!;
    return { offset: tick - hit, head: degrees(p.head, q.pose.head), recoil: degrees(p.head, c.head),
      quiet: degrees(q.pose.head, q.control.head), chest: degrees(p.chest, q.pose.chest),
      holds: p.holds === q.pose.holds && p.holds === c.holds, eyes: p.eyes === q.pose.eyes && p.eyes === c.eyes,
      faceIsolated: p.face === c.face, poker: state === q.state };
  });
  console.log(JSON.stringify({ tier, press, hit, ball: a.summary, quiet: b.summary, delta }));
  expect(a.summary.contacts).toEqual([hit]);
  verifyProxy(tier, hit, a.rows.map(r => ({ tick: r.tick, on: r.pose.proxy, off: r.control.proxy })));
  expect(a.summary.negatives).toEqual([0, 0]);
  expect(b.summary.contacts).toEqual([]);
  expect(a.summary.answers).toEqual([a.summary.until]);
  expect(b.summary.answers).toEqual([]);
  expect(a.summary.receipts.filter(r => !r.startsWith(answer + "@"))).toEqual(b.summary.receipts);
  expect(b.summary.receipts.some(r => r.startsWith("buy.lighter@"))).toBe(true);
  expect(delta).toHaveLength(22);
  expect(delta.every(d => d.holds && d.eyes && d.faceIsolated && d.poker && !d.chest && !d.quiet)).toBe(true);
  expect(delta.filter(d => d.offset <= 0 || d.offset >= 20).every(d => !d.recoil)).toBe(true);
  expect(delta.find(d => d.head > 1 && d.recoil > 1)?.offset).toBe(4 - hit % 4);
  expect(delta.filter(d => d.recoil > 0).map(d => d.offset)).toEqual(Array.from({ length: 16 }, (_, i) => 4 - hit % 4 + i));
}, 120000);
