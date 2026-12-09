# SCRATCH mk2.py (the FORECAST, no build: each cell drawn twice, as the file stands and with the piece's six copies laid 2.0 mm forward in memory, onto their skin points; no file written): writes the scratch test tests/zz.corner6.scratch.test.ts into /tmp/wtJ from the tree's own tests/scene.donnie.mouth-rim.test.ts (its cell(), unchanged but for the prints named here).
import re
s = open('/tmp/wtJ/tests/scene.donnie.mouth-rim.test.ts').read()
end = "  return { part, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg };\n};\n"; assert s.count(end) == 1
s = s[:s.index(end) + len(end)]
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
rep("const cell = async (", """const BACKF = new Uint8Array(1600 * 900); const THRU = new Uint8Array(1600 * 900); let OVR: Record<string, number> | null = null; let SIX: number[][] = []; let HEADSIDE = -1; let ZERO = false;
const PTS = [2343, 2227, 2111, 2158, 7689, 7688, 1846, 1705, 12418, 12498, 12497, 12496, 12495, 12494, 12493, 12492];
const cell = async (""")
rep("  const mouth = peak();\n", "  const mouth = OVR ?? peak();\n")
rep("  const part = new Uint8Array(W * H).fill(255);\n", "  const part = new Uint8Array(W * H).fill(255);\n  BACKF.fill(0); THRU.fill(0);\n")
rep("    const index = mesh.geometry.index;\n", "    if (mesh.name === \"head\" && rest && ZERO) { for (const i of [12493, 12494, 12495, 12496, 12497, 12498]) rest.setZ(i, rest.getZ(i) + 0.002); for (let i = 0; i < n; i++) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld).project(camera); sx[i] = ((v.x + 1) / 2) * W; sy[i] = ((1 - v.y) / 2) * H; sz[i] = v.z; } }\n    if (mesh.name === \"head\" && rest) { HEADSIDE = material.side; SIX = PTS.map((i) => [sx[i]!, sy[i]!, sz[i]!, rest.getX(i) * 1000, rest.getY(i) * 1000, rest.getZ(i) * 1000]); }\n    const index = mesh.geometry.index;\n")
rep("            part[i] = inner ? 7 : what;\n", "            part[i] = inner ? 7 : what;\n            BACKF[i] = area > 0 ? 1 : 0;\n")
rep(end, """  // the open edges' own sheet: between each open edge of the skin's loop and the piece's copies of its two points; a px where that sheet is nearer than everything drawn is a px where the eye looks in through an open edge
  for (let k = 0; k < 7; k++) for (const [a, b, c] of [[k, k + 1, k + 9], [k, k + 9, k + 8]] as const) {
    const A = SIX[a]!, B = SIX[b]!, C = SIX[c]!;
    if ([A, B, C].some((p) => p[2]! > 1 || p[2]! < -1)) continue;
    const ax = A[0]!, ay = A[1]!, bx = B[0]!, by = B[1]!, cx = C[0]!, cy = C[1]!;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area === 0) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * A[2]! + w1 * B[2]! + w2 * C[2]!;
      if (z < depth[y * W + x]!) THRU[y * W + x] = 1;
    }
  }
  return { part, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg, sheetAreaPx: [0, 1, 2, 3, 4, 5, 6].map((k) => [[k, k + 1, k + 9], [k, k + 9, k + 8]].reduce((t, [a, b, c]) => t + Math.abs((SIX[b!]![0]! - SIX[a!]![0]!) * (SIX[c!]![1]! - SIX[a!]![1]!) - (SIX[b!]![1]! - SIX[a!]![1]!) * (SIX[c!]![0]! - SIX[a!]![0]!)) / 2, 0)) } as never;
};
""")
s = s.replace("import { describe, expect, it } from \"vitest\";", "import { describe, it } from \"vitest\";")
s += """
const FACES: [string, Record<string, number> | null][] = [
  ["rest", {}],
  ["smile", { mouthSmileLeft: 0.74, mouthSmileRight: 0.74, cheekSquintLeft: 0.48, cheekSquintRight: 0.48 }],
  ["laugh's peak", null],
  ["widest speech", { viseme_aa: 1, jawOpen: 0.749 }],
];
const SEAT_EYE6 = [0, 1.25, 0.898] as const;
const VIEWS6 = [
  { name: "close", view: { eye: SEAT_EYE6, fov: 26.3, w: 1600, h: 900 }, grow: 30 },
  { name: "seat", view: { eye: SEAT_EYE6, fov: 70, w: 1600, h: 900 }, grow: 14 },
];
describe("SCRATCH corner6: the picture-left corner on the film head, the px where the eye looks in through the open edges of the skin's loop (a read, no bar)", () => {
  it("prints", async () => {
    for (const [face, shapes] of FACES) for (const { name, view, grow } of VIEWS6) {
      OVR = shapes; ZERO = true;
      const z0 = (await cell("film", "seat", view)) as unknown as { part: Uint8Array };
      const partZero = z0.part.slice(); const thruZero = THRU.reduce((t, q) => t + q, 0); const sixZero = SIX.map((p) => [p[0]!, p[1]!]);
      ZERO = false;
      const r = (await cell("film", "seat", view)) as unknown as { part: Uint8Array; mouth: Record<string, number>; sheetAreaPx: number[] };
      OVR = null;
      let differ = 0; const dbox = [1e9, 1e9, -1, -1]; const change: Record<string, number> = {};
      for (let y = 0; y < view.h; y++) for (let x = 0; x < view.w; x++) { const i = y * view.w + x; if (partZero[i] !== r.part[i]) { differ++; dbox[0] = Math.min(dbox[0]!, x); dbox[1] = Math.min(dbox[1]!, y); dbox[2] = Math.max(dbox[2]!, x); dbox[3] = Math.max(dbox[3]!, y); const k = `${r.part[i]} to ${partZero[i]}`; change[k] = (change[k] ?? 0) + 1; } }
      const cnt = (p: Uint8Array, q: number): number => { let t = 0; for (let i = 0; i < view.w * view.h; i++) if (p[i] === q) t++; return t; };
      console.log("FORECAST6 " + JSON.stringify({ face, view: name, pxOfThePictureThatChangePart: differ, where: differ ? dbox : null, change, throughPxWithCopiesAt0: thruZero, hollowPxWhole: { asItStands: cnt(r.part, 5), copiesAt0: cnt(partZero, 5) }, lipInnerPxWhole: { asItStands: cnt(r.part, 7), copiesAt0: cnt(partZero, 7) }, copiesMovedPx: [9, 10, 11, 12, 13, 14].map((k) => Math.round(Math.hypot(sixZero[k]![0]! - SIX[k]![0]!, sixZero[k]![1]! - SIX[k]![1]!) * 100) / 100) }));
      const W = view.w, H = view.h;
      const xs = SIX.map((p) => p[0]!), ys = SIX.map((p) => p[1]!);
      const pxPerMm = Math.hypot(SIX[0]![0]! - SIX[7]![0]!, SIX[0]![1]! - SIX[7]![1]!) / Math.hypot(SIX[0]![3]! - SIX[7]![3]!, SIX[0]![4]! - SIX[7]![4]!);
      const m = Math.max(4, Math.ceil(3 * pxPerMm));
      const box = [Math.floor(Math.min(...xs)) - m, Math.floor(Math.min(...ys)) - m, Math.ceil(Math.max(...xs)) + m, Math.ceil(Math.max(...ys)) + m];
      const inBox: Record<string, number> = {}; const thruSees: Record<string, number> = {}; let thruAll = 0, thruBox = 0, boxPx = 0;
      const kind = (i: number): string => (r.part[i] === 255 ? "nothing" : BACKF[i] ? "back face" : r.part[i] === 9 ? "body" : "part " + r.part[i]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; const b = x >= box[0]! && x <= box[2]! && y >= box[1]! && y <= box[3]!;
        if (THRU[i]) { thruAll++; if (b) thruBox++; thruSees[kind(i)] = (thruSees[kind(i)] ?? 0) + 1; }
        if (b) { boxPx++; inBox[kind(i)] = (inBox[kind(i)] ?? 0) + 1; }
      }
      const wa = [box[0]! - grow, box[1]! - grow, box[2]! + grow, box[3]! + grow]; const rows: string[] = []; const marks: string[] = [];
      for (let y = wa[1]!; y <= wa[3]!; y++) { let a = "", t = ""; for (let x = wa[0]!; x <= wa[2]!; x++) { const i = y * W + x; a += r.part[i] === 255 ? "." : BACKF[i] ? "b" : String(r.part[i]); t += THRU[i] ? "1" : "0"; } rows.push(a); marks.push(t); }
      console.log("CORNER6 " + JSON.stringify({ face, view: name, w: W, h: H, fov: view.fov, headMaterialSide: HEADSIDE, restMmOfThe16: SIX.map((p) => p.slice(3).map((q) => Math.round(q * 100) / 100)), pxOfThe16: SIX.map((p) => [Math.round(p[0]! * 10) / 10, Math.round(p[1]! * 10) / 10]),
        pxPerMm: Math.round(pxPerMm * 100) / 100, box, boxPx, inBox, sheetAreaPx: r.sheetAreaPx.map((q) => Math.round(q * 100) / 100), throughPxAll: thruAll, throughPxInBox: thruBox, throughSees: thruSees, window: wa, rows, marks }));
    }
  }, 600000);
});
"""
open('/tmp/wtJ/tests/zz.corner6.scratch.test.ts', 'w').write(s)
