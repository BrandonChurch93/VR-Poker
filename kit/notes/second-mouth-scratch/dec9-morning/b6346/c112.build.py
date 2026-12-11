#!/usr/bin/env python3
# c112.build.py -- B6346 (2): the scratch copy for draw c112. ONE thing is added against c111's copy (c111lay/mp.ts) and
# it is named: on the PEAK's still (the page's own, laugh's peak), for every column of the outline, the 3 px right over
# the outline's top: Lum as lit, Lum with the paint alone, the nearest triangle as drawn under the px (its draw, the
# head's three part marks and their name, front or back, mm from the eye, its least point, its middle in mm), the angle
# its flat normal (turned to the eye) makes with straight up, with the way to the eye and with the way to each lit lamp
# (for a sky lamp: with the lamp's own up), and for a cone lamp whether the triangle's middle stands outside the cone.
# A head line lists the lit lamps (kind, strength, colour, place, aim, cone, shadow). The print uses c109's own sums
# (cs9, cull9, the sums of hit9). Print lines only, read by no row. No row, no bar, no fit key, no paint, no src line.
# Writes /tmp/l99/c112lay/mp.ts only.
import os
src = open('/tmp/l99/c111lay/mp.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x)
    return s.replace(x, y)
new = r'''            try { // SCRATCH c112, print lines only, read by no row
              const w12 = (c: any, i: number): number[] => { const zz = c.sz[i], ar = (c.sx[i] / WW * 2 - 1) * (t9 * WW / H9) * zz, au = (1 - 2 * c.sy[i] / H9) * t9 * zz; return [E9[0]! + r9[0]! * ar + u9[0]! * au + f9[0]! * zz, E9[1]! + r9[1]! * ar + u9[1]! * au + f9[1]! * zz, E9[2]! + r9[2]! * ar + u9[2]! * au + f9[2]! * zz]; };
              const deg12 = (p: number[], q: number[]): string => { const lp = Math.hypot(p[0]!, p[1]!, p[2]!), lq = Math.hypot(q[0]!, q[1]!, q[2]!); return lp < 1e-12 || lq < 1e-12 ? "?" : (Math.acos(Math.max(-1, Math.min(1, (p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!) / lp / lq))) * 180 / Math.PI).toFixed(0); };
              const wp12 = (o: any): number[] => { o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; };
              let root12: any = mount; while (root12.parent) root12 = root12.parent;
              const lg12: any[] = []; root12.traverse((o: any) => { if (o.isLight) lg12.push(o); });
              const on12 = lg12.filter((o: any) => o.intensity > 0 && o.visible !== false);
              const mm12 = (v: number[]): string => v.map((q) => (1000 * q).toFixed(0)).join(" ");
              lipTriScratch.push(`lamps: under the root (${root12.isScene ? "a scene" : String(root12.type)}) ${lg12.length} lamps, ${on12.length} with a strength over 0: ${on12.map((o: any, k: number) => `L${k} ${o.type}${o.name ? " " + o.name : ""}, strength ${(+o.intensity).toFixed(3)}, colour ${o.color?.getHexString?.() ?? "?"}, at ${mm12(wp12(o))} mm${o.target ? `, aimed at ${mm12(wp12(o.target))} mm` : ""}${o.isSpotLight ? `, cone ${(o.angle * 180 / Math.PI).toFixed(1)} degrees, softness ${(+o.penumbra).toFixed(2)}, reach ${(+o.distance).toFixed(2)} m, decay ${o.decay}` : ""}${o.isPointLight ? `, reach ${(+o.distance).toFixed(2)} m, decay ${o.decay}` : ""}${o.isHemisphereLight ? `, ground ${o.groundColor?.getHexString?.() ?? "?"}` : ""}${o.castShadow ? ", casts shadow" : ""}`).join("; ")}; the root's surround map: ${root12.environment ? "set" : "none"}; the eye at ${mm12(E9 as number[])} mm`);
              const hit12 = (xx: number, yy: number, tl: any[]): any => {
                const qx = xx + 0.5, qy = yy + 0.5; let best: any = null;
                for (const c of tl) for (let k = 0; k < c.tri.length; k += 3) {
                  const i0 = c.tri[k], i1 = c.tri[k + 1], i2 = c.tri[k + 2];
                  const p0x = c.sx[i0], p0y = c.sy[i0], p1x = c.sx[i1], p1y = c.sy[i1], p2x = c.sx[i2], p2y = c.sy[i2];
                  const den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); if (Math.abs(den) < 1e-12) continue;
                  const w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den, w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den, w2 = 1 - w0 - w1;
                  if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
                  const zq = w0 * c.sz[i0] + w1 * c.sz[i1] + w2 * c.sz[i2];
                  const front = (((p1x - p0x) * (p2y - p0y) - (p2x - p0x) * (p1y - p0y)) < 0) !== c.flip;
                  if (!(c.side === 2 || (c.side === 0 ? front : !front))) continue;
                  if (!best || zq < best.zq) best = { c, i0, i1, i2, zq, front };
                }
                return best;
              };
              const PN12 = ["skin", "mark 1", "mark 2", "tongue", "gums", "hollow"];
              const yA12 = Math.min(...cols.map((c) => c.top)) - 3, yB12 = Math.max(...cols.map((c) => c.top)) - 1;
              const tl12 = cull9(cols[0]!.x, cols[cols.length - 1]!.x, yA12, yB12);
              lipTriScratch.push(`the print: ${cols.length} columns, box x ${cols[0]!.x - x0} to ${cols[cols.length - 1]!.x - x0}, picture y ${yA12} to ${yB12}; each px: box x, picture y: Lum as lit, Lum with the paint alone; the draw, the part, front or back, least point, mm from the eye, the triangle's middle in mm; the flat normal's angle with straight up, with the way to the eye, and with the way to each lit lamp in the head line's order (o: the middle stands outside that lamp's cone)`);
              let part12: string[] = [];
              for (let k = 0; k < cols.length; k++) {
                const c = cols[k]!;
                for (let y = c.top - 1; y >= c.top - 3; y--) {
                  const h = hit12(c.x, y, tl12), Ll = lum(lamps, c.x, y), Lp = lum(paint, c.x, y);
                  if (!h) { part12.push(`${c.x - x0},${y}: lit ${Ll.toFixed(1)}, paint ${Lp.toFixed(1)}; nothing drawn by the sums`); continue; }
                  const A = w12(h.c, h.i0), B = w12(h.c, h.i1), C = w12(h.c, h.i2), G = [(A[0]! + B[0]! + C[0]!) / 3, (A[1]! + B[1]! + C[1]!) / 3, (A[2]! + B[2]! + C[2]!) / 3];
                  const e1 = [B[0]! - A[0]!, B[1]! - A[1]!, B[2]! - A[2]!], e2 = [C[0]! - A[0]!, C[1]! - A[1]!, C[2]! - A[2]!];
                  let n = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
                  const toEye = [E9[0]! - G[0]!, E9[1]! - G[1]!, E9[2]! - G[2]!];
                  if (n[0]! * toEye[0]! + n[1]! * toEye[1]! + n[2]! * toEye[2]! < 0) n = [-n[0]!, -n[1]!, -n[2]!];
                  const marks = h.c.prt ? [h.c.prt.getX(h.i0), h.c.prt.getX(h.i1), h.c.prt.getX(h.i2)].map((q: number) => Math.round(q)) : null;
                  const part = marks ? (marks[0] === marks[1] && marks[1] === marks[2] ? (PN12[marks[0]] ?? `mark ${marks[0]}`) : `mixed ${marks.join("")}`) : "its own draw";
                  const angs = on12.map((o: any) => {
                    if (o.isHemisphereLight || o.isAmbientLight) return deg12(n, [0, 1, 0]) + "s";
                    const lp = wp12(o), way = [lp[0]! - G[0]!, lp[1]! - G[1]!, lp[2]! - G[2]!];
                    let out = "";
                    if (o.isSpotLight && o.target) { const tg = wp12(o.target); out = +deg12([G[0]! - lp[0]!, G[1]! - lp[1]!, G[2]! - lp[2]!], [tg[0]! - lp[0]!, tg[1]! - lp[1]!, tg[2]! - lp[2]!]) > o.angle * 180 / Math.PI ? "o" : ""; }
                    return deg12(n, way) + out;
                  });
                  part12.push(`${c.x - x0},${y}: lit ${Ll.toFixed(1)}, paint ${Lp.toFixed(1)}; ${h.c.nm}, ${part}, ${h.front ? "front" : "back"}, point ${Math.min(h.i0, h.i1, h.i2)}, ${(1000 * h.zq).toFixed(1)} mm, at ${mm12(G)}; up ${deg12(n, [0, 1, 0])}, eye ${deg12(n, toEye)}, lamps ${angs.join(" ")}`);
                }
                if ((k + 1) % 22 === 0 || k === cols.length - 1) { lipTriScratch.push(`px: ${part12.join(" | ")}`); part12 = []; }
              }
            } catch (e) { lipTriScratch.push(`the print failed: ${String(e)}`); }
'''
out = src
a1 = "          const gapTriScratch: string[] = []; // SCRATCH c109, print lines only, read by no row\n"
out = swap(out, a1, a1 + "          const lipTriScratch: string[] = []; // SCRATCH c112, print lines only, read by no row\n")
a2 = "          } catch (e) { gapTriScratch.push(`the print failed: ${String(e)}`); }\n"
out = swap(out, a2, new + a2)
a3 = "          return { gapTriScratch, /* SCRATCH c109 */ gapPartsScratch,"
out = swap(out, a3, "          return { lipTriScratch, /* SCRATCH c112 */ gapTriScratch, /* SCRATCH c109 */ gapPartsScratch,")
log = "      console.log(`[mouthpage SCRATCH c109] ${tier} row 13's gaps by the nearest triangle as drawn"
assert out.count(log) == 1
i = out.index(log)
add = "      for (const s12 of ((c as unknown as { lipTriScratch?: string[] }).lipTriScratch ?? [])) console.log(`[mouthpage SCRATCH c112] ${tier} the 3 px right over the outline's top in every column, by the nearest triangle as drawn, no bar: ${s12}`); // SCRATCH c112\n"
out = out[:i] + add + out[i:]
os.makedirs('/tmp/l99/c112lay', exist_ok=True)
open('/tmp/l99/c112lay/mp.ts', 'w').write(out)
print('written', len(out))
