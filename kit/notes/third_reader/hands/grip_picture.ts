// REPO=$PWD [KINDS=cigar_cutter] node_modules/.bin/tsx kit/notes/third_reader/hands/grip_picture.ts OUT.json
// The numbers of a drawing by script (grip_picture.py draws it): for the peanut and the die at the table's own size,
// the right hand's skin (the points and half thicknesses the hands' own measure reads) and the thing as each grip
// holds it: BEFORE, the generic pinch (genericGripFor: the fingertips closed on a ball, the thing unturned); AFTER,
// the core grip (gripFor). It is a drawing of the measure, not a still of the game.
import { writeFileSync } from "node:fs";
const R = process.env.REPO ?? process.cwd();
const { HAND, fingerChain, thumbChain } = await import(
  `${R}/src/hands/skeleton`
);
const { SKIN, genericGripFor, gripFor, PAD_GRIPS } = await import(
  `${R}/src/hands/grips`
);
const { lerp, qConj, qMul, rot, sub } = await import(`${R}/src/hands/math`);
const { KINDS, plainRadius } = await import(`${R}/src/scenes/table/kinds`);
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
const outDisc = (d: V, h: V) => {
  const dr = Math.hypot(d[0], d[2]) - h[0];
  const dy = Math.abs(d[1]) - h[1];
  return (
    Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0)
  );
};
const rows: unknown[] = [];
for (const kind of (process.env.KINDS ?? "peanut,die").split(",")) {
  const k = KINDS[kind];
  const shape = {
    id: "x",
    kind,
    p: [0, 0, 0],
    q: [0, 0, 0, 1],
    radius: plainRadius(k),
    halfHeight: k.size[1] / 2,
    flat: false,
    where: "table",
    ...(k.shape === "box" && k.size[0] !== k.size[2]
      ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] }
      : {}),
  };
  const body = PAD_GRIPS[kind].body;
  const half: V =
    body === "plate"
      ? [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2]
      : [shape.radius, shape.halfHeight, shape.radius];
  // a thing held on boxes read from its model (the opener): the boxes, each its middle and half sizes
  const boxes: [V, V][] | null = PAD_GRIPS[kind].boxes ?? null;
  const outside = (d: V) =>
    boxes
      ? Math.min(...boxes.map(([at, h]) => outBox(sub(d, at), h)))
      : body === "box" || body === "plate"
        ? outBox(d, half)
        : outDisc(d, half);
  for (const [when, grip] of [
    ["before: the generic grip", genericGripFor("right", shape)],
    ["after: the core grip", gripFor("right", shape)],
  ] as const) {
    // (a kind with a `frame`, the lighter: its boxes are written a turn away from its own frame, and are drawn so)
    const frame = PAD_GRIPS[kind].frame;
    const drawn = {
      p: grip.thingInHand.p,
      q: frame ? qMul(grip.thingInHand.q, frame) : grip.thingInHand.q,
    };
    const back = qConj(drawn.q);
    const skin = [0, 1, 2, 3, 4].flatMap((f) =>
      pts("right", f, grip.curl[f]).map((p) => ({
        ...p,
        deep: p.skin - outside(rot(back, sub(p.at, grip.thingInHand.p))),
      })),
    );
    const deepest = [0, 1, 2, 3, 4].map((f) =>
      Math.max(...skin.filter((s) => s.finger === f).map((s) => s.deep)),
    );
    rows.push({
      kind,
      when,
      core: grip.core ?? null,
      name: grip.name,
      body,
      half,
      boxes,
      thing: drawn,
      curl: grip.curl,
      skin,
      deepestMm: deepest.map((d) => +(d * 1000).toFixed(2)),
    });
    console.log(
      `${kind}, ${when} (${grip.core ?? "generic " + grip.name}): skin in the thing, thumb first, mm: ${deepest.map((d) => (d * 1000).toFixed(2)).join(", ")}`,
    );
  }
}
writeFileSync(
  process.argv[2] ?? "grip_picture.json",
  JSON.stringify(rows) + "\n",
);
