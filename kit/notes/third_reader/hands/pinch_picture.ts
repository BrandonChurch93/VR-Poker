// REPO=$PWD [KINDS=matchbook,dart,flare] node_modules/.bin/tsx kit/notes/third_reader/hands/pinch_picture.ts OUT.json
// The numbers of a drawing by script (grip_picture.py draws it): the right hand's skin (the points and half
// thicknesses the hands' own measure reads: skinPoints) and a thing of the table at its own size as the generic
// pinch holds it.
// BEFORE: the pinch as it was up to 7df3bc0996, reckoned here by the same steps (the thing's middle at the pinch
// point, a flat one 0.6 of its radius out along the fingers with its face to the palm; the tips of the thumb and of
// the forefinger closed on a ball of its radius: depthInThing, which is unchanged; the last three fingers tucked to
// 0.9 or stopped on that ball), a thing that is not flat at the turn of a thing lying under a hand come from above.
// AFTER: gripFor, the hold as the game reckons it.
// It is a drawing of the measure, not a still of the game.
import { writeFileSync } from "node:fs";
const R = process.env.REPO ?? process.cwd();
const { PINCH, fingerChain, thumbChain, pinchPointLocal } = await import(`${R}/src/hands/skeleton`);
const { depthInThing, gripBody, gripFor, skinPoints } = await import(`${R}/src/hands/grips`);
const { add, lerp, qAxis, qConj, rot, sub } = await import(`${R}/src/hands/math`);
const { KINDS, plainRadius } = await import(`${R}/src/scenes/table/kinds`);
type V = [number, number, number];
const outBox = (d: V, h: V) => {
  const q = [Math.abs(d[0]) - h[0], Math.abs(d[1]) - h[1], Math.abs(d[2]) - h[2]];
  return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0);
};
/** A round about its own y (`along` 1) or lying along its own x (`along` 0): `h` is its half length on x, y and z. */
const outRound = (d: V, h: V, along: 0 | 1) => {
  const dr = (along === 1 ? Math.hypot(d[0], d[2]) : Math.hypot(d[1], d[2])) - h[2], dy = Math.abs(d[along]) - h[along];
  return Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0);
};
const closeOnto = (tip: (c: number) => V, to: number, centre: V, body: unknown): number => {
  let last = 0;
  for (let i = 1; i <= 200; i++) {
    const c = lerp(0, to, i / 200);
    if (depthInThing(tip(c), centre, body) > 0) return last;
    last = c;
  }
  return to;
};
/** The turn, in the hand's frame, of a thing that lies on the table under a hand come from above (poses.ts, reachTurn). */
const REACH = qAxis([1, 0, 0], -0.15);
const rows: unknown[] = [];
for (const kind of (process.env.KINDS ?? "matchbook,dart,flare").split(",")) {
  const k = KINDS[kind];
  const box = k.shape === "box", lying = !box && k.size[0] !== k.size[2];
  const shape = {
    id: "x", kind, p: [0, 0, 0], q: [0, 0, 0, 1], radius: plainRadius(k), halfHeight: k.flat ? Math.min(k.size[1] / 2, 0.004) : k.size[1] / 2, flat: k.flat, where: "table",
    ...(k.flat ? { flatHalf: [k.size[0] / 2, k.size[2] / 2] } : {}),
    ...(!k.flat && box && k.size[0] !== k.size[2] ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] } : {}),
  };
  const half: V = [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2];
  const outside = (d: V) => (box ? outBox(d, half) : outRound(d, half, lying ? 0 : 1));
  const body = gripBody(shape);
  const centre = pinchPointLocal("right");
  const was: V = shape.flat ? add(centre, [0, 0, -body.radius * 0.6]) : centre;
  const thumb = closeOnto((c) => thumbChain("right", c)[3], PINCH.thumb, was, body);
  const index = closeOnto((c) => fingerChain("right", 1, c)[3], PINCH.index, was, body);
  const rest = [2, 3, 4].map((f) => (depthInThing(fingerChain("right", f, 0.9)[3], was, body) <= 0 ? 0.9 : closeOnto((c) => fingerChain("right", f, c)[3], 0.9, was, body)));
  const now = gripFor("right", shape);
  for (const [when, thing, curl] of [
    ["before: two fingertips on a ball at the pinch point", { p: was, q: shape.flat ? qAxis([0, 0, 1], Math.PI) : REACH }, [thumb, index, ...rest]],
    ["after: on its own outline", { p: now.thingInHand.p, q: now.thingInHand.q }, now.curl],
  ] as const) {
    const back = qConj(thing.q);
    const skin = [0, 1, 2, 3, 4].flatMap((f) => skinPoints("right", f, curl[f], 0).map((p: { at: V; skin: number }) => ({ at: p.at, skin: p.skin, finger: f, deep: p.skin - outside(rot(back, sub(p.at, thing.p))) })));
    const deepest = [0, 1, 2, 3, 4].map((f) => Math.max(...skin.filter((s) => s.finger === f).map((s) => s.deep)));
    rows.push({ kind, when, core: null, name: "pinch", body: box ? "box" : lying ? "lying" : "disc", half, boxes: null, thing, curl, skin, deepestMm: deepest.map((d) => +(d * 1000).toFixed(2)) });
    console.log(`${kind}, ${when}: skin in the thing, thumb first, mm: ${deepest.map((d) => (d * 1000).toFixed(2)).join(", ")}`);
  }
}
writeFileSync(process.argv[2] ?? "pinch_picture.json", JSON.stringify(rows) + "\n");
