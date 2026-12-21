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

// B15059 paid dice input path, same swing start, one change: aim at Sal or empty felt.
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const cases = [
  ["deal", 1191, 1332, 1716],
  ["before_draw", 1333, 1474, 1716],
  ["showdown", 4089, 4230, 4284],
] as const;

it.each(cases)("%s: paid thrown pair, physical hit vs miss", async (stage, take, hit, answer) => {
  await readTheList();
  const run = async (aimAtSal: boolean) => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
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
      return { tick: w.tick, action: s.action, since: s.actionSince, startled: s.startledAt,
        face: face.shapes, eyes: face.eyes, blink: [face.shapes.eyeBlinkLeft, face.shapes.eyeBlinkRight],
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
          if (process.env.B15063_SNAPSHOT && stage === "before_draw" && w.tick === 1480)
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
    return [f.tick - hit, f.action, f.startled, +(f.head.angleTo(g.head) * 180 / Math.PI).toFixed(4),
      +(f.chest.angleTo(g.chest) * 180 / Math.PI).toFixed(4), f.poker === g.poker,
      same(f.holds, g.holds), f.action === g.action && f.since === g.since, f.things === g.things,
      +(f.head.angleTo(c.head) * 180 / Math.PI).toFixed(4), same(f.holds, c.holds), same(f.eyes, c.eyes),
      maxShape(c), f.blink, g.blink, maxShape(g), same(f.eyes, g.eyes), [f.temper, g.temper], [f.brow, g.brow]] as const;
  });
  console.log(JSON.stringify({ stage, hit, contacts: [a.contacts, b.contacts], releases: [a.released, b.released],
    answers: [a.response, b.response], delta }));
  expect(a.contacts).toContain(hit);
  expect(b.contacts).toEqual([]);
  expect(b.released).toBeGreaterThan(take);
  expect([a.response, b.response]).toEqual([answer, -1]);
  expect(delta.every(d => d[10] && d[11] && d[12] === 0)).toBe(true);
  expect(delta.filter(d => d[0] <= 8).every(d => d[5] && d[6] && d[7] && d[8])).toBe(true);
  expect(delta.filter(d => d[0] <= 8).every(d => d[4] < .01 && d[16] && JSON.stringify(d[13]) === JSON.stringify(d[14]))).toBe(true);
  expect(delta.filter(d => d[0] <= 0 || d[0] >= 24).every(d => d[9] === 0)).toBe(true);
  expect(delta.some(d => d[0] > 0 && d[0] <= 4 && d[3] > 1 && d[9] > 1)).toBe(true);
}, 120000);
