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

const DIR = process.env.DONNIE_HEAD_DIR ?? "pipeline/heads/donnie/tripo"; // the env is for reading this test on a pair of another commit, copied outside the tree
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

/** The laugh's peak as the faces' tests set it. */
const LAUGH = { jawOpen: 0.5, mouthSmileLeft: 1, mouthSmileRight: 1, mouthLowerDownLeft: 1, mouthLowerDownRight: 1, cheekSquintLeft: 0.75, cheekSquintRight: 0.75 };
const F3_CHIN_OVER_GAP = 1.15;

/**
 * The chin's underside's drop over the teeth's gap at the laugh's peak, read as chin_read.py reads its row "patch": on the face's middle
 * (6 mm either side, in front of 35 mm behind the head's origin) the skin that at rest lies 152 to 168 mm under the origin is followed at
 * every 2 mm of its rest height, by straight lines between the band's points; the gap is the upper row's lowest point to the lower row's
 * highest in the same band. mm in the head's frame.
 */
const chinOverGap = (glb) => {
  const moved = (part, prim) => {
    const P = new Float64Array(prim.positions.length);
    const D = new Float64Array(prim.positions.length);
    for (let i = 0; i < P.length; i++) P[i] = (prim.positions[i] + part.translation[i % 3]) * 1000;
    for (const [name, w] of Object.entries(LAUGH)) {
      const s = prim.shapes.get(name);
      if (s) for (let i = 0; i < D.length; i++) D[i] += w * s[i] * 1000;
    }
    return { P, D };
  };
  const headPart = glb.parts.get("head");
  const head = headPart.primitives[0];
  const { P, D } = moved(headPart, head);
  const n = P.length / 3;
  const skin = (i) => !head.partOfPoint || head.partOfPoint[i] !== 6;
  const nz = new Float64Array(n);
  for (let t = 0; t < head.indices.length; t += 3) {
    const [a, b, c] = [head.indices[t], head.indices[t + 1], head.indices[t + 2]];
    if (!skin(a) || !skin(b) || !skin(c)) continue;
    const z = (P[3 * b] - P[3 * a]) * (P[3 * c + 1] - P[3 * a + 1]) - (P[3 * b + 1] - P[3 * a + 1]) * (P[3 * c] - P[3 * a]);
    nz[a] += z;
    nz[b] += z;
    nz[c] += z;
  }
  const band = [];
  for (let i = 0; i < n; i++) if (skin(i) && Math.abs(P[3 * i]) <= 6 && P[3 * i + 2] > -35) band.push(i);
  const front = band.filter((i) => P[3 * i + 1] <= -110 && P[3 * i + 1] >= -150).reduce((m, i) => (P[3 * i + 2] > P[3 * m + 2] ? i : m));
  const fy = P[3 * front + 1];
  const pts = band.filter((i) => P[3 * i + 1] < fy && P[3 * i + 1] > fy - 75 && nz[i] > 0).sort((a, b) => P[3 * a + 1] - P[3 * b + 1]);
  const dyAt = (h) => {
    if (h <= P[3 * pts[0] + 1]) return D[3 * pts[0] + 1];
    for (let k = 1; k < pts.length; k++) {
      const [y0, y1] = [P[3 * pts[k - 1] + 1], P[3 * pts[k] + 1]];
      if (h <= y1) return y1 === y0 ? D[3 * pts[k] + 1] : D[3 * pts[k - 1] + 1] + ((h - y0) / (y1 - y0)) * (D[3 * pts[k] + 1] - D[3 * pts[k - 1] + 1]);
    }
    return D[3 * pts[pts.length - 1] + 1];
  };
  let drop = 0;
  let count = 0;
  for (let h = -152; h >= -168; h -= 2, count++) drop -= dyAt(h);
  drop /= count;
  const row = (name, partNumber) => {
    const part = glb.parts.get(name);
    const prim = part.primitives[0];
    const m = moved(part, prim);
    const ys = [];
    for (let i = 0; i < m.P.length / 3; i++) {
      if (partNumber !== null && prim.partOfPoint[i] !== partNumber) continue;
      if (Math.abs(m.P[3 * i]) <= 6) ys.push(m.P[3 * i + 1] + m.D[3 * i + 1]);
    }
    return ys;
  };
  const two = glb.parts.has("teeth_upper");
  const upper = two ? row("teeth_upper", null) : row("mouth", 1);
  const lower = two ? row("teeth_lower", null) : row("mouth", 2);
  const gap = Math.min(...upper) - Math.max(...lower);
  return { drop, gap, over: drop / gap, bandPoints: pts.length };
};

/** The file's own json part. */
const gltfOf = (bytes) => JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true))));

describe("Donnie's chin at the laugh's peak (B1587 (5) item 3)", () => {
  for (const tier of ["film", "rough"]) {
    it(`${tier}: the chin's underside drops within 10 percent of ${F3_CHIN_OVER_GAP} times the teeth's gap`, () => {
      const r = chinOverGap(readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`))));
      console.log(`donnie tripo head, ${tier}, the laugh's peak: the chin's underside drops ${r.drop.toFixed(2)} mm, the teeth's gap ${r.gap.toFixed(2)} mm, ${r.over.toFixed(3)} of it (${r.bandPoints} points of the middle's band)`);
      expect(r.gap).toBeGreaterThan(5);
      expect(r.over).toBeGreaterThanOrEqual(F3_CHIN_OVER_GAP * 0.9);
      expect(r.over).toBeLessThanOrEqual(F3_CHIN_OVER_GAP * 1.1);
    });
  }
});

describe("Donnie's rough head's shapes (B1605 (4), B1646 (2))", () => {
  it("carry positions alone: no shape of any draw has a normal entry", () => {
    const j = gltfOf(new Uint8Array(readFileSync(`${DIR}/donnie-head.rough.glb`)));
    const withNormals = [];
    let shapes = 0;
    for (const mesh of j.meshes) {
      for (const prim of mesh.primitives) {
        (prim.targets ?? []).forEach((t, k) => {
          shapes++;
          if ("NORMAL" in t) withNormals.push(`${mesh.name} ${mesh.extras?.targetNames?.[k] ?? k}`);
        });
      }
    }
    console.log(`donnie tripo head, rough: ${shapes} shape entries, ${withNormals.length} with a normal entry`);
    expect(shapes).toBeGreaterThan(50);
    expect(withNormals).toEqual([]);
  });
});

// THE EYES' DISCS (the lead's order B1646 (5)): the disc at F3's Lab with a pupil. Read on the file alone: each eyeball's own points and their
// colours (COLOR_0, linear). The ball's axis runs from its middle to the point furthest from it (the top of the bulge). Within 18 degrees of the
// axis: the points within 6 degrees are the pupil and each has a luma under 0.006; the lightest points (those over half the lightest's luma) are
// the iris, at least 12 of them, and their mean colour as it stands in the file (no light's sheen, D65) is within 3 on each of L, a and b of the
// mean of F3's two discs as iris_lab.py read them on a copy of the sheet (24.58, 14.09, 7.96 and 24.11, 11.15, 5.17; the report is in
// pipeline/look/bench/donnie_head_tripo/iris/). What a light makes of that colour on the page is not read here.
// RESTATED by the lead's ruling B1748 (1): F3 is a lit picture, and under the room's light F3's L leaves the ring on the page at 6.1 (rough)
// and 4.4 (film) by the shared reader, under the band 14.2 to 24.7 that stands first. So the file's disc keeps F3's HUE (the angle of a and b,
// atan2(b, a), within 5 degrees of F3's) and its pupil; its L is free and the size of a and b with it. The row still prints L, a and b.
// RE-SET by the lead's ruling B3247 (3): the pupil's bar (luma under 0.006 on the axis) asked for a black disc that the copy of F3 does not
// show at the table's size. The dark middle is read on the page against the copy's own reading (the rows of B3247 (3) further down); this
// row keeps the hue, read on the disc's points 6 degrees or more from the axis (on a file with a black pupil they are the same points as
// before), and prints the axis point's luma against no bar.
const F3_IRIS_LAB = [(24.58 + 24.11) / 2, (14.09 + 11.15) / 2, (7.96 + 5.17) / 2];
const hueDeg = (lab) => (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
const labOf = (rgb) => {
  const m = [[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.072175], [0.0193339, 0.119192, 0.9503041]];
  const w = [0.95047, 1, 1.08883];
  const f = m.map((row, i) => (row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]) / w[i]).map((x) => (x > 216 / 24389 ? Math.cbrt(x) : ((24389 / 27) * x + 16) / 116));
  return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])];
};
const ballOf = (bytes, name) => {
  const j = gltfOf(bytes);
  const jsonLen = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
  const bin = bytes.subarray(20 + jsonLen + 8);
  const view = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const prim = j.meshes[j.nodes.find((n) => n.name === name).mesh].primitives[0];
  const at = (i) => { const a = j.accessors[i]; return { a, off: (j.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0) }; };
  const p = at(prim.attributes.POSITION), c = at(prim.attributes.COLOR_0);
  if (p.a.componentType !== 5126 || c.a.componentType !== 5123 || c.a.type !== "VEC4") throw new Error(`${name}: positions or colours in a form this test does not read`);
  const points = [];
  for (let i = 0; i < p.a.count; i++) {
    points.push({ at: [0, 1, 2].map((k) => view.getFloat32(p.off + (i * 3 + k) * 4, true)), rgb: [0, 1, 2].map((k) => view.getUint16(c.off + (i * 4 + k) * 2, true) / 65535) });
  }
  return points;
};
const discOf = (points) => {
  const len = (v) => Math.hypot(v[0], v[1], v[2]);
  const top = points.reduce((m, q) => (len(q.at) > len(m.at) ? q : m));
  const luma = (q) => 0.2126 * q.rgb[0] + 0.7152 * q.rgb[1] + 0.0722 * q.rgb[2];
  const deg = (q) => (Math.acos(Math.min(1, (q.at[0] * top.at[0] + q.at[1] * top.at[1] + q.at[2] * top.at[2]) / (len(q.at) * len(top.at)))) * 180) / Math.PI;
  const disc = points.filter((q) => deg(q) < 18);
  const pupil = disc.filter((q) => deg(q) < 6);
  const lightest = most(disc.map(luma));
  const iris = disc.filter((q) => deg(q) >= 6 && luma(q) > lightest / 2);
  const mean = [0, 1, 2].map((k) => iris.reduce((s, q) => s + q.rgb[k], 0) / iris.length);
  return { pupil: pupil.length, pupilsMostLuma: most(pupil.map(luma)), iris: iris.length, irisLab: labOf(mean), irisNearestDeg: Math.min(...iris.map(deg)) };
};

describe("Donnie's eyes' discs: F3's hue and a pupil (B1646 (5) as restated by B1748 (1))", () => {
  for (const tier of ["film", "rough"]) {
    for (const ball of ["eyeball_L", "eyeball_R"]) {
      it(`${tier} ${ball}: an iris of 12 points or more, 6 degrees or more from the axis, whose hue is within 5 degrees of F3's`, () => {
        const d = discOf(ballOf(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`)), ball));
        console.log(`donnie tripo head, ${tier} ${ball}: pupil ${d.pupil} points, most luma ${d.pupilsMostLuma.toFixed(4)}; iris ${d.iris} points from ${d.irisNearestDeg.toFixed(1)} degrees, Lab ${d.irisLab.map((v) => v.toFixed(2)).join(", ")} against F3's ${F3_IRIS_LAB.map((v) => v.toFixed(2)).join(", ")}; hue ${hueDeg(d.irisLab).toFixed(2)} degrees against F3's ${hueDeg(F3_IRIS_LAB).toFixed(2)}, ${Math.abs(hueDeg(d.irisLab) - hueDeg(F3_IRIS_LAB)).toFixed(2)} apart`);
        expect(d.pupil).toBeGreaterThanOrEqual(1);
        expect(d.iris).toBeGreaterThanOrEqual(12);
        expect(d.irisNearestDeg).toBeGreaterThan(6);
        expect(Math.hypot(d.irisLab[1], d.irisLab[2]), "the size of a and b: a grey has no hue").toBeGreaterThan(5);
        expect(Math.abs(hueDeg(d.irisLab) - hueDeg(F3_IRIS_LAB)), "hue, degrees from F3's").toBeLessThanOrEqual(5);
      });
    }
  }
});

/**
 * The lids' edges on the one picture column through a ball's centre, straight from the front, the ball at rest: the topmost and the lowest
 * place on that column where the ball is the nearest surface, metres. It is eye_rows.py's reading at its 0.1 mm step (itself the port of
 * the faces' owner's reader, tests/faces.sheet-reader.ts of 048b3f94), kept to the one column.
 */
const lidColumn = (glb, ballName, weights, dx = 0) => {
  const STEP = 0.0001;
  const placed = (part) => {
    const prim = part.primitives[0];
    const P = new Float64Array(prim.positions.length);
    for (let i = 0; i < P.length; i++) P[i] = prim.positions[i] + part.translation[i % 3];
    return { P, I: prim.indices, prim };
  };
  const ball = placed(glb.parts.get(ballName));
  const head = placed(glb.parts.get("head"));
  for (const [name, w] of Object.entries(weights)) {
    const s = head.prim.shapes.get(name);
    if (s && w) for (let i = 0; i < head.P.length; i++) head.P[i] += w * s[i];
  }
  let [bx0, bx1, by0, by1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < ball.P.length; i += 3) {
    bx0 = Math.min(bx0, ball.P[i]);
    bx1 = Math.max(bx1, ball.P[i]);
    by0 = Math.min(by0, ball.P[i + 1]);
    by1 = Math.max(by1, ball.P[i + 1]);
  }
  const [ecx, ecy, R] = [(bx0 + bx1) / 2 + dx, (by0 + by1) / 2, Math.max(bx1 - bx0, by1 - by0) / 2];   // dx: the column that far to the man's left of the ball's middle, metres
  const [x0, x1, y0, y1] = [ecx - 2.5 * STEP, ecx + 2.5 * STEP, ecy - R * 1.1, ecy + R * 1.1];
  const ny = Math.ceil((y1 - y0) / STEP);
  const column = ({ P, I }) => {
    const z = new Float64Array(ny).fill(-1e9);
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [3 * I[t], 3 * I[t + 1], 3 * I[t + 2]];
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = [P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2]];
      const [mnx, mxx, mny, mxy] = [Math.min(ax, bx, cx), Math.max(ax, bx, cx), Math.min(ay, by, cy), Math.max(ay, by, cy)];
      if (mxx < x0 || mnx > x1 || mxy < y0 || mny > y1) continue;
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(den) < 1e-12) continue;
      const [j0, j1] = [Math.max(0, Math.floor((mny - y0) / STEP)), Math.min(ny - 1, Math.ceil((mxy - y0) / STEP))];
      for (let j = j0; j <= j1; j++) {
        const py = y0 + (j + 0.5) * STEP;
        const w0 = ((by - cy) * (ecx - cx) + (cx - bx) * (py - cy)) / den;
        const w1 = ((cy - ay) * (ecx - cx) + (ax - cx) * (py - cy)) / den;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const d = w0 * az + w1 * bz + w2 * cz;
        if (d > z[j]) z[j] = d;
      }
    }
    return z;
  };
  const [ze, zh] = [column(ball), column(head)];
  let [top, low] = [null, null];
  const runs = []; // every unbroken stretch of the column where the ball is the nearest surface, from the lowest up: [low, top], metres
  for (let j = 0; j < ny; j++) {
    if (!(ze[j] > -1e8 && ze[j] >= zh[j] - 1e-4)) continue;
    const y = y0 + (j + 0.5) * STEP;
    if (low === null) low = y;
    top = y;
    if (runs.length && Math.abs(y - runs[runs.length - 1][1] - STEP) < STEP / 2) runs[runs.length - 1][1] = y;
    else runs.push([y, y]);
  }
  return { top, low, runs };
};
const LOOK_DOWN = { eyeLookDownLeft: 1, eyeLookDownRight: 1 };

describe("Donnie's upper lids at the look down (B1679 (3)): the rough lid follows as the film lid does", () => {
  const dropOf = (tier, ball) => {
    const glb = readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`)));
    const rest = lidColumn(glb, ball, {});
    const down = lidColumn(glb, ball, LOOK_DOWN);
    return { restMm: (rest.top - rest.low) * 1000, drop: (rest.top - down.top) / (rest.top - rest.low), left: (down.top - down.low) / (rest.top - rest.low) };
  };
  for (const ball of ["eyeball_L", "eyeball_R"]) {
    it(`${ball}: at eyeLookDown 1 the rough upper lid comes down within 0.10 of the rest opening of what the film lid comes down`, () => {
      const [film, rough] = [dropOf("film", ball), dropOf("rough", ball)];
      console.log(`donnie tripo head, ${ball}, eyeLookDown 1 alone: the upper lid comes down ${film.drop.toFixed(3)} of the rest opening on film (rest ${film.restMm.toFixed(2)} mm, ${film.left.toFixed(3)} left open) and ${rough.drop.toFixed(3)} on rough (rest ${rough.restMm.toFixed(2)} mm, ${rough.left.toFixed(3)} left open)`);
      expect(Math.abs(rough.drop - film.drop)).toBeLessThanOrEqual(0.1);
    });
  }
});

describe("Donnie's upper lids at the look down: the ball shows in one stretch, with no strip of ball above the lid's edge", () => {
  // Each column from 8 mm to the one side of the ball's middle to 8 mm to the other, a millimetre apart, straight from the front, the ball at
  // rest, eyeLookDown 1 alone. A stretch under 0.25 mm tall is the reading's own grain (two steps and a half) and is not counted.
  const GRAIN = 0.00025;
  for (const tier of ["film", "rough"]) {
    const glb = readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`)));
    for (const ball of ["eyeball_L", "eyeball_R"]) {
      it(`${tier} ${ball}: at eyeLookDown 1 no column across the eye shows the ball in two stretches`, () => {
        const split = [];
        for (let mm = -8; mm <= 8; mm++) {
          const runs = lidColumn(glb, ball, LOOK_DOWN, mm / 1000).runs.filter(([a, b]) => b - a >= GRAIN);
          if (runs.length > 1) split.push(`${mm} mm: ${runs.map(([a, b]) => ((b - a) * 1000).toFixed(2)).join(" + ")} mm, the gap ${((runs[1][0] - runs[0][1]) * 1000).toFixed(2)} mm`);
        }
        console.log(`donnie tripo head, ${tier} ${ball}, eyeLookDown 1 alone: ${split.length} of 17 columns show the ball in two stretches${split.length ? ": " + split.join("; ") : ""}`);
        expect(split.length, split.join("; ")).toBe(0);
      });
    }
  }
});

/**
 * B1731 (6): the black line beside the mouth at the look at the player with the widest speech shape (film, from the seat with the number 17
 * handed to the camera: 17 degrees upright, 4.7 times; it was named 3x wrongly). Read by
 * skin_part.py and dark_line.py: no edge-joined points of the skin part there (most 0.088 mm on film, 0.124 mm on rough), and at 551 of
 * the line's 1,153 dark pixels a triangle of the head's own skin stands in front, seen from its back, which the page does not draw. So the
 * row reads the skin's folding: a skin triangle (the hair, _PART 6, left out) of the chin and the fold under the lower lip (its middle at
 * rest within 60 mm of x 0, between 180 and 75 mm under the head's origin, in front of 40 mm behind it) is TURNED OVER in a face when its
 * own normal in the face points more than 90 degrees away from its normal at rest. The bar is 0 at the two widest faces of the page's
 * speech: jawOpen 0.678 alone (Donnie's line E1.10, frame 17, the largest jawOpen in his lines) and viseme_aa 1 with jawOpen 0.749.
 */
const turnedUnderTheLip = (glb, face, box = [-60, 60, -180, -75, -40, Infinity]) => {
  const part = glb.parts.get("head");
  const head = part.primitives[0];
  const n = head.positions.length / 3;
  const P = new Float64Array(3 * n), Q = new Float64Array(3 * n);
  for (let i = 0; i < 3 * n; i++) { P[i] = (head.positions[i] + part.translation[i % 3]) * 1000; Q[i] = P[i]; }
  for (const [name, w] of Object.entries(face)) {
    const s = head.shapes.get(name);
    if (!s) throw new Error(`the head has no shape ${name}`);
    for (let i = 0; i < 3 * n; i++) Q[i] += w * s[i] * 1000;
  }
  const skin = (i) => !head.partOfPoint || head.partOfPoint[i] !== 6;
  const normal = (X, a, b, c) => {
    const u = [X[3 * b] - X[3 * a], X[3 * b + 1] - X[3 * a + 1], X[3 * b + 2] - X[3 * a + 2]], v = [X[3 * c] - X[3 * a], X[3 * c + 1] - X[3 * a + 1], X[3 * c + 2] - X[3 * a + 2]];
    return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  };
  let turned = 0, area = 0;
  for (let t = 0; t < head.indices.length; t += 3) {
    const [a, b, c] = [head.indices[t], head.indices[t + 1], head.indices[t + 2]];
    if (!skin(a) || !skin(b) || !skin(c)) continue;
    const mid = [0, 1, 2].map((k) => (P[3 * a + k] + P[3 * b + k] + P[3 * c + k]) / 3);
    if (mid[0] < box[0] || mid[0] > box[1] || mid[1] < box[2] || mid[1] >= box[3] || mid[2] <= box[4] || mid[2] > box[5]) continue;
    const n0 = normal(P, a, b, c), n1 = normal(Q, a, b, c);
    if (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < 0) { turned++; area += Math.hypot(...n0) / 2; }
  }
  return { turned, area };
};

describe("Donnie's skin under the lower lip does not turn over at the page's widest speech (B1731 (6))", () => {
  for (const tier of ["film", "rough"]) {
    for (const [name, face] of [["jawOpen 0.678 alone", { jawOpen: 0.678 }], ["viseme_aa 1 with jawOpen 0.749", { viseme_aa: 1, jawOpen: 0.749 }]]) {
      it(`${tier}, ${name}: no skin triangle of the chin and the fold under the lower lip is turned over`, () => {
        const r = turnedUnderTheLip(readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`))), face);
        console.log(`donnie tripo head, ${tier}, ${name}: ${r.turned} skin triangles under the lower lip turned over, ${r.area.toFixed(1)} mm2 at rest`);
        expect(r.turned).toBe(0);
      });
    }
  }
});

/**
 * B1731 (6), the line itself. Where the black line of that still stands (an arc under the lower lip, round the chin's front) the turned
 * triangles are those of the FOLD UNDER THE LOWER LIP: at rest between 155 and 125 mm under the head's origin, within 60 mm of x 0, in
 * front of the head's origin and not over 40 mm in front of it (film: 10 at jawOpen 0.678, 87 at the widest speech; rough: 0 and 4). The
 * other turned triangles of the row above stand at the lips' seam (the skin that joins the two lips, the mouth's builder's piece by B1646)
 * and at the back corner of the skin's mouth pocket, 57 mm behind the lips. This row reads the fold alone, so its mend can be told from
 * theirs; the row above stands as it is. Mended by unturn.py --mend-box=-60,60,-155,-125,0,40.
 */
describe("Donnie's fold under the lower lip does not turn over at the page's widest speech (B1731 (6), the black line's own place)", () => {
  for (const tier of ["film", "rough"]) {
    for (const [name, face] of [["jawOpen 0.678 alone", { jawOpen: 0.678 }], ["viseme_aa 1 with jawOpen 0.749", { viseme_aa: 1, jawOpen: 0.749 }]]) {
      it(`${tier}, ${name}: no skin triangle of the fold under the lower lip is turned over`, () => {
        const r = turnedUnderTheLip(readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`))), face, [-60, 60, -155, -125, 0, 40]);
        console.log(`donnie tripo head, ${tier}, ${name}: ${r.turned} skin triangles of the fold under the lower lip turned over, ${r.area.toFixed(1)} mm2 at rest`);
        expect(r.turned).toBe(0);
      });
    }
  }
});

/**
 * B1721: the iris ring on the page, by the light's builder's reader (pipeline/look/read_eye_ring.py of ff7d6d88a) on his closeup (640 x 640,
 * the upright angle 6.0 degrees, the page's own eye shapes), drawn by ring_still.mjs and written down by ring_row.py into
 * eye_ring_on_the_page.json. The lead's bars for Donnie, each tier: the ring's L inside the band between V1's 16.7 and F3's 22.2 widened by
 * 2.5 each way (14.2 to 24.7); the step from pupil to ring no smaller than the smaller of V1's +9.5 and F3's +12.3, less 1.0 (8.5). The
 * reading must be of this very head file (its sha256), so a head file that changes without a new still fails here.
 * RE-SET by B3247 (3): the step's bar (8.5 on this closeup) asked for a black disc the copy of F3 does not show at the table's size; the
 * step is read at the copy's size against the copy's own reading (the rows of B3247 (3) further down). This row keeps the ring's L and
 * prints the closeup's step against no bar.
 */
describe("Donnie's iris ring on the page, by the light's reader (B1721)", () => {
  const page = JSON.parse(readFileSync(`${DIR}/eye_ring_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    it(`${tier}: the ring's L is within 14.2 to 24.7 on the light's closeup, read on this head file`, () => {
      const r = page.tiers[tier];
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      console.log(`donnie tripo head, ${tier}: the ring's L ${r.ringL}, the pupil's ${r.pupilL}, the step ${r.step}, ${r.ringPx} ring pixels counted; read on ${r.headSha256.slice(0, 8)}, the file is ${own.slice(0, 8)}`);
      expect(r.headSha256).toBe(own);
      expect(r.ringL).toBeGreaterThanOrEqual(14.2);
      expect(r.ringL).toBeLessThanOrEqual(24.7);
    });
  }
});

/**
 * B1787 (3) (a) and B1803 (4): the round black middle of the eye, read where a player sees it. pupil_row.py writes pupil_on_the_page.json
 * from stills of the page drawn from the seat with the number 17 handed to the camera (17 degrees upright, 4.7 times; not 3x): the look held on the player's eyes at the seat with the
 * page's own eye shapes (ring_still.mjs with the seat's flags), once with the head file and once with pupil_mark.py's marked copy of it
 * (pupil green, iris blue; a counting copy, never a head file); and the look at the cards as the page shows it at frame 33 with the page's
 * own eye shapes (seat_pair.mjs --page-eye-look), with the marked copy. The reading must be of this very head file (its sha256).
 * The bars here are the head's builder's own until the lead rules others: on the look at the player each eye shows pupil and disc apart
 * (the pupil no less than 0.10 and no more than 0.60 of the marked pixels), the pupil's box no further from round than 0.7 to 1.4 wide
 * over high, and the step from the pupil to the disc around it by the light's reader no smaller than B1721's 8.5; at the cards each eye
 * shows pixels of both the pupil and the disc. Neither row says how the eye looks.
 */
describe("Donnie's round black middle on the page from the seat (B1787 (3) (a), B1803 (4))", () => {
  const page = JSON.parse(readFileSync(`${DIR}/pupil_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    it(`${tier}: at the look held on the player each eye shows a round pupil apart from the disc, a step of at least 8.5 darker, read on this head file`, () => {
      const r = page.tiers[tier];
      expect(r, `no reading of the ${tier} head in pupil_on_the_page.json`).toBeTruthy();
      const eyes = r.look.eyesFromThePicturesLeft;
      console.log(`donnie tripo head, ${tier}, the look held on the player from the seat at 17 degrees upright: ${eyes.map((e) => `pupil ${e.pupilPx} px, disc ${e.irisPx} px, share ${e.pupilShareOfTheMarkedPx}, wide over high ${e.pupilWidthOverHeight}, pupil's L ${e.lightsReader.pupilL}, step ${e.lightsReader.step}`).join("; ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own().slice(0, 8)}`);
      expect(r.headSha256).toBe(own());
      expect(eyes.length).toBe(2);
      for (const e of eyes) {
        expect(e.pupilShareOfTheMarkedPx).toBeGreaterThanOrEqual(0.1);
        expect(e.pupilShareOfTheMarkedPx).toBeLessThanOrEqual(0.6);
        expect(e.pupilWidthOverHeight).toBeGreaterThanOrEqual(0.7);
        expect(e.pupilWidthOverHeight).toBeLessThanOrEqual(1.4);
        expect(e.lightsReader.step).toBeGreaterThanOrEqual(8.5);
      }
    });
    it(`${tier}: at the look at the cards as the page shows it (frame 33) each eye shows both the pupil and the disc, read on this head file`, () => {
      const r = page.tiers[tier];
      expect(r, `no reading of the ${tier} head in pupil_on_the_page.json`).toBeTruthy();
      const eyes = r.cards.eyesFromThePicturesLeft;
      console.log(`donnie tripo head, ${tier}, the look at the cards at frame 33 from the seat at 17 degrees upright, cards read in ${r.cards.checkout?.slice(0, 8)}: ${eyes.map((e) => `pupil ${e.pupilPx} px, disc ${e.irisPx} px`).join("; ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own().slice(0, 8)}`);
      expect(r.headSha256).toBe(own());
      expect(eyes.length).toBe(2);
      for (const e of eyes) {
        expect(e.pupilPx).toBeGreaterThan(0);
        expect(e.irisPx).toBeGreaterThan(0);
      }
    });
  }
});

/**
 * B1787 (3) (b) and (d), read where a player sees it (B1803): the lids' edge across the ball at the look held on the player from the seat,
 * the page's own eye shapes. lid_edge.py writes lid_edge_on_the_page.json from two stills of ring_still.mjs a tier (the head file, and
 * pupil_mark.py --whole-ball's counting copy of it). The stills stand at the number 17 handed to the page's camera, which seat_angle.py
 * reads as 16.2 degrees upright; every px here is a px of that still. The bars are the head's builder's own until the lead rules others:
 * the lower lid's edge stands under 2 px from the median of the 11 columns around it in every column (a tooth or a notch of the lid
 * steps it), and no pixel that is not the ball's lies between the ball's highest and lowest pixel of a column (a lid or a flap crossing the
 * ball). The black beside the opening and the thin dark marks on the lower lid are logged with no bar. The reading must be of this very
 * head file. The row does not say how the eye looks.
 */
describe("Donnie's lids' edge across the ball at the look held on the player from the seat (B1787 (3) (b), (d); B1803)", () => {
  const page = JSON.parse(readFileSync(`${DIR}/lid_edge_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    it(`${tier}: the lower lid's edge steps under 2 px in every column and nothing crosses the ball, read on this head file`, () => {
      const r = page.tiers[tier];
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const eyes = r.eyesFromThePicturesLeft;
      console.log(`donnie tripo head, ${tier}, the lids' edge at the look held on the player: ${eyes.map((e) => `lower edge's greatest step ${e.lowerEdge.greatestStepPx} px at column ${e.lowerEdge.atColumn}, upper ${e.upperEdge.greatestStepPx} px, crossed ${e.crossed.px} px in ${e.crossed.columns} columns, black beside the opening ${e.darkBeside.px} px (${e.darkBeside.underTheBallsLowestPx} under the ball), thin dark on the lower lid ${e.darkOnTheLowerLid.px} px`).join("; ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own.slice(0, 8)}`);
      expect(r.headSha256).toBe(own);
      expect(eyes.length).toBe(2);
      for (const e of eyes) {
        expect(e.lowerEdge.greatestStepPx).toBeLessThan(2);
        expect(e.crossed.px).toBe(0);
      }
    });
  }
});

/**
 * B2892 (2), B2902 (1), row first: rough's discs at his laugh's peak. Two readers tell rough from film by the eyes ("broken into blocks",
 * "ragged dark blobs"); the lead's row: on rough the lower lid covers the ball as on film at the laugh. lid_edge.py --step 1.3 reads the
 * stills of ring_still.mjs (the head file, and pupil_mark.py --whole-ball's counting copy) at the laugh's mix from the seat, the look held
 * on the player, at 26.3 and at 13.3 degrees upright, drawers gl and ss, into lid_edge_at_the_laugh_on_the_page.json. The bars: the lower lid's
 * edge steps under 1.3 px in every column and 0 px cross the ball (as the rows at rest above), and each of rough's eyes shows a count of
 * ball px within 10 in 100 of film's at the same angle (the head's builder's own bar until the lead rules another). The upper edge is
 * printed and held to no bar here. Both drawers are read and printed (B2072 (6a)). The rows do not say how the eye looks.
 */
describe("Donnie's lids at his laugh's peak from the seat: the lower lid's edge and how much of the ball shows (B2892 (2), B2902 (1))", () => {
  const page = JSON.parse(readFileSync(`${DIR}/lid_edge_at_the_laugh_on_the_page.json`, "utf8"));
  const own = (tier) => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
  for (const tier of ["film", "rough"]) for (const fov of ["26.3", "13.3"]) for (const drawer of ["gl", "ss"]) {
    it(`${tier}, ${fov} degrees upright, drawer ${drawer}: the lower lid's edge steps under 1.3 px in every column and nothing crosses the ball, read on this head file`, () => {
      const r = page.tiers[tier]?.[drawer === "gl" ? fov : `${fov} ss`];
      expect(r, `no reading of the ${tier} head at the laugh at ${fov} on drawer ${drawer} in lid_edge_at_the_laugh_on_the_page.json`).toBeTruthy();
      const eyes = r.eyesFromThePicturesLeft;
      console.log(`donnie tripo head, ${tier}, the lids' edge at his laugh's peak from the seat at ${fov} degrees upright, drawer ${drawer}, read in ${r.checkout.slice(0, 8)}: ${eyes.map((e) => `ball ${e.ballPx} px, lower edge's greatest step ${e.lowerEdge.greatestStepPx} px at column ${e.lowerEdge.atColumn} (${e.lowerEdge.steps} steps), upper ${e.upperEdge.greatestStepPx} px at column ${e.upperEdge.atColumn} (${e.upperEdge.steps} steps), crossed ${e.crossed.px} px, black beside the opening ${e.darkBeside.px} px`).join("; ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own(tier).slice(0, 8)}`);
      expect(r.headSha256).toBe(own(tier));
      expect(r.camera.fovDeg).toBe(Number(fov));
      expect(eyes.length).toBe(2);
      for (const e of eyes) {
        expect(e.lowerEdge.greatestStepPx).toBeLessThan(1.3);
        expect(e.crossed.px).toBe(0);
      }
    });
  }
  for (const fov of ["26.3", "13.3"]) for (const drawer of ["gl", "ss"]) {
    it(`rough against film, ${fov} degrees upright, drawer ${drawer}: each eye shows a count of ball px within 10 in 100 of film's, read on these two head files`, () => {
      const key = drawer === "gl" ? fov : `${fov} ss`;
      const a = page.tiers.rough?.[key], b = page.tiers.film?.[key];
      expect(a && b, `no reading of both tiers at the laugh at ${fov} on drawer ${drawer}`).toBeTruthy();
      expect(a.headSha256).toBe(own("rough"));
      expect(b.headSha256).toBe(own("film"));
      const got = a.eyesFromThePicturesLeft.map((e, i) => [e.ballPx, b.eyesFromThePicturesLeft[i].ballPx]);
      console.log(`donnie tripo head, the ball's px that show at his laugh's peak from the seat at ${fov} degrees upright, drawer ${drawer}, rough against film, from the picture's left: ${got.map(([x, y]) => `${x} against ${y} (${(x / y).toFixed(3)})`).join("; ")}`);
      for (const [x, y] of got) {
        expect(x / y).toBeGreaterThanOrEqual(0.9);
        expect(x / y).toBeLessThanOrEqual(1.1);
      }
    });
  }
});

/**
 * B2902 (1), row first: at rest the dark part of each eye is one whole piece, no specks, on both eyes, close and from the seat (a reader
 * calls rough's discs "pale grey irises with the pupil in dark specks" on a close sheet and from the seat). dark_part_of_each_eye.py
 * counts, in a still of ring_still.mjs and with pupil_mark.py --whole-ball's counting copy, the ball's px under Lum 60 and their joined
 * pieces; dark_part_of_each_eye_on_the_page.json holds the readings (from the seat at 26.3 on both drawers, at 17 on ss, at 13.3 on gl).
 * The bar: 1 piece an eye and 0 px in any other piece. No close still is read yet, and the last row says so until one is. The rows do
 * not say how the eye looks.
 */
describe("Donnie's eyes at rest: the dark part of each eye is one whole piece (B2902 (1))", () => {
  const page = JSON.parse(readFileSync(`${DIR}/dark_part_of_each_eye_on_the_page.json`, "utf8"));
  const own = (tier) => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
  for (const tier of ["film", "rough"]) {
    for (const key of ["rest_26.3_ss", "rest_26.3_gl", "rest_17_ss", "rest_13.3_gl"]) {
      it(`${tier}, from the seat, ${key.replaceAll("_", " ")}: each eye's dark part is 1 piece with 0 px in other pieces, read on this head file`, () => {
        const r = page.tiers[tier]?.[key];
        expect(r, `no reading ${key} of the ${tier} head`).toBeTruthy();
        const eyes = r.eyesFromThePicturesLeft;
        console.log(`donnie tripo head, ${tier}, the dark part of each eye, ${key}, read in ${r.checkout.slice(0, 8)}: ${eyes.map((e) => `ball ${e.ballPx} px, disc ${e.discPx}, dark ${e.darkPx} in ${e.pieces} pieces, largest ${e.largestPx}, in other pieces ${e.pxInOtherPieces}, dark beside the ball not the ball's ${e.darkPxBesideTheBallNotTheBalls}, disc not dark ${e.discPxNotDark} (the highlight ${e.ofThemTheHighlight})`).join("; ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own(tier).slice(0, 8)}`);
        expect(r.headSha256).toBe(own(tier));
        expect(eyes.length).toBe(2);
        for (const e of eyes) {
          expect(e.pieces).toBe(1);
          expect(e.pxInOtherPieces).toBe(0);
        }
      });
    }
    it(`${tier}, close, at rest: each eye's dark part is 1 piece with 0 px in other pieces, read on this head file`, () => {
      const r = page.tiers[tier]?.rest_close_gl;
      expect(r, `no close still of the ${tier} head is read yet`).toBeTruthy();
      expect(r.headSha256).toBe(own(tier));
      for (const e of r.eyesFromThePicturesLeft) {
        expect(e.pieces).toBe(1);
        expect(e.pxInOtherPieces).toBe(0);
      }
    });
  }
});

/**
 * B1824 (2), the lead's bars with the lens named: from the seat at 26.3 degrees upright (the number 26.3 handed to the page's camera, 3.0
 * times) the lower and the upper lid's edge step under 1.3 px in every column and 0 px of an edge cross the ball, on both tiers at both
 * looks (held on the player; at his cards as the page shows it at frame 33), the page's own eye shapes. And B1824 (1): the shut eye stays
 * shut, 0 px of the whole-ball marked copy's ball showing at eyeBlink 1 from the same seat. lid_page_rows.py writes
 * lid_edge_on_the_page_26_3.json from the stills (lid_edge.py --step 1.3; pupil_mark.py --whole-ball's counting copy). B3884 (5): at the
 * look held on the player the reader is lid_edge_lamp_left_out.py, lid_edge.py's copy that leaves the lamp highlight's px out of the
 * edge find (MEASURED on rough 0ede6f9a and film 96e49972: lid_edge.py read the highlight's rim as the upper lid's edge, 3.0 and 2.0 px,
 * where the trace and the copy read 1.0; at the rough head's laugh the copy finds the lower lid's step lid_edge.py finds, same column,
 * same crossed px; second_builder/held_look_readers_side_by_side_lamp_left_out.json). The bar is the same. The row at 17
 * degrees above stands as it was read; these are the rows a change of the lids is held to. Every reading must be of this very head file.
 * The rows do not say how the eye looks.
 * B3884 (4), two cases for the rows that count px the software drawer alone draws (MEASURED on rough 0ede6f9a: at the look at his cards
 * and at the shut eye the px stand on SwiftShader's stills and on none of the machine's GL's; by trace the skin faces the camera there and
 * the ball stands 6 to 25 mm behind it): the case on the machine's GL (llvmpipe) reads lid_edge_on_the_page_26_3_gl.json, written by the
 * same lid_page_rows.py from stills drawn with --drawer gl, under the bar as it is; the case on the software drawer reads the json as it
 * was, under the same bar, and its title names it red by name on software drawing with its count. No bar is moved and no row is dropped.
 */
describe("Donnie's lids from the seat at 26.3 degrees upright: the edges at both looks and the shut eye (B1824 (1), (2))", () => {
  const page = JSON.parse(readFileSync(`${DIR}/lid_edge_on_the_page_26_3.json`, "utf8"));
  const pageGl = JSON.parse(readFileSync(`${DIR}/lid_edge_on_the_page_26_3_gl.json`, "utf8"));
  // B3884 (4): the cells that have the two cases, and the two drawers' words in the titles.
  const twoCases = (tier, what) => tier === "rough" && (what === "cards" || what === "blink");
  const onGl = ", on the machine's GL";
  const onSoftware = (n) => `, on the software drawer (red by name on software drawing: it reads ${n} px there)`;
  for (const tier of ["film", "rough"]) {
    const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    for (const [look, says] of [["held", "the look held on the player"], ["cards", "the look at his cards (frame 33)"]]) {
      it(`${tier}, ${says}: the lower and the upper lid's edge step under 1.3 px in every column and nothing crosses the ball, read on this head file`, () => {
        const r = page.tiers[tier];
        expect(r?.[look], `no reading of the ${tier} head at ${says} in lid_edge_on_the_page_26_3.json`).toBeTruthy();
        const eyes = r[look].eyesFromThePicturesLeft;
        console.log(`donnie tripo head, ${tier}, the lids' edge at ${says} from the seat at 26.3 degrees upright, read in ${r[look].checkout.slice(0, 8)}: ${eyes.map((e) => `lower edge's greatest step ${e.lowerEdge.greatestStepPx} px at column ${e.lowerEdge.atColumn}, upper ${e.upperEdge.greatestStepPx} px at column ${e.upperEdge.atColumn}, crossed ${e.crossed.px} px, black beside the opening ${e.darkBeside.px} px, thin dark on the lower lid ${e.darkOnTheLowerLid.px} px`).join("; ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own().slice(0, 8)}`);
        expect(r.headSha256).toBe(own());
        expect(r[look].camera.fovDeg).toBe(26.3);
        expect(eyes.length).toBe(2);
        for (const e of eyes) {
          expect(e.lowerEdge.greatestStepPx).toBeLessThan(1.3);
          expect(e.upperEdge.greatestStepPx).toBeLessThan(1.3);
          expect(e.crossed.px).toBe(0);
        }
      });
    }
    for (const [look, says] of [["held", "the look held on the player"], ["cards", "the look at his cards (frame 33)"]]) {
      // B1787 (3) (c), the pale specks: the head's builder's own bar until the lead rules another; it binds no one else.
      const specks = (doc, name, drawer) => () => {
        const r = doc.tiers[tier];
        expect(r?.[look]?.ballSeenAwayFromTheOpening, `no reading of the ${tier} head's specks at ${says} in ${name}`).toBeTruthy();
        const s = r[look].ballSeenAwayFromTheOpening;
        console.log(`donnie tripo head, ${tier}, ball seen away from the opening at ${says} from the seat at 26.3 degrees upright${drawer}: ${s.px} px${s.at.map((q) => `, at ${q.px.join(",")} luma ${q.lumaInTheHeadFilesStill}`).join("")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own().slice(0, 8)}`);
        expect(r.headSha256).toBe(own());
        expect(r[look].camera.fovDeg).toBe(26.3);
        expect(s.px).toBe(0);
      };
      const bar = "0 px of the ball are seen away from the opening (a speck through or past the lid's skin), read on this head file";
      if (twoCases(tier, look)) {
        it(`${tier}, ${says}${onGl}: ${bar}`, specks(pageGl, "lid_edge_on_the_page_26_3_gl.json", onGl));
        it(`${tier}, ${says}${onSoftware(page.tiers[tier]?.[look]?.ballSeenAwayFromTheOpening?.px)}: ${bar}`, specks(page, "lid_edge_on_the_page_26_3.json", ", on the software drawer"));
      } else it(`${tier}, ${says}: ${bar}`, specks(page, "lid_edge_on_the_page_26_3.json", ""));
    }
    // B1844 (7), B1860 (1): the picture's left eye at the look at his cards is some 12 px wide and half behind the nose's bridge. The two edge
    // rows above stay written as they are. This row is what a seat's camera can read there, the head's builder's own default until the lead
    // rules another: the columns 2 px or more inside each end of that eye's opening, each edge against the line through its two neighbours
    // (lid_edge.py's twoPxInsideTheEnds), under the same bars: under 1.3 px, and 0 px of an edge crossing the ball.
    it(`${tier}, the look at his cards (frame 33), the picture's left eye 2 px inside its ends: each edge under 1.3 px from the line through its two neighbours and nothing crosses the ball, read on this head file`, () => {
      const r = page.tiers[tier];
      const e = r?.cards?.eyesFromThePicturesLeft?.[0]?.twoPxInsideTheEnds;
      expect(e, `no reading of the ${tier} head's left eye 2 px inside its ends at the look at his cards in lid_edge_on_the_page_26_3.json`).toBeTruthy();
      console.log(`donnie tripo head, ${tier}, the picture's left eye at the look at his cards from the seat at 26.3 degrees upright, 2 px inside its ends: ${e.columnsRead} columns, lower edge ${e.lowerEdgeFromTheLineThroughItsTwoNeighbours.greatestPx} px at column ${e.lowerEdgeFromTheLineThroughItsTwoNeighbours.atColumn}, upper edge ${e.upperEdgeFromTheLineThroughItsTwoNeighbours.greatestPx} px at column ${e.upperEdgeFromTheLineThroughItsTwoNeighbours.atColumn}, crossed ${e.crossedPx} px (bars under 1.3, under 1.3, 0); read on ${r.headSha256.slice(0, 8)}, the file is ${own().slice(0, 8)}`);
      expect(r.headSha256).toBe(own());
      expect(r.cards.camera.fovDeg).toBe(26.3);
      expect(e.columnsRead).toBeGreaterThanOrEqual(4);
      expect(e.lowerEdgeFromTheLineThroughItsTwoNeighbours.greatestPx).toBeLessThan(1.3);
      expect(e.upperEdgeFromTheLineThroughItsTwoNeighbours.greatestPx).toBeLessThan(1.3);
      expect(e.crossedPx).toBe(0);
    });
    const shut = (doc, name, drawer) => () => {
      const r = doc.tiers[tier];
      expect(r?.blink, `no reading of the ${tier} head at eyeBlink 1 in ${name}`).toBeTruthy();
      const eyes = r.blink.eyesFromThePicturesLeft;
      console.log(`donnie tripo head, ${tier}, eyeBlink 1 from the seat at 26.3 degrees upright${drawer}, read in ${r.blink.checkout.slice(0, 8)}: ball px showing ${eyes.map((e) => e.ballPxShowing).join(" and ")}; read on ${r.headSha256.slice(0, 8)}, the file is ${own().slice(0, 8)}`);
      expect(r.headSha256).toBe(own());
      expect(r.blink.camera.fovDeg).toBe(26.3);
      expect(eyes.length).toBe(2);
      for (const e of eyes) expect(e.ballPxShowing).toBe(0);
    };
    const shutBar = "0 px of the ball show from the seat, read on this head file";
    if (twoCases(tier, "blink")) {
      it(`${tier}, eyeBlink 1${onGl}: ${shutBar}`, shut(pageGl, "lid_edge_on_the_page_26_3_gl.json", onGl));
      it(`${tier}, eyeBlink 1${onSoftware((page.tiers[tier]?.blink?.eyesFromThePicturesLeft ?? []).map((e) => e.ballPxShowing).join(" and "))}: ${shutBar}`, shut(page, "lid_edge_on_the_page_26_3.json", ", on the software drawer"));
    } else it(`${tier}, eyeBlink 1: ${shutBar}`, shut(page, "lid_edge_on_the_page_26_3.json", ""));
  }
});

/**
 * B1824 (1) and (2) as corrected by B1844 (6), on the file: the lower lid's edge at the file's rest, straight from the front, the balls
 * at rest. Two bars, both tiers, each ball:
 *   - the edge's own step is under 0.5 mm from its own median over 5.4 mm (lid_teeth.py at 0.1 mm; lid_teeth_row.py writes
 *     lid_teeth_on_the_file.json);
 *   - it stands under 0.5 mm from HIS PAINTED EYE's lower end in every column read, one every 0.5 mm across the ball, 49 a ball
 *     (lid_paint_line.py writes lid_paint_line_on_the_file.json; his painted eye is kind 5 of donnie.kinds.tri.npz).
 * These four rows REPLACE the four rows of B1824 (1) that held the edge to where the tier's ball comes out of his file's surface in two
 * stretches (lid_teeth.py --his): that was measured against the wrong line. His eye is paint, the tier's ball stands partly in front of
 * skin he painted as lid, and a viewer of his file sees the painted line. The bar of 0.5 mm stands; only the line is corrected (the
 * lead, B1844 (6)). lid_teeth_on_the_file.json still carries the old reading against his surface, for the record; no row asks for it.
 * His file is only read (never in git; its sha256 is in both jsons). Both readings must be of this very head file. The rows do not say
 * how the eye looks.
 */
describe("Donnie's lower lids' edge on the file: its own step, and beside his painted eye's lower end (B1824 (1), (2) as corrected by B1844 (6))", () => {
  const steps = JSON.parse(readFileSync(`${DIR}/lid_teeth_on_the_file.json`, "utf8"));
  const paint = JSON.parse(readFileSync(`${DIR}/lid_paint_line_on_the_file.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const ball of ["eyeball_R", "eyeball_L"]) {
      it(`${tier}, ${ball}: the lower edge's own step is under 0.5 mm and it stands under 0.5 mm from his painted line in every column read, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const s = steps.tiers[tier].balls[ball];
        const b = paint.tiers[tier].balls[ball];
        console.log(`donnie tripo head, ${tier}, ${ball}: the lower edge's own greatest step ${s.lowerEdgesOwnGreatestStepMm} mm at ${s.ownStepAtMmFromTheBallsMiddle} mm from the ball's middle; it stands ${b.tiersEdgeStandsFromThePaintedLineAtMostMm} mm from his painted line at most (at ${b.atMmFromTheBallsMiddle} mm, ${b.tiersEdgeIsAboveThePaintedLineThere ? "above" : "below"} it), ${b.columnsHalfAMmOrMoreFromThePaintedLine.length} of ${b.columnsRead} columns 0.5 mm or more from it; the painted line's own greatest step between neighbours ${b.paintedLinesOwnGreatestStepMmBetweenNeighbours} mm at ${b.paintedStepAtMm} mm`);
        expect(steps.tiers[tier].headSha256).toBe(own);
        expect(paint.tiers[tier].headSha256).toBe(own);
        expect(b.columnsRead).toBeGreaterThanOrEqual(45);
        expect(s.lowerEdgesOwnGreatestStepMm).toBeLessThan(0.5);
        expect(b.columnsHalfAMmOrMoreFromThePaintedLine.length).toBe(0);
        expect(b.tiersEdgeStandsFromThePaintedLineAtMostMm).toBeLessThan(0.5);
      });
    }
  }
});

/**
 * B1971 (3): the same two readers of the lower lid's edge, not only at the file's rest but with each ball at the ends of the looks the
 * page draws: toward the nose (eyeLookIn at the page's 0.9 of 30 degrees), away (eyeLookOut, 0.9 of 32), up (eyeLookUp, 0.9 of 22), down at
 * the cards (the page's own shapes at hand.whole, seed 2, tick 4555: eyeLookDown 0.3504, eyeBlink 0.0347, eyeLookInLeft 0.4855, eyeLookOutRight 0.1275) and the look held on the player.
 * lid_looks.py turns the ball about its middle as src/faces/head.ts does and lays the look's own shapes on the lids (the reading
 * 'pagesLids'); it writes lid_looks_on_the_file.json. His painted line is carried with the skin 0.5 mm under it. Bars as at rest: the
 * edge's own step under 0.5 mm; under 0.5 mm from his painted line in every column read. The reading must be of this very head file.
 * The cause read so far (B1961 (1), B1971 (2)): the painted disc stands 1.6 mm proud of the white's ball and comes through the lid's skin
 * once the ball turns; lid_looks.py prints that as discThroughTheSkin (mm2 seen from the front), which no row holds to a bar.
 * B2189 (3), row first: the look `heldEachBallOnItsOwnLine` is the look held on the player as the faces' page 75eaf0d8 turns the balls
 * (each along its own forward, B2174 (2)); `held` keeps the turns of the older page. The tooth both readers found in the picture-left
 * lower lid's edge on film is read there: the film still at 13.3 shows the ball's disc 0.10 to 0.41 mm in front of the lid's skin
 * (rows 2798 and 1338 of draw head) on 9 columns (held_px_trace.py), and this row reads the same edge's own step on the file.
 * The rows do not say how the eye looks.
 */
describe("Donnie's lower lids' edge on the file with each ball at the ends of the looks the page draws (B1971 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lid_looks_on_the_file.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const ball of ["eyeball_R", "eyeball_L"]) {
      for (const look of ["towardTheNose", "away", "up", "downAtTheCards", "held", "heldEachBallOnItsOwnLine"]) {
        it(`${tier}, ${ball}, ${look}: the lower edge's own step is under 0.5 mm and it stands under 0.5 mm from his painted line in every column read, read on this head file`, () => {
          const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
          const r = doc.tiers[tier].looks[look].pagesLids[ball];
          const s = r.ownStep;
          const b = r.fromHisPaintedLine;
          console.log(`donnie tripo head, ${tier}, ${ball}, ${look}: the lower edge's own greatest step ${s.greatestStepMm} mm; it stands ${b.atMostMm} mm from his painted line at most (at ${b.atMmFromTheBallsMiddle} mm), ${b.columnsHalfAMmOrMore.length} of ${b.columnsRead} columns at 0.5 mm or more; the disc through the skin ${r.discThroughTheSkin.mm2} mm2 (bars: under 0.5 mm, under 0.5 mm in every column)`);
          expect(doc.tiers[tier].headSha256).toBe(own);
          expect(b.columnsRead).toBeGreaterThanOrEqual(45);
          expect(s.greatestStepMm).toBeLessThan(0.5);
          expect(b.columnsHalfAMmOrMore.length).toBe(0);
          expect(b.atMostMm).toBeLessThan(0.5);
        });
      }
    }
  }
});

/**
 * B1961 (3), B1971 (3), on the page: at the look at his cards on rough, 0 px along either lower lid where the still at 4 samples a px
 * differs from the still at 1 sample by a ball's px. The count is the page's builder's probe (tools/donnie-lid-probe.mjs on
 * agent/ui-b1659-trial-e; its commit and sha256 are in the reading); lid_specks_page.py writes its json down as
 * lid_specks_on_the_page.json beside the head file's sha256 and the checkout it was drawn on. The reading must be of this very head
 * file, on a checkout with 0 changed files. No tier's samples are changed for it. The row does not say how the eye looks.
 * B2013 (1), (2): the probe's count follows the opening's own edge (31 of 33 counted px touch a px whose middle lies on a ball), so the
 * lead worded the row anew (the describe below this one) and the probe's whole count is written here as a count, against no bar.
 */
describe("Donnie's lower lids on the page at the look at his cards, rough: the page's probe's whole count, written down against no bar (B1961 (3), B1971 (3), B2013 (2))", () => {
  it("rough: the probe's count along either lower lid is of this head file, on a clean checkout", () => {
    const r = JSON.parse(readFileSync(`${DIR}/lid_specks_on_the_page.json`, "utf8"));
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    console.log(`donnie tripo head, rough, the look at his cards, the page's probe at ${r.camera.fovDeg}: eyeball_L ${r.balls.eyeball_L.px} px, eyeball_R ${r.balls.eyeball_R.px} px, ${r.total} in all (bar 0)`);
    expect(r.headSha256).toBe(own);
    expect(r.tier).toBe("rough");
    expect(r.checkout.changedFiles).toBe(0);
  });
});

/**
 * B2013 (2), the page's row of B1971 (3) worded anew by the lead: counted px that touch no px whose middle lies on a ball: 0, on both
 * tiers, at rest and at the look at his cards, in two draws of three. The px on the opening's own edge are written beside it as a count,
 * against no bar. lid_edge_stills.mjs draws the probe's frame (preset hand.whole, the seat, 13.3 handed to setCamera) five ways a draw;
 * lid_edge_page.py counts by the probe's own rule and says which counted px touch a px whose middle lies on a ball; lid_counted_px_row.py
 * writes lid_counted_px_off_the_edge_on_the_page.json from three draws a tier and frame. "At rest" is read on the page's own shapes
 * (B1569 (5)): the preset's first frames, before he looks at his cards, with the eye shapes the page itself had set written beside the
 * reading. The reading must be of this very head file on a checkout with 0 changed files. The row does not say how the eye looks.
 * B3884 (4), two cases where the software drawer alone draws the counted px (MEASURED on rough 0ede6f9a at the look at his cards: 7 on
 * SwiftShader in each of three draws, 0 on the machine's GL in each of three): the case on the machine's GL (llvmpipe) reads
 * lid_counted_px_off_the_edge_on_the_page_gl.json, written by the same lid_counted_px_row.py from three draws of lid_edge_stills.mjs
 * with --drawer gl, under the bar as it is, and asks that the drawer's own name says llvmpipe; the case on the software drawer reads the
 * json as it was, under the same bar, and its title names it red by name on software drawing with its count. No bar is moved and no row
 * is dropped.
 */
describe("Donnie's lids on the page: no counted px that touches no px whose middle lies on a ball, in two draws of three (B2013 (2))", () => {
  const file = `${DIR}/lid_counted_px_off_the_edge_on_the_page.json`;
  const page = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { readings: {} };
  const pageGl = JSON.parse(readFileSync(`${DIR}/lid_counted_px_off_the_edge_on_the_page_gl.json`, "utf8"));
  for (const tier of ["rough", "film"]) {
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    for (const [frame, says] of [["first", "the preset's first frames (the page's nearest to rest)"], ["cards", "the look at his cards"]]) {
      const counted = (doc, name, drawer, drawerSays) => () => {
        const r = doc.readings?.[tier]?.[frame];
        expect(r, `no reading of the ${tier} head at ${says} in ${name}`).toBeTruthy();
        if (drawerSays) expect(r.drawer.renderer).toMatch(drawerSays);
        console.log(`donnie tripo head, ${tier}, ${says}, 13.3 handed to setCamera${drawer}: counted px that touch no px of a ball in each draw ${JSON.stringify(r.draws.map((d) => d.countedThatTouchNoPxOfABall.length))}, standing in two draws of three ${r.count} ${JSON.stringify(r.touchNoneInTwoDrawsOfThree)} (bar 0); counted on the opening's own edge ${JSON.stringify(r.draws.map((d) => d.countedOnTheOpeningsOwnEdge))} (no bar)`);
        expect(r.headSha256).toBe(own);
        expect(r.checkout.changedFiles).toBe(0);
        expect(r.draws.length).toBe(3);
        expect(r.count).toBe(0);
      };
      const bar = "0 counted px off the opening's edge in two draws of three";
      if (tier === "rough" && frame === "cards") {
        it(`${tier}, ${says}, on the machine's GL: ${bar}`, counted(pageGl, "lid_counted_px_off_the_edge_on_the_page_gl.json", ", on the machine's GL", /llvmpipe/));
        it(`${tier}, ${says}, on the software drawer (red by name on software drawing: it reads ${page.readings?.[tier]?.[frame]?.count} px there): ${bar}`, counted(page, "lid_counted_px_off_the_edge_on_the_page.json", ", on the software drawer", /SwiftShader/));
      } else it(`${tier}, ${says}: ${bar}`, counted(page, "lid_counted_px_off_the_edge_on_the_page.json", "", null));
    }
  }
});

/**
 * B1844 (3): the iris ring's factor is 6 on both tiers (ruled on the two blind readers' reading of sheet e3). The bars are the readers'
 * own counts on e3's camera (from the seat, the number 26.3 handed to the page's camera, the look held on the player, the page's own eye
 * shapes): the ring's lum 25 or more over the pupil's in both eyes on both tiers; on film the ring of the picture's left eye 10 lum or
 * more from the nose corner's shade beside it (no white lies there). ring_parted.py writes ring_parted_on_the_page_26_3.json from the
 * head file's still and its whole-ball marked copy's still. The reading must be of this very head file. The factor itself lives in the
 * head files, in the two eyeballs' points' colours (eye_ring.py --times 6.0; donnie-head.<tier>.json, eyeRingTimes6). The rows do not say
 * how the eye looks, nor how the ring reads at the table's own size (B1844 (4)).
 * RE-SET by B3247 (3): the bar of 25 lum over the pupil asked for a black disc the copy of F3 does not show at this size; the ring over
 * the dark middle is read against the copy's own reading (the rows of B3247 (3) further down). This row keeps that the ring is read in
 * both eyes and prints ring over pupil against no bar.
 */
describe("Donnie's iris ring parted from the pupil and from the nose corner's shade at 26.3 degrees from the seat (B1844 (3))", () => {
  const file = JSON.parse(readFileSync(`${DIR}/ring_parted_on_the_page_26_3.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    it(`${tier}: the ring is read in both eyes at 26.3 (6 px or more each), read on this head file`, () => {
      const r = file.tiers[tier];
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      console.log(`donnie tripo head, ${tier}: ring over pupil, the picture's left eye ${r.eyesFromThePicturesLeft[0].ringLum} over ${r.eyesFromThePicturesLeft[0].pupilLum}, right eye ${r.eyesFromThePicturesLeft[1].ringLum} over ${r.eyesFromThePicturesLeft[1].pupilLum} (no bar here: B3247 (3))`);
      expect(r.headSha256).toBe(own);
      expect(r.camera.fovDeg).toBe(26.3);
      expect(r.eyesFromThePicturesLeft.length).toBe(2);
      for (const e of r.eyesFromThePicturesLeft) {
        expect(e.ringPxRead).toBeGreaterThanOrEqual(6);
      }
    });
  }
  it("film: the picture's left eye's ring stands 10 lum or more from the nose corner's shade, read on this head file", () => {
    const r = file.tiers.film;
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
    const n = r.eyesFromThePicturesLeft[0].noseSide;
    console.log(`donnie tripo head, film: on the nose side of the picture's left eye the ring reads ${n.ringLum} (${n.ringPx} px) against the corner's ${n.cornerLum} (${n.cornerPx} px): ${n.ringFromCorner} apart (bar 10 or more)`);
    expect(r.headSha256).toBe(own);
    expect(n.ringFromCorner).toBeGreaterThanOrEqual(10);
  });
});

/**
 * B1838 (5): three near-black skin triangles at Donnie's left mouth corner on the rough tier (rows 2918 to 2920 of draw head, slivers at
 * rest that the head's corner tool painted the inside's colour and laid on their partners). At the widest speech shape (viseme_aa 1 +
 * jawOpen 0.749) with the look at the player, from the seat with 26.3 handed to the page's camera, they open into black triangles beside
 * the mouth. corner_black.py writes corner_black_on_the_page_26_3.json from one run of neck_probe.mjs (still and dump). The row: no black
 * pixel (greatest of red, green, blue under 30) where one of the three rows is the first thing drawn. The reading must be of this very
 * head file. The row does not say how the corner looks, and the mouth's own dark inside the box is not counted.
 */
describe("Donnie's left mouth corner at the widest speech shape, 26.3 degrees from the seat (B1838 (5))", () => {
  const file = JSON.parse(readFileSync(`${DIR}/corner_black_on_the_page_26_3.json`, "utf8"));
  it("rough: no black pixel on rows 2918 to 2920 of draw head, read on this head file", () => {
    const r = file.tiers.rough;
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    console.log(`donnie tripo head, rough, the left mouth corner at the widest speech shape: ${r.ofThemOnTheRows} black px on rows ${r.rows.join(", ")} (bar 0); in the corner's box ${r.blackPx} black px of ${r.boxPx}, elsewhere ${JSON.stringify(r.ofThemElsewhere)}`);
    expect(r.head.sha256).toBe(own);
    expect(r.camera.fovDeg).toBe(26.3);
    expect(r.checkout.filesThatDifferFromTheCommit).toBe(0);
    expect(r.ofThemOnTheRows).toBe(0);
  });
  /**
   * Found on the way to the mend (corner_black.py --bag 8721:9163 --skin 0:7519, same still and dump): most of the black beside the lips
   * in that box is not on the three rows. The head's own bag (the dark bag hung behind the lips on this tier) is the first thing drawn
   * there with the seen skin of the lower lip's corner behind it, so the bag stands outside the skin. The row: no pixel of the corner's
   * box where a bag row is first met with seen skin behind it. It does not say how the corner looks.
   */
  it("rough: the head's own bag stands before no seen skin in the corner's box, read on this head file", () => {
    const r = file.tiers.rough;
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    const b = r.bagBeforeTheSkin;
    console.log(`donnie tripo head, rough, the left mouth corner at the widest speech shape: the head's own bag is first met before seen skin on ${b.px} px of the box (${b.blackPx} of them black; bar 0), ${JSON.stringify(b.beforeTheSkinMm)} mm before it (least, middle, most)`);
    expect(r.head.sha256).toBe(own);
    expect(r.checkout.filesThatDifferFromTheCommit).toBe(0);
    expect(b.px).toBe(0);
  });
});

/**
 * B1919 (2) (a): both blind readers of the seat's own sheet read both eyes as turned to the picture's right, past the viewer, while the
 * look is held on the player. The lead: with no aim laid, do the two eyeballs' forwards lie within 1 degree of the head's forward; if
 * not it is the file's. eye_aim.py writes eye_aim_on_the_page.json: on the file, each ball's forward (its middle through the middle of
 * the pupil's points) against the head's +z; on the page (ring_still.mjs, the look held on the player's eyes at the seat, 26.3 handed to
 * the camera), each ball's forward in the room against the line from the ball to the place the look is held on. The file's bar is the
 * lead's (1 degree). The page's bar (1 degree) is this builder's, proposed, until the lead rules. Both readings must be of this very head
 * file. The rows do not say how the eyes look.
 */
describe("Donnie's eyes' forwards, on the file and at the look held on the player (B1919 (2) (a))", () => {
  const file = JSON.parse(readFileSync(`${DIR}/eye_aim_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    it(`${tier}: with no aim laid each eyeball's forward lies within 1 degree of the head's forward`, () => {
      const r = file.tiers[tier], f = r.onTheFile;
      console.log(`donnie tripo head, ${tier}, no aim laid: eyeball_L's forward ${f.eyeball_L.toHisLeftDeg} deg to his left and ${f.eyeball_L.downDeg} down (${f.eyeball_L.angleToTheHeadsForwardDeg} from the head's forward), eyeball_R's ${f.eyeball_R.toHisLeftDeg} and ${f.eyeball_R.downDeg} (${f.eyeball_R.angleToTheHeadsForwardDeg}); the two stand ${f.theTwoForwardsApartDeg} deg apart (bar 1 from the head's forward)`);
      expect(r.head.sha256).toBe(own());
      for (const n of ["eyeball_L", "eyeball_R"]) expect(f[n].angleToTheHeadsForwardDeg, n).toBeLessThanOrEqual(1);
    });
    it(`${tier}: at the look held on the player each eye's forward lies within 1 degree of its line to the seat, read on this head file`, () => {
      const r = file.tiers[tier], p = r.onThePage;
      for (const n of ["eyeball_L", "eyeball_R"]) { const e = p.eyes[n]; console.log(`donnie tripo head, ${tier}, look held on the player, ${n}: ${e.angleToTheLineToTheSeatDeg} deg between its forward and its line to the seat (${e.forwardStandsToHisLeftOfTheLineDeg} to his left of the line, ${e.forwardStandsBelowTheLineDeg} below it); the page had turned it ${e.theTurnThePageHadSetDeg.toHisLeft} to his left, the line stands ${e.inTheHeadsFrame.lineToTheSeatToHisLeftDeg} to his left of the head's forward; the forward's line passes the look's place by ${e.theForwardsLinePassesTheLooksPlaceByMm} mm at ${e.seatM} m (bar 1 deg)`); }
      expect(r.head.sha256).toBe(own());
      expect(p.checkout.filesThatDifferFromTheCommit).toBe(0);
      expect(p.camera.fovDeg).toBe(26.3);
      for (const n of ["eyeball_L", "eyeball_R"]) expect(p.eyes[n].angleToTheLineToTheSeatDeg, n).toBeLessThanOrEqual(1);
    });
  }
});

/**
 * B2072 (b): the black slit under the lower lip on film at the page's widest speech (128 near-black px in the box face-on, on both
 * drawers). MEASURED on the page (dark_line.py on neck_probe.mjs's dump): at 205 of its 206 dark px the skin's own mouth pocket stands in
 * front, seen from its back, and what is drawn first is the pocket's floor; with the fold unturned (the row above reading 0 on a trial)
 * the count stays at 128. The cause in the file: in jawOpen and viseme_aa the outer skin under the lower lip goes back by 33 to 49 mm,
 * the pocket behind it by 18 to 26 mm, so the pocket comes out through the skin. This row reads that (pocket_through.py reads the same):
 * a skin point (draw head; on rough _PART 0) is READ when at rest it lies within 60 mm of x 0 and between 130 and 112 mm under the head's
 * origin and a ray from it straight forward (+z) meets a skin triangle that faces forward and does not hold it (it stands behind the outer
 * skin). It has COME THROUGH at a face when that ray, cast from the moved point against the moved skin, meets no such triangle and a ray
 * straight back (-z) does: outer skin stands on its line and the point is in front of it. The bar is 0 at the two widest faces of the
 * page's speech.
 * B2103 (2): a point with no forward-facing skin on its line at all, in front or behind, stands in the mouth's OPENING. Those are printed
 * apart by count, each with how far it stands behind the lower lip's inner edge at the face (mm along z), and carry no bar now. The lower
 * lip is the skin points mouthRollLower moves more than half as far as the point it moves most (the holds' reader's rule); the inner edge
 * by a point is the highest of the lip's points at the face within 3 mm of it in x (the nearest in x when none is that near).
 */
const pocketThrough = (glb, face, box = [-60, 60, -130, -112]) => {
  const part = glb.parts.get("head");
  const head = part.primitives[0];
  const n = head.positions.length / 3;
  const P = new Float64Array(3 * n), Q = new Float64Array(3 * n);
  for (let i = 0; i < 3 * n; i++) { P[i] = (head.positions[i] + part.translation[i % 3]) * 1000; Q[i] = P[i]; }
  for (const [name, w] of Object.entries(face)) {
    const s = head.shapes.get(name);
    if (!s) throw new Error(`the head has no shape ${name}`);
    for (let i = 0; i < 3 * n; i++) Q[i] += w * s[i] * 1000;
  }
  const skin = (i) => !head.partOfPoint || head.partOfPoint[i] === 0;
  const tris = [];
  const used = new Uint8Array(n);
  for (let t = 0; t < head.indices.length; t += 3) {
    const [a, b, c] = [head.indices[t], head.indices[t + 1], head.indices[t + 2]];
    if (skin(a) && skin(b) && skin(c)) { tris.push([a, b, c]); used[a] = used[b] = used[c] = 1; }
  }
  // is there a forward-facing skin triangle on point i's line along z, not holding it: in front (sign 1) or behind (sign -1)?
  const covered = (X, i, sign) => {
    const x = X[3 * i], y = X[3 * i + 1], z = X[3 * i + 2];
    for (const [a, b, c] of tris) {
      if (a === i || b === i || c === i) continue;
      const ax = X[3 * a], ay = X[3 * a + 1], bx = X[3 * b], by = X[3 * b + 1], cx = X[3 * c], cy = X[3 * c + 1];
      if (x < Math.min(ax, bx, cx) || x > Math.max(ax, bx, cx) || y < Math.min(ay, by, cy) || y > Math.max(ay, by, cy)) continue;
      const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (!(nz > 0)) continue;
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(den) <= 1e-12) continue;
      const w0 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den, w1 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const t = w0 * X[3 * a + 2] + w1 * X[3 * b + 2] + w2 * X[3 * c + 2] - z;
      if (sign * t > 1e-6) return true;
    }
    return false;
  };
  const roll = head.shapes.get("mouthRollLower");
  if (!roll) throw new Error("the head has no shape mouthRollLower");
  const far = (i) => Math.hypot(roll[3 * i], roll[3 * i + 1], roll[3 * i + 2]);
  let mostRoll = 0;
  for (let i = 0; i < n; i++) if (used[i] && far(i) > mostRoll) mostRoll = far(i);
  const lip = [];
  for (let i = 0; i < n; i++) if (used[i] && far(i) > 0.5 * mostRoll) lip.push(i);
  // how far point i stands behind the lower lip's inner edge at the face, mm along z
  const behindTheLip = (i) => {
    let best = -1, nearest = -1;
    for (const q of lip) {
      const dx = Math.abs(Q[3 * q] - Q[3 * i]);
      if (nearest < 0 || dx < Math.abs(Q[3 * nearest] - Q[3 * i])) nearest = q;
      if (dx <= 3 && (best < 0 || Q[3 * q + 1] > Q[3 * best + 1])) best = q;
    }
    const q = best >= 0 ? best : nearest;
    return Math.round((Q[3 * q + 2] - Q[3 * i + 2]) * 10) / 10;
  };
  let read = 0, through = 0;
  const opening = [];
  for (let i = 0; i < n; i++) {
    if (!used[i] || P[3 * i] < box[0] || P[3 * i] > box[1] || P[3 * i + 1] < box[2] || P[3 * i + 1] > box[3]) continue;
    if (!covered(P, i, 1)) continue;
    read++;
    if (covered(Q, i, 1)) continue;
    if (covered(Q, i, -1)) through++;
    else opening.push(behindTheLip(i));
  }
  opening.sort((a, b) => a - b);
  return { read, through, opening };
};

describe("Donnie's mouth pocket does not come out through the skin under the lower lip at the page's widest speech (B2072 (b))", () => {
  for (const tier of ["film", "rough"]) {
    for (const [name, face] of [["jawOpen 0.678 alone", { jawOpen: 0.678 }], ["viseme_aa 1 with jawOpen 0.749", { viseme_aa: 1, jawOpen: 0.749 }]]) {
      it(`${tier}, ${name}: no point of the pocket behind the lower lip stands in front of the outer skin`, () => {
        const r = pocketThrough(readGlb(new Uint8Array(readFileSync(`${DIR}/donnie-head.${tier}.glb`))), face);
        console.log(`donnie tripo head, ${tier}, ${name}: ${r.through} of ${r.read} points of the pocket behind the lower lip come through the outer skin; ${r.opening.length} more stand in the mouth's opening (no bar), mm behind the lower lip's inner edge: ${r.opening.join(", ")}`);
        expect(r.through).toBe(0);
      });
    }
  }
});

/**
 * B2103 (4), the lead's row: at the page's widest speech and the laugh's widest face, face-on at 26.3 and from the seat at 70 (the
 * numbers handed to setCamera; the seat, aimed at his head), 0 px in the chin's box where the body is drawn before the head's skin, and
 * the head's outer skin there at least 2 mm in front of the body along the eye's line. Read at the frame's own pitch (the take of seed
 * 1987, frame 33: the page's own look there is 28 degrees down in the look's own measure, faces.live headMaxDegrees.down, and the head
 * stands 24.56 degrees below level), at the look at his cards laid on by number (0, 28, 0), at the page's largest downward pitch (the
 * head 30.0 degrees below level, MAX_DOWN_HEAD_PITCH_DEG of src/faces/live.ts: the look 0, 33.44, 0 laid on by number; each row says
 * the degrees below level it read) and at the look held on the player (24.39, 2.66, 5.7), where the patch was first counted. chin_before_neck.py reads neck_probe.mjs's dump of the page and writes
 * chin_before_the_body_on_the_page.json; the chin's box, the count's rule and the camera are said in that tool. The reading must be of
 * this very head file on a checkout with 0 changed files. On film the bar is on the body's skin (its own draw, donnie_skin) and the
 * count against every draw of the body is printed beside it; on rough the body is one draw and the bar is on it. The row does not say
 * how the chin looks.
 */
describe("Donnie's chin on the page: the body is drawn before no px of the chin's skin and stands at least 2 mm behind it, at the widest speech and the laugh's widest face (B2103 (4))", () => {
  const file = `${DIR}/chin_before_the_body_on_the_page.json`;
  const page = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { readings: {} };
  const POSES = [["widestSpeech", "the frame's own pitch, widest speech"], ["laughPeak", "the frame's own pitch, the laugh's widest face"], ["cards+widestSpeech", "the look at his cards, widest speech"],
    ["cards+laughPeak", "the look at his cards, the laugh's widest face"], ["you+widestSpeech", "held on the player, widest speech"], ["you+laughPeak", "held on the player, the laugh's widest face"],
    ["down+widestSpeech", "the page's largest downward pitch, widest speech"], ["down+laughPeak", "the page's largest downward pitch, the laugh's widest face"]];
  for (const tier of ["film", "rough"]) {
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    for (const [pose, says] of POSES) {
      for (const fov of [26.3, 70]) {
        it(`${tier}, ${says}, ${fov} handed to setCamera: 0 px of the chin's box with the body first or less than 2 mm behind`, () => {
          const r = page.readings?.[tier];
          expect(r, `no reading of the ${tier} head in chin_before_the_body_on_the_page.json`).toBeTruthy();
          const row = r.rows.find((x) => x.pose === pose && x.fovDeg === fov);
          expect(row, `no row for ${pose} at ${fov}`).toBeTruthy();
          const skin = row.countedOfTheBodysSkin ?? row.counted;
          console.log(`donnie tripo head, ${tier}, ${says}, ${fov}: ${row.bodyDrawnFirst} px with the body drawn first, ${row.headsSkinFirstWithTheBodyLessThanLeastBehind} px with the body less than ${r.leastMm} mm behind; against the body's skin ${row.countedOfTheBodysSkin ?? "(one draw on this tier)"}, against every draw of the body ${row.counted} ${JSON.stringify(row.countedByDraw ?? {})}; the body stands in front by (quartiles, mm) ${JSON.stringify(row.mmTheBodyStandsInFrontQuartiles ?? null)}; the skin would come forward along the head's z by (quartiles, mm) ${JSON.stringify(row.mmTheSkinWouldComeForwardAlongTheHeadsZToStandLeastInFrontQuartiles ?? null)} (bar 0)`);
          expect(r.headSha256).toBe(own);
          expect(r.checkout.filesThatDifferFromTheCommit).toBe(0);
          expect(r.leastMm).toBe(2);
          expect(skin).toBe(0);
        });
      }
    }
  }
});

/**
 * B3503 (2), the lead's row: at a frame the game speaks (line A6.79, frame 171 of public/faces/A6.79.json: each curve's byte at the frame
 * over 255, which is viseme_aa 1 with no jawOpen), at the four looks of the row above (the frame's own pitch, the look at his cards, held
 * on the player, the page's largest downward pitch), at 26.3 and 70 handed to setCamera: 0 px in the chin's box where the body is drawn
 * before the head's skin or stands less than 2 mm behind it. chin_px_by_part.py --line --frames lays the head file's own draw `head` at
 * that frame through the head's frame of neck_probe.mjs's dump of the page (the look and the body as the page put them; the lay's miss
 * against the dump at the dump's own face is in the file, mm) and counts with chin_before_neck.py's own raster, box and least; it writes
 * chin_px_at_line_A6.79_<tier>.json. The reading must be of this very head file, laid as the file itself (not a trial's), on a dump from
 * a checkout with 0 changed files. Frames 99, 119 and 128 of the line are printed beside it against no bar. The row does not say how
 * the chin looks.
 */
describe("Donnie's chin at a spoken frame: at line A6.79's frame 171 the body is drawn before no px of the chin's skin and stands at least 2 mm behind it (B3503 (2))", () => {
  const LOOKS = [["widestSpeech", "the frame's own pitch"], ["cards+widestSpeech", "the look at his cards"], ["you+widestSpeech", "held on the player"], ["down+widestSpeech", "the page's largest downward pitch"]];
  for (const tier of ["film", "rough"]) {
    const file = `${DIR}/chin_px_at_line_A6.79_${tier}.json`;
    const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    for (const [pose, says] of LOOKS) {
      for (const fov of [26.3, 70]) {
        it(`${tier}, ${says}, line A6.79 frame 171, ${fov} handed to setCamera: 0 px of the chin's box with the body first or less than 2 mm behind`, () => {
          expect(doc, `no chin_px_at_line_A6.79_${tier}.json`).toBeTruthy();
          const row = doc.poses.find((x) => x.pose === pose && x.fovDeg === fov);
          expect(row, `no row for ${pose} at ${fov}`).toBeTruthy();
          const at = row.otherFacesLaidAtThisLook ?? {};
          const n = (f) => at[`line A6.79 frame ${f}`]?.counted;
          console.log(`donnie tripo head, ${tier}, ${says}, ${fov}, line A6.79: frame 171 ${n(171)} px counted (bar 0); frames 99, 119, 128 (no bar): ${n(99)}, ${n(119)}, ${n(128)} px; the lay misses the dump at the dump's own face by at most ${row.laid.mostAnyPointOfTheDrawMissesMm} mm; head sha256 ${String(doc.headSha256).slice(0, 8)}, laid: ${typeof doc.laid === "string" ? doc.laid : `a trial, ${doc.laid.sha256.slice(0, 8)}`}`);
          expect(doc.headSha256).toBe(own);
          expect(doc.laid).toBe("the head file itself");
          expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
          expect(doc.leastMm).toBe(2);
          expect(doc.line.sha256).toBe(createHash("sha256").update(readFileSync("public/faces/A6.79.json")).digest("hex"));
          expect(n(171)).toBe(0);
        });
      }
    }
  }
});

/**
 * B3542 (1): the frame of line A6.79 where the jaw is open widest (frame 119, jawOpen 0.3412 and no viseme_aa) has a row of its own. The
 * same reading as the row above (chin_px_by_part.py --line --frames on neck_probe.mjs's dump of the page): the body's px drawn before the
 * chin's skin, or less than 2 mm behind it. Bar 0. Red first on the pair in hand: rough at the page's largest downward pitch.
 */
describe("Donnie's chin at the spoken frame with the jaw open widest: at line A6.79's frame 119 the body is drawn before no px of the chin's skin and stands at least 2 mm behind it (B3542 (1))", () => {
  const LOOKS = [["widestSpeech", "the frame's own pitch"], ["cards+widestSpeech", "the look at his cards"], ["you+widestSpeech", "held on the player"], ["down+widestSpeech", "the page's largest downward pitch"]];
  for (const tier of ["film", "rough"]) {
    const file = `${DIR}/chin_px_at_line_A6.79_${tier}.json`;
    const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    for (const [pose, says] of LOOKS) {
      for (const fov of [26.3, 70]) {
        it(`${tier}, ${says}, line A6.79 frame 119, ${fov} handed to setCamera: 0 px of the chin's box with the body first or less than 2 mm behind`, () => {
          expect(doc, `no chin_px_at_line_A6.79_${tier}.json`).toBeTruthy();
          const row = doc.poses.find((x) => x.pose === pose && x.fovDeg === fov);
          expect(row, `no row for ${pose} at ${fov}`).toBeTruthy();
          const n = row.otherFacesLaidAtThisLook?.["line A6.79 frame 119"]?.counted;
          console.log(`donnie tripo head, ${tier}, ${says}, ${fov}, line A6.79 frame 119: ${n} px counted (bar 0); head sha256 ${String(doc.headSha256).slice(0, 8)}, laid: ${typeof doc.laid === "string" ? doc.laid : `a trial, ${doc.laid.sha256.slice(0, 8)}`}`);
          expect(doc.headSha256).toBe(own);
          expect(doc.laid).toBe("the head file itself");
          expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
          expect(doc.leastMm).toBe(2);
          expect(doc.line.sha256).toBe(createHash("sha256").update(readFileSync("public/faces/A6.79.json")).digest("hex"));
          expect(n).toBe(0);
        });
      }
    }
  }
});

/**
 * B3542 (3): reader mo2 on sheet m207: in the spoken frame (line A6.79's frame 171) neither fit of the rough mouth shows the upper row of
 * teeth. By parts (upper_row_under_the_lip.py): the row does not move between rest, the frame and the laugh; the upper lip's lower edge
 * does, and at viseme_aa 1 it goes 0.5 mm DOWN, so 0.6 to 0.7 mm of the row is left under it on the join's fitted rough (10.6 mm at the
 * laugh). The lip's line in the spoken frame is the head file's shapes. The row, on the head file alone: at the frame the upper lip's
 * lower edge, within 10 mm of the middle, stands no lower than its place at rest. THE BAR IS THE LEAD'S (B3551 (1)): 0.0 mm or more
 * above rest. The builder's offer of 2 mm (commit 15acddb3) was not taken: no approved picture shows a spoken frame, so nothing gives
 * 2. The reading must be of this very head file.
 */
describe("Donnie's upper lip in the spoken frame: at line A6.79's frame 171 the upper lip's lower edge stands no lower than its place at rest (B3542 (3), bar B3551 (1))", () => {
  const file = `${DIR}/upper_row_under_the_lip.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const tier of ["film", "rough"]) {
    it(`${tier}: the upper lip's lower edge within 10 mm of the middle, line A6.79 frame 171, is 0.0 mm or more above its place at rest, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const e = doc?.files?.[tier];
      expect(e && e.sha256 === own, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) in upper_row_under_the_lip.json`).toBeTruthy();
      expect(doc.halfWidthMm).toBe(10);
      const f = e.faces["A6.79 frame 171"];
      const line = JSON.parse(readFileSync("public/faces/A6.79.json", "utf8"));
      const at = (k) => (typeof line.curves[k] === "string" ? Buffer.from(line.curves[k], "base64")[171] : line.curves[k]) / 255;
      for (const [k, w] of Object.entries(f.weights)) expect(Math.abs(at(k) - w), `${k} at frame 171`).toBeLessThan(0.0001);
      expect(Object.keys(line.curves).filter((k) => at(k) > 0).length).toBe(Object.keys(f.weights).length);
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, line A6.79 frame 171: the upper lip's edge y ${f.lipsEdgeYmm} mm, moved ${f.lipsEdgeMovedFromRestMm} mm from rest (bar: 0.0 or more); ${e.pointsOfTheLipsFront} points of the lip's front; at the laugh's peak it moves ${e.faces.laughPeakA62f.lipsEdgeMovedFromRestMm} mm`);
      expect(f.lipsEdgeMovedFromRestMm).toBeGreaterThanOrEqual(0);
    });
  }
});

/**
 * B3548 (3), the lead's row and bar: at viseme_aa 1 alone the upper lip's lowest front point over the middle 16 mm stands no lower than
 * its own rest line, to the 0.1 mm the print reads to. By parts (upper_lip_by_parts.py): over the middle 16 mm viseme_aa alone moves
 * that point 0.00 mm on both tiers; the 0.5 mm the spoken frame reads there is mouthFrownLeft and Right at the line's 0.302. So this
 * row is NOT red on the pair in hand; it holds viseme_aa's own part while the lip is mended. The reading must be of this very file.
 */
describe("Donnie's upper lip at viseme_aa 1 alone: its lowest front point over the middle 16 mm stands no lower than its rest line (B3548 (3))", () => {
  const file = `${DIR}/upper_lip_by_parts.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const tier of ["film", "rough"]) {
    it(`${tier}: at viseme_aa 1 alone the upper lip's lowest front point over the middle 16 mm is no lower than at rest, to 0.1 mm, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const e = doc?.files?.[tier];
      expect(e && e.sha256 === own, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) in upper_lip_by_parts.json`).toBeTruthy();
      expect(doc.bandMm).toBe(8);
      expect(doc.faces["viseme_aa 1 alone"]).toEqual({ viseme_aa: 1 });
      const b = e.bands["the middle 16 mm"];
      const f = b.faces["viseme_aa 1 alone"];
      const sides = ["x -24 to -16", "x 16 to 24"].map((k) => e.bands[k].faces["viseme_aa 1 alone"].fromRestMm);
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, viseme_aa 1 alone: the upper lip's lowest front point over the middle 16 mm (${b.points} points) y ${f.yMm} mm, ${f.fromRestMm} mm from rest (bar: -0.05 or more, which is 0.0 to the 0.1 mm); beside, no bar: at x -24 to -16 ${sides[0]} mm, at x 16 to 24 ${sides[1]} mm; mouthFrown 0.302 alone in the middle ${b.faces["mouthFrownLeft and Right 0.302 alone"].fromRestMm} mm`);
      expect(f.fromRestMm).toBeGreaterThan(-0.05);
    });
  }
});

/**
 * B2072 (2), (3): on the trial under his disc both readers read one eye as standing wider open, with white on both sides. The row, on
 * the file, at rest, straight from the front, flat: eye_opening.py reads where each ball shows through the lids (eye_ground.py's own
 * rule) and his painted eye's reach in Brandon's file (only read, never in git), and writes eye_opening_on_the_file.json with each head
 * file's sha256. The bars are his own file's numbers: (i) eyeball_L's seen area against eyeball_R's no more than his painted eyes' own
 * (1.042 in his file); (ii) each eye's seen area no more than his painted eye's. The reading must be of this very head file. The row
 * does not say how the eye looks, and nothing of the page's look, light or camera is in it; the page's count of the whites by side
 * (white_sides.py) is written down beside it against no bar.
 */
describe("Donnie's eyes at rest on the file: neither eye stands further open than his painted eye, nor the left against the right further than his (B2072 (3))", () => {
  const file = `${DIR}/eye_opening_on_the_file.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { heads: {} };
  for (const tier of ["rough", "film"]) {
    it(`${tier}: each eye's seen area is no more than his painted eye's, and eyeball_L's against eyeball_R's no more than his`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const hit = Object.entries(doc.heads).find(([, h]) => h.sha256 === own);
      expect(hit, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) in eye_opening_on_the_file.json`).toBeTruthy();
      const [, h] = hit;
      const his = doc.hisFile.eyes.eyeball_L_against_eyeball_R.area;
      const L = h.eyes.eyeball_L, R = h.eyes.eyeball_R;
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, at rest from the front: eyeball_R seen ${R.areaMm2} mm2 (${R.againstHis.area} of his painted eye), ${R.wideMm} wide, ${R.highMm} high; eyeball_L ${L.areaMm2} mm2 (${L.againstHis.area} of his), ${L.wideMm} wide, ${L.highMm} high; L against R ${h.eyeball_L_against_eyeball_R.area} (his ${his}); white past the disc, nose side / outer side, mm2: R ${R.whitePastTheDiscOnTheNoseSideMm2} / ${R.whitePastTheDiscOnTheOuterSideMm2}, L ${L.whitePastTheDiscOnTheNoseSideMm2} / ${L.whitePastTheDiscOnTheOuterSideMm2}`);
      expect(h.eyeball_L_against_eyeball_R.area).toBeLessThanOrEqual(his);
      expect(R.againstHis.area).toBeLessThanOrEqual(1);
      expect(L.againstHis.area).toBeLessThanOrEqual(1);
    });
  }
});

/**
 * B2150 (4), rows first. (a) Each ball's painted disc against his painted disc: the middle of the pupil's points with no aim laid,
 * seen from the front, against his disc's middle by its edge (eyes_from_his.py read it on his picture; it stands in this folder's
 * donnie-head.<tier>.json), no more than 0.5 mm apart. disc_against_his.py reads it on the file and writes beside it, against no bar,
 * how far each ball's forward lies from the head's forward and how far the two forwards lie apart (the page turns each ball from the
 * head's forward, so that angle is how far the two eyes' lines part under any look). (b) On the page's own stills with the look held on
 * the player, from the seat, 13.3 and 26.3 handed to setCamera: the near-black px (R + G + B under 60) in the box at the nose corner of
 * the picture's right eye, 0 (nose_corner_dark_px.py; the named pair reads 4 at 13.3). (c) is the opening's row above. Neither row says
 * how an eye looks.
 */
describe("Donnie's eyes: each painted disc on his painted disc, and no near-black px at the nose corner with the look held on the player (B2150 (4))", () => {
  const discs = existsSync(`${DIR}/disc_against_his_on_the_file.json`) ? JSON.parse(readFileSync(`${DIR}/disc_against_his_on_the_file.json`, "utf8")) : { heads: {} };
  const corner = existsSync(`${DIR}/nose_corner_near_black_px_on_the_page.json`) ? JSON.parse(readFileSync(`${DIR}/nose_corner_near_black_px_on_the_page.json`, "utf8")) : { heads: {} };
  for (const tier of ["rough", "film"]) {
    const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    it(`${tier}: (a) each disc's middle is no more than 0.5 mm from his painted disc's middle, seen from the front, with no aim laid`, () => {
      const hit = Object.values(discs.heads).find((h) => h.sha256 === own());
      expect(hit, `no reading of this ${tier} head file (sha256 ${own().slice(0, 8)}) in disc_against_his_on_the_file.json`).toBeTruthy();
      const L = hit.eyes.eyeball_L, R = hit.eyes.eyeball_R;
      console.log(`donnie tripo head, ${tier}, sha256 ${own().slice(0, 8)}, no aim laid: eyeball_L's disc ${L.apartFromHisMm} mm from his painted disc's middle, eyeball_R's ${R.apartFromHisMm} mm (bar ${discs.barMm}); forwards from the head's forward ${L.forwardFromTheHeadsForwardDeg} and ${R.forwardFromTheHeadsForwardDeg} degrees, the two forwards ${hit.theTwoForwardsApartDeg} degrees apart (no bar)`);
      expect(L.apartFromHisMm).toBeLessThanOrEqual(discs.barMm);
      expect(R.apartFromHisMm).toBeLessThanOrEqual(discs.barMm);
    });
    for (const fov of ["13.3", "26.3"]) {
      it(`${tier}: (b) held on the player from the seat, ${fov} handed to setCamera: near-black px in the nose corner's box 0`, () => {
        const hit = Object.values(corner.heads).find((h) => h.sha256 === own());
        expect(hit && hit.stills[fov], `no still of this ${tier} head file (sha256 ${own().slice(0, 8)}) at ${fov} in nose_corner_near_black_px_on_the_page.json`).toBeTruthy();
        const s = hit.stills[fov];
        console.log(`donnie tripo head, ${tier}, sha256 ${own().slice(0, 8)}, held on the player, ${fov}: ${s.nearBlackPx} near-black px in the box ${s.box} (drawer asked: ${s.drawerAsked}); they are ${JSON.stringify(s.nearBlackPxAre)}`);
        expect(s.nearBlackPx).toBe(0);
      });
    }
  }
});

/**
 * B2129 (4): point 1457 (the skin point at the sideburn's foot whose rows 3050 and 6097 the hair's builder read). His two rows, as HIS
 * readers count them on stills drawn by HIS tool in his game tree (rows_c_and_sp.py writes them down with every still's sha256):
 * row C, the px under lum 60 on the line y 570 of the 70 degree still with the head turned toPlayer, no more than 2; row SP, the px
 * lighter than his file's still in the box 1215,755,1265,780 of the 26.3 degree still at rest, no more than 10. Both bars are the hair's
 * builder's. The lead's word: both read on ONE copy, and no head file is named before both are met; so the row reads the rough file
 * that stands in this folder and nothing else. It says nothing of how the sideburn looks.
 */
describe("Donnie's rough head at point 1457: the hair's builder's rows C and SP are both met on the one file (B2129 (4))", () => {
  const file = `${DIR}/point_1457_rows_c_and_sp.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { heads: {} };
  it("rough: row C no more than 2 px on the line and row SP no more than 10 lighter px, on this file's own two stills", () => {
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    const hit = Object.entries(doc.heads).find(([, h]) => h.sha256 === own);
    expect(hit, `no reading of this rough head file (sha256 ${own.slice(0, 8)}) in point_1457_rows_c_and_sp.json`).toBeTruthy();
    const [, h] = hit;
    console.log(`donnie tripo head, rough, sha256 ${own.slice(0, 8)}: row C ${h.rowC.hairPxOnTheLine} px on the line y 570 (x ${h.rowC.firstLastX}; bar ${doc.rowC.barPx}; his file ${doc.hisFile.rowC.hairPxOnTheLine}); row SP ${h.rowSP.lighterPx} lighter px in the box (bar ${doc.rowSP.barPx}), ${h.rowSP.darkerPx} darker; readers at ${doc.readers.commit.slice(0, 8)} on ${doc.readers.branch}`);
    expect(h.rowC.hairPxOnTheLine).toBeLessThanOrEqual(doc.rowC.barPx);
    expect(h.rowSP.lighterPx).toBeLessThanOrEqual(doc.rowSP.barPx);
  });
});

/*
 * B2174 (1), (2), rows first. B1945's row, at the lead's 1 degree: with the look held on the player, each eyeball's forward against its
 * own line to the seat, read on the page (eye_aim.py reads the ball's world turn out of the still's record and the ball's forward out
 * of the file). The lead's ruling: the files stay (row (a) above, with no look laid, stays at 0.5 mm) and the aim takes off each ball's
 * own angle when a look is laid; the patch of that is the faces' owner's to lay. eye_aim_at_the_held_look_row.json names, per tier, the
 * reading that stands (its head's sha256 must be this folder's file's, and it says which checkout the page was drawn from). It says
 * nothing of how an eye looks.
 */
describe("Donnie's eyes: held on the player, each eyeball's forward lies within 1 degree of its line to the seat (B1945, B2174 (2))", () => {
  const index = existsSync(`${DIR}/eye_aim_at_the_held_look_row.json`) ? JSON.parse(readFileSync(`${DIR}/eye_aim_at_the_held_look_row.json`, "utf8")) : {};
  for (const tier of ["rough", "film"]) {
    it(`${tier}: each ball's forward no more than 1 degree from its line to the seat, on the page's own still`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const name = index[tier];
      expect(name && existsSync(`${DIR}/${name}`), `eye_aim_at_the_held_look_row.json names no reading for ${tier}`).toBeTruthy();
      const doc = JSON.parse(readFileSync(`${DIR}/${name}`, "utf8"));
      expect(doc.head.sha256, `the reading ${name} is of another head file than this folder's ${tier} (sha256 ${own.slice(0, 8)})`).toBe(own);
      const L = doc.onThePage.eyes.eyeball_L, R = doc.onThePage.eyes.eyeball_R;
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, look held on the player, page of checkout ${doc.onThePage.checkout.commit} (${doc.onThePage.checkout.filesThatDifferFromTheCommit} files differ): eyeball_L's forward ${L.angleToTheLineToTheSeatDeg} deg from its line to the seat, eyeball_R's ${R.angleToTheLineToTheSeatDeg} deg (bar 1); the turn the page had set: L ${L.theTurnThePageHadSetDeg.toHisLeft} deg to his left, R ${R.theTurnThePageHadSetDeg.toHisLeft}; reader eye_aim.py`);
      expect(L.angleToTheLineToTheSeatDeg).toBeLessThanOrEqual(1);
      expect(R.angleToTheLineToTheSeatDeg).toBeLessThanOrEqual(1);
    });
  }
});

/*
 * B2207, B2216 (2), row first. The hair's bind T15s8: the rough file carries the hair's builder's strand rows on the draw `head` (_FLOW, one
 * number a point, and _FLOWG, three), both 0 on every point that is not hair (_PART 6 is hair), and a roughness picture on the face's
 * material with the factor 1; every picture in the file is named by a material (his first copy carried 883,362 B that none named). And the
 * file still holds the 8 points of the lower lids' rim mend of 3a673d34 where the named rough 729b8e4f had them (lid_points_of_3a673d34.json):
 * the hair's file was made from an older rough (cb12ef97) and would have taken them back (B2216 (1)). The rows read the file alone. They
 * say nothing of how the hair looks; rows C and SP are the hair's builder's and are NOT MET on the bind by name (B2216 (2)).
 */
describe("Donnie's rough head carries the hair's bind T15s8 and the lower lids' rim of 3a673d34 (B2207, B2216)", () => {
  const read = () => {
    const bytes = new Uint8Array(readFileSync(`${DIR}/donnie-head.rough.glb`));
    const j = gltfOf(bytes);
    const jsonLen = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
    const bin = bytes.subarray(20 + jsonLen + 8);
    const view = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
    const prim = j.meshes[j.nodes.find((n) => n.name === "head").mesh].primitives[0];
    const row = (name, n) => {
      const i = prim.attributes[name];
      if (i === undefined) return null;
      const a = j.accessors[i];
      if (a.componentType !== 5126) throw new Error(`${name}: not float32`);
      const v = j.bufferViews[a.bufferView];
      const stride = v.byteStride ?? n * 4;
      const off = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
      const out = new Float32Array(a.count * n);
      for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = view.getFloat32(off + k * stride + c * 4, true);
      return { type: a.type, count: a.count, at: out };
    };
    return { j, prim, row };
  };
  it("the draw head carries _FLOW and _FLOWG, both 0 on every point that is not hair, and the face's material a roughness picture with the factor 1", () => {
    const { j, prim, row } = read();
    const part = row("_PART", 1), flow = row("_FLOW", 1), flowg = row("_FLOWG", 3);
    expect(flow, "no _FLOW row on the draw head").not.toBeNull();
    expect(flowg, "no _FLOWG row on the draw head").not.toBeNull();
    expect([flow.type, flow.count, flowg.type, flowg.count]).toEqual(["SCALAR", part.count, "VEC3", part.count]);
    let hair = 0, hairWithG = 0, skinWithFlow = 0;
    for (let i = 0; i < part.count; i++) {
      const g = Math.hypot(flowg.at[3 * i], flowg.at[3 * i + 1], flowg.at[3 * i + 2]);
      if (part.at[i] === 6) { hair++; if (g > 0) hairWithG++; } else if (flow.at[i] !== 0 || g !== 0) skinWithFlow++;
    }
    const face = j.materials.find((m) => m.name === "donnie_clay_face");
    const used = new Set();
    for (const m of j.materials) for (const t of [m.pbrMetallicRoughness?.baseColorTexture, m.pbrMetallicRoughness?.metallicRoughnessTexture, m.normalTexture, m.occlusionTexture, m.emissiveTexture]) if (t) used.add(j.textures[t.index].source);
    console.log(`donnie tripo head, rough: _FLOW and _FLOWG on ${part.count} points; ${hair} hair points, ${hairWithG} of them with a direction; ${skinWithFlow} points that are not hair carry a number; roughness factor ${face.pbrMetallicRoughness.roughnessFactor}, roughness picture ${face.pbrMetallicRoughness.metallicRoughnessTexture ? "there" : "none"}; ${j.images.length} pictures, ${used.size} named by a material; ${prim.targets.length} shapes; draws ${j.meshes.length}`);
    expect(skinWithFlow).toBe(0);
    expect(hairWithG).toBe(hair);
    expect(face.pbrMetallicRoughness.metallicRoughnessTexture, "the face's material names no roughness picture").toBeTruthy();
    expect(face.pbrMetallicRoughness.roughnessFactor).toBe(1);
    expect(used.size).toBe(j.images.length);
  });
  it("the 8 points of the lower lids' rim stand where the named rough of 3a673d34 had them", () => {
    const { row } = read();
    const doc = JSON.parse(readFileSync(`${DIR}/lid_points_of_3a673d34.json`, "utf8"));
    const pos = row("POSITION", 3);
    let most = 0;
    for (const [i, p] of Object.entries(doc.pointsAtRestM)) most = Math.max(most, Math.hypot(pos.at[3 * i] - p[0], pos.at[3 * i + 1] - p[1], pos.at[3 * i + 2] - p[2]) * 1000);
    console.log(`donnie tripo head, rough: the 8 lower lid points of 3a673d34 stand ${most.toFixed(4)} mm at the most from where the named rough had them`);
    expect(most).toBeLessThanOrEqual(0.001);
  });
});

/**
 * B2266 (5), row first: the mustache in the laugh. Both of the lead's readers found the mustache darker with black hooks at the mouth's
 * corners in the laugh (sheet w16). Read on the file with no light (paint_front.py: every draw laid flat from the front at the faces'
 * owner's laughPeak, the nearest kept; the mustache is the dark paint on the head draw's triangles that own texels), the mustache's paint
 * stands at rest as Brandon's file has it (mean luminance 57.4 film, 58.1 rough against his 57.0 at his own dark places) and in the laugh
 * most of it is not seen from the front: the skin of the raised upper lip stands in front of its middle and only its two ends are left.
 * On the approved sheet F3 (sheet_mustache.py on a /tmp copy) the laugh's mustache has 1.001 of its rest px and 0.889 of its rest height
 * over the middle half of its width. The bars are this builder's own, 0.8 of the sheet's as B1231 (3c) set bars from the sheet: seen
 * mm2 at 0.80 of rest or more, mean height over the middle half of the width at 0.71 of rest or more. The lead has not ruled on them.
 * The reading must be of this very head file. The row does not say how the mustache looks, and nothing of its colour.
 * The row first failed on the mix the faces' owner had at 5989bf68 (jawOpen 0.26, mouthUpperUp 1.00: film 0.381 and 0.21, rough 0.555 and
 * 0.253; kept in the reading). He took that mix back at fcd7ef3a6 (jawOpen 0.50, mouthLowerDown 1.00, mouthUpperUp 0.00; STATED by him) and
 * the reading is now of that mix on the same two head files: no head file changed and no bar moved between the two readings.
 * Read a third time at the peak his a62fce9cb lays (jawOpen 0.60, mouthUpperUp 0.25; MEASURED in its diff): film 0.889 and 0.811, rough
 * 0.998 and 0.865; the reading at fcd7ef3a6's peak (film 0.979 and 0.932, rough 1.07 and 0.993) is kept in the json.
 */
describe("Donnie's mustache stays seen in the laugh (B2266 (5))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/mustache_seen_at_the_laugh.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    it(`${tier}: at the laugh's peak the mustache's paint seen from the front is 0.80 of its rest mm2 or more and 0.71 of its rest height or more over the middle half of its width, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const t = doc.tiers[tier];
      const p = t.laughAsPartsOfRest;
      console.log(`donnie tripo head, ${tier}: the mustache's paint seen from the front ${t.rest.mm2} mm2 at rest, ${t.laugh.mm2} at the laugh's peak (${p.mm2} of rest; the sheet ${doc.sheet.laughAsPartsOfRest.px}; bar 0.80); mean height over the middle half of its width ${t.rest.meanHeightMmOverTheMiddleHalfOfTheWidth} mm at rest, ${t.laugh.meanHeightMmOverTheMiddleHalfOfTheWidth} at the peak (${p.meanHeightOverTheMiddleHalf} of rest; the sheet ${doc.sheet.laughAsPartsOfRest.meanHeightOverTheMiddleHalf}; bar 0.71)`);
      expect(t.headSha256).toBe(own);
      expect(p.mm2).toBeGreaterThanOrEqual(0.8);
      expect(p.meanHeightOverTheMiddleHalf).toBeGreaterThanOrEqual(0.71);
    });
  }
});

/**
 * B2266 (5) / B2295 (7), row first: the upper lip's red and the lower lip's band in the laugh. Traced on the page's own stills
 * (held_px_trace.py, 26.3 degrees, the taken-back laugh of fcd7ef3a6): under the dark rows of the upper lip the paint is lip pink
 * ([224,133,130] and [220,129,126] on film) and the triangles there lean 3.5 and 6.5 degrees down from level, yet the still shows
 * [124,43,32] and [83,24,17]. At rest those places face 30 to 45 degrees down by Brandon's own shape (the stored normals stand within
 * 1 to 17 degrees of his). The file's shapes carry POSITION alone, so the page moves the skin and keeps every point's rest normal: skin
 * the laugh pulls level is lit as if it still faced down, and a shut lid as if it were open (shape_normals.py).
 * The bars are this builder's own and the lead has not ruled on them: over the skin points the face moves, the mean angle between the
 * shaded normal and the moved surface's is 5 degrees or less and no more than 5 in 100 of them are off by over 20 degrees; read at the
 * laugh's peak in the lips' band (x -45..45, y -110..-70 mm at rest) and at the blink over the whole head.
 * The reading must be of this very head file. The row says nothing of how a px looks.
 */
describe("Donnie's skin is shaded by the moved surface's normal under a face (B2266 (5))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/shape_normals_at_the_laugh_and_the_blink.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [face, where, says] of [["laughPeak", "inTheBox", "in the lips' band at the laugh's peak"], ["blink", "allOfTheHead", "over the whole head at the blink"]]) {
      it(`${tier}: ${says} the shaded normals stand a mean of 5 degrees or less off the moved surface's and no more than 5 in 100 of the moved skin points are off by over 20 degrees, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const t = doc.tiers[tier];
        const r = t.faces[face][where];
        const part = r.offOver20Deg / r.pointsTheFaceMoves;
        console.log(`donnie tripo head, ${tier}, ${says}: ${r.pointsTheFaceMoves} skin points moved, mean off ${r.meanOffDeg} deg (bar 5), ${r.offOver20Deg} off by over 20 deg (${(part * 100).toFixed(1)} in 100; bar 5), largest ${r.largestOffDeg} deg; shapes that carry a NORMAL in the file ${t.shapesThatCarryANormal} of ${t.shapesInTheFile}`);
        expect(t.headSha256).toBe(own);
        expect(r.meanOffDeg).toBeLessThanOrEqual(5);
        expect(part).toBeLessThanOrEqual(0.05);
      });
    }
  }
});

/**
 * B2266 (5) / B2295 (7), row first: the lower lip's thickness in the laugh. On the approved sheet F3 the lower lip's red at the mouth's
 * middle is 24 rows at rest and 21 in the laugh against a mustache 187 px wide at rest: 0.128 and 0.112 of that width (lip_column.py on a
 * /tmp copy). Read on the head file alone (lip_profile.py: the band of his lip paint on upright cuts through the mouth, no page and no
 * light), the band stands 0.107 to 0.121 of the mustache's rest width at rest on both tiers; at the laugh's peak film's stands 0.114 to
 * 0.120 and rough's 0.146 to 0.151, its length along the skin 1.18 to 1.47 of rest: rough's shapes stretch the lip.
 * The bar is this builder's own and the lead has not ruled on it: at the laugh's peak, on the cuts x = 0, +6 and -6 mm, the band stands
 * no higher than 0.140 of the mustache's rest width (1.25 of F3's 0.112).
 * The reading must be of this very head file. The row says nothing of the lip's colour or of how it looks.
 * B2349 (5): the bar 0.140 is taken as a first bar. The peak read is now the one the faces' a62fce9cb lays (jawOpen 0.60, mouthUpperUp
 * 0.25; the json's mix laughJaw0.60Upper0.25), not fcd7ef3a6's (jawOpen 0.5): film 0.117 to 0.123, rough 0.153 to 0.157.
 */
describe("Donnie's lower lip keeps its thickness in the laugh (B2266 (5))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lips_bands_along_the_skin.json`, "utf8"));
  const PEAK = "laughJaw0.60Upper0.25";
  for (const tier of ["film", "rough"]) {
    it(`${tier}: at the laugh's peak the lower lip's painted band on the cuts x = 0, +6 and -6 mm stands no higher than 0.140 of the mustache's rest width, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const t = doc.tiers[tier];
      const cuts = ["+0", "+6", "-6"].map((x) => [x, t.cuts[x].bands.lowerLip]);
      console.log(`donnie tripo head, ${tier}: the lower lip's band of his lip paint, as parts of the mustache's rest width (${t.mustacheRestWidthMm} mm; F3 0.128 at rest, 0.112 in the laugh; bar 0.140): ${cuts.map(([x, b]) => `x ${x} mm: ${b.restHeightAsPartOfTheMustachesWidth} at rest, ${b.mixes[PEAK].heightAsPartOfTheMustachesWidth} at the laugh's peak, its length along the skin ${b.mixes[PEAK].overRest} of rest`).join("; ")}`);
      expect(t.headSha256).toBe(own);
      for (const [, b] of cuts) expect(b.mixes[PEAK].heightAsPartOfTheMustachesWidth).toBeLessThanOrEqual(0.14);
    });
  }
});

/**
 * B2266 (5) / B2312 (6), row first: the upper lip beside the middle in the laugh. On F3 the upper lip's red at the mouth's middle is 11
 * rows at rest and 11 in the laugh: it keeps its height. Read on the head file alone (lip_profile.py), the upper lip's band of his lip
 * paint beside the middle (cuts x = +6, -6, +15, -15 mm) stands 7.2 to 10.3 mm high at rest and faces 33 to 40 degrees down by his own
 * shape; at the laugh's peak it stands 0.59 to 0.78 of its rest height: the shapes of the laugh draw the band's lower edge up.
 * The bar is this builder's own and the lead has not ruled on it: at the laugh's peak the band on each of those four cuts stands 0.90 of
 * its rest height or more. How much of the band the page lights is another row's (the light's ellipsoid over the mouth is not this
 * builder's). The reading must be of this very head file. The row says nothing of how the lip looks.
 * B2349 (5), where the 0.90 stands against F3: F3 has no such number. Read by sheet_lip_rows.py on a /tmp copy, on columns paired by
 * their place in the mustache's width (x 577, 605, 633 at rest; 1774, 1802, 1830 in the laugh), F3's upper lip is 17, 17 and 13 rows at
 * rest and 19, 19 and 15 in the laugh: 1.12 to 1.15 of its rest height. 0.90 is this builder's own number (F3's least, taken as 1, less
 * a tenth) and stays so named until the lead rules. The peak read is now the one the faces' a62fce9cb lays (the json's mix
 * laughJaw0.60Upper0.25): film 0.55 to 0.72 of rest, rough 0.72 to 0.75.
 */
describe("Donnie's upper lip keeps its height beside the middle in the laugh (B2312 (6))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lips_bands_along_the_skin.json`, "utf8"));
  const PEAK = "laughJaw0.60Upper0.25";
  for (const tier of ["film", "rough"]) {
    it(`${tier}: at the laugh's peak the upper lip's painted band on the cuts x = +6, -6, +15 and -15 mm stands 0.90 of its rest height or more, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const t = doc.tiers[tier];
      const cuts = ["+6", "-6", "+15", "-15"].map((x) => [x, t.cuts[x].bands.upperLip]);
      console.log(`donnie tripo head, ${tier}: the upper lip's band of his lip paint beside the middle (F3 keeps 11 rows of 11; bar 0.90 of rest): ${cuts.map(([x, b]) => `x ${x} mm: ${b.restHeightMm} mm at rest facing ${b.restLeansUpDegMeanByLength} deg, ${b.mixes[PEAK].heightMm} mm at the laugh's peak (${b.mixes[PEAK].heightOverRest} of rest) facing ${b.mixes[PEAK].leansUpDegMeanByLength} deg`).join("; ")}`);
      expect(t.headSha256).toBe(own);
      for (const [, b] of cuts) expect(b.mixes[PEAK].heightOverRest).toBeGreaterThanOrEqual(0.9);
    });
  }
});

/**
 * B2266 (5) / B2295 (7), row first: the upper lip's red at the mouth's middle, on the page. On the approved sheet F3 (sheet_lip_rows.py on a
 * /tmp copy) the upper lip at the middle column is 17 rows at rest and 19 in the laugh between the mustache's lower edge and the seam or the
 * teeth, 14 of them lit in each: 0.075 of the mustache's width (187 px), with no dark row between the lip and the teeth in the laugh. On the
 * page (lips_on_the_page.py; the join's scratch 338e7b93 with the named pair handed in, from the seat at 26.3 degrees upright) the rows that
 * show the upper lip's paint at the middle are 10 to 13 and 1 to 3 of them are lit: 0.007 to 0.020 of the mustache's width; the others are
 * drawn at lum 26 to 47 and face 57 to 71 degrees down. A row is lit when its lum is 0.6 or more of the skin's under the lower lip on the
 * same column. The bar is this builder's own and the lead has not ruled on it: 0.060 of the mustache's width or more is lit (0.8 of F3's).
 * What the row cannot say: whether the cause is his shape at rest (B970), the page's lamps or the light's grade (not this builder's to
 * change). The reading must be of this very head file. It says nothing of how the lip looks.
 * B2349 (3), (5): the bar 0.060 is taken as a first bar. Read again on the light's trial_a 4afd7ee6 (the mouth box off the lips; the
 * laugh's peak as the faces' a62fce9cb lays it, by hand): on film 11 lit rows of 18 at rest (0.058 of the width) and 8 of 15 at the peak
 * (0.042); on rough 6 of 15 (0.032) and 4 of 12 (0.021). The json holds that reading; the one before it is in its history at 3c5972e6.
 * (At 1346e677 the peak's cells said 11 and 5 lit: the reader had cut the skin under the lower lip short there; its text says how.)
 */
describe("Donnie's upper lip is lit at the mouth's middle on the page (B2266 (5))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lips_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says] of [["rest", "at rest"], ["laugh", "at the laugh's peak"]]) {
      it(`${tier}, ${says}, from the seat at 26.3 degrees upright: the lit rows of the upper lip on the mouth's middle column are 0.060 of the mustache's rest width or more, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const t = doc.tiers[tier];
        const c = t[state].columns.middle;
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ): the middle column x ${c.x}, the mustache ${c.mustacheRestWidthPx} px wide: upper lip ${c.upperLip.rows} rows, ${c.upperLip.lit} lit at lum ${c.upperLip.lumOfTheLit} (${c.upperLip.litAsPartOfTheMustachesWidth} of the width; F3 0.075; bar 0.060), ${c.upperLip.dark} dark at lum ${c.upperLip.lumOfTheDark}, facing ${c.upperLip.leansUpDeg[0]} to ${c.upperLip.leansUpDeg[1]} deg up; the skin under the lower lip lum ${c.skinUnderTheLowerLip.lum}; read on ${t.headSha256.slice(0, 8)}, the file is ${own.slice(0, 8)}`);
        expect(t.headSha256).toBe(own);
        expect(c.upperLip.litAsPartOfTheMustachesWidth).toBeGreaterThanOrEqual(0.06);
      });
    }
  }
});

/**
 * B2312 (6), row first: the upper lip's lit band beside the middle, on the page. On F3 (sheet_lip_rows.py on a /tmp copy), 0.15 of the
 * mustache's width (28 px) each side of the mouth's middle, the upper lip is 13 to 19 rows with 10 to 12 lit: 0.053 to 0.064 of the
 * mustache's width at rest and in the laugh, and in the laugh the teeth lie next under it with no dark row between. On the page
 * (lips_on_the_page.py; the join's scratch 338e7b93 with the named pair handed in, from the seat at 26.3 degrees upright) the columns the
 * same part of the mustache's rest width each side of the middle show 6 to 12 rows of the upper lip's paint with 0 to 3 lit: 0 to 0.020.
 * The bar is this builder's own and the lead has not ruled on it: on each side 0.043 of the mustache's rest width or more is lit (0.8 of
 * F3's least). What the row cannot say: whether the cause is his shape at rest (B970), the shapes of the laugh (the row of the band's
 * height, read on the file alone, is the one above), the page's lamps or the light's grade. The reading must be of this very head file.
 * B2349 (3), (5): the bar 0.043 is taken as a first bar. Read again on the light's trial_a 4afd7ee6 (the mouth box off the lips; the
 * laugh's peak as the faces' a62fce9cb lays it, by hand): 7 to 8 lit rows at rest on both tiers (0.037 to 0.043 of the width), 2 to 5
 * at the peak (0.011 to 0.026).
 */
describe("Donnie's upper lip is lit beside the mouth's middle on the page (B2312 (6))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lips_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says] of [["rest", "at rest"], ["laugh", "at the laugh's peak"]]) {
      it(`${tier}, ${says}, from the seat at 26.3 degrees upright: 0.15 of the mustache's rest width each side of the middle, the lit rows of the upper lip are 0.043 of that width or more, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const t = doc.tiers[tier];
        const cols = ["besideAtPlusX", "besideAtMinusX"].map((n) => t[state].columns[n]);
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ), beside the middle (F3 0.053 to 0.064; bar 0.043): ${cols.map((c) => `x ${c.x} (rest x ${c.restXMm} mm): upper lip ${c.upperLip.rows} rows, ${c.upperLip.lit} lit (${c.upperLip.litAsPartOfTheMustachesWidth} of the width), ${c.upperLip.dark} dark at lum ${c.upperLip.lumOfTheDark}, facing ${c.upperLip.leansUpDeg[0]} to ${c.upperLip.leansUpDeg[1]} deg up, next under it ${Object.entries(c.betweenTheLips.byName).map(([k, v]) => `${v.rows} of ${k} at lum ${v.lum}`).join(", ") || "the lower lip"}`).join("; ")}; read on ${t.headSha256.slice(0, 8)}, the file is ${own.slice(0, 8)}`);
        expect(t.headSha256).toBe(own);
        for (const c of cols) expect(c.upperLip.litAsPartOfTheMustachesWidth).toBeGreaterThanOrEqual(0.043);
      });
    }
  }
});

/**
 * B2319 (3), row first on the lid's trial: the far eye's dark at the steep side view (the look at his cards as the page lays it at
 * frame 33, 26.3 degrees upright from the seat, film). Both readers took the named file's cell there, since the trial's showed pale
 * and red-brown specks in the far eye's dark and fewer dark px. The lead's two bars, read by far_eye_dark.py on three draws a drawer
 * (B2033 (2): a px holds in two draws of three; B2072 (6a): both drawers are read and printed): the head file's dark px (lum under 40,
 * joined by their sides to the box's darkest px) no fewer than the count of the file named at B2319 (film sha256 657a61c8), and no px
 * over lum 100 set inside the dark (a px not of the dark with the dark on three or four of its sides).
 * The first cell asks it of the head file as it stands, whose reading must be of this very file. The second asks it of the trial that
 * is not landed, while the json holds one: that cell fails until the trial's specks are mended, and a trial does not land while it fails.
 * The row says nothing of how the eye looks.
 */
describe("Donnie's far eye's dark at the look at his cards from the seat at 26.3 degrees (B2319 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/far_eye_dark_at_the_cards_look_26_3.json`, "utf8"));
  const drawers = ["swiftshader", "llvmpipe"];
  const says = (p) => `dark px ${p.darkPx} (draws ${p.darkPxInEachDraw.join(", ")}), px set inside the dark ${p.pxSetInsideTheDarkHeld.length}${p.pxSetInsideTheDarkHeld.map((q) => ` [${q.px}] lum ${q.lumInEachDrawThatHasIt.join("/")}`).join("")}, of them over lum 100: ${p.pxOverLum100SetInsideTheDarkHeld.length}`;
  it("film: the dark px are no fewer than the file's named at B2319 and no px over lum 100 is set inside the dark, on both drawers, read on this head file", () => {
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
    for (const d of drawers) {
      const base = doc.drawers[d].named;
      const p = [doc.drawers[d].landed, base].find((q) => q && q.headSha256 === own);
      console.log(`donnie tripo head, film, the far eye's dark at the cards look, 26.3 degrees, ${d}, page ${base.pageCommit.slice(0, 8)}: the file named at B2319 (sha256 ${base.headSha256.slice(0, 8)}) ${says(base)}; this head file ${p ? says(p) : "is not read"}`);
      expect(p, "the reading is not of this head file").toBeTruthy();
      expect(p.draws.length).toBe(3);
      expect(p.darkPx).toBeGreaterThanOrEqual(base.darkPx);
      expect(p.pxOverLum100SetInsideTheDarkHeld.length).toBe(0);
    }
  });
  it("film, the lid's trial that is not landed: the same two bars on both drawers", () => {
    for (const d of drawers) {
      const base = doc.drawers[d].named;
      const p = doc.drawers[d].trialNotLanded;
      console.log(`donnie tripo head, film, the far eye's dark at the cards look, 26.3 degrees, ${d}: ${p ? `the trial that is not landed (sha256 ${p.headSha256.slice(0, 8)}) ${says(p)}; the file named at B2319 dark px ${base.darkPx}` : "no trial stands unlanded"}`);
    }
    for (const d of drawers) {
      const base = doc.drawers[d].named;
      const p = doc.drawers[d].trialNotLanded;
      if (!p) continue;
      expect(p.draws.length).toBe(3);
      expect(p.darkPx).toBeGreaterThanOrEqual(base.darkPx);
      expect(p.pxOverLum100SetInsideTheDarkHeld.length).toBe(0);
    }
  });
});

/**
 * B2319 (3), row first, found while tracing the far eye's specks: a seam of the skin is two or more points at one place, and a tool that
 * moves one of them by another length than the others opens a slit there. split_points.py counts, in the draw `head`, the sets of points
 * that share a place at rest (within 0.0001 mm). The pair named at 551429254 has 1,919 on film and 713 on rough. The lid's trial (film
 * sha256 e7aa375f, not landed; lid_over_disc.py) took the two points of three such sets forward by different lengths: rows 4696 and 7819
 * stand 0.305 mm apart, 4498 and 7820 0.042 mm, 4386 and 7821 0.029 mm (the first two sets are the four middle points the specks at px
 * row 390 were traced to).
 * The first cells ask of the head file as it stands that it keeps as many sets as the named pair. The last asks of a trial that is not
 * landed, while the json holds one, that no set of the file it was built from is split: it fails until the trial is mended, and a trial
 * does not land while it fails. What the row cannot say: whether a slit shows on the page. The reader's count of sets that a shape
 * carries apart is a reading only and no row holds it. The row says nothing of how the eye looks.
 */
describe("Donnie's points that share a place at rest stay on one place (B2319 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/points_that_share_a_place.json`, "utf8"));
  const trial = JSON.parse(readFileSync(`${DIR}/points_that_share_a_place_trial_not_landed.json`, "utf8"));
  for (const [tier, bar] of [["film", 1919], ["rough", 713]]) {
    it(`${tier}: the draw head keeps ${bar} sets of points that share a place or more, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const f = doc.files[`donnie-head.${tier}.glb`];
      console.log(`donnie tripo head, ${tier}: ${f.draws.head.setsThatShareAPlace} sets of points share a place at rest in the draw head (the pair named at 55142925: ${bar})`);
      expect(f.headSha256).toBe(own);
      expect(f.draws.head.setsThatShareAPlace).toBeGreaterThanOrEqual(bar);
    });
  }
  it("film, a trial that is not landed: no set of the file it was built from is split", () => {
    const names = Object.keys(trial.files);
    for (const n of names) {
      const h = trial.files[n].draws.head;
      console.log(`donnie tripo head, film, the trial that is not landed (sha256 ${trial.files[n].headSha256.slice(0, 8)}), built from sha256 ${trial.before.sha256.slice(0, 8)}: ${h.splitSinceBefore.length} sets split${h.splitSinceBefore.map((q) => ` [${q.points}] ${q.nowApartMm} mm`).join("")}`);
    }
    for (const n of names) expect(trial.files[n].draws.head.splitSinceBefore.length).toBe(0);
  });
});

/**
 * B2338 (8), row first: the lower lip against the skin under it, in the head's own paint and on the page. Read by lower_lip_colour.py
 * (lower_lip_on_the_page.json) on the stills lips_on_the_page.json names (the light's trial_a 4afd7ee6, the mouth box off the lips; from
 * the seat at 26.3 degrees upright; the laugh's peak as the faces' a62fce9cb lays it, by hand), on three columns: the mouth's middle and
 * 0.15 of the mustache's rest width each side. The measure is the skin's green over red less the lip's (the 40 rows of skin under the
 * lip). On the approved sheet F3, by the same reader on a /tmp copy: 0.126 to 0.149 at rest, 0.137 to 0.163 in the laugh (the readers'
 * 0.14 to 0.19 is by their own measure). The bar is this builder's own and the lead has not ruled on it: 0.095 or more (F3's least by
 * this reader with a quarter's room, as B2349 (5) takes first bars).
 * Two cells a tier and state. The first reads the head's own paint with no light, on the same px. The second reads the still. Where the
 * first passes and the second fails, the red is in the paint and is not on the page: the json holds, per column, how many of the lip's
 * rows the still draws with red at 250 of 255 or more (a channel at its end no longer follows the paint) and how far the rows lean up.
 * What the row cannot say: whether the lamps, the grade or the paint should change for it. The readings must be of this very head file.
 */
describe("Donnie's lower lip is redder than the skin under it (B2338 (8))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lower_lip_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says] of [["rest", "at rest"], ["laugh", "at the laugh's peak"]]) {
      const cols = () => Object.entries(doc.tiers[tier][state].columns);
      const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      it(`${tier}, ${says}: in the head's own paint, with no light, the lower lip's green over red is 0.095 or more under the skin's on the three columns, read on this head file`, () => {
        console.log(`donnie tripo head, ${tier}, ${says}, the head's own paint (F3 on the sheet 0.126 to 0.163; bar 0.095): ${cols().map(([n, c]) => `${n} lip ${c.inTheHeadsOwnPaint.lip} skin ${c.inTheHeadsOwnPaint.skin} by ${c.inTheHeadsOwnPaint.redderThanTheSkinBy}`).join("; ")}`);
        expect(doc.tiers[tier].headSha256).toBe(own());
        for (const [, c] of cols()) expect(c.inTheHeadsOwnPaint.redderThanTheSkinBy).toBeGreaterThanOrEqual(0.095);
      });
      it(`${tier}, ${says}, on the page from the seat at 26.3 degrees upright: the lower lip's green over red is 0.095 or more under the skin's on the three columns, read on this head file`, () => {
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ) (F3 0.126 to 0.163; bar 0.095): ${cols().map(([n, c]) => `${n} x ${c.x}: lip ${c.greenOverRed.lip} skin ${c.greenOverRed.skin} by ${c.greenOverRed.redderThanTheSkinBy}, red at 250 or more on ${c.redAt250OrMore.lipRows} of ${c.redAt250OrMore.ofRows} rows of the lip and ${c.redAt250OrMore.skinRows} of ${c.redAt250OrMore.ofSkinRows} of the skin, leaning up ${c.leansUpDeg.lip} and ${c.leansUpDeg.skin} degrees`).join("; ")}`);
        expect(doc.tiers[tier].headSha256).toBe(own());
        for (const [, c] of cols()) expect(c.greenOverRed.redderThanTheSkinBy).toBeGreaterThanOrEqual(0.095);
      });
    }
  }
});

/**
 * B2338 (8), row first: the bright rim along the lower lip's top. The rim is the brightest of the lip's top 4 rows on a column; the
 * measure is its lum over the median lum of the lip's other rows, and its lum. On F3 by the same reader: at rest 0.87 to 1.04 of the
 * body at lum 113 to 158; in the laugh 1.15 to 1.31 at lum 155 to 175. The bars are this builder's own and the lead has not ruled on
 * them: F3's most with a quarter's room, so at rest no more than 1.29 of the body and lum 198, in the laugh no more than 1.64 and 219.
 * Two cells a tier and state. The first reads the head's own paint with no light on the rim's rows: no brighter than the paint of the
 * lip's other rows. The second reads the still. Where the first passes and the second fails, the rim is not painted: the json holds how
 * far the rim's rows lean up against the lip's other rows and how many of them the still draws with red at 250 or more.
 * What the row cannot say: whether his shape at rest (B970: the lip's top leans up), the lamps or the grade should change for it.
 */
describe("Donnie's lower lip's top rim is no brighter over the lip's body than F3's with a quarter's room (B2338 (8))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lower_lip_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says, over, lum] of [["rest", "at rest", 1.29, 198], ["laugh", "at the laugh's peak", 1.64, 219]]) {
      const cols = () => Object.entries(doc.tiers[tier][state].columns);
      const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      it(`${tier}, ${says}: in the head's own paint, with no light, the rim's rows are no brighter than the lip's other rows on the three columns, read on this head file`, () => {
        console.log(`donnie tripo head, ${tier}, ${says}, the head's own paint: ${cols().map(([n, c]) => `${n} rim lum ${c.rimInTheHeadsOwnPaint.lum} over the body's ${c.rimInTheHeadsOwnPaint.bodyLum}: ${c.rimInTheHeadsOwnPaint.overTheBody}`).join("; ")}`);
        expect(doc.tiers[tier].headSha256).toBe(own());
        for (const [, c] of cols()) expect(c.rimInTheHeadsOwnPaint.overTheBody).toBeLessThanOrEqual(1.0);
      });
      it(`${tier}, ${says}, on the page from the seat at 26.3 degrees upright: the rim is no more than ${over} of the lip's body and no more than lum ${lum} on the three columns, read on this head file`, () => {
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ) (bars ${over} and lum ${lum}): ${cols().map(([n, c]) => `${n} x ${c.x}: rim lum ${c.rim.lum} at y ${c.rim.y} over the body's ${c.rim.bodyLum}: ${c.rim.overTheBody}; the rim's rows lean up ${c.rimInTheHeadsOwnPaint.leansUpDeg} degrees against the body's ${c.rimInTheHeadsOwnPaint.bodyLeansUpDeg}, red at 250 or more on ${c.rimInTheHeadsOwnPaint.redAt250OrMore} of ${c.rimInTheHeadsOwnPaint.ofRows}`).join("; ")}`);
        expect(doc.tiers[tier].headSha256).toBe(own());
        for (const [, c] of cols()) { expect(c.rim.overTheBody).toBeLessThanOrEqual(over); expect(c.rim.lum).toBeLessThanOrEqual(lum); }
      });
    }
  }
});

/**
 * B2338 (8), row first: the lower lip's height on the page, measured this builder's own way against F3: the rows of a column that show
 * the lower lip, as part of the mustache's rest width (so a still of another size reads the same). On F3 by the same reader: 0.096 to
 * 0.128 at rest (18 to 24 rows of a 187 px mustache) and 0.123 in the laugh (23 rows on the three columns). The bar is B2349 (5)'s for
 * the laugh, no more than 0.140, and this builder asks the same at rest (not ruled). What the row cannot say: which shape of the laugh
 * carries the rough's lip over the bar (lip_profile.py's row on the file alone asks that), nor how the lip looks.
 */
describe("Donnie's lower lip's height on the page is no more than 0.140 of the mustache's rest width (B2338 (8))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lower_lip_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says] of [["rest", "at rest"], ["laugh", "at the laugh's peak"]]) {
      it(`${tier}, ${says}, from the seat at 26.3 degrees upright: the lower lip's rows on the three columns are no more than 0.140 of the mustache's rest width, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const cols = Object.entries(doc.tiers[tier][state].columns);
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ) (F3 0.096 to 0.128; bar 0.140): ${cols.map(([n, c]) => `${n} x ${c.x}: ${c.rows} rows, ${c.rowsAsPartOfTheMustachesWidth}`).join("; ")}`);
        expect(doc.tiers[tier].headSha256).toBe(own);
        for (const [, c] of cols) expect(c.rowsAsPartOfTheMustachesWidth).toBeLessThanOrEqual(0.14);
      });
    }
  }
});

/**
 * B2338 (9), row first: the mustache's colour, in the head's own paint and on the page. Read by mustache_on_the_page.py
 * (mustache_on_the_page.json) on the stills lips_on_the_page.json names (the light's trial_a 4afd7ee6; from the seat at 26.3 degrees
 * upright; the laugh's peak as the faces' a62fce9cb lays it, by hand). On the approved sheet F3 (a /tmp copy; sheet_mustache.py's colour
 * rule finds the px, which is not the page's rule): mean 95, 67, 62, lum 72.4, green over red 0.699 at rest; 86, 56, 52, lum 62.0, 0.654
 * in the laugh (the readers' 95 to 105 and 0.72 to 0.74 are by their own measure). The lum's bar is the lead's (B2488 (4)): F3's own by
 * this reader, 72.4 or more at rest and 62.0 in the laugh (it was this builder's own 54.3 and 46.5, F3's with a quarter's room, until
 * that ruling). The green over red's bar is still this builder's own and not ruled: F3's with a quarter's room, 0.524 at rest, 0.490 in
 * the laugh.
 * One cell a tier and state: it reads the still. The cells that held the head's own paint with no light against F3's lit picture are
 * out of the row by the lead's B2512 (1) (unlit paint against a lit picture is no like measure); the paint's numbers are still printed
 * beside the page's, with no bar on them (Brandon's paint, B970 and B2295 (7): no repaint). The page's cells are the light's by the
 * same ruling: where the page reads under the paint, the page draws the paint darker and redder than it is; the json holds the drawn
 * lum over the paint's, and mustache_light_parts_on_the_page.json holds the trace of which part of the light takes it
 * (light_parts_still.mjs, each part taken away for one draw). The readings must be of this very head file. It says nothing of how the
 * mustache looks.
 */
describe("Donnie's mustache's colour against F3's (B2338 (9), B2488 (4))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/mustache_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says, lum, gr] of [["rest", "at rest", 72.4, 0.524], ["laugh", "at the laugh's peak", 62.0, 0.49]]) {
      const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      it(`${tier}, ${says}, on the page from the seat at 26.3 degrees upright: the mustache's px are drawn at lum ${lum} or more and green over red ${gr} or more, read on this head file`, () => {
        const t = doc.tiers[tier][state];
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ): the mustache's ${t.px} px drawn ${t.onThePage.meanColour.join(", ")}, lum ${t.onThePage.lum}, green over red ${t.onThePage.greenOverRed}; ${t.inTheHeadsOwnPaint.drawnLumOverThePaints} of the paint's lum (the head's own paint there, with no light and no bar: ${t.inTheHeadsOwnPaint.meanColour.join(", ")}, lum ${t.inTheHeadsOwnPaint.lum}, green over red ${t.inTheHeadsOwnPaint.greenOverRed}; F3 on the sheet lum ${doc.sheetF3[state].onTheSheet.lum}, ${doc.sheetF3[state].onTheSheet.greenOverRed})`);
        expect(doc.tiers[tier].headSha256).toBe(own());
        expect(t.onThePage.lum).toBeGreaterThanOrEqual(lum);
        expect(t.onThePage.greenOverRed).toBeGreaterThanOrEqual(gr);
      });
    }
  }
});

/**
 * B2338 (9), row first: the mustache's ends and its thickness on the page, by the same reader, as parts of the mustache's own width on
 * the picture. On F3: the ends' lowest rows stand 0.091 and 0.102 of the width under the mouth's line at rest (17 and 19 px of 187),
 * 0.057 and 0.076 in the laugh; the tip stands 0.037 and 0.054 of the width wide on the row 0.02 of the width over its lowest row at
 * rest, 0.033 and 0.047 in the laugh; the height over the middle half of the width is 0.139 at rest and 0.109 in the laugh.
 * The bars are this builder's own and the lead has not ruled on them, F3's with a quarter's room: each end hangs no more than 0.127 at
 * rest and 0.094 in the laugh (F3's greater); each tip is 0.028 wide or more at rest and 0.025 in the laugh (F3's lesser); the height
 * over the middle half is no more than 0.174 at rest and 0.137 in the laugh.
 * His file rules the mustache's shape and paint at rest (B970): where a rest cell fails, the row says so and no more. It says nothing of
 * how the mustache looks.
 */
describe("Donnie's mustache's ends and thickness on the page against F3's with a quarter's room (B2338 (9))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/mustache_on_the_page.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    for (const [state, says, hang, tip, high] of [["rest", "at rest", 0.127, 0.028, 0.174], ["laugh", "at the laugh's peak", 0.094, 0.025, 0.137]]) {
      it(`${tier}, ${says}, from the seat at 26.3 degrees upright: each end hangs no more than ${hang} of the mustache's width under the mouth's line, each tip is ${tip} of it wide or more, the middle half is no more than ${high} high, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const t = doc.tiers[tier][state];
        const ends = Object.entries(t.ends);
        console.log(`donnie tripo head, ${tier}, ${says}, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ): the mustache ${t.widthPx} px wide, the mouth's line y ${t.mouthsLineY}; ${ends.map(([n, e]) => `${n} hangs ${e.hangsUnderTheMouthsLine.px} px, ${e.hangsUnderTheMouthsLine.asPartOfTheWidth}, its tip ${e.widthOfTheTipAtPartsOfTheWidthOverItsLowestRow["0.02"]} wide`).join("; ")}; the middle half ${t.meanHeightOverTheMiddleHalfOfTheWidth.asPartOfTheWidth} high`);
        expect(doc.tiers[tier].headSha256).toBe(own);
        for (const [, e] of ends) {
          expect(e.hangsUnderTheMouthsLine.asPartOfTheWidth).toBeLessThanOrEqual(hang);
          expect(e.widthOfTheTipAtPartsOfTheWidthOverItsLowestRow["0.02"]).toBeGreaterThanOrEqual(tip);
        }
        expect(t.meanHeightOverTheMiddleHalfOfTheWidth.asPartOfTheWidth).toBeLessThanOrEqual(high);
      });
    }
  }
});

/**
 * B2419 (3), row first: the top band of the lower lip on rough beside film's on the same view. Read by lower_lip_top_band.py
 * (lower_lip_top_band_on_the_page.json) on the stills lips_on_the_page.json names (the light's trial_a 4afd7ee6; from the seat at 26.3
 * degrees upright; the laugh's peak as the faces' a62fce9cb lays it, by hand): across 0.20 of the mustache's rest width each side of the
 * mouth's middle, the first 4 rows of each column that show the lower lip. The bar is the lead's: film's reading on the same view.
 * Two cells a state. The first reads the head's own paint with no light under the band's px on the two tiers (the map's own colour):
 * rough's lum no more than 2 of 255 over film's (the 2 is this builder's own, for the px that fall on other texels on the two tiers).
 * The second reads the still: rough's band no brighter than film's and no greater part of it with red at 255. Where the first passes
 * and the second fails the band is not burnt out by the map; the json holds how far the band's skin leans up on each tier.
 * What the row cannot say: which of the shape and the light's terms burns it out (light_parts_still.mjs's stills read on the same px
 * say that), nor how the lip looks. F3's band is not read here: film's own band stands over F3's by the readers' numbers.
 */
describe("Donnie's lower lip's top band on rough reads as film's on the same view (B2419 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/lower_lip_top_band_on_the_page.json`, "utf8"));
  const own = (tier) => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
  for (const [state, says] of [["rest", "at rest"], ["laugh", "at the laugh's peak"]]) {
    const band = (tier) => doc.tiers[tier][state].band;
    it(`rough, ${says}: in the head's own paint, with no light, the band's lum is no more than 2 of 255 over film's on the same view, read on these head files`, () => {
      const r = band("rough").theHeadsOwnPaintThere, f = band("film").theHeadsOwnPaintThere;
      console.log(`donnie tripo head, ${says}, the lower lip's top band, the head's own paint: rough ${r.meanColour} lum ${r.lum} (${band("rough").px} px); film ${f.meanColour} lum ${f.lum} (${band("film").px} px)`);
      for (const tier of ["film", "rough"]) expect(doc.tiers[tier].headSha256).toBe(own(tier));
      expect(r.lum).toBeLessThanOrEqual(f.lum + 2);
    });
    // The lead's B2445 (2): the top band of the lower lip is the light's (the paint reads 128.8 under it on both tiers; without the lamp
    // man-top-donnie no px stands at 255). This cell is expected to fail, rest and laugh, both tiers; the mark comes off with the
    // light's commit (B2442 (8) to the light's builder, his bar lum 170 and 0.05 at 255).
    it.fails(`rough, ${says}, on the page from the seat at 26.3 degrees upright: the band's lum and the part of it with red at 255 are no more than film's on the same view, read on these head files`, () => {
      const r = band("rough"), f = band("film");
      console.log(`donnie tripo head, ${says}, the lower lip's top band, the page ${doc.page.checkout.commit.slice(0, 8)} (${doc.page.checkout.filesThatDifferFromTheCommit} files differ): rough ${r.onTheStill.meanColour} lum ${r.onTheStill.lum}, red at 255 in ${r.onTheStill.partWhoseRedIs255}, leaning up ${r.leansUpDeg.mean} degrees; film ${f.onTheStill.meanColour} lum ${f.onTheStill.lum}, red at 255 in ${f.onTheStill.partWhoseRedIs255}, leaning up ${f.leansUpDeg.mean} degrees`);
      for (const tier of ["film", "rough"]) expect(doc.tiers[tier].headSha256).toBe(own(tier));
      expect(r.onTheStill.lum).toBeLessThanOrEqual(f.onTheStill.lum);
      expect(r.onTheStill.partWhoseRedIs255).toBeLessThanOrEqual(f.onTheStill.partWhoseRedIs255);
    });
  }
});

/**
 * B2419 (4), B2445 (3), row first: the fleck on film's chin in the laugh. The draw `head` is one-sided, and some of its triangles stand
 * twice, once with each winding, so they draw from both sides. Read by doubled_rows_cover.py
 * (doubled_pairs_in_front_of_the_skin_at_the_laugh.json): a pair that lies under the skin at rest, as the seat's camera sees the head,
 * and at the laugh's peak (as the faces' a62fce9cb lays it) has a place with no skin in front of it and skin within 5 mm behind it, is
 * drawn over the head's own skin. The bar is this builder's own: 0 such pairs on either tier. The json also holds, by held_px_trace.py
 * on the laugh's still of each tier, how many px of a box round them the page draws from their rows; no bar is laid on that count here,
 * the box is not the whole head.
 * What the row cannot say: what the page shows from another camera or at another mix, and how the chin looks.
 */
describe("Donnie's doubled triangles that lie under the skin at rest stay under it at the laugh's peak (B2445 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/doubled_pairs_in_front_of_the_skin_at_the_laugh.json`, "utf8"));
  for (const tier of ["film", "rough"]) {
    it(`${tier}, at the laugh's peak, as the seat's camera sees the head: 0 doubled pairs that lie under the skin at rest stand just in front of it, read on this head file`, () => {
      const r = doc.tiers[tier], m = r.mixes.laughPeak;
      console.log(`donnie tripo head, ${tier}, doubled pairs ${r.pairs}, under the skin at rest ${r.pairsCoveredAtRest}; at the laugh's peak just in front of the skin ${m.pairsJustInFrontOfTheSkin}: ${m.they.map((b) => `rows ${b.rows} (${Math.min(...b.skinInFrontAtRestMm)} mm under at rest; skin ${b.skinBehindAtTheMixMm.filter((v) => v !== null).join(", ")} mm behind at the peak)`).join("; ")}; on the page ${m.onThePage.pxDrawnByARowOfThosePairs} px of ${m.onThePage.pxTraced} traced (${m.onThePage.still.file}, box ${m.onThePage.boxTracedPx})`);
      expect(r.headSha256).toBe(createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"));
      expect(m.mix.jawOpen).toBe(0.6);
      expect(m.pairsJustInFrontOfTheSkin).toBe(0);
    });
  }
});

/**
 * B2488 (3), row first: the ragged corners of Donnie's mouth at the page's widest speech (viseme_aa 1 + jawOpen 0.749) and the sliver
 * inside the left corner at jawOpen 1, the look held on the player, from the seat with 26.3 handed to the page's camera. box_px_what.py
 * names every px of a box round the mouth on one still by what the page draws there (held_px_trace.py's trace joined to
 * doubled_rows_cover.py's page reading): another draw of the head file, a pair's row just in front of the skin, a row that lies under
 * the skin at rest, the head's own lining (rows of draw head that own no texels), the skin. The px that are not the skin's front are
 * joined into pieces; the largest piece that holds the lining or another draw is the mouth's opening itself.
 * The row, this builder's own bar, 0 on each drawer: px drawn by a pair's row or by a row that lies under the skin at rest anywhere in
 * the box, and px of the head's own lining in a piece that is not the opening. Those are rows of this head file drawn where its skin
 * should stand; the mouth's piece, the teeth and the body are not counted. Both drawers are read and printed (B2072 (6a)).
 * What the row cannot say: how the corner looks, what another camera or mix shows, and which light makes a skin px dark.
 */
describe("Donnie's mouth corners on the page: no row of the head file is drawn over its own skin beside the mouth's opening (B2488 (3))", () => {
  const POSES = [["widest", "widestSpeech", "the page's widest speech"], ["jaw1", "jawOpen1", "jawOpen 1"]];
  for (const tier of ["film", "rough"]) for (const [tag, mix, says] of POSES) {
    it(`${tier}, ${says}, 26.3 from the seat, both drawers: 0 px by a pair's row, a row under the skin at rest, or the head's lining outside the opening, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"), got = {};
      for (const drawer of ["gl", "ss"]) {
        const r = JSON.parse(readFileSync(`${DIR}/box_px_what_${tier}_${tag}_${drawer}.json`, "utf8"));
        expect(r.head.sha256).toBe(own);
        expect(r.mix).toBe(mix);
        const opening = r.pieces.find((p) => p.pxByKind["the head's own lining"] || Object.keys(p.pxByKind).some((k) => k.startsWith("another draw")));
        const pair = r.kinds["a pair's row"]?.px ?? 0, under = r.kinds["a row that lies under the skin at rest"]?.px ?? 0;
        const lining = r.pieces.filter((p) => p !== opening).reduce((s, p) => s + (p.pxByKind["the head's own lining"] ?? 0), 0);
        const beside = r.pieces.filter((p) => p !== opening && !Object.keys(p.pxByKind).every((k) => k.startsWith("another draw")));
        got[drawer] = pair + under + lining;
        console.log(`donnie tripo head, ${tier}, ${says}, drawer ${drawer}, box ${r.box}: ${pair} px by a pair's row, ${under} by a row that lies under the skin at rest, ${lining} of the head's own lining outside the opening (bar 0 in all); pieces beside the opening: ${beside.map((p) => `box ${p.box} ${p.px} px ${JSON.stringify(p.pxByKind)} black ${p.black}`).join("; ")}; the opening: box ${opening?.box} ${JSON.stringify(opening?.pxByKind)}; px with no triangle of the head ${r.kinds["no triangle"]?.px ?? 0}`);
      }
      expect(got.gl).toBe(0);
      expect(got.ss).toBe(0);
    });
  }
});

/**
 * B2512 (3), rows first: the black slit and the skin-coloured floor of Donnie's mouth at the page's widest speech (the lead's sheet h50,
 * row 3: 362 px under lum 30 by his count on film), read as well at jawOpen 1, on both tiers and both drawers, from the same readings
 * as the row above (box_px_what.py; the look held on the player, from the seat with 26.3 handed to the page's camera).
 * The slit: the px of lum under 30 in the pieces that stand beside the mouth's opening (rows of the head file that are not its skin's
 * front, joined; the opening itself is the largest piece that holds the lining or another draw and is not counted, the dark of an open
 * mouth being no fault of itself). This builder's own bar: 0 on each drawer.
 * The floor: the lit px (lum 60 or more) drawn from a row of the head's draw that owns texels (so it is drawn in the skin's paint), lies
 * 10 mm or more under the skin at rest (at the deepest of its four places), has no skin close behind it at the mix and is joined to the
 * mouth's opening: the head file's own rows deep behind the lips, seen through the open mouth in skin colour where the mouth's inside
 * should stand. This builder's own bar: 0 on each drawer. The rows that lie less than 10 mm under the skin at rest (the lips' inner
 * faces, the corner's skin) are printed and not counted; the skin that slides out from behind a fold elsewhere in the box (the far
 * cheek and jaw) is not joined to the opening and not counted. The lip's inner face over the upper teeth is B2512 (6)'s, after this.
 * What the rows cannot say: how the mouth looks, what another camera or mix shows, or which light makes a px dark.
 */
describe("Donnie's open mouth on the page: no black piece beside the opening and no skin-coloured row from deep under the skin (B2512 (3))", () => {
  const POSES = [["widest", "widestSpeech", "the page's widest speech"], ["jaw1", "jawOpen1", "jawOpen 1"]];
  const read = (tier, tag, mix, drawer) => {
    const r = JSON.parse(readFileSync(`${DIR}/box_px_what_${tier}_${tag}_${drawer}.json`, "utf8"));
    expect(r.head.sha256).toBe(createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"));
    expect(r.mix).toBe(mix);
    expect(r.rules.nearBlackIsLumUnder).toBe(30);
    expect(r.rules.litIsLumOfAtLeast).toBe(60);
    return r;
  };
  for (const tier of ["film", "rough"]) for (const [tag, mix, says] of POSES) {
    it(`${tier}, ${says}, 26.3 from the seat, both drawers: 0 px of lum under 30 in the pieces beside the mouth's opening, read on this head file`, () => {
      const got = {};
      for (const drawer of ["gl", "ss"]) {
        const r = read(tier, tag, mix, drawer);
        const opening = r.pieces.find((p) => p.pxByKind["the head's own lining"] || Object.keys(p.pxByKind).some((k) => k.startsWith("another draw")));
        const beside = r.pieces.filter((p) => p !== opening && !Object.keys(p.pxByKind).every((k) => k.startsWith("another draw")));
        got[drawer] = beside.reduce((s, p) => s + p.lumUnderNearBlack, 0);
        console.log(`donnie tripo head, ${tier}, ${says}, drawer ${drawer}, box ${r.box}: ${got[drawer]} px of lum under 30 in ${beside.length} pieces beside the opening (bar 0): ${beside.filter((p) => p.lumUnderNearBlack).map((p) => `box ${p.box} ${p.lumUnderNearBlack} of ${p.px} px ${JSON.stringify(p.lumUnderNearBlackByKind)}`).join("; ")}; in the opening (box ${opening?.box}, not counted) ${opening?.lumUnderNearBlack} of ${opening?.px}`);
      }
      expect(got.gl).toBe(0);
      expect(got.ss).toBe(0);
    });
    it(`${tier}, ${says}, 26.3 from the seat, both drawers: 0 lit px drawn in the skin's paint in the mouth's opening from a row that lies 10 mm or more under the skin at rest, read on this head file`, () => {
      const got = {};
      for (const drawer of ["gl", "ss"]) {
        const r = read(tier, tag, mix, drawer), d = r.skinRowsFromUnderTheSkinJoinedToTheOpeningByMmUnderItAtRest;
        got[drawer] = d["10 to 20"].lit + d["20 to 1000"].lit;
        console.log(`donnie tripo head, ${tier}, ${says}, drawer ${drawer}, box ${r.box}: ${got[drawer]} lit px (lum 60 or more) joined to the opening from skin rows 10 mm or more under the skin at rest (bar 0): ${["10 to 20", "20 to 1000"].filter((k) => d[k].lit).map((k) => `${k} mm: ${d[k].lit} lit of ${d[k].px} px, box ${d[k].boxOfTheLit}, mean colour ${d[k].meanColourOfTheLit}, rows ${JSON.stringify(d[k].litRowsWithTheMostPx)}`).join("; ")}; nearer the skin, not counted: ${["0 to 2", "2 to 5", "5 to 10"].map((k) => `${k} mm ${d[k].lit} lit of ${d[k].px}`).join(", ")}`);
      }
      expect(got.gl).toBe(0);
      expect(got.ss).toBe(0);
    });
  }
});

/**
 * B2686 (3), row first: the ragged wedge at the image-left corner of film's mouth at the page's widest speech on the trial f13 (not landed)
 * is rows of the corner's lining that stand out in front of the skin beside the corner and are joined to the opening by a thread of px, so
 * the rows above count them as the opening itself and read 0. box_px_what.py is widened: it counts the skin's front px that stand in
 * runs of at most 10 px between two px of the opening's piece (on a line, a column or a diagonal), in groups of at least 3 px. On f13
 * the count is in corner_trials_film_not_landed_px_outside_the_opening.json. The bar is 0 on both tiers, both faces and both drawers.
 * B2878 (1), row first: the same count at his laugh's peak (box 700,515,885,615), where the lead's bar for film is 0 on both drawers too.
 * B2902 (2): the landed film (sha256 e4ee031d) itself reads 35 px there on gl in three groups (23 at 720,526 to 729,531; 7 at 733,543 to
 * 737,550; 5 at 869,549 to 872,553), and the landed rough (sha256 22389dbb) 54 px in four; the trial under /tmp that reads 0 at the widest
 * speech and at jawOpen 1 reads the same 35. Drawer ss reads the same at the laugh on the landed pair: film 35 px in the same three groups,
 * rough 54 px in the same four (box_px_what_film_laugh_ss.json, box_px_what_rough_laugh_ss.json), so the px stand on both drawers.
 */
describe("Donnie's open mouth on the page: no skin is drawn inside the mouth's opening (B2686 (3))", () => {
  const POSES = [["widest", "widestSpeech", "the page's widest speech"], ["jaw1", "jawOpen1", "jawOpen 1"], ["laugh", "laughPeak", "his laugh's peak"]];
  for (const tier of ["film", "rough"]) for (const [tag, mix, says] of POSES) {
    it(`${tier}, ${says}, 26.3 from the seat, both drawers: 0 px of the skin's front in runs of at most 10 px between two px of the opening's piece (groups of 3 px or more), read on this head file`, () => {
      const got = {};
      for (const drawer of ["gl", "ss"]) {
        expect(existsSync(`${DIR}/box_px_what_${tier}_${tag}_${drawer}.json`), `${tier}, ${says}: drawer ${drawer} is not read yet`).toBe(true);
        const r = JSON.parse(readFileSync(`${DIR}/box_px_what_${tier}_${tag}_${drawer}.json`, "utf8")), d = r.skinDrawnInsideTheOpening;
        expect(r.head.sha256).toBe(createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"));
        expect(r.mix).toBe(mix);
        expect(d, "the reading is not made with the widened reader").toBeDefined();
        expect(d.runsOfAtMostPx).toBe(10);
        expect(d.groupsOfAtLeastPx).toBe(3);
        got[drawer] = d.px;
        console.log(`donnie tripo head, ${tier}, ${says}, drawer ${drawer}, box ${r.box}: ${d.px} px of the skin's front inside the opening (bar 0) in ${d.groups.length} groups: ${d.groups.map((g) => `box ${g.box} ${g.px} px`).join("; ")}; mean colour ${d.meanColour}; rows ${JSON.stringify(d.rowsWithTheMostPx)}; in smaller groups, not counted, ${d.pxInSmallerGroupsNotCounted}; by runs of at most 6, 10, 14 px: ${JSON.stringify(d.pxByRunsOfAtMostPx)}`);
      }
      expect(got.gl).toBe(0);
      expect(got.ss).toBe(0);
    });
  }
});

/**
 * B2686 (2), row first: three pale dots of 2 px hang in the black by the image-right corner of rough's mouth at the laugh (both blind
 * readers on the sheet dc7, STATED by the lead), with a dotted pale edge under them. By trace_box.py they are the skin row 3903 (and
 * 3902 under it): rows of the corner's web whose points carry COLOR_0 1 between the lining and the skin rows 2918 to 2920 whose points
 * carry COLOR_0 under 0.03 (laugh_corner_dots_rough_sha256_fa1c1f2c.json). lit_px_in_the_black.py counts lit px (lum 60 or more) with px of
 * lum under 30 on two opposite sides, held only where they stand in two draws of three (B1988 (4)). The bar is 0 on both drawers.
 */
describe("Donnie's laugh on the page: no lit px hangs in the black of the open mouth (B2686 (2))", () => {
  for (const tier of ["rough"]) {
    it(`${tier}, the laugh's widest face, 26.3 from the seat, both drawers: 0 lit px with black on two opposite sides in two draws of three that the HEAD FILE draws, read on this head file (the px the mouth's own draw shows, or that stand beside it, are said and are the second mouth's builder's row, B2757 (2))`, () => {
      const got = {};
      for (const drawer of ["gl", "ss"]) {
        const r = JSON.parse(readFileSync(`${DIR}/lit_px_in_the_black_${tier}_laugh_${drawer}.json`, "utf8"));
        expect(r.head.sha256).toBe(createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"));
        expect(r.drawer).toBe(drawer);
        expect(r.draws.length).toBe(3);
        expect(r.rules).toEqual({ litIsLumOfAtLeast: 60, blackIsLumUnder: 30, heldInAtLeastDrawsOf3: 2 });
        expect(r.camera.fovDeg).toBe(26.3);
        expect(r.face.name).toBe("laughPeakA62f");
        got[drawer] = r.pxInAtLeastTwoDrawsOfThree;
        console.log(`donnie tripo head, ${tier}, the laugh, drawer ${drawer}, box ${r.box}: ${r.pxInAtLeastTwoDrawsOfThree} lit px in the black in two draws of three (bar 0), per draw ${r.draws.map((d) => d.counted)}, in one draw only ${r.pxInOneDrawOnly}; groups: ${r.groups.map((g) => `box ${g.box} ${g.px} px`).join("; ")}`);
      }
      // B2757 (2): the row is split by owner (lit_px_by_owner.py: a ray through each held px and its 8 neighbours). The head file's px carry this row's bar.
      const mine = {};
      for (const drawer of ["gl", "ss"]) {
        const o = JSON.parse(readFileSync(`${DIR}/lit_px_in_the_black_by_owner_${tier}_laugh_${drawer}.json`, "utf8"));
        expect(o.head.sha256).toBe(createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"));
        expect(o.reading.sha256, "the owners are read on the reading above").toBe(createHash("sha256").update(readFileSync(`${DIR}/lit_px_in_the_black_${tier}_laugh_${drawer}.json`)).digest("hex"));
        expect(o.drawer).toBe(drawer);
        expect(o.pxHeldInTwoDrawsOfThree).toBe(got[drawer]);
        expect(o.theHeadFiles + o.theMouthsOwnDraw + o.besideTheMouthsDraw + o.metNoTriangle).toBe(got[drawer]);
        mine[drawer] = o.theHeadFiles + o.metNoTriangle;
        console.log(`donnie tripo head, ${tier}, the laugh, drawer ${drawer}: of ${got[drawer]} lit px in the black the head file draws ${o.theHeadFiles} (bar 0; at ${o.px.filter((q) => q.owner === "head").map((q) => `${q.at} row ${q.triangleRow}`).join("; ")}), the mouth's own draw ${o.theMouthsOwnDraw}, beside the mouth's draw ${o.besideTheMouthsDraw} (the mouth's rows ${o.rowsOfTheMouthsDraw}; not this row's), met no triangle ${o.metNoTriangle}`);
      }
      expect(mine.gl).toBe(0);
      expect(mine.ss).toBe(0);
    });
  }
});

/**
 * B2791 (1): the dots again, by the readers' own rule on the sheet d68 (STATED by the lead: on the landed rough sha256 fa1c1f2c, 9 px in 4
 * islands on llvmpipe and 7 px in 4 islands on swiftshader, lit skin px standing free in the black opening by the near corner). The sheet's
 * rows 1 and 2 are ONE open shape, the laugh's widest face, on the two drawers. lit_px_enclosed_by_black.py counts px that are not 0,0,0
 * in islands of 64 px or fewer joined by a side or a corner, with only the opening's black beside them on all 8 sides, held where they
 * stand in two draws of three (B1988 (4)); lit_px_by_owner.py says whose draw each is. The bar is 0 of the head file's on both drawers.
 * The px of the mouth's own draw and beside it (the teeth's edges on swiftshader) are printed and are the second mouth's builder's.
 */
describe("Donnie's laugh on the page: no px of the head file stands as an island enclosed by the black of the open mouth (B2791 (1))", () => {
  for (const tier of ["rough"]) {
    it(`${tier}, the laugh's widest face, 26.3 from the seat, both drawers: 0 px of the HEAD FILE in islands enclosed by the opening's black in two draws of three, read on this head file`, () => {
      const mine = {};
      for (const drawer of ["gl", "ss"]) {
        const r = JSON.parse(readFileSync(`${DIR}/lit_px_enclosed_by_black_${tier}_laugh_${drawer}.json`, "utf8"));
        const o = JSON.parse(readFileSync(`${DIR}/lit_px_enclosed_by_black_by_owner_${tier}_laugh_${drawer}.json`, "utf8"));
        const file = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        expect(r.head.sha256).toBe(file);
        expect(o.head.sha256).toBe(file);
        expect(o.reading.sha256, "the owners are read on the reading above").toBe(createHash("sha256").update(readFileSync(`${DIR}/lit_px_enclosed_by_black_${tier}_laugh_${drawer}.json`)).digest("hex"));
        expect(r.drawer).toBe(drawer);
        expect(o.drawer).toBe(drawer);
        expect(r.draws.length).toBe(3);
        expect(r.rules).toEqual({ blackIsEachOfRGBAtMost: 0, anIslandIsAtMostPx: 64, joinedByASideOrACorner: true, heldInAtLeastDrawsOf3: 2 });
        expect(r.box).toEqual([640, 470, 960, 710]);
        expect(r.camera.fovDeg).toBe(26.3);
        expect(r.face.name).toBe("laughPeakA62f");
        expect(o.pxHeldInTwoDrawsOfThree).toBe(r.pxInAtLeastTwoDrawsOfThree);
        expect(o.theHeadFiles + o.theMouthsOwnDraw + o.besideTheMouthsDraw + o.metNoTriangle).toBe(r.pxInAtLeastTwoDrawsOfThree);
        mine[drawer] = o.theHeadFiles + o.metNoTriangle;
        console.log(`donnie tripo head, ${tier}, the laugh, drawer ${drawer}, box ${r.box}: ${r.pxInAtLeastTwoDrawsOfThree} px in islands enclosed by the opening's black in two draws of three (${r.groups.map((g) => `box ${g.box} ${g.px} px`).join("; ")}); the head file draws ${o.theHeadFiles} (bar 0; at ${o.px.filter((q) => q.owner === "head").map((q) => `${q.at} row ${q.triangleRow}`).join("; ")}), the mouth's own draw ${o.theMouthsOwnDraw}, beside the mouth's draw ${o.besideTheMouthsDraw} (the mouth's rows ${o.rowsOfTheMouthsDraw}; not this row's), met no triangle ${o.metNoTriangle}; islands in other black of the box ${r.islandsOutsideTheOpening.pxInAtLeastTwoDrawsOfThree} px; px joined to a larger piece by a corner alone ${r.joinedByACornerAlone.pxInAtLeastTwoDrawsOfThree}; black px of the box ${r.blackPxOfTheBoxInTheFirstDraw}`);
      }
      expect(mine.gl).toBe(0);
      expect(mine.ss).toBe(0);
    });
  }
});

/**
 * B2791 (2)(c), row first: both readers of the sheet d68 named a pale dotted rim at the image-left corner of rough's mouth at the laugh and
 * stair steps along the lower lip's inner edge (STATED by the lead: ka7 counted 27 px that edge the black in his cell's x82 to 97, y56 to
 * 81, 11 of them over lum 200). pale_px_edging_the_black.py counts the px that are not 0,0,0, have a px of the opening's black on one of
 * their 8 sides and stand over lum 200 (0.2126 r + 0.7152 g + 0.0722 b), held where they stand in two draws of three (B1988 (4));
 * lit_px_by_owner.py says whose draw each is. The bar is 0 of the head file's on both drawers. The px of the mouth's own draw (its teeth
 * against the black) and beside it are printed and are not this row's.
 */
describe("Donnie's laugh on the page: no pale px of the head file edges the black of the open mouth (B2791 (2)(c))", () => {
  for (const tier of ["rough"]) {
    it(`${tier}, the laugh's widest face, 26.3 from the seat, both drawers: 0 px of the HEAD FILE over lum 200 with the opening's black on one of their 8 sides in two draws of three, read on this head file`, () => {
      const mine = {};
      for (const drawer of ["gl", "ss"]) {
        const r = JSON.parse(readFileSync(`${DIR}/pale_px_edging_the_black_${tier}_laugh_${drawer}.json`, "utf8"));
        const o = JSON.parse(readFileSync(`${DIR}/pale_px_edging_the_black_by_owner_${tier}_laugh_${drawer}.json`, "utf8"));
        const file = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        expect(r.head.sha256).toBe(file);
        expect(o.head.sha256).toBe(file);
        expect(o.reading.sha256, "the owners are read on the reading above").toBe(createHash("sha256").update(readFileSync(`${DIR}/pale_px_edging_the_black_${tier}_laugh_${drawer}.json`)).digest("hex"));
        expect(r.drawer).toBe(drawer);
        expect(o.drawer).toBe(drawer);
        expect(r.draws.length).toBe(3);
        expect(r.rules.blackIsEachOfRGBAtMost).toBe(0);
        expect(r.rules.paleIsLumOver).toBe(200);
        expect(r.rules.heldInAtLeastDrawsOf3).toBe(2);
        expect(r.box).toEqual([640, 470, 960, 710]);
        expect(r.camera.fovDeg).toBe(26.3);
        expect(r.face.name).toBe("laughPeakA62f");
        expect(o.pxHeldInTwoDrawsOfThree).toBe(r.pxInAtLeastTwoDrawsOfThree);
        expect(o.theHeadFiles + o.theMouthsOwnDraw + o.besideTheMouthsDraw + o.metNoTriangle).toBe(r.pxInAtLeastTwoDrawsOfThree);
        mine[drawer] = o.theHeadFiles + o.metNoTriangle;
        console.log(`donnie tripo head, ${tier}, the laugh, drawer ${drawer}, box ${r.box}: ${r.draws[0].pxThatEdgeTheBlack} px edge the opening's black in the first draw (by lum ${JSON.stringify(r.edgePxOfTheFirstDrawByLum)}); ${r.pxInAtLeastTwoDrawsOfThree} of them over lum 200 in two draws of three (${r.groups.map((g) => `box ${g.box} ${g.px} px`).join("; ")}); the head file draws ${o.theHeadFiles} (bar 0; rows ${JSON.stringify(o.px.filter((q) => q.owner === "head").reduce((m, q) => ((m[q.triangleRow] = (m[q.triangleRow] || 0) + 1), m), {}))}), the mouth's own draw ${o.theMouthsOwnDraw}, beside the mouth's draw ${o.besideTheMouthsDraw} (the mouth's rows ${o.rowsOfTheMouthsDraw}; not this row's), met no triangle ${o.metNoTriangle}`);
      }
      expect(mine.gl).toBe(0);
      expect(mine.ss).toBe(0);
    });
  }
});

// B2529 (1): the hair's builder's step nc1 (his fold_texels_step.py at his commit e0fd29386f56, taken by both readers on his sheet n51, STATED by the
// lead) is carried into the rough file as it is: 17 texels of the normal picture at the hair's fold, and nothing else. The two readings are
// glb_rows_diff.py's and pictures_px_differ.py's, of this folder, of the file with the step against the rough before it (sha256 90406a6d).
describe("Donnie's rough head carries the hair's fold's texels step nc1 and differs from the rough before it in 17 px of the normal picture alone (B2529 (1))", () => {
  const BEFORE = "90406a6d228243358133b6f18ef75ce6923a0073b5224b8b58b8de07b57fa7b2";
  const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
  it("rough: a chain of two readings. Sha256 205d9630 against the rough before it (sha256 90406a6d): the draws, the materials' numbers, the nodes and the skins are the same and of the pictures the normal one alone differs. This folder's rough against sha256 205d9630: the shapes jawOpen and viseme_aa of the draw head differ at 42 points each and nothing else does", () => {
    const STEP = "205d9630d1d7d3359979658f3dd45e1ff00f2f88355386875cb8295210c568d6";
    const r = JSON.parse(readFileSync(`${DIR}/fold_texels_nc1_rows_sha256_205d9630_against_sha256_90406a6d.json`, "utf8"));
    console.log(`donnie tripo head, rough, the step nc1 against sha256 ${r.a.sha256.slice(0, 8)}: read on sha256 ${r.b.sha256.slice(0, 8)} (${r.b.bytes} B); pictures' bytes ${r.pictures.a.map((p) => p.bytes).join(",")} then ${r.pictures.b.map((p) => p.bytes).join(",")}`);
    expect(r.a.sha256).toBe(BEFORE);
    expect(r.b.sha256, "the first reading ends at the step's own file").toBe(STEP);
    for (const [name, d] of Object.entries(r.draws)) {
      expect(d.primitives[0], name).toBe(d.primitives[1]);
      for (const [row, v] of Object.entries(d.rows)) expect(v.equal, `${name} ${row}`).toBe(true);
      expect(d.shapes.count[0], name).toBe(d.shapes.count[1]);
      expect(Object.keys(d.shapes.differ), name).toEqual([]);
      expect(d.shapeNamesEqual, name).toBe(true);
    }
    expect(r.nodesEqual).toBe(true);
    expect(r.skinsEqual).toBe(true);
    const differ = r.pictures.a.map((p, i) => (p.sha256 === r.pictures.b[i].sha256 ? -1 : i)).filter((i) => i >= 0);
    expect(r.pictures.a.length).toBe(r.pictures.b.length);
    expect(differ).toEqual([1]);
    for (const [name, m] of Object.entries(r.materials)) {
      if (m === "equal") continue;
      for (const k of Object.keys(m.a)) if (k !== "normalTexture") expect(m.b[k], `${name} ${k}`).toEqual(m.a[k]);
    }
    // the second reading (B2757 (1)): this folder's rough (the rows back of B2686 (1)) against the step's own file
    const c = JSON.parse(readFileSync(`${DIR}/rows_back_c7_rows_sha256_fa1c1f2c_against_sha256_205d9630.json`, "utf8"));
    const cd = c.draws.head.shapes.differ;
    console.log(`donnie tripo head, rough, sha256 ${c.b.sha256.slice(0, 8)} against sha256 ${c.a.sha256.slice(0, 8)}: the draw head's shapes that differ ${Object.entries(cd).map(([k, v]) => `${k} ${v.pointsThatDiffer} points (most ${v.mostMm} mm)`).join(", ")}`);
    expect(c.a.sha256, "the second reading starts at the step's own file").toBe(STEP);
    expect(c.b.sha256, "the second reading is of this folder's rough file").toBe(own());
    for (const [name, d] of Object.entries(c.draws)) {
      expect(d.primitives[0], name).toBe(d.primitives[1]);
      for (const [row, v] of Object.entries(d.rows)) expect(v.equal, `${name} ${row}`).toBe(true);
      expect(d.shapes.count[0], name).toBe(d.shapes.count[1]);
      expect(d.shapeNamesEqual, name).toBe(true);
      if (name !== "head") expect(Object.keys(d.shapes.differ), name).toEqual([]);
    }
    expect(Object.keys(cd).sort()).toEqual(["jawOpen:POSITION", "viseme_aa:POSITION"]);
    expect(cd["jawOpen:POSITION"].pointsThatDiffer).toBe(42);
    expect(cd["viseme_aa:POSITION"].pointsThatDiffer).toBe(42);
    expect(c.nodesEqual).toBe(true);
    expect(c.skinsEqual).toBe(true);
    expect(c.pictures.a.map((p) => p.sha256)).toEqual(c.pictures.b.map((p) => p.sha256));
    for (const [name, m] of Object.entries(c.materials)) expect(m, name).toBe("equal");
  });
  it("rough: 17 px of the normal picture differ, in one row of it, and no px of another picture", () => {
    const r = JSON.parse(readFileSync(`${DIR}/fold_texels_nc1_pictures_sha256_fa1c1f2c_against_sha256_90406a6d.json`, "utf8"));
    const n = r.pictures[1];
    console.log(`donnie tripo head, rough, the step nc1: ${r.pxThatDifferInAll} px differ in all; picture 1 (${n.b.name}, ${n.b.size.join("x")}) ${n.pxThatDiffer} px, box ${n.box.join(",")}, greatest change ${n.greatestChangeOf255} of 255`);
    expect(r.a.sha256).toBe(BEFORE);
    expect(r.b.sha256, "the reading is of this folder's rough file").toBe(own());
    expect(r.picturesNotSetAgainstEachOther).toEqual([]);
    expect(r.picturesWithPxThatDiffer).toEqual([1]);
    expect(n.b.name).toBe("donnie_clay_face-normal.rough");
    expect(r.pxThatDifferInAll).toBe(17);
    expect(n.box[3] - n.box[1]).toBe(1);
  });
});

/*
 * B2571 (6), row first: the pale rim on the skin at the front edge of the hair's stem before the ear (the hair's builder's Report 155:
 * by the light alone his file's skin stands paler in the px 1 to 3 out from the hair's edge than in the px 4 to 8 out; ours carries a
 * third of it). The row is the hair's builder's own, as it stands at his commit 757c94cdc042 (from_the_hairs_builder/stem_1x_rows.py
 * --box 1190,730,1280,790 --near 1,3 --far 4,8 --footWithin 3), on stills of from_the_hairs_builder/game_three_views.mjs at rest with
 * 26.3 handed to the page's camera (1920x1080, forward as the game has it), the hair's and skin's px and the edges from the still as the
 * page lights and paints it, every lum from the still with every colour picture one mid grey; pale_rim_at_the_hairs_foot.py writes
 * beside it what each still's record says. "His file" is Brandon's Tripo head (B970) laid into the head's frame in /tmp by
 * from_the_hairs_builder/his_arrays_glb.py and drawn by the page's own patched material; it is never in git.
 * This builder's own bar, for the lead to move: on each drawer the rough file's rim less skin (STF's mean) is 0.90 or more of his
 * file's on the same drawer. Film is not read (the row and its box are rough's at this camera).
 * What the row cannot say: how the rim looks, what stands at the foot's lower edge (his reader finds 2 columns there on his file and
 * none on ours), what another camera, turn or face shows, or whether the lum is the shape's or the normal picture's.
 */
describe("Donnie's pale rim on the skin at the hair's front edge before the ear, by the light alone (B2571 (6))", () => {
  it("rough, at rest, 26.3 handed to the page's camera, both drawers: the skin 1 to 3 px out from the hair's edge less the skin 4 to 8 px out is 0.90 or more of his file's, read on this head file", () => {
    const r = JSON.parse(readFileSync(`${DIR}/pale_rim_at_the_hairs_foot_26_3.json`, "utf8"));
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    expect(r.rowAsked).toBe("--box 1190,730,1280,790 --near 1,3 --far 4,8 --footWithin 3");
    expect(r.checkout.filesThatDifferFromTheCommit).toBe(0);
    const got = {};
    for (const drawer of ["ss", "gl"]) {
      const d = r.drawers[drawer];
      for (const k of ["lit", "grey"]) {
        expect(d.file[k].headSha256, `the ${k} still on ${drawer} is of this folder's rough file`).toBe(own);
        expect(d.file[k].fovDeg).toBe(26.3);
        expect(d.file[k].pagesCommit).toBe(d.his[k].pagesCommit);
        expect(d.file[k].pagesFilesThatDifferFromTheCommit).toBe(0);
        expect(d.file[k].pageErrors).toEqual([]);
      }
      expect(d.file.grey.painted).toBe("grey");
      expect(d.his.grey.painted).toBe("grey");
      got[drawer] = { ours: d.file.STF.rimLessSkin_mean, his: d.his.STF.rimLessSkin_mean };
      console.log(`donnie tripo head, rough, pale rim at the hair's front edge, at rest, 26.3, drawer ${drawer}: rim less skin ${d.file.STF.rimLessSkin_mean} on ${d.file.STF.linesRead} lines (rim ${d.file.STF.rimLum_mean}, skin ${d.file.STF.skinLum_mean}); his file ${d.his.STF.rimLessSkin_mean} on ${d.his.STF.linesRead} lines (rim ${d.his.STF.rimLum_mean}, skin ${d.his.STF.skinLum_mean}); bar ${(0.9 * d.his.STF.rimLessSkin_mean).toFixed(2)} (0.90 of his); the foot's line y ${d.file.STN.footsLineY}, his ${d.his.STN.footsLineY}; columns read under the foot ${d.file.STB.columnsRead}, his ${d.his.STB.columnsRead}`);
    }
    for (const drawer of ["ss", "gl"]) expect(got[drawer].ours, `drawer ${drawer}`).toBeGreaterThanOrEqual(0.9 * got[drawer].his);
  });
});

/**
 * B2660 (1): the row above is SPLIT, bar by bar, because a head can pass it by a far skin that is darker than his. The reader is
 * pale_rim_line_by_line.py (same stills, box, hair px, skin px and edge as his tool; it stops if its lines are not his tool's).
 * The bands are this builder's own proposal, for the lead to move (never down by this builder): each number within 10 in 100 of his
 * file's on the same drawer. The reason for 10: it is the 0.90 of the row above taken both ways, and his own two drawers differ by
 * under 2 in 100 on every number below, so the band is five times the drawers' spread and no more.
 * (i) the rim's lum 1, 2 and 3 px out, each apart. (ii) the far skin's lum 4 to 8 px out. (iii) the line along the edge: the lines
 * that carry the pale line (a line whose rim less far is half his mean or more) as a share of his lines read, 0.90 or more of his own
 * share; the step (mean absolute change of rim less far between neighbouring lines) 1.10 or less of his; the columns read under the
 * foot no fewer than his.
 * What the rows cannot say: how the rim looks; whether a lum is the shape's, the normal picture's, a cast shadow's or the lamp's.
 */
describe("Donnie's pale rim at the hair's front edge, bar by bar (B2660 (1)): rough, at rest, 26.3 handed to the page's camera, both drawers, read on this head file", () => {
  const read = () => {
    const r = JSON.parse(readFileSync(`${DIR}/pale_rim_line_by_line_26_3.json`, "utf8"));
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    expect(r.checkout.filesThatDifferFromTheCommit).toBe(0);
    for (const drawer of ["ss", "gl"]) {
      const d = r.drawers[drawer];
      expect(d.file.headSha256, `the stills on ${drawer} are of this folder's rough file`).toBe(own);
      expect(d.file.fovDeg).toBe(26.3);
      expect(d.file.pagesCommit).toBe(d.his.pagesCommit);
      expect(d.file.pagesFilesThatDifferFromTheCommit).toBe(0);
      expect(d.file.pageErrors).toEqual([]);
      expect(d.file.greyPainted).toBe("grey");
      expect(d.his.greyPainted).toBe("grey");
    }
    return r.drawers;
  };
  it("(i) the rim's lum 1, 2 and 3 px out from the hair's edge is each within 10 in 100 of his file's", () => {
    const D = read();
    for (const drawer of ["ss", "gl"]) console.log(`donnie tripo head, rough, pale rim bar by bar, drawer ${drawer}: lum 1, 2, 3 px out ${D[drawer].file.rimLumAtPx1Out_mean}, ${D[drawer].file.rimLumAtPx2Out_mean}, ${D[drawer].file.rimLumAtPx3Out_mean} on ${D[drawer].file.linesRead} lines; his file ${D[drawer].his.rimLumAtPx1Out_mean}, ${D[drawer].his.rimLumAtPx2Out_mean}, ${D[drawer].his.rimLumAtPx3Out_mean} on ${D[drawer].his.linesRead} lines`);
    for (const drawer of ["ss", "gl"]) for (const k of ["rimLumAtPx1Out_mean", "rimLumAtPx2Out_mean", "rimLumAtPx3Out_mean"]) {
      expect(D[drawer].file[k], `drawer ${drawer}, ${k}, not under`).toBeGreaterThanOrEqual(0.9 * D[drawer].his[k]);
      expect(D[drawer].file[k], `drawer ${drawer}, ${k}, not over`).toBeLessThanOrEqual(1.1 * D[drawer].his[k]);
    }
  });
  it("(ii) the far skin's lum 4 to 8 px out from the hair's edge is within 10 in 100 of his file's", () => {
    const D = read();
    for (const drawer of ["ss", "gl"]) console.log(`donnie tripo head, rough, pale rim bar by bar, drawer ${drawer}: far skin 4 to 8 px out ${D[drawer].file.farSkinLumPx4To8Out_mean}; his file ${D[drawer].his.farSkinLumPx4To8Out_mean}`);
    for (const drawer of ["ss", "gl"]) {
      expect(D[drawer].file.farSkinLumPx4To8Out_mean, `drawer ${drawer}, not under`).toBeGreaterThanOrEqual(0.9 * D[drawer].his.farSkinLumPx4To8Out_mean);
      expect(D[drawer].file.farSkinLumPx4To8Out_mean, `drawer ${drawer}, not over`).toBeLessThanOrEqual(1.1 * D[drawer].his.farSkinLumPx4To8Out_mean);
    }
  });
  it("(iii) the line along the edge: the lines that carry it are 0.90 or more of his share, its step is 1.10 or less of his, and the columns read under the foot are no fewer than his", () => {
    const D = read();
    for (const drawer of ["ss", "gl"]) console.log(`donnie tripo head, rough, pale rim bar by bar, drawer ${drawer}: lines that carry the pale line ${D[drawer].file.linesThatCarryThePaleLine} of ${D[drawer].file.linesRead} read (share of his lines read ${D[drawer].file.theirShareOfHisLinesRead}), step ${D[drawer].file.step_meanAbsChangeOfLineBetweenNeighbouringLines}, columns under the foot ${D[drawer].file.columnsReadUnderTheFoot}; his file ${D[drawer].his.linesThatCarryThePaleLine} of ${D[drawer].his.linesRead} (${D[drawer].his.theirShareOfHisLinesRead}), step ${D[drawer].his.step_meanAbsChangeOfLineBetweenNeighbouringLines}, columns ${D[drawer].his.columnsReadUnderTheFoot}`);
    for (const drawer of ["ss", "gl"]) {
      expect(D[drawer].file.theirShareOfHisLinesRead, `drawer ${drawer}, the lines that carry the pale line`).toBeGreaterThanOrEqual(0.9 * D[drawer].his.theirShareOfHisLinesRead);
      expect(D[drawer].file.step_meanAbsChangeOfLineBetweenNeighbouringLines, `drawer ${drawer}, the step`).toBeLessThanOrEqual(1.1 * D[drawer].his.step_meanAbsChangeOfLineBetweenNeighbouringLines);
      expect(D[drawer].file.columnsReadUnderTheFoot, `drawer ${drawer}, the columns under the foot`).toBeGreaterThanOrEqual(D[drawer].his.columnsReadUnderTheFoot);
    }
  });
});

/**
 * The lead's B2711 (2): both readers named two places beside the strip at rest, the darker straight-edged wedge of skin and the flat
 * foot with its black dash. The rows stand before any mend (B1679 (1)). wedge_and_dash_px.py reads the two places of the rest still at
 * 26.3 on the head file and on Brandon's file drawn the same way, on both drawers; texels_to_his_at_their_place.py reads the skin texels
 * of the normal picture 2.4 mm or more out from the hair against the normal his file draws at the same place (B1442, B2660 (2)).
 * The bars are step bars of the builder's own, in the form the lead set for the rim (within 10 in 100 of his file's on the same drawer).
 */
describe("Donnie's skin beside the hair's front edge before the ear: the wedge and the dash (B2711 (2)): rough, at rest, 26.3 handed to the page's camera, read on this head file", () => {
  const own = () => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
  const px = () => {
    const r = JSON.parse(readFileSync(`${DIR}/wedge_and_dash_px_rough.json`, "utf8"));
    expect(r.checkout.filesThatDifferFromTheCommit).toBe(0);
    for (const drawer of ["ss", "gl"]) {
      const d = r.drawers[drawer];
      expect(d.head.headSha256, `the still on ${drawer} is of this folder's rough file`).toBe(own());
      expect(d.head.pagesCommit).toBe(d.his.pagesCommit);
      expect(d.head.pagesFilesThatDifferFromTheCommit).toBe(0);
    }
    return r;
  };
  it("the wedge: the mean lum of the box 1204,746 to 1214,762 is within 10 in 100 of his file's, both drawers", () => {
    const r = px();
    expect(r.wedgeBox_x0_y0_x1_y1).toEqual([1204, 746, 1214, 762]);
    for (const drawer of ["ss", "gl"]) console.log(`donnie tripo head, rough, the wedge, drawer ${drawer}: mean lum ${r.drawers[drawer].head.wedge.lum_mean}; his file ${r.drawers[drawer].his.wedge.lum_mean}; the head's over his ${r.drawers[drawer].wedgeLum_headOverHis} (bar 0.90 to 1.10)`);
    for (const drawer of ["ss", "gl"]) {
      expect(r.drawers[drawer].wedgeLum_headOverHis, `drawer ${drawer}, not under`).toBeGreaterThanOrEqual(0.9);
      expect(r.drawers[drawer].wedgeLum_headOverHis, `drawer ${drawer}, not over`).toBeLessThanOrEqual(1.1);
    }
  });
  it("the dash and the bright bar beside it under the foot: the px under lum 60 in the box 1229,772 to 1247,775 and the px over lum 165 in the box 1219,772 to 1228,774 are each no more than his file's, both drawers (B2711 (2), B2807)", () => {
    const r = px();
    expect(r.dashBox_x0_y0_x1_y1).toEqual([1229, 772, 1247, 775]);
    expect(r.darkUnderLum).toBe(60);
    expect(r.barBox_x0_y0_x1_y1, "the reading is not made with the reader that counts the bright bar").toEqual([1219, 772, 1228, 774]);
    expect(r.brightOverLum).toBe(165);
    for (const drawer of ["ss", "gl"]) console.log(`donnie tripo head, rough, the bright bar, drawer ${drawer}: ${r.drawers[drawer].head.bar.brightPx} px over lum 165 (most ${r.drawers[drawer].head.bar.mostLum}); his file ${r.drawers[drawer].his.bar.brightPx} (most ${r.drawers[drawer].his.bar.mostLum})`);
    for (const drawer of ["ss", "gl"]) console.log(`donnie tripo head, rough, the dash, drawer ${drawer}: ${r.drawers[drawer].head.dash.darkPx} px under lum 60 (least ${r.drawers[drawer].head.dash.leastLum}); his file ${r.drawers[drawer].his.dash.darkPx} (least ${r.drawers[drawer].his.dash.leastLum})`);
    for (const drawer of ["ss", "gl"]) expect(r.drawers[drawer].head.dash.darkPx, `the dash, drawer ${drawer}`).toBeLessThanOrEqual(r.drawers[drawer].his.dash.darkPx);
    for (const drawer of ["ss", "gl"]) expect(r.drawers[drawer].head.bar.brightPx, `the bright bar, drawer ${drawer}`).toBeLessThanOrEqual(r.drawers[drawer].his.bar.brightPx);
  });
  it("the texels: 0 skin texels 2.4 mm or more out from the hair stand over 8 degrees from the normal his file draws at the same place", () => {
    const r = JSON.parse(readFileSync(`${DIR}/texels_to_his_at_their_place_rough.json`, "utf8")), t = r.skinTexelsAtMinMmOutOrMore;
    expect(r.head.sha256).toBe(own());
    expect(r.boxMm).toBe("95,112,-40,0,-100,-60");
    expect(r.minMmOut).toBe(2.4);
    expect(r.overDeg).toBe(8);
    console.log(`donnie tripo head, rough, skin texels 2.4 mm or more out in the box ${r.boxMm} mm: ${t.overTheBar} of ${t.withHisAtTheSamePlace} over 8 degrees from his at the same place (bar 0; of them mean ${t.ofThemDegFromHis.mean}, most ${t.ofThemDegFromHis.most}); ${t.withFewerThanTwoOfHisSkinSamplesThatNear} texels have none of his that near; by mm out ${JSON.stringify(t.byMmOut)}`);
    expect(t.overTheBar).toBe(0);
  });
});

/**
 * B2834 (3), B2851 (3), row first: the second mouth's sheets show a band between the upper lip and the upper teeth at the laugh (STATED by the
 * lead: 6 px on rough and 4 on film). lip_inner_face_band.py reads it from trace_box.py's trace of one still from the seat at 26.3: in each px
 * column that shows the upper teeth, the unbroken run straight above their topmost px that the skin's front does not draw, said by kind. The
 * HEAD FILE'S OWN there is the head's own lining (rows of the head's draw that own no texels) and the skin's back. The bar, written by the
 * head's builder and not by the lead: 0 px of the head file's own, on both tiers and both drawers (B2072 (6a)). The gums' px and the mouth's
 * own draw's px in the band are printed and are not this row's.
 */
describe("Donnie's laugh on the page: none of the head file's own stands between the upper lip's skin and the upper teeth (B2834 (3))", () => {
  for (const tier of ["rough", "film"]) {
    it(`${tier}, the laugh's widest face, 26.3 from the seat, both drawers: 0 px of the HEAD FILE'S OWN in the band over the upper teeth, read on this head file`, () => {
      const mine = {};
      for (const drawer of ["gl", "ss"]) {
        const f = `${DIR}/lip_inner_face_band_${tier}_laugh_${drawer}.json`;
        expect(existsSync(f), `not read yet on drawer ${drawer}: ${f}`).toBe(true);
        const r = JSON.parse(readFileSync(f, "utf8"));
        expect(r.head.sha256).toBe(createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex"));
        expect(r.drawer).toBe(drawer);
        expect(r.camera.fovDeg).toBe(26.3);
        expect(r.face.name).toBe("laughPeakA62f");
        expect(r.columnsWhoseRunLeavesTheBoxBeforeTheSkinNotCounted).toBe(0);
        mine[drawer] = r.bandPxOfTheHeadFilesOwn;
        console.log(`donnie tripo head, ${tier}, the laugh, drawer ${drawer}: ${r.columnsOverTheUpperTeeth} columns over the upper teeth, ${r.columnsWithABand} with a band, ${r.bandPx} px in all (${JSON.stringify(r.bandPxByKind)}); the head file's own ${r.bandPxOfTheHeadFilesOwn} px in ${r.columnsWithTheHeadFilesOwnInTheBand} columns (bar 0), height middle ${r.heightPxOfTheHeadFilesOwn.middle}, most ${r.heightPxOfTheHeadFilesOwn.most} px, columns by height ${JSON.stringify(r.heightPxOfTheHeadFilesOwn.columnsByHeight)}; mean colour ${JSON.stringify(r.meanColourByKind)}`);
      }
      expect(mine.gl, "drawer gl").toBe(0);
      expect(mine.ss, "drawer ss").toBe(0);
    });
  }
});

/**
 * B2957 (3), row first: the dark wedge under the temple end of the picture-right lower lid's roll at his laugh's peak. Both readers of
 * sheet m81 name it on rough (257 px under Lum 120 at the sheet's x 345-386, y 53-70; film 107 there). lum_under_in_box.py counts the px
 * under Lum 120 in that box of ring_still.mjs's still (the still's 775,288 to 816,305 at 13.3 handed to the page's camera, 1280x720,
 * from the seat, the look held on the player) into shade_under_the_roll_at_the_laugh_on_the_page.json. Traced by parts on rough
 * (trace_box.py): the dark px are 12 rows of the draw `head` (most px: 3024, 6177, 607, 632) on 14 vertices; the head's own picture is as
 * pale there as beside (Lum 161.9 against 163.7) and the rows lean up 3.3 degrees at the middle against 36.9 beside, so it is the
 * shape at the laugh under the page's light, not the paint. The bar is this builder's own until the lead rules another: rough shows no
 * more such px than film on the same view, on both drawers (B2072 (6a)). The row does not say how the eye looks.
 */
describe("Donnie's shade under the temple end of the picture-right lower lid's roll at his laugh's peak (B2957 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/shade_under_the_roll_at_the_laugh_on_the_page.json`, "utf8"));
  const own = (tier) => createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
  it("13.3 from the seat, both drawers: rough draws no more px under Lum 120 in the box 775,288 to 816,305 than film, read on this pair", () => {
    const got = {};
    for (const drawer of ["gl", "ss"]) {
      for (const tier of ["film", "rough"]) {
        const r = doc.tiers[tier]?.[drawer];
        expect(r, `no reading of the ${tier} head on drawer ${drawer}`).toBeTruthy();
        expect(r.headSha256).toBe(own(tier));
        expect(r.drawer).toBe(drawer);
        expect(r.camera.fovDeg).toBe(13.3);
        expect(r.box).toEqual([775, 288, 816, 305]);
        expect(r.lumUnder).toBe(120);
      }
      got[drawer] = [doc.tiers.rough[drawer].pxUnderThatLum, doc.tiers.film[drawer].pxUnderThatLum];
      console.log(`donnie tripo head, the shade under the picture-right roll's temple end at his laugh's peak, 13.3 from the seat, drawer ${drawer}: rough ${got[drawer][0]} px under Lum 120 (least ${doc.tiers.rough[drawer].leastLum}), film ${got[drawer][1]} px (least ${doc.tiers.film[drawer].leastLum}); bar: rough no more than film`);
    }
    expect(got.gl[0], "drawer gl").toBeLessThanOrEqual(got.gl[1]);
    expect(got.ss[0], "drawer ss").toBeLessThanOrEqual(got.ss[1]);
  });
});

/*
 * B2986, B3007 (1), a READING row with no bar: the lower lid's edge under the dark part of the ball at his laugh's peak, 13.3 from the
 * seat, by the reader ka7's rule (lid_level_runs.py). Two counts are printed per eye, tier and drawer against the copy of F3 read in the
 * same box of the cell: the columns of the edge that carry a half tone (the copy's less 2: 42 of 45 and 42 of 44) and the longest level
 * run (the copy's plus 2 px: 40 and 35, which parts nothing: every built cell reads under it). Each is marked MET or NOT MET in the
 * print; neither is a bar until a readers' sheet shows that it parts what the eye parts (B3007 (1)), so nothing here fails on them.
 */
describe("Donnie's lower lid's edge at his laugh's peak against the copy of F3: a reading, no bar (B3007 (1))", () => {
  it("the readings are there for both tiers and both drawers and are printed with a MET or NOT MET mark", () => {
    const copy = JSON.parse(readFileSync(`${DIR}/lid_level_runs_at_the_laugh_sheet_m40_and_the_copy_of_F3.json`, "utf8")).copyOfF3AtTheCellsSize.eyes;
    const got = JSON.parse(readFileSync(`${DIR}/lid_level_runs_at_the_laugh_both_tiers_both_drawers.json`, "utf8")).readings;
    for (const tier of ["film", "rough"]) for (const drawer of ["gl", "ss"]) {
      const r = got[`landed_${tier}_${drawer}`];
      expect(r, `${tier}, ${drawer}: not read`).toBeDefined();
      expect(r.eyes.length).toBe(2);
      r.eyes.forEach((e, i) => {
        const half = copy[i].columnsWithAHalfTone - 2, run = copy[i].longestLevelRunPx + 2;
        expect(Number.isInteger(e.columnsWithAHalfTone) && Number.isInteger(e.longestLevelRunPx)).toBe(true);
        console.log(`donnie tripo head, landed ${tier}, drawer ${drawer}, the laugh, 13.3 from the seat, eye ${i === 0 ? "at the picture's left" : "at the picture's right"}: half tone in ${e.columnsWithAHalfTone} of ${e.columnsWithAnEdge} columns of the lower lid's edge (the copy of F3 ${copy[i].columnsWithAHalfTone} of ${copy[i].columnsWithAnEdge}; copy less 2 = ${half}; no bar): ${e.columnsWithAHalfTone >= half ? "MET" : "NOT MET"}; longest level run ${e.longestLevelRunPx} px (the copy ${copy[i].longestLevelRunPx}; copy plus 2 = ${run}; no bar, parts nothing): ${e.longestLevelRunPx <= run ? "MET" : "NOT MET"}; mean Lum step over one px ${e.meanLumStepOverOnePx} (the copy ${copy[i].meanLumStepOverOnePx})`);
      });
    }
  });
});

/*
 * B3227 (1), the row first: the band over the tooth tops at his laugh's peak. band_over_the_tooth_tops.py (the reader, B3213 (3)) on the
 * page's still from the seat, 26.3 handed to setCamera, 1600x900, box 700,515,885,615: in every column with a tooth's top, the run of px
 * under Lum 40 right above it. Counted: the columns that hold such a band. The copy of F3 holds 0 of 116 by the same reader. Bar on film:
 * 0 columns on both drawers, read on this very head file (band_over_the_tooth_tops_row.py writes band_over_the_tooth_tops_on_the_page.json
 * and stops on a still of another head file). Rough: the same row, bar 0 on both drawers (B3247 (1)). The row does not say how the
 * mouth looks.
 */
describe("Donnie's laugh on the page: no band under Lum 40 stands right above the tooth tops (B3227 (1), B3247 (1))", () => {
  const file = `${DIR}/band_over_the_tooth_tops_on_the_page.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { tiers: {} };
  it("film, his laugh's peak, 26.3 from the seat, both drawers: 0 columns hold a band under Lum 40 right above a tooth's top, read on this head file", () => {
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
    const t = doc.tiers.film;
    expect(t && t.headSha256 === own, `no reading of this film head file (sha256 ${own.slice(0, 8)}) in band_over_the_tooth_tops_on_the_page.json`).toBeTruthy();
    console.log(`donnie tripo head, film, sha256 ${own.slice(0, 8)}, the laugh's peak, 26.3 from the seat: columns with a band under Lum 40 right above a tooth's top gl ${t.gl.columnsWithABand} of ${t.gl.columnsWithATeethsTop} (${t.gl.bandPx} px), ss ${t.ss.columnsWithABand} of ${t.ss.columnsWithATeethsTop} (${t.ss.bandPx} px); bar 0 on both; the copy of F3 ${doc.copyOfF3?.columnsWithABand} of ${doc.copyOfF3?.columnsWithATeethsTop}`);
    expect(t.gl.columnsWithABand, "drawer gl").toBe(0);
    expect(t.ss.columnsWithABand, "drawer ss").toBe(0);
  });
  // B3247 (1): the same row on rough, the row first (the landed rough reads 40 columns gl, 36 ss).
  // B3263 (1): NOT MET by name while it reads over 0 (n3.rough, sha256 3fd6ca0c: 18 columns gl, 12 ss). The bar stays 0.
  it("NOT MET (B3263), the bar stays 0: rough, his laugh's peak, 26.3 from the seat, both drawers: 0 columns hold a band under Lum 40 right above a tooth's top, read on this head file", () => {
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
    const t = doc.tiers.rough;
    expect(t && t.headSha256 === own, `no reading of this rough head file (sha256 ${own.slice(0, 8)}) in band_over_the_tooth_tops_on_the_page.json`).toBeTruthy();
    console.log(`donnie tripo head, rough, sha256 ${own.slice(0, 8)}, the laugh's peak, 26.3 from the seat: columns with a band under Lum 40 right above a tooth's top gl ${t.gl.columnsWithABand} of ${t.gl.columnsWithATeethsTop} (${t.gl.bandPx} px), ss ${t.ss.columnsWithABand} of ${t.ss.columnsWithATeethsTop} (${t.ss.bandPx} px); bar 0 on both; the copy of F3 ${doc.copyOfF3?.columnsWithABand} of ${doc.copyOfF3?.columnsWithATeethsTop}`);
    expect(t.gl.columnsWithABand, "drawer gl").toBe(0);
    expect(t.ss.columnsWithABand, "drawer ss").toBe(0);
  });
});

/*
 * B3227 (2), the row first: the dark line that stands 1 to 4 px above the tooth tops at his laugh's peak. line_above_the_tooth_tops.py
 * (the reader) on the page's still from the seat, 26.3 handed to setCamera, 1600x900, box 700,515,885,615: in every column with a
 * tooth's top (the first run of 6 tooth-like px under a lip's px; the lip's lit rim of 1 to 3 px is not a tooth's top), the 4 px right
 * above it. Counted: the columns where one of those 4 px is under Lum 40. The copy of F3 holds 0 of 166 by the same reader (its least
 * Lum there 41.1, median 82.4). Bar on both tiers: 0 columns on both drawers, read on this very head file
 * (line_above_the_tooth_tops_row.py writes line_above_the_tooth_tops_on_the_page.json and stops on a still of another head file).
 * The row does not say how the mouth looks.
 */
describe("Donnie's laugh on the page: no dark line under Lum 40 stands in the 4 px above the tooth tops (B3227 (2))", () => {
  const file = `${DIR}/line_above_the_tooth_tops_on_the_page.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { tiers: {} };
  for (const tier of ["film", "rough"]) {
    it(`${tier}, his laugh's peak, 26.3 from the seat, both drawers: 0 columns hold a px under Lum 40 in the 4 px right above a tooth's top, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const t = doc.tiers[tier];
      expect(t && t.headSha256 === own, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) in line_above_the_tooth_tops_on_the_page.json`).toBeTruthy();
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, the laugh's peak, 26.3 from the seat: columns with a px under Lum 40 in the 4 px above a tooth's top gl ${t.gl.columnsWithALine} of ${t.gl.columnsWithATeethsTop} (${t.gl.linesDarkPx} px), ss ${t.ss.columnsWithALine} of ${t.ss.columnsWithATeethsTop} (${t.ss.linesDarkPx} px); bar 0 on both; the copy of F3 ${doc.copyOfF3?.columnsWithALine} of ${doc.copyOfF3?.columnsWithATeethsTop}`);
      expect(t.gl.columnsWithALine, "drawer gl").toBe(0);
      expect(t.ss.columnsWithALine, "drawer ss").toBe(0);
    });
  }
});

/**
 * B3247 (3), rows first: the eyes' three bars that asked for a black disc (the pupil's luma under 0.006 on the file, the light's reader's
 * step of 8.5 on the closeup, the ring 25 lum over the pupil at 26.3) are set on the copy of F3's own reading, by the same reader at the
 * same crop and size. ring_and_middle_at_the_copys_size.py runs the light's builder's read_eye_ring.py once on each eye, inside a box
 * drawn by hand round that eye's dark disc, on the copy of F3 and on the page's still of the laugh's peak from the seat (26.3 handed to
 * setCamera, 1600 x 900, the look held on the player; one px of the still is one px of the copy), both drawers, and writes
 * eye_ring_and_middle_at_the_copys_size.json. The bands are this builder's, named to the lead: 8 Lum each way for the dark middle and for
 * the ring over it (the two blind readers' own counts of the copy's dark middle stand 3.1 to 6.4 Lum from this reader's), and 3.5 of L
 * each way for the step (8 Lum is about 3.5 of L at this depth). Each eye is held against the copy's same eye. The reading must be of
 * this very head file. The rows do not say how the eye looks.
 */
describe("Donnie's eyes at the copy's size: the dark middle and the ring stand as the copy of F3's, by the light's reader (B3247 (3))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/eye_ring_and_middle_at_the_copys_size.json`, "utf8"));
  const copy = doc.copyOfF3.eyes;
  const bars = [
    ["darkMiddleLum", 8, "each eye's dark middle is within 8 Lum of the copy of F3's"],
    ["ringOverDarkMiddleLum", 8, "each eye's ring stands over its dark middle within 8 Lum of the copy of F3's"],
    ["stepL", 3.5, "each eye's step of L from the dark middle to the ring is within 3.5 of the copy of F3's"],
  ];
  for (const tier of ["film", "rough"]) {
    for (const [key, band, says] of bars) {
      it(`${tier}, his laugh's peak, 26.3 from the seat, both drawers: ${says}, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const t = doc.tiers[tier];
        expect(t && t.headSha256 === own && t.gl && t.ss, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) on both drawers in eye_ring_and_middle_at_the_copys_size.json`).toBeTruthy();
        console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, ${key}, the picture's left / right eye: gl ${t.gl.eyes.left[key]} / ${t.gl.eyes.right[key]}, ss ${t.ss.eyes.left[key]} / ${t.ss.eyes.right[key]}; the copy of F3 ${copy.left[key]} / ${copy.right[key]}; band ${band} each way`);
        for (const drawer of ["gl", "ss"]) {
          for (const eye of ["left", "right"]) {
            expect(Math.abs(t[drawer].eyes[eye][key] - copy[eye][key]), `drawer ${drawer}, the picture's ${eye} eye: ${t[drawer].eyes[eye][key]} against the copy's ${copy[eye][key]}`).toBeLessThanOrEqual(band);
          }
        }
      });
    }
  }
});

/**
 * B3247 (4), the eye's dark size, the row first: at his laugh's peak from the seat each eye's dark part is about half the size of the copy
 * of F3's. darkPxOfTheBox of ring_and_middle_at_the_copys_size.py counts, in the same hand-drawn box round each eye, the px with r under
 * 115 and g under 95 (of 255): the copy 491 / 499, the stills 205 to 306. dark_px_of_a_box.py counts the same px and says how they lie
 * (eye_dark_px_of_the_box_in_F3s_copy.json: the copy's dark is 32 / 34 px across at its widest row and 18 px at its tallest column).
 * The band is this builder's, named to the lead: one row of the copy's dark at its widest each way (32 px for the picture's left eye,
 * 34 for the right), which is what one px more or less of a hand-drawn box's height can add or take. Each eye is held against the
 * copy's same eye, on both drawers. The reading must be of this very head file. The row does not say which px are the ball's and which
 * a lid's, nor how the eye looks.
 */
describe("Donnie's eyes at the copy's size: each eye's dark part is as large as the copy of F3's (B3247 (4))", () => {
  const doc = JSON.parse(readFileSync(`${DIR}/eye_ring_and_middle_at_the_copys_size.json`, "utf8"));
  const copy = JSON.parse(readFileSync(`${DIR}/eye_dark_px_of_the_box_in_F3s_copy.json`, "utf8")).eyes;
  for (const tier of ["film", "rough"]) {
    it(`${tier}, his laugh's peak, 26.3 from the seat, both drawers: each eye's dark px of its box are within one row of the copy's dark at its widest of the copy of F3's, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const t = doc.tiers[tier];
      expect(t && t.headSha256 === own && t.gl && t.ss, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) on both drawers in eye_ring_and_middle_at_the_copys_size.json`).toBeTruthy();
      expect(doc.copyOfF3.eyes.left.darkPxOfTheBox === copy.left.darkPx && doc.copyOfF3.eyes.right.darkPxOfTheBox === copy.right.darkPx, "the two readers count the copy's dark px alike").toBe(true);
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, dark px of the box, the picture's left / right eye: gl ${t.gl.eyes.left.darkPxOfTheBox} / ${t.gl.eyes.right.darkPxOfTheBox}, ss ${t.ss.eyes.left.darkPxOfTheBox} / ${t.ss.eyes.right.darkPxOfTheBox}; the copy of F3 ${copy.left.darkPx} / ${copy.right.darkPx}; band ${copy.left.widestRowPx} / ${copy.right.widestRowPx} px each way`);
      for (const drawer of ["gl", "ss"]) {
        for (const eye of ["left", "right"]) {
          expect(Math.abs(t[drawer].eyes[eye].darkPxOfTheBox - copy[eye].darkPx), `drawer ${drawer}, the picture's ${eye} eye: ${t[drawer].eyes[eye].darkPxOfTheBox} px against the copy's ${copy[eye].darkPx}`).toBeLessThanOrEqual(copy[eye].widestRowPx);
        }
      }
    });
  }
});

/**
 * B3297 (4), B3311 (2), rows first: the eye's dark in a RATIO the copy and the build share. The row above counts px on a picture of
 * another scale; it stays in the tree as it is. dark_over_the_opening.py reads a picture alone, in a box drawn by hand round each eye:
 * the dark px (r under 115 and g under 95) over the px of the opening between the lids (the px that are not skin, thinned of lines
 * under 3 px thick, in one piece with the disc), and the part of the opening's width that lies left of the disc (the white at the
 * picture's left). dark_over_the_opening_row.py writes eye_dark_over_the_opening_at_the_laugh.json: the copy of F3's laugh face and
 * the page's still of the laugh's peak from the seat (26.3 handed to setCamera, 1600 x 900, the look held on the player), both
 * drawers. Each eye is held against the copy's same eye. The bands are this builder's, proposed to the lead and not ruled yet:
 * for the dark over the opening 0.05 each way (the copy's two eyes stand 0.006 apart by this reader; the blind readers' own readings
 * of the copy stand 0.78 to 0.83, STATED by the lead); for the white at the left 0.10 each way (the copy's two eyes stand 0.099
 * apart). The reading must be of this very head file. The rows do not say how the eye looks.
 */
describe("Donnie's eyes at the laugh: the dark's share of the opening and the white's share at the left stand as the copy of F3's (B3297 (4), B3311 (2))", () => {
  const file = `${DIR}/eye_dark_over_the_opening_at_the_laugh.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { tiers: {}, copyOfF3: { eyes: {} } };
  const copy = doc.copyOfF3.eyes;
  const bars = [
    ["darkOverOpening", 0.05, "each eye's dark px over the px of its opening are within 0.05 of the copy of F3's"],
    ["whiteLeftOfTheDiscOverWidth", 0.1, "the part of each opening's width left of the disc is within 0.10 of the copy of F3's"],
  ];
  for (const tier of ["film", "rough"]) {
    for (const [key, band, says] of bars) {
      it(`${tier}, his laugh's peak, 26.3 from the seat, both drawers: ${says}, read on this head file`, () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const t = doc.tiers[tier];
        expect(t && t.headSha256 === own && t.gl && t.ss, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) on both drawers in eye_dark_over_the_opening_at_the_laugh.json`).toBeTruthy();
        console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, ${key}, the picture's left / right eye: gl ${t.gl.eyes.left[key]} / ${t.gl.eyes.right[key]}, ss ${t.ss.eyes.left[key]} / ${t.ss.eyes.right[key]}; the copy of F3 ${copy.left[key]} / ${copy.right[key]}; band ${band} each way`);
        for (const drawer of ["gl", "ss"]) {
          for (const eye of ["left", "right"]) {
            expect(Math.abs(t[drawer].eyes[eye][key] - copy[eye][key]), `drawer ${drawer}, the picture's ${eye} eye: ${t[drawer].eyes[eye][key]} against the copy's ${copy[eye][key]}`).toBeLessThanOrEqual(band);
          }
        }
      });
    }
  }
});

/**
 * B3325 (3), the row first: the dark disc's width over the opening's width, both eyes, both tiers, the look held on the player,
 * 13.3 handed to setCamera (1600 x 900, the laugh's peak from the seat), both drawers. The lead's bar: between 0.67 and 0.78.
 * disc_width_over_the_opening_row.py writes eye_disc_width_over_the_opening_at_13_3.json with dark_over_the_opening.py as it stands
 * (the disc's width is the widest row of dark px, the opening's width the columns that hold a px of the opening). Beside it the copy
 * of F3 by the same reader at its own size. The reading must be of this very head file. The row does not say how the eye looks.
 */
describe("Donnie's eyes at the laugh, 13.3 from the seat: the dark disc's width over the opening's width stands between 0.67 and 0.78 (B3325 (3))", () => {
  const file = `${DIR}/eye_disc_width_over_the_opening_at_13_3.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { tiers: {}, copyOfF3: { eyes: { left: {}, right: {} } } };
  const copy = doc.copyOfF3.eyes;
  const key = "discWidthOverOpeningWidth";
  for (const tier of ["film", "rough"]) {
    it(`${tier}, his laugh's peak, the look held on the player, 13.3 from the seat, both drawers: each eye's dark disc is 0.67 to 0.78 of its opening's width, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const t = doc.tiers[tier];
      expect(t && t.headSha256 === own && t.gl && t.ss, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) on both drawers in eye_disc_width_over_the_opening_at_13_3.json`).toBeTruthy();
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, the disc's width over the opening's, the picture's left / right eye: gl ${t.gl.eyes.left[key]} / ${t.gl.eyes.right[key]}, ss ${t.ss.eyes.left[key]} / ${t.ss.eyes.right[key]}; the copy of F3 ${copy.left[key]} / ${copy.right[key]}; bar 0.67 to 0.78`);
      for (const drawer of ["gl", "ss"]) {
        for (const eye of ["left", "right"]) {
          const e = t[drawer].eyes[eye];
          expect(e.boxsEdgeTouched, `drawer ${drawer}, the picture's ${eye} eye: the opening touches the box's edge`).toBeFalsy();
          expect(e[key], `drawer ${drawer}, the picture's ${eye} eye`).toBeGreaterThanOrEqual(0.67);
          expect(e[key], `drawer ${drawer}, the picture's ${eye} eye`).toBeLessThanOrEqual(0.78);
        }
      }
    });
  }
});

/**
 * B3357, the row first: the join's two neck rows of rough turned red with the rough file of 08250668 (trial w4mB's steps w3, w4).
 * neck_rows_on_the_join.py reads them on this folder's raw rough head through the join's own mouth fit, in a tree of the join
 * (tests/scene.donnie.mouth-neck.test.ts there: at his 36 widest spoken mouths, his laugh's peak and the peak of B2307 (4), his
 * head as the frame stands it and 30 degrees down), and writes neck_px_in_the_mouth_on_the_join.json. The bar is the join's: 0 px
 * of his body inside the opening. The reading must be of this very head file. The row does not say how the mouth looks.
 */
describe("Donnie's rough head through the join's mouth fit: 0 px of his body stand inside the opening on the join's two neck rows (B3357)", () => {
  const file = `${DIR}/neck_px_in_the_mouth_on_the_join.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  for (const [key, says] of [["asTheFrameStandsIt", "his head down on his cards as the frame stands it"], ["down30", "his head 30 degrees down"]]) {
    it(`rough, ${says}: 0 px of his body inside the opening at the 38 mouths, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
      const e = doc.landed;
      expect(e && e.rawSha256 === own && e.rows && e.rows[key], `no reading of this rough head file (sha256 ${own.slice(0, 8)}) in neck_px_in_the_mouth_on_the_join.json`).toBeTruthy();
      const r = e.rows[key];
      console.log(`donnie tripo head, rough, sha256 ${own.slice(0, 8)}, fitted ${e.fittedSha256.slice(0, 8)}, the join's tree ${e.joinsTree.slice(0, 8)}, ${says}: ${r.mouths} mouths, ${r.px} px; bar 0`);
      expect(r.px, r.at.join("; ")).toBe(0);
      expect(r.status).toBe("passed");
    });
  }
});

/**
 * B3388, the row first: vertices of the head draw that stand on one place at rest and are carried apart by jawOpen. Vertex 3167 (a
 * lining row's) over the skin's vertex 486 stood 2.68 mm apart at jawOpen 1 and let the body show inside the open mouth on the join's
 * two neck rows (B3357); two more sets of rough stand apart the same way where those rows do not count them. gap_at_one_rest_place.py
 * reads every set of two or more vertices within 0.0001 mm of one another at rest and says, at jawOpen 1, the length between the
 * corners of the box round the set's moves, in mm, and writes gap_at_one_rest_place_jaw_open.json. This builder's own bar, named to
 * the lead: no set over 0.1 mm on either tier (the sets of the eyelid mesh stand 0.09 mm apart at most and are not what this row
 * is for). The reading must be of this very head file. The row does not say whether a gap shows on the page or how the mouth looks.
 */
describe("Donnie's head draw at jawOpen 1: no vertices that stand on one place at rest are carried over 0.1 mm apart (B3388)", () => {
  const file = `${DIR}/gap_at_one_rest_place_jaw_open.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  for (const tier of ["film", "rough"]) {
    it(`${tier}: the largest gap of a set at jawOpen 1 is no more than 0.1 mm, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const e = (doc.files ?? {})[`donnie-head.${tier}.glb`];
      expect(e && e.headSha256 === own && doc.shape === "jawOpen", `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) in gap_at_one_rest_place_jaw_open.json`).toBeTruthy();
      const over = e.sets.filter((s) => s.gapMm > 0.1);
      console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, jawOpen 1: ${e.setsThatShareAPlaceAtRest} sets share a place at rest, ${e.setsOver} are carried over ${doc.overMm} mm apart, the largest ${e.largestGapMm} mm; over 0.1 mm: ${over.map((s) => `vertices ${s.vertices.join(", ")} ${s.gapMm} mm at ${s.restMm.join(", ")} mm`).join("; ") || "none"}; bar 0.1 mm`);
      expect(e.largestGapMm, over.map((s) => `vertices ${s.vertices.join(", ")}: ${s.gapMm} mm`).join("; ")).toBeLessThanOrEqual(0.1);
    });
  }
});

/**
 * B3406 (2), the row first: the dark line above the tooth tops at the laugh's peak on the join, by what each px is. The second mouth's
 * masks say the dark over the tooth tops is the head's skin; the copy of F3 shows no line. line_px_by_part_row.py puts this folder's
 * rough head file through the join's own mouth fit, takes the line's dark px as line_above_the_tooth_tops.py counts them on a still
 * of the fitted file from the seat (26.3 handed to setCamera, 1600x900) on each drawer, names each px by the triangle the page draws
 * there (trace_box.py: the nearest triangle that faces the camera) and writes line_px_on_the_join_by_part.json. Counted here: the
 * line's px that lie on the head's skin (the triangles of the draw head whose three vertices carry _PART 0: the head as it was
 * handed to the fit). The px on the fitted mouth's piece (its gums, inside, tongue) are said and are not this row's. The bar is the
 * copy's: 0 px, on both drawers. The row does not say how the mouth looks.
 */
describe("Donnie's rough head on the join at the laugh's peak: no px of the dark line above the tooth tops lies on the head's skin (B3406 (2))", () => {
  const file = `${DIR}/line_px_on_the_join_by_part.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  for (const d of ["gl", "ss"]) {
    it(`rough, fitted by the join's mouth fit, 26.3 from the seat, drawer ${d}: 0 px of the line above the tooth tops lie on the head's skin, read on this head file`, () => {
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
      const e = (doc.drawers ?? {})[d];
      expect(e && doc.rawSha256 === own, `no reading of this rough head file (sha256 ${own.slice(0, 8)}) in line_px_on_the_join_by_part.json`).toBeTruthy();
      const skin = e.pxByKind["the head's skin"] ?? 0;
      console.log(`donnie tripo head, rough, sha256 ${own.slice(0, 8)}, fitted ${doc.fittedSha256.slice(0, 8)} on the join's tree ${doc.joinsTree.slice(0, 8)}, drawer ${d}, the laugh's peak: the line holds ${e.linesDarkPx} dark px in ${e.columnsWithALine} of ${e.columnsWithATeethsTop} columns; by kind ${JSON.stringify(e.pxByKind)}; on the head's skin ${skin} px (dark by its own colour ${e.theHeadsSkin.darkByItsOwnColourPx}, by the light ${e.theHeadsSkin.darkByTheLightPx}); bar 0 px`);
      expect(skin, `${skin} px of the line lie on the head's skin`).toBe(0);
    });
  }
});

/**
 * The lead's 6:23 AM mail of Dec 8 (reader ty8 on sheet m223): the chin's depth and the dark band on the chin's underside go on the
 * list, each as a row red first by the reader's boxes. chin_depth_and_dark_band.py reads, by ty8's own rules, a still of the raw head
 * file at his laugh's peak from the seat (26.3 handed to setCamera, 1600x900, the chin's cut of m223: 600,520 to 1040,760) and a copy
 * of F3 at m223's box (F3 is the laugh, so the laugh is set beside it, not a spoken frame), and writes
 * chin_depth_and_dark_band_at_the_laugh_<tier>.json.
 *   the depth  the chin's lowest point less the lower lip's lower edge, over the mouth's width W.
 *   the fold   the darkest row between the chin's brightest row and the chin's lower edge, over the chin's brightest row (Lum). The
 *              band's HEIGHT is not held here: the reader's rule for the cells and his rule for the copy are two rules (by the cells'
 *              rule the copy's band is 0.535 W, by the copy's rule 0.035 W), so only the Lum ratio is like for like.
 * THE BARS ARE THE SECOND BUILDER'S OFFER, written before any mend, for the lead to take or to set otherwise: the reader says his
 * ratios hold to 0.02 in the close rows, and two readings stand in each comparison, so 0.04: the depth at most the copy's + 0.04, the
 * fold at least the copy's - 0.04. By parts (chin_band_lit_and_unlit.py, film): the band's px are the head's skin, their paint as
 * light as the pad's (unlit lum 160 against 166), lit at 0.52 of unlit against 1.13 on the pad: the fold's row is dark as lit, so
 * its mend may not be the head's. Both rows stand on both drawers and must be of this very head file. They do not say how he looks.
 */
describe("Donnie's chin at his laugh's peak from the seat, by reader ty8's rules for sheet m223 (the lead's 6:23 AM mail, Dec 8)", () => {
  for (const tier of ["film", "rough"]) {
    const file = `${DIR}/chin_depth_and_dark_band_at_the_laugh_${tier}.json`;
    const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    for (const d of ["gl", "ss"]) {
      const read = () => {
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        const s = doc?.stills?.[`${tier}_laugh_${d}`];
        expect(s && s.head?.sha256 === own, `no reading of this ${tier} head file (sha256 ${own.slice(0, 8)}) on drawer ${d} in ${file}`).toBeTruthy();
        expect(s.drawerAsked).toBe(d);
        expect(s.pageCheckout.filesThatDifferFromTheCommit).toBe(0);
        expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
        expect(doc.box).toEqual([600, 520, 1040, 760]);
        expect(doc.copy.sha256).toBe("0fdc9fa0c9c6d4aad9e889a42443198e76d12acf70dc91f5cbd54c634758d4ff");
        expect(doc.copy.box).toEqual([1589, 493, 2029, 733]);
        expect(typeof s.reading.depthOverW, `the reader read no chin: ${s.reading.why}`).toBe("number");
        return { own, r: s.reading, c: doc.copy.reading };
      };
      it(`${tier}, drawer ${d}: the chin's depth over the mouth's width is at most the copy's + 0.04, read on this head file`, () => {
        const { own, r, c } = read();
        console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, drawer ${d}, the laugh's peak: W ${r.W} px, the chin's depth ${r.depthPx} px = ${r.depthOverW} W; the copy's ${c.depthOverW} W (bar: at most ${(c.depthOverW + 0.04).toFixed(3)})`);
        expect(r.depthOverW).toBeLessThanOrEqual(c.depthOverW + 0.04);
      });
      it(`${tier}, drawer ${d}: the fold's darkest row over the chin's brightest row is at least the copy's - 0.04, read on this head file`, () => {
        const { own, r, c } = read();
        console.log(`donnie tripo head, ${tier}, sha256 ${own.slice(0, 8)}, drawer ${d}, the laugh's peak: the fold's darkest row lum ${r.foldDarkestRow[1]} over the chin's brightest ${r.chinBrightestRow[1]} = ${r.foldOverBrightest}; the copy's ${c.foldOverBrightest} (bar: at least ${(c.foldOverBrightest - 0.04).toFixed(3)})`);
        expect(r.foldOverBrightest).toBeGreaterThanOrEqual(c.foldOverBrightest - 0.04);
      });
    }
  }
});


/**
 * B4412 / B4435, a TEST commit of its own: the lead carried the laugh's hold with a jaw by B4383 (1) (jawOpen 0.60, mouthUpperUp
 * 0.22 beside the hold's standing weights), and the faces' owner's commit 2d2347943 (origin/agent/faces-b4405-donnie-hold, STATED by
 * him named to the joiner 7:26 PM MT, Dec 8; MEASURED here from its src/faces/live.ts: LAUGH_MIX_BY_MAN.Donnie.hold jawOpen 0.60,
 * mouthUpperUpLeft/Right 0.22, pulse jawOpen 0.0, mouthUpperUp 0.03) carries those weights. The second builder's rows that read
 * the hold with no jaw move to that hold here: the saw-tooth's (B3843 (1)), the bow's (B4096 (1)), the pit's (B4220 (5)), the
 * opening's "as the join lays it" (B4288 (4)), the foot's (B4151 (2)) and the slit's (B4327 (4)). No bar moves and no row's name
 * changes; each row now asks for a reading at these weights and is red until one is in the tree. Whether the join's own tip has
 * taken 2d2347943: UNKNOWN here.
 */
const CARRIED_HOLDS_MOUTH = { jawOpen: 0.6, mouthSmileLeft: 0.75, mouthSmileRight: 0.75, cheekSquintLeft: 0.5, cheekSquintRight: 0.5, mouthLowerDownLeft: 0.4, mouthLowerDownRight: 0.4, mouthUpperUpLeft: 0.22, mouthUpperUpRight: 0.22 };
const CARRIED_HOLD = { ...CARRIED_HOLDS_MOUTH, browOuterUpLeft: 0.34, browOuterUpRight: 0.38, browInnerUp: 0.36 };

/**
 * B3843 (1) as the lead set it again in B3857 (1), row first: the 1 px saw-tooth both readers of sheet m249 named at the lower lip's
 * left corner at the hold. On the head as the join's fit lays the mouth's piece into it (fitted_by_the_joins_fit_film.json names the
 * fitted file made from this folder's film head), drawn from the seat at the hold with 26.3 handed to setCamera, in the box
 * 715,520 to 750,540: trace_box.py says what each px shows and lining_px_light_and_dark_in_a_box.py counts, for the mouth's piece
 * (part 5, the hollow's wall; parts 3 and 4 if they stand there), THE CHANGES (along a picture row, two neighbour px of ONE triangle of
 * the piece, one under Lum 100 and one not, on a paint that is one Lum there) and the px of the skin's front that have the piece
 * within 0.5 mm behind them. The bars are the lead's (B3857 (1)): 0 changes and 0 such px. That the hollow shows at the opening's
 * corner is no fault and is held to no bar (the mouth is open at the hold). The mend is the second mouth's, not the head's: no head
 * file is changed for this row. The row reads one drawer (gl) and does not say how the lip looks.
 * B4435, 7:23 PM MT, Dec 8: the box follows the lower lip's left corner (see read()), so that the row keeps reading the corner
 * when the hold's weights move it; on the hold with no jaw it is the same box and the same 18 px.
 */
describe("Donnie's lower lip's left corner at the hold on film, the mouth's piece behind the lip's skin (B3843 (1), B3857 (1))", () => {
  const read = () => {
    const sawFile = `${DIR}/second_builder/lining_px_at_the_lower_lips_left_corner_at_the_carried_hold_film_gl_box_at_the_corner.json`;
    expect(existsSync(sawFile), `no ${sawFile}`).toBe(true);
    const r = JSON.parse(readFileSync(sawFile, "utf8"));
    for (const [k, w] of Object.entries(CARRIED_HOLD)) expect(r.shapesLaid?.[k], `the still's ${k}`).toBe(w);
    const f = JSON.parse(readFileSync(`${DIR}/fitted_by_the_joins_fit_film.json`, "utf8"));
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
    expect(f.raw.sha256, "the fitted file is made from this folder's film head").toBe(own);
    expect(r.head.sha256, "the reading is of that fitted file").toBe(f.fitted.sha256);
    // B4435: the box follows the lower lip's left corner. corner_pit.py's box at picture left on the SAME still starts at the
    // corner's px (cx - 3, cy - 1); this row's box is that start less 3, 6 and plus 32, 14: 715,520 to 750,540 on the hold with no
    // jaw (corner box 718,526), the box the row has always read there. No bar moves.
    const pitFile = `${DIR}/second_builder/corner_pit_at_the_carried_hold_fitted.json`;
    expect(existsSync(pitFile), `no ${pitFile}`).toBe(true);
    const pit = JSON.parse(readFileSync(pitFile, "utf8")).stills?.film_hold_gl;
    expect(pit && pit.sha256 === r.still.sha256, "the corner's reading (second_builder/corner_pit_at_the_carried_hold_fitted.json, film_hold_gl) is of the same still").toBeTruthy();
    const [bx0, by0] = pit.reading.pictureLeft.box;
    expect(r.box).toEqual([bx0 - 3, by0 - 6, bx0 + 32, by0 + 14]);
    expect(r.camera.fovDeg).toBe(26.3);
    expect(r.darkIsLumUnder).toBe(100);
    return r;
  };
  const piece = (r) => Object.entries(r.liningTriangleRows).filter(([, v]) => v.kind.startsWith("the mouth's piece"));
  it("film, the hold, 26.3 handed to setCamera, gl: 0 places where neighbour px of one triangle of the mouth's piece stand light and dark", () => {
    const r = read();
    const rows = piece(r);
    const changes = rows.reduce((n, [, v]) => n + v.changesAlongTheRows, 0);
    console.log(`donnie tripo head, film fitted ${r.head.sha256.slice(0, 8)}, the hold, box ${r.box}: the mouth's piece shows in ${rows.reduce((n, [, v]) => n + v.px, 0)} px on ${rows.length} triangles (${rows.map(([k, v]) => `row ${k} ${v.px} px, ${v.changesAlongTheRows} changes`).join("; ")}); changes in all ${changes} (bar 0)`);
    expect(rows.length).toBeGreaterThan(0);
    expect(changes).toBe(0);
  });
  it("film, the hold, 26.3 handed to setCamera, gl: 0 px of the skin's front with the mouth's piece within 0.5 mm behind it", () => {
    const r = read();
    console.log(`donnie tripo head, film fitted ${r.head.sha256.slice(0, 8)}, the hold, box ${r.box}: ${r.skinsFrontPxWithALiningWithinMmBehind.px} px of the skin's front (of ${r.pxByKind["the skin's front"]}) with the piece within ${r.skinsFrontPxWithALiningWithinMmBehind.mm} mm behind (bar 0)`);
    expect(r.skinsFrontPxWithALiningWithinMmBehind.mm).toBe(0.5);
    expect(r.skinsFrontPxWithALiningWithinMmBehind.px).toBe(0);
  });
});

/**
 * B4088, row first: blind reader m2 on sheet m283 names, in all three columns (the film head that stands and two trials) and not in
 * the copy of F3, the point of bare lip under the mustache standing left of the mouth's middle by 0.09 to 0.15 of the mouth's width W.
 * second_builder/lip_point_off_middle.py reads it on the head as the join's fit lays the mouth's piece into it
 * (fitted_by_the_joins_fit_film.json names the fitted file made from this folder's film head), at his laugh's peak from the seat with
 * 26.3 handed to setCamera, in the sheet's cell 580,440 to 1020,680, and on a copy of F3 at 1580,400 to 2020,640: the point = the
 * columns within 0.30 W of the midpoint between the opening's corners whose lip top row is the highest or one px under it; off = (the
 * point's place - the midpoint) / W, under 0 toward the picture's left. The reader's own rule is not in hand: the rule is the second
 * builder's on the columns of reader vq7's method (the tool's header). THE BAR, offered by the second builder before any mend and set by
 * the lead's B4108: 0.05 W, read as the distance from the copy's own reading by this rule (+0.012 W). The row stands on both drawers and
 * must be of the fitted file of this very head file. It does not say how the lip looks.
 */
describe("Donnie's upper lip's point under the mustache stands at the mouth's middle at the laugh (B4088)", () => {
  const file = `${DIR}/lip_point_off_middle_at_the_laugh_fitted_film.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const d of ["gl", "ss"]) {
    it(`film, his laugh's peak, 26.3 handed to setCamera, drawer ${d}: the point of bare lip stands within 0.05 W of where the copy's stands against the midpoint between the mouth's corners, read on this head file's fitted file`, () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const f = JSON.parse(readFileSync(`${DIR}/fitted_by_the_joins_fit_film.json`, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
      expect(f.raw.sha256, "the fitted file is made from this folder's film head").toBe(own);
      const s = doc.stills?.[`film_laugh_${d}`];
      expect(s && s.head?.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} on drawer ${d} in ${file}`).toBeTruthy();
      expect(s.drawerAsked).toBe(d);
      expect(s.camera.fovDeg).toBe(26.3);
      expect(s.pageCheckout.filesThatDifferFromTheCommit).toBe(0);
      expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
      expect(doc.cell).toEqual([580, 440, 1020, 680]);
      expect(doc.copy.sha256).toBe("0fdc9fa0c9c6d4aad9e889a42443198e76d12acf70dc91f5cbd54c634758d4ff");
      expect(doc.copy.cell).toEqual([1580, 400, 2020, 640]);
      const r = s.reading, c = doc.copy.reading;
      expect(typeof r.offOverW, `the reader read no point: ${r.why}`).toBe("number");
      expect(typeof c.offOverW, `the reader read no point on the copy: ${c.why}`).toBe("number");
      console.log(`donnie tripo head, film fitted ${s.head.sha256.slice(0, 8)}, drawer ${d}, the laugh's peak: W ${r.W} px, the lip's point at columns ${r.pointsColumnsFromTo} of the cell, ${r.offPx} px = ${r.offOverW} W from the corners' midpoint; the copy's ${c.offOverW} W (bar: within 0.05 W of the copy's)`);
      expect(Math.abs(r.offOverW - c.offOverW)).toBeLessThanOrEqual(0.05);
    });
  }
});

/**
 * B4096 (1), row first: blind readers m2 and k1 on sheet m283, the sheet's row 3 (the laugh's hold between its bursts, 26.3 handed to
 * setCamera, from the seat): the upper lip's lower edge of all three lots bows the other way to the copy's; it hangs 0.054 to 0.061 of
 * the mouth's width W below the line between the mouth's corners, where the copy of F3 stands 0.018 W above it (STATED by the readers,
 * as the lead gives it). second_builder/lip_edge_bow.py reads it on the head as the join's fit lays the mouth's piece into it
 * (fitted_by_the_joins_fit_film.json): the head's own points put where the still's record says they stood; the corners = the two end
 * points of the loop where the lips' skin ends; the edge at the middle = the lowest px of the upper lip's points within 0.05 W of the
 * corners' midpoint; bow = (the edge's px y - the corner line's px y there) / W, over 0 = the edge hangs under the line. The readers'
 * own rule is not in hand: the rule is the second builder's (the tool's header says why it is on points and not on px), so its number
 * may differ from theirs. The copy has no points; the tool reads it by a px rule beside (+0.002 W). THE BAR IS THE SECOND BUILDER'S
 * OFFER, written before any trial, for the lead to take or to set otherwise: the edge at the middle not under the corner line by more
 * than 0.01 W. The row stands on both drawers and must be of the fitted file of this very head file. It does not say how the lip looks.
 */
describe("Donnie's upper lip's edge does not hang under the line between the mouth's corners at the laugh's hold (B4096 (1))", () => {
  const file = `${DIR}/second_builder/lip_edge_bow_at_the_carried_hold_fitted_film.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const d of ["gl", "ss"]) {
    it(`film, the laugh's hold, 26.3 handed to setCamera, drawer ${d}: the lip's edge at the mouth's middle stands at most 0.01 W under the line between the mouth's corners, read on this head file's fitted file`, () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const f = JSON.parse(readFileSync(`${DIR}/fitted_by_the_joins_fit_film.json`, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
      expect(f.raw.sha256, "the fitted file is made from this folder's film head").toBe(own);
      const s = doc.stills?.[`film_hold_${d}`];
      expect(s && s.head?.sha256 === f.fitted.sha256 && s.headFileRead?.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} on drawer ${d} in ${file}`).toBeTruthy();
      expect(s.drawerAsked).toBe(d);
      expect(s.camera.fovDeg).toBe(26.3);
      expect(s.face.shapes).toEqual(CARRIED_HOLD);
      expect(s.pageCheckout.filesThatDifferFromTheCommit).toBe(0);
      expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
      expect([doc.upMm, doc.downMm, doc.jawMm]).toEqual([25, 6, 3]);
      const r = s.reading;
      expect(typeof r.bowOverW, `the reader read no edge: ${r.why}`).toBe("number");
      console.log(`donnie tripo head, film fitted ${s.head.sha256.slice(0, 8)}, drawer ${d}, the laugh's hold: W ${r.W} px, corners at ${JSON.stringify(r.cornersPx)}, the edge at ${JSON.stringify(r.edgePx)}, ${r.bowPx} px = ${r.bowOverW} W under the corner line; the copy's ${doc.copy?.reading?.bowOverW} W by the px rule (bar: at most 0.01 W under)`);
      expect(r.bowOverW).toBeLessThanOrEqual(0.01);
    });
  }
});

/**
 * B4220 (2) and (4), row first: sound F1.32 frame 23 (jawOpen 0.384, mouthSmile 0.765, cheekSquint 0.922, mouthLowerDown 0), 26.3
 * handed to setCamera, from the seat. Blind readers x2 and w2 on sheet m302 and y2 and x1 on sheet m306 (film): the trial x2, which
 * lifts the lip's middle with mouthSmile and takes the lift off mouthLowerDown, mends the laugh's hold and at this frame arches the
 * lip's edge over the teeth (-0.062 to -0.072 W by their rules where the pair as it stands reads -0.007 to +0.003 and the copy -0.016
 * to -0.021); three of the four have the pair as it stands nearest the copy there (STATED by the readers, as the lead gives it). No
 * face file of Donnie's carries mouthLowerDown, so a lift that rides on mouthSmile shows whole in every smiling frame of his files.
 * second_builder/lip_edge_bow.py reads the bow on the head as the join's fit lays the mouth's piece into it, by the rule of the row
 * above (the head's own points put where the still's record says they stood). THE BARS ARE THE LEAD'S: the values of the pair as it
 * stood when the row was written (film ecafd11e, rough 0ede6f9a), by the second builder's own count, and a file's bow must stand
 * within 0.01 W of them: film gl +0.032 W, rough gl +0.027 W (second_builder/lip_edge_bow_at_sound_f132_frame_23_of_trials.json; the
 * trials there, none landed: x1 -0.027 and -0.033, x2 -0.037 and -0.043, x6 -0.088 and -0.096, each red on this row). The ss bars
 * were not written with the row (ss was not drawn then; the two ss rows stood red by absence); they are written from the pair as it
 * stood, read on its own ss stills before any other file's: film ss +0.032 W, rough ss +0.027 W (the reader works on the head's
 * points, so the two drawers give one number). The row must be of the fitted file of this very head file. It does not say how the
 * lip looks. The readers' other count at this frame (the bare lip over the teeth at the middle) has no reader here.
 */
describe("Donnie's upper lip's edge at sound F1.32 frame 23 stands where it stood on ecafd11e and 0ede6f9a (B4220 (2), (4))", () => {
  const file = `${DIR}/lip_edge_bow_at_sound_f132_frame_23_fitted.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  const BARS = { film: { gl: 0.032, ss: 0.032 }, rough: { gl: 0.027, ss: 0.027 } };
  for (const tier of ["film", "rough"]) {
    for (const d of ["gl", "ss"]) {
      it(`${tier}, sound F1.32 frame 23, 26.3 handed to setCamera, drawer ${d}: the lip's edge at the mouth's middle stands within 0.01 W of where it stood on the pair ecafd11e and 0ede6f9a, read on this head file's fitted file`, () => {
        const bar = BARS[tier][d];
        expect(typeof bar, `no bar for ${tier} on drawer ${d}: the pair as it stood is not read on ${d} yet`).toBe("number");
        expect(doc, `no ${file}`).toBeTruthy();
        const rec = `${DIR}/fitted_by_the_joins_fit_${tier}.json`;
        expect(existsSync(rec), `no ${rec}`).toBe(true);
        const f = JSON.parse(readFileSync(rec, "utf8"));
        const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
        expect(f.raw.sha256, `the fitted file is made from this folder's ${tier} head`).toBe(own);
        const s = doc.stills?.[`${tier}_f132_${d}`];
        expect(s && s.head?.sha256 === f.fitted.sha256 && s.headFileRead?.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} on drawer ${d} in ${file}`).toBeTruthy();
        expect(s.drawerAsked).toBe(d);
        expect(s.camera.fovDeg).toBe(26.3);
        expect(s.face.shapes).toEqual({ eyeSquintLeft: 0.192, eyeSquintRight: 0.192, jawOpen: 0.384, mouthSmileLeft: 0.765, mouthSmileRight: 0.765, browInnerUp: 0.478, browOuterUpLeft: 0.573, browOuterUpRight: 0.573, cheekSquintLeft: 0.922, cheekSquintRight: 0.922 });
        expect(s.pageCheckout.filesThatDifferFromTheCommit).toBe(0);
        expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
        expect([doc.upMm, doc.downMm, doc.jawMm]).toEqual([25, 6, 3]);
        const r = s.reading;
        expect(typeof r.bowOverW, `the reader read no edge: ${r.why}`).toBe("number");
        console.log(`donnie tripo head, ${tier} fitted ${s.head.sha256.slice(0, 8)}, drawer ${d}, sound F1.32 frame 23: W ${r.W} px, the edge at ${JSON.stringify(r.edgePx)}, ${r.bowPx} px = ${r.bowOverW} W under the corner line; as it stood ${bar} W (bar: within 0.01 W of it)`);
        expect(Math.abs(r.bowOverW - bar)).toBeLessThanOrEqual(0.01 + 1e-9);
      });
    }
  }
});

/**
 * B4220 (5) and B4217, row first: blind readers of sheets m302 and m306 (film) at the laugh's hold between its bursts, 26.3 handed
 * to setCamera, from the seat: the picture-right corner of the mouth is a dark pit with one light px (cell x 287 to 296, y 84 to 89 =
 * still x 867 to 876, y 524 to 529), alike in every lot (STATED by the readers, as the lead gives it). second_builder/corner_pit.py
 * names the 60 px beside each corner (the box goes with the corner's px, the corner as lip_edge_bow.py finds it on the fitted file)
 * by trace_box.py's trace: on the film head ecafd11e as the join's fit lays the mouth in it, 8 of the box's px at picture right are
 * dark (Lum under 40) and drawn by the fitted mouth's piece (6 its hollow, 2 its gums), seen where the loop in which the lips' skin
 * ends stands open 2.5 px; at picture left 0, and 0 at both corners of rough 0ede6f9a (corner_pit_at_the_hold_fitted.json, 159740f1c).
 * THE BAR IS THE SECOND BUILDER'S OFFER, written before any trial, for the lead to take or to set otherwise: no px of the box at
 * either corner is both dark and drawn by the mouth's piece. The row stands on both tiers and both drawers and must be of the fitted
 * file of this very head file; a drawer with no reading is red by absence. It does not say whose the mend is (the head's skin by the
 * corner, or the join's fit that lays the loop and the piece: 66 of the film loop's 81 points are the fit's own) and not how the
 * corner looks. B4245, THE LEAD'S BAR, written beside it before any trial: at the picture-right corner, beyond the teeth's end, the
 * px of the mouth's hollow or gums (_PART 5 or 4, dark or not) against 0: on film ecafd11e the box holds 12 (10 hollow, 2 gums), on
 * rough 0ede6f9a 0. The lead's order of mends: the second mouth draws his piece's corner back first; if that leaves it, the gap of
 * the head's lips is the second builder's.
 */
describe("Donnie's mouth corners at the laugh's hold show no dark px of the mouth's piece (B4220 (5))", () => {
  const file = `${DIR}/second_builder/corner_pit_at_the_carried_hold_fitted.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const tier of ["film", "rough"]) {
    for (const d of ["gl", "ss"]) {
      for (const side of ["pictureRight", "pictureLeft"]) {
        it(`${tier}, the laugh's hold, 26.3 handed to setCamera, drawer ${d}, the corner at ${side === "pictureRight" ? "picture right" : "picture left"}: none of the 60 px beside the corner is dark and drawn by the mouth's piece, read on this head file's fitted file`, () => {
          expect(doc, `no ${file}`).toBeTruthy();
          const rec = `${DIR}/fitted_by_the_joins_fit_${tier}.json`;
          expect(existsSync(rec), `no ${rec}`).toBe(true);
          const f = JSON.parse(readFileSync(rec, "utf8"));
          const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
          expect(f.raw.sha256, `the fitted file is made from this folder's ${tier} head`).toBe(own);
          const s = doc.stills?.[`${tier}_hold_${d}`];
          expect(s && s.head?.sha256 === f.fitted.sha256 && s.headFileRead?.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} on drawer ${d} in ${file}`).toBeTruthy();
          expect(s.drawerAsked).toBe(d);
          expect(s.camera.fovDeg).toBe(26.3);
          expect(s.face.shapes).toEqual(CARRIED_HOLD);
          expect(s.pageCheckout.filesThatDifferFromTheCommit).toBe(0);
          expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
          expect(doc.darkIsLumUnder).toBe(40);
          const r = s.reading[side];
          expect(r.pxOfTheBox).toBe(60);
          console.log(`donnie tripo head, ${tier} fitted ${s.head.sha256.slice(0, 8)}, drawer ${d}, the laugh's hold, ${side}: corner at ${JSON.stringify(r.cornerPx)}, dark px ${r.darkPx} (${JSON.stringify(r.darkPxByKind)}), of the mouth's piece ${r.darkPxOfTheMouthsPiece}; the loop's widest opening ${r.loopsWidestOpeningPx} px (bar: 0 dark px of the mouth's piece)`);
          expect(r.darkPxOfTheMouthsPiece).toBe(0);
          if (side === "pictureRight") expect((r.pxByKind["the mouth's piece 5"] ?? 0) + (r.pxByKind["the mouth's piece 4"] ?? 0), "B4245: px of the mouth's hollow or gums beside the picture-right corner").toBe(0);
        });
      }
    }
  }
});

/**
 * B4288 (3), (4), bars first: four blind readers of sheets m313 and m314 (the laugh's hold between its bursts, 26.3 handed to
 * setCamera, from the seat) say that in no cell the mouth opens under the upper teeth (the lower lip lies on the teeth's foot, no dark
 * inside, no lower teeth), where the copy of F3 has a dark opening of 0.12 to 0.21 W there, and that mouthUpperUp at the hold (0.5,
 * 0.75) brings a band between lip and teeth that the copy has not (STATED by the readers, as the lead gives it). The lead asks a
 * trial of the hold's JAW (two steps, each with the upper lip as it stands and at 0.25) and, before any print, the second builder's
 * own bars by points for the hold on both tiers. THESE ARE THE SECOND BUILDER'S BARS, written before any still of the trial is
 * drawn, for the lead to take or to set otherwise; hold_opening_by_points.py reads them at face x 0 on this head file's fitted file:
 *   (a) THE OPENING under the upper teeth's foot at the hold: 2.0 mm or more (over 3 px from the seat at 26.3, where 1 mm is 1.70
 *       px), and no more than half the peak's opening as it stands (film 22.54, rough 23.18 mm: the burst still opens the mouth by
 *       as much again). As the join's tip 01cede1a lays the hold: film -1.46, rough -0.17 mm (red).
 *   (b) THE BAND between lip and teeth at the hold: the upper lip's foot stands no higher over the upper teeth's foot than at the
 *       peak as it stands (film 9.98, rough 10.63 mm) by more than 0.6 mm (1 px from the seat at 26.3). As the tip lays the hold:
 *       6.91, 6.81 (pass); mouthUpperUp 0.5 alone: 14.09, 14.14 (would be red). It is a rule on points: it does not say what a px
 *       between lip and teeth is (at mouthUpperUp 0.5 the trace of sheet m313's still names the band's px at the middle the
 *       head's own skin in shade on film and the mouth's gums on rough).
 *   (c) THE PEAK KEPT: for every lot of the trial the hold's shapes and the pulse written beside it sum to the peak's weights as
 *       the tip lays them, shape for shape.
 * The hold's weights are the faces' (src/faces/live.ts), not the head file's: rows (a) stay red by name until the faces' file on
 * the join carries a hold that opens, read again with --standing and --tip. No head file changes for this row.
 *
 * B4383 (1), 7:00 PM MT, Dec 8: two blind readers of sheet m331 (m2, vq7) put the three lots in the order jaw 0.60, 0.45, 0.30 on
 * both tiers, and the lead carries jawOpen 0.60 with mouthUpperUp 0.22 at the laugh's hold, with (a)'s upper half "lifted only as
 * far as 0.60 needs". By points the carried hold opens 16.47 mm on film and 16.24 mm on rough: 0.731 and 0.701 of the peak's
 * opening. (a)'s UPPER HALF IS FROM HERE: no more than 0.75 of the peak's opening (it was 0.5). The lower half (2.0 mm), (b) and
 * (c) stand as they were. The rows of the hold as the join's tip lays it keep reading the tip; a row beside them reads the lot
 * `carried_by_B4383_jaw_0.60_lift_0.22` of the same file on the same bars, so that the carried hold's numbers stand in the gate
 * before the faces' file on the join carries it. That row says nothing of what the page shows until the tip carries the hold.
 */
describe("Donnie's laugh's hold opens under the upper teeth and bares no more of them than the peak (B4288 (4))", () => {
  const file = `${DIR}/hold_opening_by_points_fitted.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  const PEAK = { jawOpen: 0.6, mouthSmileLeft: 1, mouthSmileRight: 1, cheekSquintLeft: 0.75, cheekSquintRight: 0.75, mouthLowerDownLeft: 1, mouthLowerDownRight: 1, mouthUpperUpLeft: 0.25, mouthUpperUpRight: 0.25 };
  const head = (tier) => {
    expect(doc, `no ${file}`).toBeTruthy();
    const rec = `${DIR}/fitted_by_the_joins_fit_${tier}.json`;
    expect(existsSync(rec), `no ${rec}`).toBe(true);
    const f = JSON.parse(readFileSync(rec, "utf8"));
    const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
    expect(f.raw.sha256, `the fitted file is made from this folder's ${tier} head`).toBe(own);
    const h = doc.heads?.[tier];
    expect(h && h.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} in ${file}`).toBeTruthy();
    expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
    return h;
  };
  for (const tier of ["film", "rough"]) {
    it(`${tier}, the laugh's hold as the join lays it, by points at face x 0: the mouth stands open under the upper teeth's foot by 2.0 mm or more and by no more than 0.75 of the peak's opening, read on this head file's fitted file`, () => {
      const h = head(tier);
      expect([doc.theHoldAsTheJoinsTipLaysIt.holdsJawOpen, doc.theHoldAsTheJoinsTipLaysIt.holdsMouthUpperUp], "the hold read is the carried hold (jawOpen, mouthUpperUp)").toEqual([0.6, 0.22]);
      const o = h.theHoldAsTheJoinsTipLaysIt.openingUnderTheUpperTeethMm;
      const p = h.thePeak.openingUnderTheUpperTeethMm;
      console.log(`donnie tripo head, ${tier} fitted ${h.sha256.slice(0, 8)}, the hold as the join's ${doc.theHoldAsTheJoinsTipLaysIt.joinsCommit} lays it (jawOpen ${doc.theHoldAsTheJoinsTipLaysIt.holdsJawOpen}, mouthUpperUp ${doc.theHoldAsTheJoinsTipLaysIt.holdsMouthUpperUp}): opening under the upper teeth ${o} mm; the peak's ${p} mm (bar: 2.0 mm or more, ${(p * 0.75).toFixed(2)} or less)`);
      expect(o).toBeGreaterThanOrEqual(2.0);
      expect(o).toBeLessThanOrEqual(p * 0.75);
    });
    it(`${tier}, the hold the lead carried (B4383 (1): jawOpen 0.60, mouthUpperUp 0.22), by points at face x 0: open under the upper teeth's foot by 2.0 mm or more and by no more than 0.75 of the peak's opening, the upper lip's foot no more than 0.6 mm higher over the teeth's foot than at the peak, read on this head file's fitted file`, () => {
      const h = head(tier);
      const NAME = "carried_by_B4383_jaw_0.60_lift_0.22";
      const lot = doc.lots?.[NAME];
      expect(lot, `no lot ${NAME} in ${file}`).toBeTruthy();
      expect(lot.holdsJawOpen).toBe(0.6);
      expect(lot.holdsMouthUpperUp).toBe(0.22);
      const l = h.lots[NAME];
      const p = h.thePeak;
      const travel = +(p.openingUnderTheUpperTeethMm - l.openingUnderTheUpperTeethMm).toFixed(2);
      console.log(`donnie tripo head, ${tier} fitted ${h.sha256.slice(0, 8)}, the hold carried by B4383 (1) (jawOpen 0.60, mouthUpperUp 0.22): opening under the upper teeth ${l.openingUnderTheUpperTeethMm} mm (bar: 2.0 or more, ${(p.openingUnderTheUpperTeethMm * 0.75).toFixed(2)} or less); the peak's ${p.openingUnderTheUpperTeethMm} mm; the pulse's travel ${travel} mm (printed, no bar); the upper lip's foot ${l.upperTeethBareUnderTheLipMm} mm over the upper teeth's foot (bar: ${(p.upperTeethBareUnderTheLipMm + 0.6).toFixed(2)} or less)`);
      expect(l.openingUnderTheUpperTeethMm).toBeGreaterThanOrEqual(2.0);
      expect(l.openingUnderTheUpperTeethMm).toBeLessThanOrEqual(p.openingUnderTheUpperTeethMm * 0.75);
      expect(l.upperTeethBareUnderTheLipMm).toBeLessThanOrEqual(p.upperTeethBareUnderTheLipMm + 0.6);
    });
    it(`${tier}, the laugh's hold as the join lays it, by points at face x 0: the upper lip's foot stands no more than 0.6 mm higher over the upper teeth's foot than at the peak, read on this head file's fitted file`, () => {
      const h = head(tier);
      expect([doc.theHoldAsTheJoinsTipLaysIt.holdsJawOpen, doc.theHoldAsTheJoinsTipLaysIt.holdsMouthUpperUp], "the hold read is the carried hold (jawOpen, mouthUpperUp)").toEqual([0.6, 0.22]);
      const b = h.theHoldAsTheJoinsTipLaysIt.upperTeethBareUnderTheLipMm;
      const p = h.thePeak.upperTeethBareUnderTheLipMm;
      console.log(`donnie tripo head, ${tier} fitted ${h.sha256.slice(0, 8)}, the hold as the join lays it: the upper lip's foot ${b} mm over the upper teeth's foot; at the peak ${p} mm (bar: ${(p + 0.6).toFixed(2)} or less)`);
      expect(b).toBeLessThanOrEqual(p + 0.6);
    });
  }
  it("every lot of the jaw's trial keeps the peak: the hold's shapes and the pulse beside them sum to the peak's weights", () => {
    expect(doc, `no ${file}`).toBeTruthy();
    const lots = Object.entries(doc.lots ?? {});
    expect(lots.length).toBeGreaterThan(0);
    for (const [name, l] of lots) for (const [k, w] of Object.entries(PEAK)) expect((l.shapes[k] ?? 0) + (l.pulseThatKeepsThePeak[k] ?? 0), `${name} ${k}`).toBeCloseTo(w, 6);
    expect(doc.faces.peak).toEqual(PEAK);
  });
});

/**
 * B4151 (2), rows first: the lead asks, before any sheet of the trials for B4096 (1), for a row on the hold's mm under the corner
 * line (5.67 mm on the film ecafd11e) and for a row that PINS the laugh's peak edge where it stands, so that a trial which meets the
 * hold by lifting the lip in mouthSmile alone (x1: the peak's foot 6.90 mm higher) is red on it by name.
 * second_builder/lip_foot_by_points.py reads both on the head file's own points (its header gives the rule: the upper side's lowest
 * front point within 2.5 mm of a face x, against the line through the two corner points, the shapes at the hold's and at the peak's
 * weights). THE BARS ARE THE SECOND BUILDER'S OFFER, written before any trial is carried, for the lead to take or to set otherwise:
 *   the hold: at face x 0 the foot at most 0.9 mm under the corner line. 0.9 mm is the bow row's 0.01 W at that still's size:
 *     MEASURED there W 151.6 px and 8.8 px for 5.175 mm of point 4349's rise (1.70 px a mm), so 0.01 W = 1.5 px = 0.9 mm.
 *   the peak: at face x -30, -15, 0, 15, 30 the foot within 0.5 mm of where it stands on the pair of 3:05 PM MT, Dec 8
 *     (film ecafd11e, rough 0ede6f9a), the numbers below. The pin does not say the peak's edge is where it should be; it says a
 *     mend for the hold may not move it unseen. Whoever moves it on purpose says so and sets the pin anew with the lead's word.
 * The reading must be of this very head file. The rows read points, not px, and say nothing of how the lip looks.
 */
describe("Donnie's upper lip's foot by the head's own points: the laugh's hold against the corner line, the laugh's peak pinned (B4151 (2))", () => {
  const file = `${DIR}/second_builder/lip_foot_at_the_carried_hold_by_points.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  const PIN = { film: [-81.32, -81.05, -81.31, -81.19, -81.21], rough: [-77.41, -77.41, -80.25, -77.75, -76.83] };
  const XS = [-30, -15, 0, 15, 30];
  for (const tier of ["film", "rough"]) {
    const head = () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      const h = doc.heads?.[tier];
      expect(h && h.sha256 === own && h.tier === tier, `no reading of this folder's ${tier} head ${own.slice(0, 8)} in ${file}`).toBeTruthy();
      expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
      expect(doc.faceXMm).toEqual(XS);
      expect(doc.faces.hold, "the hold read is the carried hold").toEqual(CARRIED_HOLDS_MOUTH);
      return h;
    };
    it(`${tier}, the laugh's hold: at face x 0 the upper lip's foot stands at most 0.9 mm under the line through the mouth's corner points`, () => {
      const h = head();
      console.log(`donnie tripo head, ${tier} ${h.sha256.slice(0, 8)}, the laugh's hold by points: the foot under the corner line at face x -30, -15, 0, 15, 30: ${XS.map((x) => h.hold[String(x)].mmUnderTheCornerLine).join(", ")} mm (bar: at most 0.9 mm at x 0)`);
      expect(h.hold["0"].mmUnderTheCornerLine).toBeLessThanOrEqual(0.9);
    });
    it(`${tier}, the laugh's peak: the upper lip's foot at face x -30, -15, 0, 15, 30 stands within 0.5 mm of ${PIN[tier].join(", ")} mm (where it stood on film ecafd11e, rough 0ede6f9a)`, () => {
      const h = head();
      const off = XS.map((x, i) => Math.round((h.peak[String(x)].footYMm - PIN[tier][i]) * 100) / 100);
      console.log(`donnie tripo head, ${tier} ${h.sha256.slice(0, 8)}, the laugh's peak by points: the foot's y ${XS.map((x) => h.peak[String(x)].footYMm).join(", ")} mm; from the pin ${off.join(", ")} mm (bar: within 0.5 mm each)`);
      expect(Math.max(...off.map(Math.abs))).toBeLessThanOrEqual(0.5);
    });
  }
});

/**
 * B4327 (4), row first: the corner pit at the laugh's hold (12 px of the mouth's hollow and gums beside the picture-right corner on
 * film ecafd11e, the row above) is given to the head by both prints: the second mouth's (Report 125: his 11 px lie inside the skin's
 * own opening, no skin of the corner covers them) and corner_slit_by_points.py's (the skin's own edge, the loop the mouth's piece
 * hangs on, stands open 1.46, 1.51, 1.55, 1.08 mm at 0.5, 1, 1.5, 2 mm inside the picture-right corner at the hold, and 0.36, 0.47,
 * 0.52, 0.05 at picture left, where the page shows no px of the piece; at rest 0.42, 0.76, 0.82, 0.13 and 0.45, 0.86, 1.15, 0.49).
 * THE BAR IS THE SECOND BUILDER'S, written before any mend, for the lead to take or to set otherwise: at the hold as the join's
 * tip 01cede1a lays it (smile 0.75, cheekSquint 0.5, mouthLowerDown 0.4, no jaw), on the film head's fitted file, the skin's edge
 * stands open by no more than 0.6 mm (1 px from the seat at 26.3, where 1 mm is 1.70 px; picture left stands under it) at 0.5, 1,
 * 1.5 and 2 mm inside each corner. Film alone: the rough's loop lies behind the lips' roll and is not a thing seen (its page row
 * above reads 0). It is a rule on points for THIS hold: if the faces' file gives the hold a jaw the corner opens by the jaw and the
 * row is to be read on that hold anew before any mend. It does not say how the corner looks; the page's row above says what is seen.
 *
 * B4383 (1), 7:00 PM MT, Dec 8: the lead carries a jaw of 0.60 at the hold. By points the corner then opens by the jaw (1.78, 3.27,
 * 4.77, 6.09 mm at picture right, 1.19, 2.11, 3.29, 3.82 at picture left): on that hold the edge is the open mouth's and this bar
 * says nothing. The face of the page that still lays the smile with NO jaw is Donnie's closed smile (SMILE_MIX_BY_MAN.Donnie in
 * src/faces/live.ts on 01cede1a: mouthSmile 0.74, cheekSquint 0.48; STATED from that file, which this row does not open). ROWS
 * FIRST, the same bar on that face: the skin's edge open by no more than 0.6 mm at 0.5, 1, 1.5, 2 mm inside each corner. The rows
 * of the hold with no jaw stand as they are until the join's tip carries the jaw; they are then of a hold the page no longer lays.
 */
describe("Donnie's lips' skin beside the mouth corners at the laugh's hold stands open by no more than 0.6 mm (B4327 (4))", () => {
  const file = `${DIR}/second_builder/corner_slit_by_points_fitted.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const side of ["pictureRight", "pictureLeft"]) {
    it(`film, the laugh's hold as the join's tip lays it, the corner at ${side === "pictureRight" ? "picture right" : "picture left"}: the skin's own edge stands open by no more than 0.6 mm at 0.5, 1, 1.5 and 2 mm inside the corner, read by points on this head file's fitted file`, () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const rec = `${DIR}/fitted_by_the_joins_fit_film.json`;
      expect(existsSync(rec), `no ${rec}`).toBe(true);
      const f = JSON.parse(readFileSync(rec, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
      expect(f.raw.sha256, "the fitted file is made from this folder's film head").toBe(own);
      const t = doc.tiers?.film;
      expect(t && t.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} in ${file}`).toBeTruthy();
      expect(doc.faces.theHoldCarriedByB4383, `no face theHoldCarriedByB4383 in ${file}`).toEqual(CARRIED_HOLDS_MOUTH);
      const o = t.faces.theHoldCarriedByB4383[side].openMmAtMmInsideTheCorner;
      const at = ["0.5", "1", "1.5", "2"].map((k) => o[k]);
      console.log(`donnie tripo head, film fitted ${t.sha256.slice(0, 8)}, the laugh's hold, ${side}: the skin's edge stands open ${JSON.stringify(at)} mm at 0.5, 1, 1.5, 2 mm inside the corner (bar: each no more than 0.6); widest within 8 mm ${t.faces.theHoldCarriedByB4383[side].widestOpenMmWithin8Mm}`);
      for (const v of at) expect(typeof v).toBe("number");
      expect(Math.max(...at)).toBeLessThanOrEqual(0.6);
    });
    it(`film, the page's closed smile of Donnie (mouthSmile 0.74, cheekSquint 0.48, no jaw), the corner at ${side === "pictureRight" ? "picture right" : "picture left"}: the skin's own edge stands open by no more than 0.6 mm at 0.5, 1, 1.5 and 2 mm inside the corner, read by points on this head file's fitted file`, () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const rec = `${DIR}/fitted_by_the_joins_fit_film.json`;
      expect(existsSync(rec), `no ${rec}`).toBe(true);
      const f = JSON.parse(readFileSync(rec, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
      expect(f.raw.sha256, "the fitted file is made from this folder's film head").toBe(own);
      const t = doc.tiers?.film;
      expect(t && t.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} in ${file}`).toBeTruthy();
      expect(doc.faces.thePagesSmile, `no face thePagesSmile in ${file}`).toEqual({ mouthSmileLeft: 0.74, mouthSmileRight: 0.74, cheekSquintLeft: 0.48, cheekSquintRight: 0.48 });
      const o = t.faces.thePagesSmile[side].openMmAtMmInsideTheCorner;
      const at = ["0.5", "1", "1.5", "2"].map((k) => o[k]);
      console.log(`donnie tripo head, film fitted ${t.sha256.slice(0, 8)}, the page's closed smile, ${side}: the skin's edge stands open ${JSON.stringify(at)} mm at 0.5, 1, 1.5, 2 mm inside the corner (bar: each no more than 0.6); widest within 8 mm ${t.faces.thePagesSmile[side].widestOpenMmWithin8Mm}`);
      for (const v of at) expect(typeof v).toBe("number");
      expect(Math.max(...at)).toBeLessThanOrEqual(0.6);
    });
    // B4442 (2), row first: the lead asks one trial of the lower lip's edge in mouthSmile at picture right ON BOTH TIERS, its row
    // red first. Rough's row, on the same bar and the same face. MEASURED when the row was written (rough 0ede6f9a fitted 6d6ee6fb):
    // picture right 2.14, 3.88, 4.21, 4.53 mm; picture left 0.52, 1.91, 3.22, 4.78; and AT REST the same loop already stands open
    // 0.57, 1.15, 1.71, 2.25 at picture right and 0.49, 1.88, 2.64, 3.26 at picture left (on rough the skin ends farther from the
    // lips' line than on film), so no change of a shape alone meets 0.6 mm at 1 mm and more inside. The bar is the lead's 0.6 mm
    // until he sets rough's otherwise; the row prints the rest's opening beside it.
    it(`rough, the page's closed smile of Donnie (mouthSmile 0.74, cheekSquint 0.48, no jaw), the corner at ${side === "pictureRight" ? "picture right" : "picture left"}: the skin's own edge stands open by no more than 0.6 mm at 0.5, 1, 1.5 and 2 mm inside the corner, read by points on this head file's fitted file`, () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const rec = `${DIR}/fitted_by_the_joins_fit_rough.json`;
      expect(existsSync(rec), `no ${rec}`).toBe(true);
      const f = JSON.parse(readFileSync(rec, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.rough.glb`)).digest("hex");
      expect(f.raw.sha256, "the fitted file is made from this folder's rough head").toBe(own);
      const t = doc.tiers?.rough;
      expect(t && t.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} in ${file}`).toBeTruthy();
      expect(doc.faces.thePagesSmile, `no face thePagesSmile in ${file}`).toEqual({ mouthSmileLeft: 0.74, mouthSmileRight: 0.74, cheekSquintLeft: 0.48, cheekSquintRight: 0.48 });
      expect(doc.faces.rest, `no face rest in ${file}`).toEqual({});
      const ks = ["0.5", "1", "1.5", "2"];
      const at = ks.map((k) => t.faces.thePagesSmile[side].openMmAtMmInsideTheCorner[k]);
      const rest = ks.map((k) => t.faces.rest[side].openMmAtMmInsideTheCorner[k]);
      console.log(`donnie tripo head, rough fitted ${t.sha256.slice(0, 8)}, the page's closed smile, ${side}: the skin's edge stands open ${JSON.stringify(at)} mm at 0.5, 1, 1.5, 2 mm inside the corner (bar: each no more than 0.6); at rest ${JSON.stringify(rest)}; widest within 8 mm ${t.faces.thePagesSmile[side].widestOpenMmWithin8Mm}`);
      for (const v of at) expect(typeof v).toBe("number");
      expect(Math.max(...at)).toBeLessThanOrEqual(0.6);
    });
  }
});

/**
 * B4383 (1) / B4412, rows first: once the laugh's hold carries a jaw the pit's row at the hold (B4220 (5)) reads the open mouth.
 * The face of the page that still lays the smile with no jaw is Donnie's closed smile (SMILE_MIX_BY_MAN.Donnie in
 * src/faces/live.ts on 01cede1a, STATED: mouthSmile 0.74, cheekSquint 0.48). The pit's own bar on that face, film, from the seat,
 * 26.3 handed to setCamera: none of the 60 px beside each corner (corner_pit.py's box, which goes with the corner) is dark (Lum
 * under 40) and drawn by the mouth's piece. One drawer (gl) until the swiftshader still is drawn; the reading must be of this very
 * head file's fitted file. It does not say how the corner looks. (A slip to set right: commit 359420b84's message says rough's
 * mouthSmile lifts the lip's middle 0.25 mm more than film's; by its own numbers it is 0.70 mm: 5.55 against 4.85.)
 */
describe("Donnie's mouth corners at the page's closed smile show no dark px of the mouth's piece (B4383 (1), B4220 (5)'s bar)", () => {
  const file = `${DIR}/second_builder/corner_pit_at_the_pages_closed_smile_fitted_film_gl.json`;
  const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  for (const side of ["pictureRight", "pictureLeft"]) {
    it(`film, the page's closed smile of Donnie (mouthSmile 0.74, cheekSquint 0.48, no jaw), 26.3 handed to setCamera, drawer gl, the corner at ${side === "pictureRight" ? "picture right" : "picture left"}: none of the 60 px beside the corner is dark and drawn by the mouth's piece, read on this head file's fitted file`, () => {
      expect(doc, `no ${file}`).toBeTruthy();
      const rec = `${DIR}/fitted_by_the_joins_fit_film.json`;
      expect(existsSync(rec), `no ${rec}`).toBe(true);
      const f = JSON.parse(readFileSync(rec, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.film.glb`)).digest("hex");
      expect(f.raw.sha256, "the fitted file is made from this folder's film head").toBe(own);
      const s = doc.stills?.film_pages_closed_smile_gl;
      expect(s && s.head?.sha256 === f.fitted.sha256 && s.headFileRead?.sha256 === f.fitted.sha256, `no reading of the fitted file ${f.fitted.sha256.slice(0, 8)} in ${file}`).toBeTruthy();
      expect(s.drawerAsked).toBe("gl");
      expect(s.camera.fovDeg).toBe(26.3);
      expect(s.face.shapes).toEqual({ mouthSmileLeft: 0.74, mouthSmileRight: 0.74, cheekSquintLeft: 0.48, cheekSquintRight: 0.48 });
      expect(s.pageCheckout.filesThatDifferFromTheCommit).toBe(0);
      expect(doc.checkout.filesThatDifferFromTheCommit).toBe(0);
      expect(doc.darkIsLumUnder).toBe(40);
      const r = s.reading[side];
      expect(r.pxOfTheBox).toBe(60);
      console.log(`donnie tripo head, film fitted ${s.head.sha256.slice(0, 8)}, drawer gl, the page's closed smile, ${side}: corner at ${JSON.stringify(r.cornerPx)}, dark px ${r.darkPx} (${JSON.stringify(r.darkPxByKind)}), of the mouth's piece ${r.darkPxOfTheMouthsPiece} (bar: 0)`);
      expect(r.darkPxOfTheMouthsPiece).toBe(0);
    });
  }
});

// B4516 (3), B4546, B4571: sheet m342's reader names a dotted pale line at Donnie's picture-right mouth corner on rough at the laugh.
// By print (second_builder/thin_pale_line_px_by_part.py and line_px_points_colour_and_normal.py) the line px are the head's skin, not
// paler by the paint nor by COLOR_0; the points there are lit by their normals at rest. This row reads thin_pale_line_px_by_part.py's
// print of this builder's still of the carried hold: the px of box 858,530 to 893,558 whose Lum stands 12 or more over both
// neighbours across, on the skin with both neighbours on the skin. THE BAR (4) is the film's own count, the tier on which no reader
// names a line; it is this builder's proposal, the lead's to set before any mend. The box is of this pair's still (the reading must
// be of the still the corner's reading names); a pair that moves the corner restates the box.
describe("Donnie's picture-right mouth corner at the carried hold: no thin pale line on the skin (B4516 (3), B4546)", () => {
  for (const tier of ["rough", "film"]) {
    it(`${tier}, the hold, 26.3 handed to setCamera, gl: no more than 4 px of skin that stand 12 Lum or more over both neighbours across`, () => {
      const file = `${DIR}/second_builder/right_corners_thin_pale_line_px_by_part_at_the_carried_hold_${tier}_gl.json`;
      expect(existsSync(file), `no ${file}`).toBe(true);
      const r = JSON.parse(readFileSync(file, "utf8"));
      for (const [k, w] of Object.entries(CARRIED_HOLD)) expect(r.trace.shapesLaid?.[k], `the still's ${k}`).toBe(w);
      const f = JSON.parse(readFileSync(`${DIR}/fitted_by_the_joins_fit_${tier}.json`, "utf8"));
      const own = createHash("sha256").update(readFileSync(`${DIR}/donnie-head.${tier}.glb`)).digest("hex");
      expect(f.raw.sha256, `the fitted file is made from this folder's ${tier} head`).toBe(own);
      expect(r.trace.head.sha256, "the reading is of that fitted file").toBe(f.fitted.sha256);
      const pit = JSON.parse(readFileSync(`${DIR}/second_builder/corner_pit_at_the_carried_hold_fitted.json`, "utf8")).stills?.[`${tier}_hold_gl`];
      expect(pit && pit.sha256 === r.still.sha256, "the corner's reading (second_builder/corner_pit_at_the_carried_hold_fitted.json) is of the same still").toBeTruthy();
      expect(r.box).toEqual([858, 530, 893, 558]);
      expect(r.overLum).toBe(12);
      expect(r.trace.camera.fovDeg).toBe(26.3);
      const s = r.linePxOnTheSkinWithBothNeighboursOnTheSkin;
      console.log(`donnie tripo head, ${tier} fitted ${r.trace.head.sha256.slice(0, 8)}, drawer gl, the carried hold, picture-right corner: ${r.linePx} line px, ${s.px} on the skin with both neighbours on the skin, drawn ${s.medianRiseOverTheirMeanAsDrawn} Lum over their mean, the paint ${s.medianPaintRiseOverTheirMean} over`);
      expect(s.px).toBeLessThanOrEqual(4);
    });
  }
});
