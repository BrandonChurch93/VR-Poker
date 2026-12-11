# builds c104's laid copy in /tmp: c103's laid copy (the page's file at bcbbbe7c with c99's, c102's and c103's print lines) plus ONE
# print: the lip's rows y by y in the band's columns (B6216 (3)). No rule, bar, cut or count of the test is touched: one list, one
# field and one console.log. The test file itself is not opened for writing. This build draws nothing.
# The print reads the pictures the test has drawn already (as lit, the paint alone, the parts' picture); it draws no picture more.
# Beside each row it reckons, for each px the parts' picture calls skin, the light file's "open" at the rest place of the nearest skin
# triangle of the head's draw that covers the px (the test's own way of standing a point on the picture, its lines 1028 to 1039, with
# the peak's shapes). The numbers of the mouth box are typed from src/world/lights.ts at bcbbbe7c, line 168; that file is not touched.
# All of it stands in a try: if it fails it prints that it failed, and no row of the test is touched by it.
src = open('/tmp/l99/c103lay/mp.ts').read()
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


JS = r'''          const lipRowsScratch: string[] = []; // SCRATCH c104, print lines only, no rule changed
          try {
            const hdS: any = mount.getObjectByName("head"); hdS.updateWorldMatrix(true, false);
            const posS = hdS.geometry.attributes.position, prtS = hdS.geometry.attributes._part, ixS = hdS.geometry.index, mpS: any[] = hdS.geometry.morphAttributes?.position ?? [], relS = !!hdS.geometry.morphTargetsRelative;
            const inflS: number[] = new Array(mpS.length).fill(0);
            for (const [k, i] of Object.entries(hdS.morphTargetDictionary as Record<string, number>)) inflS[i] = k in a.shapes ? a.shapes[k]! : k.startsWith("eye") ? (hdS.morphTargetInfluences[i] ?? 0) : 0;
            const HS = lamps.length / 4 / WW, ES = eyeUsed, flS = Math.hypot(a.aim[0]! - ES[0]!, a.aim[1]! - ES[1]!, a.aim[2]! - ES[2]!);
            const fS = [(a.aim[0]! - ES[0]!) / flS, (a.aim[1]! - ES[1]!) / flS, (a.aim[2]! - ES[2]!) / flS];
            const rlS = Math.hypot(fS[2]!, fS[0]!), rS = [-fS[2]! / rlS, 0, fS[0]! / rlS];
            const uS = [rS[1]! * fS[2]! - rS[2]! * fS[1]!, rS[2]! * fS[0]! - rS[0]! * fS[2]!, rS[0]! * fS[1]! - rS[1]! * fS[0]!];
            const tS = Math.tan((a.fov * Math.PI) / 360), nS = posS.count, sxS = new Float64Array(nS), syS = new Float64Array(nS), szS = new Float64Array(nS), vS = new T.Vector3();
            for (let i = 0; i < nS; i++) {
              let px = posS.getX(i), py = posS.getY(i), pz = posS.getZ(i);
              for (let k = 0; k < mpS.length; k++) { const wk = inflS[k] ?? 0; if (!wk) continue; const q = mpS[k]; px += wk * (relS ? q.getX(i) : q.getX(i) - posS.getX(i)); py += wk * (relS ? q.getY(i) : q.getY(i) - posS.getY(i)); pz += wk * (relS ? q.getZ(i) : q.getZ(i) - posS.getZ(i)); }
              vS.set(px, py, pz).applyMatrix4(hdS.matrixWorld);
              const dxS = vS.x - ES[0]!, dyS = vS.y - ES[1]!, dzS = vS.z - ES[2]!, zzS = dxS * fS[0]! + dyS * fS[1]! + dzS * fS[2]!;
              sxS[i] = (((dxS * rS[0]! + dyS * rS[1]! + dzS * rS[2]!) / zzS / (tS * WW / HS) + 1) / 2) * WW; syS[i] = ((1 - (dxS * uS[0]! + dyS * uS[1]! + dzS * uS[2]!) / zzS / tS) / 2) * HS; szS[i] = zzS;
            }
            const rowA = top - 3, rowB = Math.min(y1 - 1, crease + 6), candS: number[] = [], triS = ixS ? ixS.count / 3 : nS / 3;
            const viS = (t: number, c: number): number => (ixS ? ixS.getX(3 * t + c) : 3 * t + c);
            for (let t = 0; t < triS; t++) {
              const i0 = viS(t, 0), i1 = viS(t, 1), i2 = viS(t, 2);
              if (Math.round(prtS.getX(i0)) !== 0 || Math.round(prtS.getX(i1)) !== 0 || Math.round(prtS.getX(i2)) !== 0) continue;
              if (Math.max(sxS[i0]!, sxS[i1]!, sxS[i2]!) < bx0 || Math.min(sxS[i0]!, sxS[i1]!, sxS[i2]!) > bx1 + 1 || Math.max(syS[i0]!, syS[i1]!, syS[i2]!) < rowA || Math.min(syS[i0]!, syS[i1]!, syS[i2]!) > rowB + 1) continue;
              candS.push(i0, i1, i2);
            }
            const sstS = (e0: number, e1: number, v: number): number => { const q = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return q * q * (3 - 2 * q); };
            lipRowsScratch.push(`points ${nS}, shapes ${mpS.length}, skin triangles over the rows ${candS.length / 3}, rows y ${rowA} to ${rowB} of the picture, columns x ${bx0} to ${bx1}, the lip's top y ${top}, the crease y ${crease}`);
            for (let yy = rowA; yy <= rowB; yy++) {
              let n7 = 0, found = 0, oSum = 0, oMin = 2, shutS = 0, partS = 0, wholeS = 0, lS = 0, lRS = 0, pS = 0, ySum = 0, zSum = 0;
              for (let xx = bx0; xx <= bx1; xx++) {
                const iS = (yy * WW + xx) * 4; lS += lum(lamps, xx, yy); lRS += lumR(lamps, xx, yy); pS += lum(paint, xx, yy);
                if (!(partsPic[iS]! > 127 && partsPic[iS + 1]! > 127 && partsPic[iS + 2]! > 127)) continue;
                n7++;
                const qx = xx + 0.5, qy = yy + 0.5; let bz = Infinity, bo = -1, bry = 0, brz = 0;
                for (let c = 0; c < candS.length; c += 3) {
                  const i0 = candS[c]!, i1 = candS[c + 1]!, i2 = candS[c + 2]!;
                  const p0x = sxS[i0]!, p0y = syS[i0]!, p1x = sxS[i1]!, p1y = syS[i1]!, p2x = sxS[i2]!, p2y = syS[i2]!;
                  const den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); if (Math.abs(den) < 1e-12) continue;
                  const w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den, w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den, w2 = 1 - w0 - w1;
                  if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
                  const zq = w0 * szS[i0]! + w1 * szS[i1]! + w2 * szS[i2]!; if (zq >= bz) continue;
                  bz = zq;
                  const rxS = w0 * posS.getX(i0) + w1 * posS.getX(i1) + w2 * posS.getX(i2), ryS = w0 * posS.getY(i0) + w1 * posS.getY(i1) + w2 * posS.getY(i2), rzS = w0 * posS.getZ(i0) + w1 * posS.getZ(i1) + w2 * posS.getZ(i2);
                  bo = sstS(0.75, 1.15, Math.hypot((rxS - 0.0) / 0.036, (ryS + 0.084) / 0.012, (rzS - 0.010) / 0.018)); bry = ryS; brz = rzS;
                }
                if (bo < 0) continue;
                found++; oSum += bo; if (bo < oMin) oMin = bo; if (bo <= 0) shutS++; else if (bo >= 1) wholeS++; else partS++; ySum += bry; zSum += brz;
              }
              const nn = bx1 - bx0 + 1;
              lipRowsScratch.push(`y ${yy}: lit ${(lS / nn).toFixed(1)}, readers ${(lRS / nn).toFixed(1)}, paint ${(pS / nn).toFixed(1)}, skin ${n7} of ${nn}, laid ${found}, open ${found ? (oSum / found).toFixed(3) : "none"}, least ${found ? oMin.toFixed(3) : "none"}, shut ${shutS}, part ${partS}, whole ${wholeS}, rest y ${found ? ((1000 * ySum) / found).toFixed(1) : "none"}, rest z ${found ? ((1000 * zSum) / found).toFixed(1) : "none"}`);
            }
          } catch (e) { lipRowsScratch.push(`the print failed: ${String(e)}`); }'''

out = swap(out, "          return { teeth: +teeth.toFixed(1), lip: +lip.toFixed(1),",
           JS + "\n          return { lipRowsScratch, /* SCRATCH c104 */ teeth: +teeth.toFixed(1), lip: +lip.toFixed(1),")
out = after(out, "console.log(`[mouthpage SCRATCH c103]",
            "      console.log(`[mouthpage SCRATCH c104] ${tier} the lip's rows in the band's columns, no bar (y of the picture: mean Lum as lit by the page's weights, by the readers' weights, with the paint alone; px the parts' picture calls skin; of them laid on a skin triangle; the light file's open at their rest place: mean, least, counts shut, part, whole; mean rest y and z in mm): ${((r.teethLip as unknown as { lipRowsScratch?: string[] }).lipRowsScratch ?? []).join(' | ')}`); // SCRATCH c104")
import os
os.makedirs('/tmp/l99/c104lay', exist_ok=True)
open('/tmp/l99/c104lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
