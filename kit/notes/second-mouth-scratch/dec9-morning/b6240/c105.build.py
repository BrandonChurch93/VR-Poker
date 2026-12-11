# builds c105's laid copy in /tmp: c104's laid copy plus ONE print (B6240 (2)): px by px at the two rows over the lip's top (y 155 and
# 156 of the box) in the band's columns, the nearest triangle of every draw under his head's mount (the head by its parts, the two
# teeth nodes, any other), with the three channels of the parts' picture, of the picture as lit and of the paint alone at the px.
# No rule, bar, cut or count of the test is touched: one list, one field and one console.log. The test file itself is not opened for
# writing. This build draws nothing. The print reads pictures the test has drawn already; it draws no picture more.
# All of it stands in a try: if it fails it prints that it failed, and no row of the test is touched by it.
src = open('/tmp/l99/c104lay/mp.ts').read()
out = src


def after(text, anchor_start, new_line):
    lines = text.split('\n')
    hits = [k for k, l in enumerate(lines) if l.lstrip().startswith(anchor_start)]
    assert len(hits) == 1, (anchor_start, len(hits))
    lines.insert(hits[0] + 1, new_line)
    return '\n'.join(lines)


def swap(text, old, new):
    assert text.count(old) == 1, (old, text.count(old))
    return text.replace(old, new)


JS = r'''          const topPxScratch: string[] = []; // SCRATCH c105, print lines only, no rule changed
          try {
            const H5 = lamps.length / 4 / WW, E5 = eyeUsed, fl5 = Math.hypot(a.aim[0]! - E5[0]!, a.aim[1]! - E5[1]!, a.aim[2]! - E5[2]!);
            const f5 = [(a.aim[0]! - E5[0]!) / fl5, (a.aim[1]! - E5[1]!) / fl5, (a.aim[2]! - E5[2]!) / fl5];
            const rl5 = Math.hypot(f5[2]!, f5[0]!), r5 = [-f5[2]! / rl5, 0, f5[0]! / rl5];
            const u5 = [r5[1]! * f5[2]! - r5[2]! * f5[1]!, r5[2]! * f5[0]! - r5[0]! * f5[2]!, r5[0]! * f5[1]! - r5[1]! * f5[0]!];
            const t5 = Math.tan((a.fov * Math.PI) / 360), v5 = new T.Vector3(), ya5 = top - 3, yb5 = top - 2, ms5: any[] = [], cs5: any[] = [];
            mount.traverse((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) ms5.push(o); });
            for (const o of ms5) {
              o.updateWorldMatrix(true, false);
              const pos = o.geometry.attributes.position, ix = o.geometry.index, mp: any[] = o.geometry.morphAttributes?.position ?? [], rel = !!o.geometry.morphTargetsRelative, n = pos.count;
              const infl: number[] = new Array(mp.length).fill(0);
              if (o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary as Record<string, number>)) infl[i] = k in a.shapes ? a.shapes[k]! : k.startsWith("eye") ? (o.morphTargetInfluences?.[i] ?? 0) : 0;
              const sx = new Float64Array(n), sy = new Float64Array(n), sz = new Float64Array(n);
              for (let i = 0; i < n; i++) {
                let px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
                for (let k = 0; k < mp.length; k++) { const wk = infl[k] ?? 0; if (!wk) continue; const q = mp[k]; px += wk * (rel ? q.getX(i) : q.getX(i) - pos.getX(i)); py += wk * (rel ? q.getY(i) : q.getY(i) - pos.getY(i)); pz += wk * (rel ? q.getZ(i) : q.getZ(i) - pos.getZ(i)); }
                v5.set(px, py, pz).applyMatrix4(o.matrixWorld);
                const dx = v5.x - E5[0]!, dy = v5.y - E5[1]!, dz = v5.z - E5[2]!, zz = dx * f5[0]! + dy * f5[1]! + dz * f5[2]!;
                sx[i] = (((dx * r5[0]! + dy * r5[1]! + dz * r5[2]!) / zz / (t5 * WW / H5) + 1) / 2) * WW; sy[i] = ((1 - (dx * u5[0]! + dy * u5[1]! + dz * u5[2]!) / zz / t5) / 2) * H5; sz[i] = zz;
              }
              const tn = ix ? ix.count / 3 : n / 3, tri: number[] = [];
              for (let t = 0; t < tn; t++) {
                const i0 = ix ? ix.getX(3 * t) : 3 * t, i1 = ix ? ix.getX(3 * t + 1) : 3 * t + 1, i2 = ix ? ix.getX(3 * t + 2) : 3 * t + 2;
                if (Math.min(sz[i0]!, sz[i1]!, sz[i2]!) <= 0) continue;
                if (Math.max(sx[i0]!, sx[i1]!, sx[i2]!) < bx0 || Math.min(sx[i0]!, sx[i1]!, sx[i2]!) > bx1 + 1 || Math.max(sy[i0]!, sy[i1]!, sy[i2]!) < ya5 || Math.min(sy[i0]!, sy[i1]!, sy[i2]!) > yb5 + 1) continue;
                tri.push(i0, i1, i2);
              }
              const mat5: any = Array.isArray(o.material) ? o.material[0] : o.material;
              const nm = `${String(o.name || "unnamed").replace(/\s+/g, "_")}${o.parent && o.parent !== mount ? "<" + String(o.parent.name || "unnamed").replace(/\s+/g, "_") : ""}`;
              cs5.push({ nm, side: mat5?.side ?? 0, flip: o.matrixWorld.determinant() < 0, skinned: !!o.isSkinnedMesh, sx, sy, sz, prt: o.name === "head" ? o.geometry.attributes._part : undefined, tri, tn });
            }
            topPxScratch.push(`draws under the mount: ${cs5.map((c: any) => `${c.nm} (${c.tn} triangles, ${c.tri.length / 3} over the two rows, side ${c.side}${c.flip ? ", mirrored" : ""}${c.skinned ? ", skinned" : ""})`).join("; ")}; rows y ${ya5} and ${yb5} of the picture, columns x ${bx0} to ${bx1}`);
            for (let yy = ya5; yy <= yb5; yy++) for (let xx = bx0; xx <= bx1; xx++) {
              const i4 = (yy * WW + xx) * 4, qx = xx + 0.5, qy = yy + 0.5, hitsAny: [number, string, string][] = [], hitsDrawn: [number, string, string][] = [];
              for (const c of cs5) for (let k = 0; k < c.tri.length; k += 3) {
                const i0 = c.tri[k], i1 = c.tri[k + 1], i2 = c.tri[k + 2];
                const p0x = c.sx[i0], p0y = c.sy[i0], p1x = c.sx[i1], p1y = c.sy[i1], p2x = c.sx[i2], p2y = c.sy[i2];
                const den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); if (Math.abs(den) < 1e-12) continue;
                const w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den, w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den, w2 = 1 - w0 - w1;
                if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
                const zq = w0 * c.sz[i0] + w1 * c.sz[i1] + w2 * c.sz[i2];
                const front = (((p1x - p0x) * (p2y - p0y) - (p2x - p0x) * (p1y - p0y)) < 0) !== c.flip;
                const key = `${c.nm}${c.prt ? ` ${Math.round(c.prt.getX(i0))}${Math.round(c.prt.getX(i1))}${Math.round(c.prt.getX(i2))}` : ""}`, lab = `${key} ${front ? "front" : "back"} ${(1000 * zq).toFixed(1)}`;
                hitsAny.push([zq, key, lab]);
                if (c.side === 2 || (c.side === 0 ? front : !front)) hitsDrawn.push([zq, key, lab]);
              }
              hitsAny.sort((p, q) => p[0] - q[0]); hitsDrawn.sort((p, q) => p[0] - q[0]);
              const next5 = hitsDrawn.find((h) => h[1] !== hitsDrawn[0]![1]);
              topPxScratch.push(`${xx},${yy}: parts ${partsPic[i4]} ${partsPic[i4 + 1]} ${partsPic[i4 + 2]}; lit ${lamps[i4]} ${lamps[i4 + 1]} ${lamps[i4 + 2]}; paint ${paint[i4]} ${paint[i4 + 1]} ${paint[i4 + 2]}; outline ${Math.round(lum(mask, xx, yy))}; nearest ${hitsAny[0] ? hitsAny[0][2] : "nothing"}; as drawn ${hitsDrawn[0] ? hitsDrawn[0][2] : "nothing"}; next ${next5 ? next5[2] : "nothing"}; hits ${hitsDrawn.length}`);
            }
          } catch (e) { topPxScratch.push(`the print failed: ${String(e)}`); }'''

out = swap(out, "          return { lipRowsScratch, /* SCRATCH c104 */",
           JS + "\n          return { topPxScratch, /* SCRATCH c105 */ lipRowsScratch, /* SCRATCH c104 */")
out = after(out, "console.log(`[mouthpage SCRATCH c104]",
            "      console.log(`[mouthpage SCRATCH c105] ${tier} the two rows over the lip's top in the band's columns, px by px, no bar (x,y of the picture: the three channels of the parts' picture, of the picture as lit, of the paint alone; the outline picture's Lum; the nearest triangle of any draw under the mount, either face: draw, the head's three parts, face, depth in mm; the nearest as the card draws it by the material's side; the next as drawn of another draw or other parts; triangles as drawn over the px): ${((r.teethLip as unknown as { topPxScratch?: string[] }).topPxScratch ?? []).join(' | ')}`); // SCRATCH c105")
import os
os.makedirs('/tmp/l99/c105lay', exist_ok=True)
open('/tmp/l99/c105lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
