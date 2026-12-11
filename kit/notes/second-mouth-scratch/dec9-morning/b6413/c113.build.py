#!/usr/bin/env python3
# c113.build.py -- B6413 (1): the scratch copy for draw c113. ONE thing is added against c112's copy (c112lay/mp.ts) and
# it is named: on the PEAK's still, for every px of the teeth_upper outline (each column's run from its top to its end,
# the rows' own outline), Lum as lit and Lum with the paint alone by the readers' weights (row 7's own), the nearest
# triangle as drawn under the px (the draw's number in a list, its least point), the angle the STORED normal makes
# with straight up at the px (the three points' stored normals turned into the room by the draw's normal matrix and
# laid by the px's weights in the triangle), and an "o" where the px's place stands outside his top lamp's cone.
# A head line lists the draws and whether each holds shape steps of its normals; a last line gives the sums.
# The lines go out through c112's own print (lipTriScratch), each beginning "c113". Print lines only, read by no row.
# No row, no bar, no fit key, no paint, no src line. Writes /tmp/l99/c113lay/mp.ts only.
import os
src = open('/tmp/l99/c112lay/mp.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x)
    return s.replace(x, y)
anchor = "            } catch (e) { lipTriScratch.push(`the print failed: ${String(e)}`); }\n"
new = r'''              try { // SCRATCH c113, print lines only, read by no row
                const top13: any = on12.find((o: any) => String(o.name).endsWith("man-top-donnie"));
                const lp13 = top13 ? wp12(top13) : null, tg13 = top13 && top13.target ? wp12(top13.target) : null;
                const lr13 = (d: Uint8ClampedArray, x: number, y: number): number => { const i = (y * WW + x) * 4; return 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!; };
                const yA13 = Math.min(...cols.map((c) => c.top)), yB13 = Math.max(...cols.map((c) => c.end));
                const tl13 = cull9(cols[0]!.x, cols[cols.length - 1]!.x, yA13, yB13);
                const nm13 = new T.Matrix3();
                const wn13: (Float64Array | null)[] = ms9.map((o: any) => {
                  const na = o.geometry.attributes.normal; if (!na) return null;
                  nm13.getNormalMatrix(o.matrixWorld); const out = new Float64Array(na.count * 3);
                  for (let i = 0; i < na.count; i++) { v9.set(na.getX(i), na.getY(i), na.getZ(i)).applyMatrix3(nm13).normalize(); out[3 * i] = v9.x; out[3 * i + 1] = v9.y; out[3 * i + 2] = v9.z; }
                  return out;
                });
                const hit13 = (xx: number, yy: number): any => {
                  const qx = xx + 0.5, qy = yy + 0.5; let best: any = null;
                  for (let ci = 0; ci < tl13.length; ci++) { const c = tl13[ci]; for (let k = 0; k < c.tri.length; k += 3) {
                    const i0 = c.tri[k], i1 = c.tri[k + 1], i2 = c.tri[k + 2];
                    const p0x = c.sx[i0], p0y = c.sy[i0], p1x = c.sx[i1], p1y = c.sy[i1], p2x = c.sx[i2], p2y = c.sy[i2];
                    const den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); if (Math.abs(den) < 1e-12) continue;
                    const w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den, w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den, w2 = 1 - w0 - w1;
                    if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
                    const zq = w0 * c.sz[i0] + w1 * c.sz[i1] + w2 * c.sz[i2];
                    const front = (((p1x - p0x) * (p2y - p0y) - (p2x - p0x) * (p1y - p0y)) < 0) !== c.flip;
                    if (!(c.side === 2 || (c.side === 0 ? front : !front))) continue;
                    if (!best || zq < best.zq) best = { c, ci, i0, i1, i2, w0, w1, w2, zq };
                  } }
                  return best;
                };
                lipTriScratch.push(`c113 the teeth's px, head line: draws by number: ${tl13.map((c: any, k: number) => `${k} ${c.nm} (shape steps of its normals: ${ms9[k].geometry.morphAttributes?.normal?.length ?? 0}, stored normals: ${wn13[k] ? "yes" : "no"})`).join("; ")}; his top lamp ${top13 ? "found" : "not found"}; each px: box x,picture y:Lum as lit,Lum with the paint alone (both by the readers' weights 0.299 0.587 0.114),the draw's number,least point,the stored normal's angle with straight up at the px (o after it: the px's place stands outside his top lamp's cone; - : nothing drawn by the sums)`);
                let n13 = 0, sL13 = 0, sP13 = 0, sLp13 = 0, sPp13 = 0, o13 = 0, part13: string[] = []; const by13 = new Map<string, number>();
                for (let k = 0; k < cols.length; k++) {
                  const c = cols[k]!;
                  for (let y = c.top; y <= c.end; y++) {
                    const h = hit13(c.x, y), Ll = lr13(lamps, c.x, y), Lp = lr13(paint, c.x, y);
                    n13++; sL13 += Ll; sP13 += Lp; sLp13 += lum(lamps, c.x, y); sPp13 += lum(paint, c.x, y);
                    if (!h) { part13.push(`${c.x - x0},${y}:${Ll.toFixed(1)},${Lp.toFixed(1)},-`); by13.set("nothing", (by13.get("nothing") ?? 0) + 1); continue; }
                    by13.set(h.c.nm, (by13.get(h.c.nm) ?? 0) + 1);
                    const N = wn13[h.ci]; let up = "?";
                    if (N) { const ny = h.w0 * N[3 * h.i0 + 1]! + h.w1 * N[3 * h.i1 + 1]! + h.w2 * N[3 * h.i2 + 1]!, nx = h.w0 * N[3 * h.i0]! + h.w1 * N[3 * h.i1]! + h.w2 * N[3 * h.i2]!, nz = h.w0 * N[3 * h.i0 + 2]! + h.w1 * N[3 * h.i1 + 2]! + h.w2 * N[3 * h.i2 + 2]!, ln = Math.hypot(nx, ny, nz); if (ln > 1e-12) up = (Math.acos(Math.max(-1, Math.min(1, ny / ln))) * 180 / Math.PI).toFixed(1); }
                    let out = "";
                    if (lp13 && tg13) { const A = w12(h.c, h.i0), B = w12(h.c, h.i1), C = w12(h.c, h.i2), G = [h.w0 * A[0]! + h.w1 * B[0]! + h.w2 * C[0]!, h.w0 * A[1]! + h.w1 * B[1]! + h.w2 * C[1]!, h.w0 * A[2]! + h.w1 * B[2]! + h.w2 * C[2]!]; if (+deg12([G[0]! - lp13[0]!, G[1]! - lp13[1]!, G[2]! - lp13[2]!], [tg13[0]! - lp13[0]!, tg13[1]! - lp13[1]!, tg13[2]! - lp13[2]!]) > top13.angle * 180 / Math.PI) { out = "o"; o13++; } }
                    part13.push(`${c.x - x0},${y}:${Ll.toFixed(1)},${Lp.toFixed(1)},${h.ci},${Math.min(h.i0, h.i1, h.i2)},${up}${out}`);
                  }
                  if ((k + 1) % 12 === 0 || k === cols.length - 1) { lipTriScratch.push(`c113 px: ${part13.join(" ")}`); part13 = []; }
                }
                lipTriScratch.push(`c113 the sum: ${n13} px in ${cols.length} columns; mean Lum as lit ${(sL13 / n13).toFixed(2)} and with the paint alone ${(sP13 / n13).toFixed(2)} by the readers' weights; ${(sLp13 / n13).toFixed(2)} and ${(sPp13 / n13).toFixed(2)} by the page's weights; px by draw: ${[...by13.entries()].map(([q, v]) => `${q} ${v}`).join(", ")}; px outside his top lamp's cone: ${o13}`);
              } catch (e) { lipTriScratch.push(`c113 the print failed: ${String(e)}`); }
'''
out = swap(src, anchor, new + anchor)
os.makedirs('/tmp/l99/c113lay', exist_ok=True)
open('/tmp/l99/c113lay/mp.ts', 'w').write(out)
print('written /tmp/l99/c113lay/mp.ts: %d letters against c112\'s %d; lines added %d' % (len(out), len(src), new.count('\n')))
