// THE SLEEVE'S MAP GOES ONE WAY UP THE ARM (ruling B4473, 2).
//
// The cloth's picture is a strip: the cuff at its foot, the sleeve's weave above. The forearm takes the strip from
// the cuff up; the piece past the elbow was laid by running the strip back down again (build_hands.py, the far part),
// so from the 28.5 cm ring up the picture stood mirrored and its twill's lines turned the other way: a border of
// chevrons across the sleeve where the two ways met (the reader m327's find; MEASURED Dec 8, 2026: on film 16 of the
// 29 spans from the 19 cm ring up went against the first's sense, on rough 1 of 7).
//
// This row reads the four hand files as they are built. From the 19 cm ring to the sleeve's end, in every span
// between neighbouring rings the picture's v changes in the same sense. A ring that is doubled (the same place with
// two picture places, where the strip starts again) is read as two rings, the side that joins the lower cloth first,
// and the step between its two sides is not a span. The end's ring carries the end cap's points on it with picture
// places of their own: a cap's point is one whose every triangle lies wholly on the end, and it is left out; the
// end ring's own v varies by no more than 0.02 round the arm.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// the 19 cm ring: the files carry it at 186 mm (film) and 187 mm (rough)
const FROM_M = 0.185;
const END_ROUND_MOST = 0.02;

type Ring = { mm: number; points: number; v: number; round: number };

/** The cloth of a hand file: places, picture places and triangles (the denim's mesh on film, part 1 of the one mesh on rough). */
function clothOf(file: string): { z: Float32Array; v: Float32Array; tris: Uint32Array; cloth: Uint8Array } {
  const glb = readFileSync(resolve(__dirname, "../public/models/hands", file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = glb.subarray(20 + jsonLength + 8);
  const read = (index: number): { data: number[][]; count: number } => {
    const a = json.accessors[index];
    const view = json.bufferViews[a.bufferView];
    const n = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[a.type]!;
    const size = ({ 5126: 4, 5123: 2, 5125: 4, 5121: 1 } as Record<number, number>)[a.componentType]!;
    const stride = view.byteStride ?? size * n;
    const at = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const data: number[][] = [];
    for (let i = 0; i < a.count; i++) {
      const row: number[] = [];
      for (let k = 0; k < n; k++) {
        const o = at + i * stride + k * size;
        row.push(a.componentType === 5126 ? bin.readFloatLE(o) : a.componentType === 5123 ? bin.readUInt16LE(o) : a.componentType === 5125 ? bin.readUInt32LE(o) : bin.readUInt8(o));
      }
      data.push(row);
    }
    return { data, count: a.count };
  };
  for (const mesh of json.meshes as { name: string; primitives: { attributes: Record<string, number>; indices: number; material: number }[] }[]) {
    if (/shadow/i.test(mesh.name)) continue;
    for (const p of mesh.primitives) {
      const material = json.materials[p.material].name as string;
      const partAt = p.attributes._PART;
      if (partAt === undefined && !/denim/i.test(material)) continue;
      const place = read(p.attributes.POSITION!).data, uv = read(p.attributes.TEXCOORD_0!).data, index = read(p.indices).data;
      const part = partAt === undefined ? null : read(partAt).data;
      const cloth = new Uint8Array(place.length);
      let n = 0;
      for (let i = 0; i < place.length; i++) if (!part || Math.round(part[i]![0]!) === 1) { cloth[i] = 1; n++; }
      if (n < 100) continue;
      const tris: number[] = [];
      for (let t = 0; t + 2 < index.length; t += 3) {
        const a = index[t]![0]!, b = index[t + 1]![0]!, c = index[t + 2]![0]!;
        if (cloth[a] && cloth[b] && cloth[c]) tris.push(a, b, c);
      }
      return { z: Float32Array.from(place, (q) => Math.abs(q[2]!)), v: Float32Array.from(uv, (q) => q[1]!), tris: Uint32Array.from(tris), cloth };
    }
  }
  throw new Error(`${file} holds no cloth`);
}

/** The cloth's rings from `FROM_M` up, the end's cap left out, a doubled ring as two (the lower side first). */
function ringsOf(file: string): Ring[] {
  const { z, v, tris, cloth } = clothOf(file);
  let end = 0;
  for (let i = 0; i < z.length; i++) if (cloth[i] && z[i]! > end) end = z[i]!;
  const atEnd = (i: number): boolean => z[i]! > end - 1e-4;
  // a point that lies in a triangle reaching below the end is the ring's; the rest at the end are the cap's
  const ringPoint = new Uint8Array(z.length);
  // a point's lowest neighbour by triangle: says which side of a doubled ring joins the lower cloth
  const lowest = new Float32Array(z.length).fill(Infinity);
  for (let t = 0; t < tris.length; t += 3) {
    const a = tris[t]!, b = tris[t + 1]!, c = tris[t + 2]!;
    const whole = atEnd(a) && atEnd(b) && atEnd(c);
    const low = Math.min(z[a]!, z[b]!, z[c]!);
    for (const i of [a, b, c]) {
      if (!whole) ringPoint[i] = 1;
      if (low < lowest[i]!) lowest[i] = low;
    }
  }
  const byMm = new Map<number, number[]>();
  for (let i = 0; i < z.length; i++) {
    if (!cloth[i] || !ringPoint[i] || z[i]! < FROM_M) continue;
    const mm = Math.round(z[i]! * 1000);
    (byMm.get(mm) ?? byMm.set(mm, []).get(mm)!).push(i);
  }
  const ring = (mm: number, points: number[]): Ring => {
    let lo = Infinity, hi = -Infinity, sum = 0;
    for (const i of points) { lo = Math.min(lo, v[i]!); hi = Math.max(hi, v[i]!); sum += v[i]!; }
    return { mm, points: points.length, v: sum / points.length, round: hi - lo };
  };
  const rings: Ring[] = [];
  for (const mm of [...byMm.keys()].sort((a, b) => a - b)) {
    const points = byMm.get(mm)!;
    const lower = points.filter((i) => lowest[i]! < mm / 1000 - 1e-3), upper = points.filter((i) => !(lowest[i]! < mm / 1000 - 1e-3));
    // doubled: half the points join the cloth below and half only the cloth above, and the two halves' v differ
    const doubled = lower.length > 0 && lower.length === upper.length && Math.abs(ring(mm, lower).v - ring(mm, upper).v) > 0.05;
    if (doubled) rings.push(ring(mm, lower), ring(mm, upper));
    else rings.push(ring(mm, points));
  }
  return rings;
}

describe("the sleeve's map goes one way up the arm (B4473, 2)", () => {
  for (const tier of ["film", "rough"] as const) {
    for (const side of ["right", "left"] as const) {
      it(`${side} ${tier}: from the 19 cm ring to the sleeve's end v changes in one sense; the end ring's own v is level round the arm`, () => {
        const rings = ringsOf(`${side}-hand.${tier}.glb`);
        const spans: { from: number; to: number; sense: number }[] = [];
        for (let i = 0; i + 1 < rings.length; i++) {
          const a = rings[i]!, b = rings[i + 1]!;
          if (a.mm === b.mm) continue; // a doubled ring's two sides: the strip starts again there
          spans.push({ from: a.mm, to: b.mm, sense: Math.sign(Math.round((b.v - a.v) * 1e4)) });
        }
        const first = spans[0]!.sense;
        const against = spans.filter((s) => s.sense !== first);
        const doubled = rings.filter((r, i) => i > 0 && rings[i - 1]!.mm === r.mm).map((r) => r.mm);
        const endRing = rings[rings.length - 1]!;
        console.log(
          `[sleeve-map] ${side} ${tier}: ${rings.length} rings from ${rings[0]!.mm} to ${endRing.mm} mm, ${endRing.points} points on the end's own ring; v ${rings[0]!.v.toFixed(3)} at the first, ${endRing.v.toFixed(3)} at the end; ` +
            `doubled rings at [${doubled.join(", ")}] mm; ${spans.length} spans, ${against.length} against the first's sense` +
            (against.length ? ` (${against[0]!.from} to ${against[against.length - 1]!.to} mm)` : "") +
            `; the end ring's own v varies by ${endRing.round.toFixed(4)} round the arm (bar ${END_ROUND_MOST})`,
        );
        expect(rings.length, "rings read from the 19 cm ring up").toBeGreaterThanOrEqual(5);
        expect(first, "the first span's v changes").not.toBe(0);
        expect(endRing.round, "the end ring's own v round the arm").toBeLessThanOrEqual(END_ROUND_MOST);
        expect(against.length, `spans whose v goes against the first's sense (${against.map((s) => `${s.from}-${s.to}`).join(", ")})`).toBe(0);
      });
    }
  }
});
