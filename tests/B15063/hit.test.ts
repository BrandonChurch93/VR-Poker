import { expect, it } from "vitest";
import { Quaternion, type Object3D } from "three";
import { writeFileSync } from "node:fs";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { readTheList } from "../../src/sound/testing/listread";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { seatSal } from "../../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { samplesOf, verifyProxy } from "../B15079/proxy";

// B15059 paid dice input path, same swing start, one change: aim at Sal or empty felt.
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const cases = [
  ["deal", 1191, 1332, 1716],
  ["before_draw", 1333, 1474, 1716],
  ["draw", 2439, 2580, 2584],
  ["showdown", 4089, 4230, 4284],
] as const;

for (const tier of ["rough", "film"] as const) it.each(cases)(tier + " %s: paid thrown pair, physical hit vs miss", async (stage, take, hit, answer) => {
  await readTheList();
  const run = async (aimAtSal: boolean) => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const sample = samplesOf(man);
    const off = registerSalHandSteps(man, config);
    const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, keys = pokerKeys();
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    const aim = tablePort.layout(w).menEyes.Sal;
    let bought = false, asked = -1, released = -1, response = -1;
    const contacts: number[] = [];
    night.setSource({ name: "scripted", at(tick, world) {
      const input = hands.at(tick, world);
      const { view, pending, stepNumber } = world.game;
      if (!view || !pending || view.handNumber !== 1 || pending.actor !== "You") return input;
      if (!bought && pending.what === "ante") {
        bought = true;
        input.presses.push("shop.buy:dice");
      } else if (tick >= 996 && asked !== stepNumber && (view.stage !== stage || (tick >= take && hands.idle()))) {
        const press = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
        if (press) { input.presses.push(press); asked = stepNumber; }
      }
      return input;
    } });
    const orient = (b: Object3D) => b.getWorldQuaternion(new Quaternion()).normalize();
    const pose = (control = false) => {
      const s = w.men.Sal;
      const frame = control ? { ...w, men: { ...w.men, Sal: { ...s, startledAt: null } } } : w;
      const { face } = man.drawAt(frame, w.tick);
      man.root.updateMatrixWorld(true);
      const v = w.game.view!;
      return { proxy: sample(frame, !control), tick: w.tick, action: s.action, since: s.actionSince, startled: s.startledAt,
        face: face.shapes, eyes: face.eyes, breath: face.breath, blink: [face.shapes.eyeBlinkLeft, face.shapes.eyeBlinkRight],
        head: orient(man.body.head), chest: orient(man.root.getObjectByName("chest")!),
        holds: [man.body.holds.L, man.body.holds.R].map(h => h.matrixWorld.toArray()),
        poker: JSON.stringify([v.handNumber, v.stage, v.potStacks, v.betStacks, v.round,
          Object.values(v.seats).map(s => [s.dollars, s.cards, s.putInThisHandStacks, s.folded])]),
        temper: s.temper, brow: face.shapes.browDownLeft,
        things: JSON.stringify(w.things.list.filter(t => ["card", "stack", "roll", "bill"].includes(t.kind)).map(t => [t.id, t.p, t.q, t.heldBy])) };
    };
    const frames: ReturnType<typeof pose>[] = [];
    const controls: typeof frames = [];
    try {
      while (w.tick <= answer + 4) {
        const tick = w.tick;
        if (tick === take) {
          const dice = w.things.list.filter(t => t.kind === "die" && t.data.bought === w.shop.bought[0]!.uid);
          expect(dice).toHaveLength(2);
          hands.add([{ do: "take", hand: "left", thing: dice[0]!.id },
            { do: "toss", hand: "left", toward: aimAtSal ? [aim[0], aim[2]] : [0, 0] }, { do: "rest", hand: "left" }]);
        }
        engine.step(1);
        if (w.hands.more.left.letGoAt === tick && tick >= take) released = tick;
        if (w.things.happened.some(e => e.what === "hit" && e.on === "Sal")) contacts.push(tick);
        if (w.tick >= hit - 3 && w.tick <= hit + 32) {
          if (aimAtSal) controls.push(pose(true));
          frames.push(pose());
          if (process.env.B15063_SNAPSHOT && tier === "rough" && stage === "before_draw" && w.tick === 1480)
            writeFileSync("out/work/b15063/" + (aimAtSal ? "hit" : "miss") + ".json", JSON.stringify(w));
        }
        if (response < 0 && w.men.Sal.args.includes("hands.throw.sal")) response = w.men.Sal.actionSince;
      }
      return { frames, contacts, released, response, controls };
    } finally { off(); man.dispose(); }
  };
  const a = await run(true), b = await run(false);
  const delta = a.frames.map((f, i) => {
    const g = b.frames[i]!;
    const c = a.controls[i]!;
    const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
    const maxShape = (other: typeof f) => Math.max(...Object.keys(f.face).map(k => Math.abs(f.face[k]! - other.face[k]!)));
    const degrees = (x: Quaternion, y: Quaternion) => +(x.angleTo(y) * 180 / Math.PI).toFixed(4);
    return { offset: f.tick - hit, action: f.action, head: degrees(f.head, g.head), chest: degrees(f.chest, g.chest),
      poker: f.poker === g.poker, things: f.things === g.things, holds: same(f.holds, g.holds),
      actionMatched: f.action === g.action && f.since === g.since, blinkMatched: same(f.blink, g.blink),
      eyesMatched: same(f.eyes, g.eyes), scowl: [f.brow, g.brow], temper: [f.temper, g.temper],
      recoil: degrees(f.head, c.head), isolated: same(f.holds, c.holds) && same(f.eyes, c.eyes) &&
        same(f.breath, c.breath) && maxShape(c) === 0 && degrees(f.chest, c.chest) === 0 };
  });
  console.log(JSON.stringify({ tier, stage, hit, contacts: [a.contacts, b.contacts], releases: [a.released, b.released],
    answers: [a.response, b.response], delta: delta.filter(d => [-1, 1, 2, 4, 6, 8, 16, 20, 24].includes(d.offset)) }));
  expect(a.contacts).toContain(hit);
  expect(a.contacts).toEqual([hit]);
  verifyProxy(tier, hit, a.frames.map((f, i) => ({ tick: f.tick, on: f.proxy, off: a.controls[i]!.proxy })));
  expect(b.contacts).toEqual([]);
  expect(b.released).toBeGreaterThan(take);
  expect([a.response, b.response]).toEqual([answer, -1]);
  expect(delta.every(d => d.isolated)).toBe(true);
  if (stage === "draw") {
    expect(delta.every(d => d.recoil === 0)).toBe(true); // Immediate named answer: no second start.
    return;
  }
  const early = delta.filter(d => d.offset <= 8);
  expect(early.every(d => d.poker && d.holds && d.actionMatched && d.things)).toBe(true);
  expect(early.every(d => d.chest < .01 && d.eyesMatched && d.blinkMatched)).toBe(true);
  expect(delta.filter(d => d.offset <= 0 || d.offset >= 20).every(d => d.recoil === 0)).toBe(true);
  expect(early.find(d => d.head > 1 && d.recoil > 1)?.offset).toBe(4 - hit % 4);
}, 120000);
