import { expect, it } from "vitest";
import { Quaternion, type Object3D } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { MEN_SOLIDS } from "../../src/scenes/table/things";
import { seatSal } from "../../src/scenes/sal/built/man";
import { noteDealHeadHit } from "../../src/scenes/sal/built/recoil";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { readTheList } from "../../src/sound/testing/listread";
import { stroke } from "../B15085/stroke";
import { samplesOf, verifyProxy } from "../B15079/proxy";

const head = "use.ball.head.sal", body = "use.ball.hit.sal";
const orient = (b: Object3D) => b.getWorldQuaternion(new Quaternion()).normalize();
const degrees = (a: Quaternion, b: Quaternion) => +(a.angleTo(b) * 180 / Math.PI).toFixed(4);
const keysFor: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };

// B15070 ante (a real body hit) and one puppet step later than the
// B15085 before_draw pickup. No changes to either pre-existing fixture.
for (const tier of ["rough", "film"] as const) it.each([
  [997, body, 1240], [1303, head, 1680],
] as const)(tier + " paid ball pickup %i: accepted receipt vs no receipt", async (take, event, answer) => {
  await readTheList();
  const man = await joinFromDisk(tier, { stepped: false });
  seatSal(man, config);
  const sample = samplesOf(man);
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, keys = pokerKeys();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let swing: ReturnType<typeof stroke> | undefined, start = -1, asked = -1, hit = -1;
  const contacts: number[] = [], receipts: string[] = [], answers = new Set<number>();
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (tick === 292) input.presses.push("shop.buy:ball");
    swing?.feed(input.hands.left, tick - start);
    const { pending, stepNumber } = world.game;
    if (((tick >= 997 && tick < take) || hit >= 0) && pending?.actor === "You" && stepNumber !== asked) {
      const key = [...(keysFor[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });
  const pose = (cue?: number) => {
    const s = w.men.Sal;
    const copy: typeof s = { ...s, replies: { seen: cue === undefined ? {} : { [head]: cue }, waiting: [] } };
    const frame = cue === undefined ? w : { ...w, men: { ...w.men, Sal: copy } };
    const shown = man.drawAt(frame, w.tick);
    man.root.updateMatrixWorld(true);
    return { proxy: sample(frame, frame === w), q: orient(man.body.head),
      rest: JSON.stringify([shown.face.shapes, shown.face.eyes, shown.face.breath, s.lineId, s.lineSince,
        man.body.holds.L.matrixWorld.elements, man.body.holds.R.matrixWorld.elements,
        man.root.getObjectByName("chest")!.matrixWorld.elements]) };
  };
  const rows: { tick: number; on: ReturnType<typeof pose>; off: ReturnType<typeof pose> }[] = [];
  try {
    while (w.tick < answer + 12) {
      const tick = w.tick, ball = w.things.list.find(t => t.kind === "ball");
      if (tick === take) hands.add([{ do: "take", hand: "left", thing: ball!.id }, { do: "wait", seconds: .4 }]);
      if (tick > take && !swing && hands.idle()) {
        expect(w.hands.left.holds).toBe(ball!.id);
        start = tick;
        swing = stroke("left", w.hands.left.wrist, ball!.p, MEN_SOLIDS.find(m => m.name === "Sal")!);
      }
      engine.step(1);
      const s = w.men.Sal;
      if (w.things.happened.some(h => h.what === "hit" && h.id === ball?.id && h.on === "Sal")) {
        contacts.push(tick);
        hit = tick;
      }
      if (s.action === "answer" && s.args.includes(event)) answers.add(s.actionSince);
      for (const e of w.game.happenings) if (e.kind === "thing_done" && e.name.startsWith("use.ball.")) {
        receipts.push(e.name + "@" + e.tick);
        // Same real strike, no accepted event or wrong subtype: neither may arm the cue.
        for (const happenings of [[], [{ ...e, name: body }], [{ ...e, happenedTick: hit - 1 }]]) {
          const sal = { ...s, action: "deal", replies: undefined };
          noteDealHeadHit({ ...w, men: { ...w.men, Sal: sal }, game: { ...w.game, happenings } });
          expect(sal.replies).toBeUndefined();
        }
      }
      if (hit >= 0 && w.tick <= hit + 20) rows.push({ tick: w.tick, off: pose(hit - 1), on: pose() });
    }
    const delta = rows.map(r => ({ tick: r.tick, angle: degrees(r.on.q, r.off.q), isolated: r.on.rest === r.off.rest }));
    console.log(JSON.stringify({ tier, take, event, hit, contacts, receipts, answers: [...answers], delta }));
    expect(contacts).toEqual([hit]);
    expect(receipts).toEqual([event + "@" + (hit + 1)]);
    expect([...answers]).toEqual([answer]);
    expect(delta.every(d => d.isolated)).toBe(true);
    expect(delta.filter(d => d.angle > 1).map(d => d.tick)).toEqual(event === head ?
      Array.from({ length: 16 }, (_, i) => hit + 4 - hit % 4 + i) : []);
    verifyProxy(tier, hit, rows.map(r => ({ tick: r.tick, on: r.on.proxy, off: r.off.proxy })));
  } finally { man.dispose(); }
}, 120000);
