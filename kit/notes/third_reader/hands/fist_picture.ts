// REPO=$PWD [KINDS=ashtray,cigar_box] node_modules/.bin/tsx kit/notes/third_reader/hands/fist_picture.ts OUT.json
// The numbers of a drawing by script (grip_picture.py draws it): the right hand's skin (the points and half
// thicknesses the hands' own measure reads) and a thing of the table at its own size as the generic fist holds it.
// BEFORE: the fist as it was up to 9461ecedb7, reckoned here by the same steps (the thing's middle at the palm's grip
// point, 0.55 of a ball's radius under it, the ball the thing's radius and 40 mm at the most; the five fingertips
// closed on that ball: closeLimits, which is unchanged). AFTER: genericGripFor, the fist on the thing's own outline
// (fistOn), at the turn of a thing that stands under a hand come to it from above.
// It is a drawing of the measure, not a still of the game.
import { writeFileSync } from "node:fs";
const R = process.env.REPO ?? process.cwd();
const { HAND, fingerChain, thumbChain, palmPointLocal } = await import(`${R}/src/hands/skeleton`);
const { SKIN, genericGripFor, closeLimits } = await import(`${R}/src/hands/grips`);
const { lerp, qAxis, qConj, rot, sub } = await import(`${R}/src/hands/math`);
const { KINDS, plainRadius } = await import(`${R}/src/scenes/table/kinds`);
type V = [number, number, number];
const pts = (side: string, f: number, curl: number) => {
  const chain = f === 0 ? thumbChain(side, curl, 0) : fingerChain(side, f, curl);
  const out: { at: V; skin: number; finger: number }[] = [];
  for (let s = f === 0 ? 1 : 0; s < 3; s++) {
    const a = chain[s], b = chain[s + 1];
    const from = f === 0 ? (s === 1 ? 1 : 0) : s === 0 ? 1 : 0;
    for (let i = from; i <= 4; i++) {
      const tip = s === 2 && i === 4;
      out.push({ at: [lerp(a[0], b[0], i / 4), lerp(a[1], b[1], i / 4), lerp(a[2], b[2], i / 4)], skin: tip ? Math.min(SKIN[f], HAND.tipRadius) : SKIN[f], finger: f });
    }
  }
  return out;
};
const outBox = (d: V, h: V) => {
  const q = [Math.abs(d[0]) - h[0], Math.abs(d[1]) - h[1], Math.abs(d[2]) - h[2]];
  return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0);
};
const outDisc = (d: V, h: V) => {
  const dr = Math.hypot(d[0], d[2]) - h[0], dy = Math.abs(d[1]) - h[1];
  return Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0);
};
/** The turn, in the hand's frame, of a thing that stands on the table under a hand come from above (poses.ts, reachTurn). */
const REACH = qAxis([1, 0, 0], -0.15);
const rows: unknown[] = [];
for (const kind of (process.env.KINDS ?? "ashtray,cigar_box").split(",")) {
  const k = KINDS[kind];
  const box = k.shape === "box";
  const shape = { id: "x", kind, p: [0, 0, 0], q: [0, 0, 0, 1], radius: plainRadius(k), halfHeight: k.size[1] / 2, flat: false, where: "table", ...(box && k.size[0] !== k.size[2] ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] } : {}) };
  const half: V = box ? [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] : [shape.radius, shape.halfHeight, shape.radius];
  const outside = (d: V) => (box ? outBox(d, half) : outDisc(d, half));
  const palm = palmPointLocal("right");
  const centre: V = [palm[0], palm[1] - Math.min(shape.radius, 0.04) * 0.55, palm[2] - 0.012];
  const now = genericGripFor("right", shape);
  for (const [when, thing, curl] of [
    ["before: fingertips on a ball at the palm", { p: centre, q: REACH }, closeLimits("right", centre, shape)],
    ["after: on its own outline", { p: now.thingInHand.p, q: REACH }, now.curl],
  ] as const) {
    const back = qConj(thing.q);
    const skin = [0, 1, 2, 3, 4].flatMap((f) => pts("right", f, curl[f]).map((p) => ({ ...p, deep: p.skin - outside(rot(back, sub(p.at, thing.p))) })));
    const deepest = [0, 1, 2, 3, 4].map((f) => Math.max(...skin.filter((s) => s.finger === f).map((s) => s.deep)));
    rows.push({ kind, when, core: null, name: "fist", body: box ? "box" : "disc", half, boxes: null, thing, curl, skin, deepestMm: deepest.map((d) => +(d * 1000).toFixed(2)) });
    console.log(`${kind}, ${when}: skin in the thing, thumb first, mm: ${deepest.map((d) => (d * 1000).toFixed(2)).join(", ")}`);
  }
}
writeFileSync(process.argv[2] ?? "fist_picture.json", JSON.stringify(rows) + "\n");
