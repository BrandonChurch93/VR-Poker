// REPO=$PWD WHEN="before: the generic grip" node_modules/.bin/tsx kit/notes/third_reader/hands/stack_picture.ts OUT.json
// One row of grip_picture.py's drawing for the banded stack, read from the page's own night (night.later, seed 1987):
// the right hand takes the player's first stack by script; at the 200th held tick the hand's skin (the points and
// half thicknesses the hands' own measure reads, at the curls the hand shows) and the stack as the hand holds it.
// Run on the tree before the grip and on the tree with it; the two rows in one list are the before and after.
// A drawing of the measure, not a still of the game.
import { writeFileSync } from "node:fs";
const R = process.env.REPO ?? process.cwd();
const { startNight } = await import(`${R}/src/capture/worldtake`);
const { config } = await import(`${R}/src/core/config`);
const { gripFor, SKIN } = await import(`${R}/src/hands/grips`);
const { lerp, qConj, rot, sub } = await import(`${R}/src/hands/math`);
const { scriptedHands } = await import(`${R}/src/hands/sources/scripted`);
const { HAND, fingerChain, thumbChain, shownCurls } = await import(
  `${R}/src/hands/skeleton`
);
const { moreOf } = await import(`${R}/src/hands/system`);
const { tablePort } = await import(`${R}/src/hands/table-port`);
type V = [number, number, number];
const BALL_SKIN = 0.013;
const pts = (side: string, f: number, curl: number) => {
  const chain =
    f === 0 ? thumbChain(side, curl, 0) : fingerChain(side, f, curl);
  const out: { at: V; skin: number; finger: number }[] = [];
  for (let s = f === 0 ? 1 : 0; s < 3; s++) {
    const a = chain[s],
      b = chain[s + 1];
    const from = f === 0 ? (s === 1 ? 1 : 0) : s === 0 ? 1 : 0;
    for (let i = from; i <= 4; i++) {
      const tip = s === 2 && i === 4;
      const skin = tip
        ? Math.min(SKIN[f], HAND.tipRadius)
        : f === 0 && s === 0
          ? BALL_SKIN
          : SKIN[f];
      out.push({
        at: [
          lerp(a[0], b[0], i / 4),
          lerp(a[1], b[1], i / 4),
          lerp(a[2], b[2], i / 4),
        ],
        skin,
        finger: f,
      });
    }
  }
  return out;
};
const outBox = (d: V, h: V) => {
  const q = [
    Math.abs(d[0]) - h[0],
    Math.abs(d[1]) - h[1],
    Math.abs(d[2]) - h[2],
  ];
  return (
    Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) +
    Math.min(Math.max(q[0], q[1], q[2]), 0)
  );
};
// KIND=ranking_card draws the ranking card (the card of words) the same way; the stack with no KIND.
const KIND = process.env.KIND ?? "stack";
const night = startNight({ preset: "night.later", seed: 1987 });
const world = night.engine.world;
const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
night.setSource({
  name: "scripted",
  gripBlend: 1,
  at: (tick: number, w: unknown) => hands.at(tick, w),
});
night.engine.step(150);
const thing = world.things.list.find(
  (t: { kind: string; where: string; id: string }) =>
    t.kind === KIND &&
    t.where === "table" &&
    (KIND !== "stack" || /You/.test(t.id)),
);
const shape = tablePort.shape(world, thing.id);
const half: V = [shape.flatHalf[0], shape.halfHeight, shape.flatHalf[1]];
hands.add([
  { do: "take", hand: "right", thing: thing.id },
  { do: "look", hand: "right" },
  { do: "wait", seconds: 3 },
  { do: "rest", hand: "right" },
]);
let held = 0;
let row: unknown = null;
for (let i = 0; i < 600 && row === null; i++) {
  night.engine.step(1);
  const h = world.hands.right;
  const m = moreOf(world).right;
  if (h.holds !== thing.id || !m.thingInHand) continue;
  if (++held < 200) continue;
  const grip = gripFor("right", shape);
  const curl = shownCurls(h.pinch, h.curl);
  const back = qConj(m.thingInHand.q);
  const skin = [0, 1, 2, 3, 4].flatMap((f) =>
    pts("right", f, curl[f]).map((p) => ({
      ...p,
      deep: p.skin - outBox(rot(back, sub(p.at, m.thingInHand.p)) as V, half),
    })),
  );
  const deepest = [0, 1, 2, 3, 4].map((f) =>
    Math.max(...skin.filter((s) => s.finger === f).map((s) => s.deep)),
  );
  row = {
    kind: `${KIND === "stack" ? "stack " : ""}${thing.id}, held tick ${held}, blend ${h.gripBlend.toFixed(2)}`,
    when: process.env.WHEN ?? "",
    core: grip.core ?? null,
    name: h.grip,
    body: "plate",
    half,
    boxes: null,
    thing: m.thingInHand,
    curl,
    skin,
    deepestMm: deepest.map((d) => +(d * 1000).toFixed(2)),
  };
  console.log(
    `${process.env.WHEN}: ${thing.id} ${half.map((x) => (x * 2000).toFixed(0)).join(" x ")} mm, held tick ${held}, grip ${grip.core ?? "generic " + h.grip}; skin in the thing, thumb first, mm: ${deepest.map((d) => (d * 1000).toFixed(2)).join(", ")}; the thing in the hand p mm ${m.thingInHand.p.map((x: number) => (x * 1000).toFixed(1)).join(", ")}`,
  );
}
writeFileSync(
  process.argv[2] ?? "stack_picture.json",
  JSON.stringify([row]) + "\n",
);
