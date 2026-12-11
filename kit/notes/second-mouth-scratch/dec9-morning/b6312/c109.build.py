# builds c109's laid copy in /tmp (B6312 (2), the lead's word, 9:27 AM MT Dec 11): c108's laid copy with side prints
# added and nothing else. Prints, not a mend: read by no row, each in a try of its own. No rule, bar, cut or word of a row
# is changed. No fit key, no paint, nothing made. The test file itself is not opened for writing. This build draws nothing.
#  (a) for film row 13: the nearest triangle AS DRAWN (by the material's side) under each dark px of both gaps, by draw and
#      by the head's three part marks, with its least point index; px by px for the dark px the parts' picture names skin
#      or lower teeth; and for the px from the right gap's dark end out to 33 px from the row's end column.
#  (b) for each row of px of both gaps: the last dark px and the first lit px beyond it, each by its triangle as drawn.
#  (c) the c103 print's cut list 127, 194 becomes 127, 130, 132, 134, 194 (the outline's flat white picture, column by
#      column, read at rest by c109rows.py for rows 2, 4, 10, 11); and, for row 13 and row 12, which read the picture as lit
#      and no outline, the row as lit found at lit cuts of 100 (the row's own, a check), 102, 104 and 106.
# The projection and the triangle test are c105's own lines, copied.
src = open('/tmp/l99/c108lay/mp.ts').read()
out = src


def after(text, anchor_start, new_line):
    lines = text.split('\n')
    hits = [k for k, l in enumerate(lines) if l.lstrip().startswith(anchor_start)]
    assert len(hits) == 1, (anchor_start, len(hits))
    lines.insert(hits[0] + 1, new_line)
    return '\n'.join(lines)


def swap(text, old, new, times=1):
    assert text.count(old) == times, (old, text.count(old))
    return text.replace(old, new)


G = r'''          const gapTriScratch: string[] = []; // SCRATCH c109, print lines only, read by no row
          try {
            const NM9 = ["none", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"];
            const cd9 = (i: number): number => (partsPic[i]! >= 201 ? 4 : 0) + (partsPic[i + 1]! >= 128 ? 2 : 0) + (partsPic[i + 2]! >= 128 ? 1 : 0);
            const H9 = lamps.length / 4 / WW, E9 = eyeUsed, fl9 = Math.hypot(a.aim[0]! - E9[0]!, a.aim[1]! - E9[1]!, a.aim[2]! - E9[2]!);
            const f9 = [(a.aim[0]! - E9[0]!) / fl9, (a.aim[1]! - E9[1]!) / fl9, (a.aim[2]! - E9[2]!) / fl9];
            const rl9 = Math.hypot(f9[2]!, f9[0]!), r9 = [-f9[2]! / rl9, 0, f9[0]! / rl9];
            const u9 = [r9[1]! * f9[2]! - r9[2]! * f9[1]!, r9[2]! * f9[0]! - r9[0]! * f9[2]!, r9[0]! * f9[1]! - r9[1]! * f9[0]!];
            const t9 = Math.tan((a.fov * Math.PI) / 360), v9 = new T.Vector3(), ms9: any[] = [], cs9: any[] = [];
            mount.traverse((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) ms9.push(o); });
            for (const o of ms9) {
              o.updateWorldMatrix(true, false);
              const pos = o.geometry.attributes.position, ix = o.geometry.index, mp: any[] = o.geometry.morphAttributes?.position ?? [], rel = !!o.geometry.morphTargetsRelative, n = pos.count;
              const infl: number[] = new Array(mp.length).fill(0);
              if (o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary as Record<string, number>)) infl[i] = k in a.shapes ? a.shapes[k]! : k.startsWith("eye") ? (o.morphTargetInfluences?.[i] ?? 0) : 0;
              const sx = new Float64Array(n), sy = new Float64Array(n), sz = new Float64Array(n);
              for (let i = 0; i < n; i++) {
                let px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
                for (let k = 0; k < mp.length; k++) { const wk = infl[k] ?? 0; if (!wk) continue; const q = mp[k]; px += wk * (rel ? q.getX(i) : q.getX(i) - pos.getX(i)); py += wk * (rel ? q.getY(i) : q.getY(i) - pos.getY(i)); pz += wk * (rel ? q.getZ(i) : q.getZ(i) - pos.getZ(i)); }
                v9.set(px, py, pz).applyMatrix4(o.matrixWorld);
                const dx = v9.x - E9[0]!, dy = v9.y - E9[1]!, dz = v9.z - E9[2]!, zz = dx * f9[0]! + dy * f9[1]! + dz * f9[2]!;
                sx[i] = (((dx * r9[0]! + dy * r9[1]! + dz * r9[2]!) / zz / (t9 * WW / H9) + 1) / 2) * WW; sy[i] = ((1 - (dx * u9[0]! + dy * u9[1]! + dz * u9[2]!) / zz / t9) / 2) * H9; sz[i] = zz;
              }
              const mat9: any = Array.isArray(o.material) ? o.material[0] : o.material;
              const nm = `${String(o.name || "unnamed").replace(/\s+/g, "_")}${o.parent && o.parent !== mount ? "<" + String(o.parent.name || "unnamed").replace(/\s+/g, "_") : ""}`;
              cs9.push({ nm, side: mat9?.side ?? 0, flip: o.matrixWorld.determinant() < 0, sx, sy, sz, prt: o.name === "head" ? o.geometry.attributes._part : undefined, ix, tn: ix ? ix.count / 3 : n / 3, n });
            }
            gapTriScratch.push(`draws under the mount: ${cs9.map((c: any) => `${c.nm} (${c.tn} triangles, ${c.n} points, side ${c.side}${c.flip ? ", mirrored" : ""})`).join("; ")}`);
            const cull9 = (xa: number, xb: number, ya: number, yb: number): any[] => cs9.map((c: any) => {
              const tri: number[] = [];
              for (let t = 0; t < c.tn; t++) {
                const i0 = c.ix ? c.ix.getX(3 * t) : 3 * t, i1 = c.ix ? c.ix.getX(3 * t + 1) : 3 * t + 1, i2 = c.ix ? c.ix.getX(3 * t + 2) : 3 * t + 2;
                if (Math.min(c.sz[i0], c.sz[i1], c.sz[i2]) <= 0) continue;
                if (Math.max(c.sx[i0], c.sx[i1], c.sx[i2]) < xa || Math.min(c.sx[i0], c.sx[i1], c.sx[i2]) > xb + 1 || Math.max(c.sy[i0], c.sy[i1], c.sy[i2]) < ya || Math.min(c.sy[i0], c.sy[i1], c.sy[i2]) > yb + 1) continue;
                tri.push(i0, i1, i2);
              }
              return { nm: c.nm, side: c.side, flip: c.flip, sx: c.sx, sy: c.sy, sz: c.sz, prt: c.prt, tri };
            });
            const hit9 = (xx: number, yy: number, tl: any[]): { key: string; lab: string; next: string } => {
              const qx = xx + 0.5, qy = yy + 0.5, hd: [number, string, string][] = [];
              for (const c of tl) for (let k = 0; k < c.tri.length; k += 3) {
                const i0 = c.tri[k], i1 = c.tri[k + 1], i2 = c.tri[k + 2];
                const p0x = c.sx[i0], p0y = c.sy[i0], p1x = c.sx[i1], p1y = c.sy[i1], p2x = c.sx[i2], p2y = c.sy[i2];
                const den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); if (Math.abs(den) < 1e-12) continue;
                const w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den, w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den, w2 = 1 - w0 - w1;
                if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
                const zq = w0 * c.sz[i0] + w1 * c.sz[i1] + w2 * c.sz[i2];
                const front = (((p1x - p0x) * (p2y - p0y) - (p2x - p0x) * (p1y - p0y)) < 0) !== c.flip;
                if (!(c.side === 2 || (c.side === 0 ? front : !front))) continue;
                const key = `${c.nm}${c.prt ? ` ${Math.round(c.prt.getX(i0))}${Math.round(c.prt.getX(i1))}${Math.round(c.prt.getX(i2))}` : ""} ${front ? "front" : "back"}`;
                hd.push([zq, key, `${key} ${(1000 * zq).toFixed(1)} mm, point ${Math.min(i0, i1, i2)}`]);
              }
              hd.sort((p, q) => p[0] - q[0]);
              const nx = hd.find((h) => h[1] !== hd[0]![1]);
              return { key: hd[0] ? hd[0][1] : "nothing", lab: hd[0] ? hd[0][2] : "nothing", next: nx ? nx[2] : "nothing" };
            };
            const tot9 = (m: Map<string, number[]>, h: { key: string; lab: string }): void => { const pt = +(h.lab.split("point ")[1] ?? -1), g = m.get(h.key) ?? [0, 1e9, -1]; g[0]!++; g[1] = Math.min(g[1]!, pt); g[2] = Math.max(g[2]!, pt); m.set(h.key, g); };
            const say9 = (m: Map<string, number[]>): string => [...m.entries()].sort((p, q) => q[1][0]! - p[1][0]!).map(([k, g]) => `${k}: ${g[0]} px (points ${g[1]} to ${g[2]})`).join(", ") || "none";
            for (const [nm, xe, d] of [["the picture's left", rf, -1], ["the picture's right", rl, 1]] as [string, number, number][]) {
              let ya = -1, yb = -1;
              for (let y = y0; y < y1; y++) if (inRow[(y - y0) * bw + (xe - x0)]) { if (ya < 0) ya = y; yb = y; }
              const yA = Math.max(y0, ya - 1), yB = Math.min(y1 - 1, yb + 1);
              const tl = cull9(Math.min(xe, xe + d * 60), Math.max(xe, xe + d * 60), yA, yB);
              const darkBy = new Map<string, number[]>(), farBy = new Map<string, number[]>(), named: string[] = [], edge: string[] = [], farRows: string[] = [];
              for (let y = yA; y <= yB; y++) {
                let x = xe + d, skip = 0;
                while (x >= x0 && x < x1 && lum(lamps, x, y) >= a.dark && skip < a.cornerSkip) { x += d; skip++; }
                if (x < x0 || x >= x1 || lum(lamps, x, y) >= a.dark) { edge.push(`y ${y - y0}: no dark px`); continue; }
                const from = x; while (x >= x0 && x < x1 && lum(lamps, x, y) < a.dark) x += d;
                const last = x - d;
                for (let xx = from; d > 0 ? xx <= last : xx >= last; xx += d) {
                  const h = hit9(xx, y, tl), q = cd9((y * WW + xx) * 4); tot9(darkBy, h);
                  if (q === 7 || q === 3) named.push(`${xx - x0},${y - y0} (${NM9[q]}, Lum ${lum(lamps, xx, y).toFixed(0)}): as drawn ${h.lab}; next ${h.next}`);
                }
                const hl = hit9(last, y, tl);
                if (x >= x0 && x < x1) { const hf = hit9(x, y, tl); edge.push(`y ${y - y0}: the last dark px x ${last - x0} as drawn ${hl.lab}; the first lit px x ${x - x0} (${NM9[cd9((y * WW + x) * 4)]}, Lum ${lum(lamps, x, y).toFixed(0)}) as drawn ${hf.lab}; next ${hf.next}`); }
                else edge.push(`y ${y - y0}: the dark runs to the box's side`);
                if (d > 0) {
                  const o9: string[] = []; let k = "", s = last + d, prev = last + d;
                  for (let xx = last + d; xx <= xe + 33 && xx < x1; xx++) { const h = hit9(xx, y, tl); tot9(farBy, h); if (h.key !== k) { if (k) o9.push(`${k} x ${s - x0} to ${prev - x0}`); k = h.key; s = xx; } prev = xx; }
                  if (k) o9.push(`${k} x ${s - x0} to ${prev - x0}`);
                  farRows.push(`y ${y - y0}: ${o9.join(", ")}`);
                }
              }
              gapTriScratch.push(`${nm}: the dark px as drawn: ${say9(darkBy)} | ${nm}, the dark px named skin or lower teeth by the parts' picture, px by px: ${named.join("; ") || "none"} | ${nm}, the edge of the dark at the corner side, row of px by row: ${edge.join("; ")}${d > 0 ? ` | ${nm}, beyond the dark to x ${xe + 33 - x0}, as drawn: ${say9(farBy)} | ${nm}, beyond the dark, row by row: ${farRows.join("; ")}` : ""}`);
            }
            for (const cl of [100, 102, 104, 106]) {
              const like = (x: number, y: number): boolean => { const i = (y * WW + x) * 4; return lum(lamps, x, y) > cl && lamps[i + 1]! > a.cornerGreen * lamps[i]!; };
              const mc9 = cols[cols.length >> 1]!, sx9 = mc9.x, sy9 = (mc9.top + mc9.end) >> 1;
              if (!like(sx9, sy9)) { gapTriScratch.push(`the row at a lit cut of ${cl}: the seed px is not of the row`); continue; }
              const in9 = new Uint8Array(bw * bh), st9: number[] = [sx9, sy9]; in9[(sy9 - y0) * bw + (sx9 - x0)] = 1; let n9 = 0, a9 = sx9, b9 = sx9;
              while (st9.length) {
                const y = st9.pop()!, x = st9.pop()!; n9++; a9 = Math.min(a9, x); b9 = Math.max(b9, x);
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
                  const nx = x + dx, ny = y + dy;
                  if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || in9[(ny - y0) * bw + (nx - x0)] || !like(nx, ny)) continue;
                  in9[(ny - y0) * bw + (nx - x0)] = 1; st9.push(nx, ny);
                }
              }
              const gap9 = (xe: number, d: number): number => {
                let ya = -1, yb = -1;
                for (let y = y0; y < y1; y++) if (in9[(y - y0) * bw + (xe - x0)]) { if (ya < 0) ya = y; yb = y; }
                const gs: number[] = [];
                for (let y = Math.max(y0, ya - 1); y <= Math.min(y1 - 1, yb + 1); y++) {
                  let x = xe + d, skip = 0;
                  while (x >= x0 && x < x1 && lum(lamps, x, y) >= a.dark && skip < a.cornerSkip) { x += d; skip++; }
                  if (x < x0 || x >= x1 || lum(lamps, x, y) >= a.dark) { gs.push(0); continue; }
                  while (x >= x0 && x < x1 && lum(lamps, x, y) < a.dark) x += d;
                  gs.push(Math.abs(x - xe) - 1);
                }
                gs.sort((p, q) => p - q);
                return gs.length ? (gs[(gs.length - 1) >> 1]! + gs[gs.length >> 1]!) / 2 : 0;
              };
              const tall9: number[] = [];
              for (let x = a9; x <= b9; x++) { let n = 0; for (let y = y0; y < y1; y++) n += in9[(y - y0) * bw + (x - x0)]!; tall9.push(n); }
              const tk9 = Math.max(1, Math.round(tall9.length * 0.1)), ta9 = (tall9.length - tk9) >> 1, mean9 = (v: number[]): number => v.reduce((p, q) => p + q, 0) / Math.max(1, v.length);
              gapTriScratch.push(`the row at a lit cut of ${cl}: x ${a9 - x0} to ${b9 - x0}, ${b9 - a9 + 1} px wide, ${n9} px; the dark gaps ${gap9(a9, -1)} and ${gap9(b9, 1)} px; tenths of ${tk9} columns: left ${mean9(tall9.slice(0, tk9)).toFixed(1)}, right ${mean9(tall9.slice(tall9.length - tk9)).toFixed(1)}, middle ${mean9(tall9.slice(ta9, ta9 + tk9)).toFixed(1)}`);
            }
          } catch (e) { gapTriScratch.push(`the print failed: ${String(e)}`); }'''
lines = out.split('\n')
hits = [k for k, l in enumerate(lines) if l.lstrip().startswith("return { gapPartsScratch, /* SCRATCH c108 */ gapPxScratch,")]
assert len(hits) == 1, len(hits)
lines.insert(hits[0], G)
out = '\n'.join(lines)
out = swap(out, "          return { gapPartsScratch, /* SCRATCH c108 */ gapPxScratch,", "          return { gapTriScratch, /* SCRATCH c109 */ gapPartsScratch, /* SCRATCH c108 */ gapPxScratch,")
out = after(out, "console.log(`[mouthpage SCRATCH c108]",
            "      console.log(`[mouthpage SCRATCH c109] ${tier} row 13's gaps by the nearest triangle as drawn, and the row at lit cuts, no bar (box x and y): ${((c as unknown as { gapTriScratch?: string[] }).gapTriScratch ?? []).join(' | ')}`); // SCRATCH c109")
out = swap(out, "for (const cut of [127, 194]) {", "for (const cut of [127, 130, 132, 134, 194]) {")
out = swap(out, "the outline at two cuts of the flat white picture, no bar", "the outline at the cuts of 127, 130, 132, 134 and 194 of the flat white picture, no bar")

import os
os.makedirs('/tmp/l99/c109lay', exist_ok=True)
open('/tmp/l99/c109lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
