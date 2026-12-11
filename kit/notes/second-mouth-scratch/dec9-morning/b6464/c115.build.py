#!/usr/bin/env python3
# c115.build.py <turn of the draw, degrees> <fit json> [limit of print lines, default 12]
# B6464 (3): the scratch copy for the ONE measuring draw c115. ONE thing is added against c114's copy
# (c114lay/mp.ts) and it is named: at the PEAK's first still, the stored normals of his upper teeth's draws are
# turned IN THE PAGE'S MEMORY about the across axis from the key's own turn (normalsUp.film."1", read from the fit
# json, not moved) to the draw's turn, by the sum c114r.py uses (y' = y c + z s, z' = -y s + z c, at minus the
# difference). The still is taken as lit with the normals turned, and the page's own rows read THAT still by their
# own rules. The normals are put back number for number and the first still is taken once more; the page counts
# the channel values in which it differs from the first. Then, with c113's px, each outline px goes out with its
# R, G, B in the first still and in the turned still.
# No file of the game is written, no fit number moved, no src line, no test of the branch changed, no paint, no
# make. The copy is laid at /tmp/lay for the one draw and taken away after it. The turn is the draw's own; it is
# not named for placing. Writes /tmp/l99/c115lay/mp.ts only.
# The print stops at the limit and says how many lines it left out.
import os, sys, json
TURN = float(sys.argv[1]); FIT = sys.argv[2]; LIM = int(sys.argv[3]) if len(sys.argv) > 3 else 12
fit = json.load(open(FIT)); nu = fit.get('normalsUp', {}); nu = nu.get('film', nu) if isinstance(nu.get('film'), dict) else nu; KEY = float(nu['1'])
src = open('/tmp/l99/c114lay/mp.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x[:60])
    return s.replace(x, y)
a0 = "        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;\n"
n0 = "        let lamps0c115: Uint8ClampedArray | null = null; let head15 = \"not taken\"; // SCRATCH c115\n"
a1 = "          lamps = await pixels(api.still(\"eyes\"));\n"
n1 = r'''          lamps0c115 = await pixels(api.still("eyes")); // SCRATCH c115: the first still, at the key's own turn
          { // SCRATCH c115: his upper teeth's stored normals turned in memory, the still taken, the normals put back, the first still taken again
            const t15 = -(KEY15 - TURN15) * Math.PI / 180, c15 = Math.cos(t15), s15 = Math.sin(t15);
            const keep15: [any, any][] = []; const seen15 = new Set<any>(); let pts15 = 0; const names15: string[] = [];
            mount.traverse((o: any) => {
              if (!o.isMesh) return; const up15 = o.name === "teeth_upper" || o.parent?.name === "teeth_upper"; const na: any = up15 ? o.geometry?.attributes?.normal : null;
              if (!na || seen15.has(na)) return; seen15.add(na); names15.push(`${o.name} ${na.count} ${na.array?.constructor?.name}${na.isInterleavedBufferAttribute ? " interleaved" : ""}${na.normalized ? " normalized" : ""}`);
              keep15.push([na, na.array.slice()]);
              for (let i = 0; i < na.count; i++) { const y = na.getY(i), z = na.getZ(i); na.setY(i, y * c15 + z * s15); na.setZ(i, -y * s15 + z * c15); pts15++; }
              na.needsUpdate = true;
            });
            try { lamps = await pixels(api.still("eyes")); } finally { for (const [na, was] of keep15) { na.array.set(was); na.needsUpdate = true; } }
            const back15 = await pixels(api.still("eyes"));
            let nb15 = 0, mb15 = 0, pxIn15 = 0, pxOut15 = 0, mt15 = 0;
            for (let i = 0; i < back15.length; i++) { const d = Math.abs(back15[i]! - lamps0c115[i]!); if (d) { nb15++; if (d > mb15) mb15 = d; } }
            for (let y = 0; y < 900; y++) for (let x = 0; x < 1600; x++) { const i = (y * 1600 + x) * 4; const d = Math.max(Math.abs(lamps[i]! - lamps0c115[i]!), Math.abs(lamps[i + 1]! - lamps0c115[i + 1]!), Math.abs(lamps[i + 2]! - lamps0c115[i + 2]!)); if (d) { if (d > mt15) mt15 = d; if (x >= a.box.x0 && x < a.box.x1 && y >= a.box.y0 && y < a.box.y1) pxIn15++; else pxOut15++; } }
            head15 = `the key's turn ${KEY15}, the draw's turn ${TURN15}; normals turned on ${keep15.length} draws, ${pts15} points (${names15.join("; ")}); the first still taken again after the normals were put back: ${nb15} channel values of ${back15.length} differ from the first, the most by ${mb15}; the turned still against the first: ${pxIn15} px differ inside the row's box and ${pxOut15} outside it, the most by ${mt15} in a channel`;
          }
'''
a2 = "                let part14: string[] = []; // SCRATCH c114\n"
n2 = r'''                let part15: string[] = []; // SCRATCH c115
                lipTriScratch.push(`c115 head line: ${head15}; each px: box x,picture y:R,G,B in the first still (the key's own turn),R,G,B in the still with the normals turned (the still the rows read)`); // SCRATCH c115
'''
a3 = "                    n13++; sL13 += Ll; sP13 += Lp; sLp13 += lum(lamps, c.x, y); sPp13 += lum(paint, c.x, y);\n"
n3 = r'''                    if (lamps0c115) { const i15 = (y * WW + c.x) * 4; part15.push(`${c.x - x0},${y}:${lamps0c115[i15]},${lamps0c115[i15 + 1]},${lamps0c115[i15 + 2]},${lamps[i15]},${lamps[i15 + 1]},${lamps[i15 + 2]}`); } // SCRATCH c115
'''
a4 = "                  if ((k + 1) % 12 === 0 || k === cols.length - 1) { lipTriScratch.push(`c114 px: ${part14.join(\" \")}`); part14 = []; } // SCRATCH c114\n"
n4 = r'''                  if ((k + 1) % 12 === 0 || k === cols.length - 1) { lipTriScratch.push(`c115 px: ${part15.join(" ")}`); part15 = []; } // SCRATCH c115
'''
n1 = n1.replace('KEY15', repr(KEY)).replace('TURN15', repr(TURN))
out = swap(src, a0, a0 + n0); out = swap(out, a1, n1); out = swap(out, a2, a2 + n2); out = swap(out, a3, a3 + n3); out = swap(out, a4, a4 + n4)
os.makedirs('/tmp/l99/c115lay', exist_ok=True)
open('/tmp/l99/c115lay/mp.ts', 'w').write(out)
lines = ['written /tmp/l99/c115lay/mp.ts: %d letters against c114\'s %d; lines added %d, lines changed 1 (the first still\'s line); the key\'s turn %s, the draw\'s turn %s' % (len(out), len(src), (n0 + n1 + n2 + n3 + n4).count('\n') - 1, KEY, TURN)]
for s in lines[:LIM]: print(s)
print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM))
