import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Inputs, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { qAxis, qMul, rot, add, len, sub, toLocal, toRoom } from "../src/hands/math";
import { watchPose } from "../src/hands/poses";
import { KINDS } from "../src/scenes/table/kinds";
import { capPxFor, handNameSize, handNameCard } from "../src/ui/cards";
import { capMetresFor, eyesView, inside, overlaps, rectOfPlacement, viewRect } from "../src/ui/placer";
import { PRESS_HELP, captionsForView, handNamePlate, playerCardsBox, system } from "../src/ui/system";

// Rounded from the two desktop poses at a seed-1987 draw. E2 is a real caption.
const raised: Vec3[] = [
  [0.205, 0.994, 0.487],
  [0.226, 1.005, 0.481],
  [0.25, 1.012, 0.481],
  [0.274, 1.013, 0.488],
  [0.295, 1.01, 0.5],
];
const row = (i: number): Vec3 => [(i - 2) * 0.074, 0.74015, 0.418];
// After actually trading two or three cards, putting down the short fan and
// gathering the five. Poses are in fan order, not shuffled deck-id order.
const gathered: [Vec3, Quat][] = [
  [[0.205176, 0.993969, 0.487088], [0.274448, 0.271306, 0.192727, 0.902179]],
  [[0.226385, 1.004924, 0.480963], [0.302376, 0.119436, 0.145031, 0.934489]],
  [[0.250112, 1.011585, 0.481221], [0.322091, -0.035678, 0.093395, 0.941415]],
  [[0.273782, 1.013284, 0.487873], [0.333057, -0.189823, 0.039223, 0.922769]],
  [[0.294827, 1.009888, 0.500239], [0.334976, -0.338811, -0.016015, 0.879057]],
];
const setup = (yaw = 0, xr = false) => {
  const w = emptyWorld(config, 1987);
  const ctx: Ctx = { config, random: createRandom(1987), clock: clockNumbers() };
  system.init(w, ctx);
  w.game.started = true;
  w.game.view = { nightOver: false, seats: { You: { handName: "ten high" } } } as unknown as World["game"]["view"];
  const head: Inputs["head"] = { p: [0, 1.2, 0.9], q: qMul(qAxis([0, 1, 0], yaw), [-0.0880416, 0, 0, 0.9961168]) };
  const field = xr ? { fovXDegrees: 94, fovYDegrees: 90, minDepthM: 0.167628 } : undefined;
  w.hands.head = head;
  w.hands.left.wrist = watchPose(config, head.p);
  w.hands.more.watch.up = true;
  w.hands.right.holds = "fan.You";
  w.things.list = raised.map((p, i): Thing => ({
    id: "card." + i,
    kind: "card",
    owner: "You",
    where: "hand",
    heldBy: "right",
    p: [...p],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: false,
    data: { seat: "You", spot: "fan", slot: i },
  }));
  const advance = (tick: number, toggle = false) => {
    const input = stillInputs(tick, config);
    input.head = head;
    if (field) input.headsetField = field;
    w.tick = tick;
    w.hands.presses = toggle ? [PRESS_HELP] : [];
    system.step(w, input, tick, ctx);
  };
  advance(4881, true);
  return { w, advance, view: eyesView(head, config, field) };
};

for (const side of ["left", "right"] as const) for (const xr of [false, true]) {
  it(`keeps the whole rank under the tilted ${side} fan on upward, downward and sideways glances (${xr ? "both eyes" : "desktop"})`, () => {
    const { w } = setup(0, xr);
    const mirror = side === "left" ? -1 : 1;
    w.hands.right.holds = null;
    w.hands[side].holds = "fan.You";
    for (const [i, card] of w.things.list.entries()) {
      const [p, q] = gathered[i];
      card.p = [mirror * p[0], p[1], p[2]];
      card.q = [q[0], mirror * q[1], mirror * q[2], q[3]];
      card.heldBy = side;
    }
    const [width, thickness, height] = KINDS.card.size;
    const home = w.hands.head.q;
    for (const [pitch, yaw] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) {
      const tilt = qAxis([1, 0, 0], pitch * Math.PI / 180);
      const look = qAxis([0, 1, 0], yaw * Math.PI / 180);
      w.hands.head.q = qMul(home, qMul(look, tilt));
      const v = eyesView(w.hands.head, config, w.ui.handField);
      const frame = viewRect(v);
      let bottom = Infinity;
      for (const t of w.things.list) {
        for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
          const point = toRoom(t, [a * width / 2, b * thickness / 2, c * height / 2]);
          const [, y, z] = toLocal(w.hands.head, point);
          bottom = Math.min(bottom, -y / z);
        }
      }
      for (const name of ["pair of tens", "two pair, queens and sevens", "full house, queens over sevens", "straight flush, queen high"]) {
        w.ui.handName = name;
        const plate = handNamePlate(w, config)!;
        expect(plate, name).not.toBeNull();
        // A lateral eye offset changes x but leaves the projected bottom
        // of the cards unchanged. Project the same plate for both eyes.
        for (const offset of xr ? [-0.035, 0, 0.035] : [0]) {
          const eye = { ...v, eye: add(v.eye, rot(v.q, [offset, 0, 0])) };
          const r = rectOfPlacement(eye, plate)!;
          expect(inside(r, frame, 0.01)).toBe(true);
          expect(r.y1).toBeLessThan(bottom - 0.01);
          if (!xr) {
            expect(r.x0).toBeGreaterThan(-frame.y1);
            expect(r.x1).toBeLessThan(frame.y1);
          }
        }
        if (!xr && pitch === 5 && name.length > 18) expect(plate.singleLine).toBe(true);
        for (const tier of ["rough", "film"] as const) {
          const size = handNameSize(name, capPxFor(tier), plate.singleLine);
          const cap = capMetresFor(size.widthCaps, size.heightCaps, len(sub(plate.p, v.eye)), config.captions.textHeightDegrees);
          expect(plate.heightM / size.heightCaps).toBeGreaterThanOrEqual(cap - 1e-8);
        }
      }
    }
  });
}

it("uses the measured layout in both textures, and leaves refusals wrapped", () => {
  const name = "full house, queens over sevens";
  for (const tier of ["rough", "film"] as const) {
    const cap = capPxFor(tier);
    const flat = handNameCard(name, cap, false, true);
    const wrapped = handNameCard(name, cap);
    expect(flat).toMatchObject(handNameSize(name, cap, true));
    expect(wrapped).toMatchObject(handNameSize(name, cap));
    expect(flat.heightCaps).toBeLessThan(wrapped.heightCaps);
    expect(flat.widthCaps).toBeGreaterThan(wrapped.widthCaps);
  }
});

it("anchors to the raised fan, not a card across the table, and retains the all-card obstacle", () => {
  const { w, advance } = setup();
  const five = handNamePlate(w, config)!;
  expect(five).not.toBeNull();
  const other = w.things.list.shift()!;
  const four = handNamePlate(w, config)!;
  expect(four).not.toEqual(five);
  w.things.list.push(other);
  other.data.spot = "loose";
  other.heldBy = "left";
  other.p = [-0.1, 1.075, 0.54];
  w.hands.left.holds = other.id;
  expect(handNamePlate(w, config)).toEqual(four);
  other.data.spot = "row";
  other.heldBy = null;
  other.where = "table";
  other.p = row(1);
  w.hands.left.holds = null;
  const all = playerCardsBox(w)!;
  expect(all.min[1]).toBeLessThan(0.741);
  expect(handNamePlate(w, config)).toEqual(four);
  expect(handNamePlate(w, config, all)).toEqual(four); // caption path supplies this cache
  expect(playerCardsBox(w)).toEqual(all);
  other.data.spot = "fan";
  other.heldBy = "right";
  other.where = "hand";
  other.p = raised[0];
  expect(handNamePlate(w, config)).toEqual(five);
  w.hands.right.holds = null;
  for (const [i, card] of w.things.list.entries()) {
    card.where = "table";
    card.data.spot = "row";
    card.heldBy = null;
    card.p = row(i);
  }
  const laid = handNamePlate(w, config);
  expect(laid).not.toBeNull();
  expect(laid).not.toEqual(five);
  expect(laid).toEqual(handNamePlate(w, config, playerCardsBox(w)));
  advance(5100, true);
  expect(handNamePlate(w, config)).toBeNull();
  advance(5200, true);
  w.things.list = [];
  expect(handNamePlate(w, config)).toBeNull();
});

it("uses the left fan too, without moving the global card box or overriding refusals", () => {
  const { w } = setup();
  w.hands.left.holds = "fan.You";
  w.hands.right.holds = null;
  for (const t of w.things.list) {
    t.heldBy = "left";
    t.p[0] *= -1;
  }
  const low = w.things.list.shift()!;
  const before = handNamePlate(w, config);
  expect(before).not.toBeNull();
  low.heldBy = null;
  low.where = "table";
  low.data.spot = "row";
  low.p = row(1);
  w.things.list.push(low);
  expect(handNamePlate(w, config, playerCardsBox(w))).toEqual(before);
  Object.assign(w.ui, { refusalLine: "Not now." });
  expect(handNamePlate(w, config)).toBeNull();
});

for (const [yaw, xr] of [
  [0, false],
  [-0.14, false],
  [-0.14, true],
] as const) {
  it(`holds the four-card label clear of captions (yaw ${yaw}, stereo field ${xr})`, () => {
    const { w, advance, view } = setup(yaw, xr);
    const low = w.things.list.shift()!;
    const four = handNamePlate(w, config)!;
    low.heldBy = null;
    low.where = "table";
    low.data.spot = "row";
    low.p = row(1);
    w.things.list.push(low);
    w.talk.speaking = [
      {
        speaker: "Sal",
        lineId: "E2.02",
        what: "line",
        startTick: 4924,
        endTick: 5225,
        cutTick: null,
        momentId: null,
      },
    ];
    advance(5187);
    expect(w.ui.handName).toBe("ten high");
    expect(handNamePlate(w, config)).toEqual(four);
    expect(w.ui.captions.map((c) => c.lineId)).toEqual(["E2.02"]);
    const check = () => {
      for (const offset of xr ? [-0.032, 0, 0.032] : [0]) {
        const eye = { ...view, eye: add(view.eye, rot(view.q, [offset, 0, 0])) };
        const label = rectOfPlacement(eye, four)!;
        expect(inside(label, viewRect(eye))).toBe(true);
        for (const line of [w.ui.captions[0], captionsForView(w, eye, config)[0]]) {
          const text = rectOfPlacement(eye, line.place!)!;
          expect(overlaps(label, text)).toBe(false);
          expect(inside(text, viewRect(eye))).toBe(true);
        }
      }
    };
    check();
    w.ui.captions[0].place = { ...four, sinceTick: 4924, atEdge: false };
    advance(5188);
    expect(w.ui.captions[0].place!.sinceTick).toBe(5188);
    check();
  });
}
