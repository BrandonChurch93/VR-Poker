// NO SHAPE THROWS A POINT (the lead's ruling B1216 (2), Dec 5, 2026), on the pair made from Brandon's file that stands in this folder:
// pipeline/heads/donnie/tripo/donnie-head.film.glb and .rough.glb. Read with the page's own small reader (src/faces/glb.ts): no browser, no camera.
//
//   1. For every shape of every draw, no point moves more than 1.5 times the most any point of that draw moved in that shape on the head that
//      was built before his file came. That head's numbers are in old_head_moves.json beside this file, with each old file's sha256
//      (old_head_moves.py wrote it). A draw or a shape the old head did not carry fails: there is nothing to hold it to.
//   2. For the two blink shapes, no point of the socket's lining moves further than the lid's own edge does. In the 'head' draw the first triangles
//      own texels (the skin that is seen at rest) and the next ones are linings (each has a point that is not seen at rest); how many of each is in
//      the tier's json beside the file (fit.linings). The socket's lining is the points within 32 mm of the ball's middle (the eyeball's node) that
//      are in a lining triangle and in no triangle that owns texels; the lid's edge is the points there that are in both kinds.
//
//   3. The place the holds' reader takes between the lips (src/scenes/men/holds.tool.ts, mouthOf: each lip is the points its shape, mouthRollUpper
//      or mouthRollLower, moves more than half as far as the point it moves most, over every draw that carries the shape; midway between the two
//      lips' means over points, pushed forward to the foremost point of either) stands within 1 mm on the two tiers (B1216 (3)). The rule is
//      written out again here so that this test reads the files alone. lips_point.py and ridge_in.py beside this file say how the two were brought
//      together and why they read 3.09 mm apart before (a mean over points, and a ridge the rough net stepped over).
//
// How it came about (MEASURED on commit 80c566f2): the fit copied each old move by a turn-and-stretch read from the rest points round it, and by the
// left nostril's base, where the lining was taken back behind the skin, the stretch read up to 7.46: 16 points flew 19 mm in mouthRollUpper.
// And the socket's lining took the closed lid's move whole: 38 to 43 mm where the lid's edge moves 12.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readGlb } from "../../../../src/faces/glb";

const DIR = "pipeline/heads/donnie/tripo";
const TIMES = 1.5;
const NEAR_BALL_MM = 32;
const OLD = JSON.parse(readFileSync(`${DIR}/old_head_moves.json`, "utf8"));
const BLINKS = { eyeBlinkLeft: "eyeball_L", eyeBlinkRight: "eyeball_R" };

/** How far each point of a draw moves in a shape, mm. */
const moves = (prim, name) => {
  const d = prim.shapes.get(name);
  const out = new Float64Array(d.length / 3);
  for (let i = 0; i < out.length; i++) out[i] = Math.hypot(d[3 * i], d[3 * i + 1], d[3 * i + 2]) * 1000;
  return out;
};
const most = (list) => list.reduce((m, v) => (v > m ? v : m), 0);

for (const tier of ["film", "rough"]) {
  const file = `${DIR}/donnie-head.${tier}.glb`;
  describe(`Donnie's ${tier} head made from Brandon's file (${file})`, () => {
    it("is there, and it is the file its json names", () => {
      expect(existsSync(file), file).toBe(true);
      const json = JSON.parse(readFileSync(`${DIR}/donnie-head.${tier}.json`, "utf8"));
      expect(createHash("sha256").update(readFileSync(file)).digest("hex")).toBe(json.sha256);
    });

    it(`no point of any shape moves more than ${TIMES} times the old head's most for that shape`, () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const old = OLD.tiers[tier].draws;
      const over = [];
      let shapes = 0;
      let nearest = { times: 0, row: "" };
      for (const [draw, part] of glb.parts) {
        for (const prim of part.primitives) {
          for (const name of prim.shapes.keys()) {
            shapes++;
            const was = old[draw]?.[name];
            const m = moves(prim, name);
            const now = most(m);
            if (was === undefined) {
              over.push(`${draw} ${name}: the old head has no such shape on this draw; now ${now.toFixed(2)} mm`);
              continue;
            }
            const points = m.filter((v) => v > TIMES * was + 1e-6).length;
            const times = was > 0 ? now / was : now > 0 ? Infinity : 0;
            if (times > nearest.times) nearest = { times, row: `${draw} ${name}: old ${was.toFixed(2)} mm, now ${now.toFixed(2)} mm` };
            if (points) over.push(`${draw} ${name}: old most ${was.toFixed(2)} mm, now ${now.toFixed(2)} mm (${times.toFixed(2)} times), ${points} points over`);
          }
        }
      }
      console.log(`donnie tripo head, ${tier}: ${shapes} shapes over ${glb.parts.size} parts read; the furthest against the old head is ${nearest.row} (${nearest.times.toFixed(2)} times); over ${TIMES} times: ${over.length ? over.join("; ") : "none"}`);
      expect(shapes).toBeGreaterThan(50);
      expect(over).toEqual([]);
    });

    it("in a blink no point of the socket's lining moves further than the lid's own edge", () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const json = JSON.parse(readFileSync(`${DIR}/donnie-head.${tier}.json`, "utf8"));
      const own = json.fit.linings.trianglesThatOwnTexels;
      const lining = json.fit.linings.trianglesWithAPointNotSeenAtRest;
      const prim = glb.parts.get("head").primitives[0];
      const n = prim.positions.length / 3;
      expect(own).toBeGreaterThan(1000);
      expect(lining).toBeGreaterThan(100);
      expect((own + lining) * 3).toBeLessThanOrEqual(prim.indices.length);
      const inOwn = new Uint8Array(n);
      const inLining = new Uint8Array(n);
      for (let t = 0; t < own + lining; t++) for (let k = 0; k < 3; k++) (t < own ? inOwn : inLining)[prim.indices[3 * t + k]] = 1;
      const rows = [];
      const over = [];
      for (const [shape, ball] of Object.entries(BLINKS)) {
        const c = glb.parts.get(ball).translation;
        const m = moves(prim, shape);
        let edge = 0;
        let edgePoints = 0;
        const liningMoves = [];
        for (let i = 0; i < n; i++) {
          if (!inLining[i]) continue;
          if (Math.hypot(prim.positions[3 * i] - c[0], prim.positions[3 * i + 1] - c[1], prim.positions[3 * i + 2] - c[2]) * 1000 > NEAR_BALL_MM) continue;
          if (inOwn[i]) {
            edgePoints++;
            if (m[i] > edge) edge = m[i];
          } else liningMoves.push(m[i]);
        }
        const further = liningMoves.filter((v) => v > edge + 1e-3).length;
        rows.push(`${shape}: the lid's edge (${edgePoints} points) moves at most ${edge.toFixed(2)} mm, the socket's lining (${liningMoves.length} points) at most ${most(liningMoves).toFixed(2)} mm, ${further} of them further than the edge`);
        expect(edgePoints, `${shape}: points of the lid's edge`).toBeGreaterThan(10);
        expect(liningMoves.length, `${shape}: points of the socket's lining`).toBeGreaterThan(10);
        if (further) over.push(rows[rows.length - 1]);
      }
      console.log(`donnie tripo head, ${tier}: ${rows.join("; ")}`);
      expect(over).toEqual([]);
    });
  });
}

/** Between the lips as the holds' reader finds it, mm in the head's frame (the file's own, before its root step). */
const lipsPoint = (glb) => {
  const lip = (shape) => {
    const all = [];
    for (const part of glb.parts.values()) {
      for (const prim of part.primitives) {
        if (!prim.shapes.has(shape)) continue;
        const m = moves(prim, shape);
        for (let i = 0; i < m.length; i++) {
          if (m[i] > 0) all.push({ far: m[i], at: [0, 1, 2].map((k) => (prim.positions[3 * i + k] + part.translation[k]) * 1000) });
        }
      }
    }
    const half = most(all.map((p) => p.far)) / 2;
    return all.filter((p) => p.far > half).map((p) => p.at);
  };
  const mean = (ps) => [0, 1, 2].map((k) => ps.reduce((sum, p) => sum + p[k], 0) / ps.length);
  const upper = lip("mouthRollUpper");
  const lower = lip("mouthRollLower");
  const u = mean(upper);
  const l = mean(lower);
  return { at: [(u[0] + l[0]) / 2, (u[1] + l[1]) / 2, most([...upper, ...lower].map((p) => p[2]))], upper: upper.length, lower: lower.length };
};

describe("Donnie's two tiers made from Brandon's file", () => {
  it("the place the holds' reader takes between the lips stands within 1 mm on rough and film", () => {
    const [film, rough] = ["film", "rough"].map((tier) => lipsPoint(readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`)))));
    const apart = Math.hypot(...[0, 1, 2].map((k) => film.at[k] - rough.at[k]));
    const say = (p) => `[${p.at.map((v) => v.toFixed(2)).join(", ")}] mm (upper lip ${p.upper} points, lower ${p.lower})`;
    console.log(`donnie tripo head, between the lips: film ${say(film)}, rough ${say(rough)}, ${apart.toFixed(2)} mm apart`);
    expect(film.upper).toBeGreaterThan(20);
    expect(rough.upper).toBeGreaterThan(20);
    expect(apart).toBeLessThanOrEqual(1);
  });
});
