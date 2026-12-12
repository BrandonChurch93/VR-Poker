#!/usr/bin/env python3
# c129.build.py <print limit> <lamp name>  -- B6624 (3): one film draw with ONE trace still, the colour way, in a scratch copy of my page test alone.
# It makes /tmp/l99/c129lay/mp.ts from /tmp/l99/mp.base.ts (the page test of bcbbbe7c, to the letter) with one probe added, named:
# PROBE FOUR. A trace, no trial. After the first still (as lit, the laugh's peak, the test's own take, tick and eye) the probe
#   takes the ONE light of the name given, keeps a copy of its colour, sets the colour to black (0, 0, 0) on the page in memory,
#   takes ONE still more, and puts the colour back in a finally. Strength, place, cone and "shown" are not touched; the lamp
#   stays in the page's list of lamps at its place. The stored normal stands as it is.
#   THE GUARD: the colour, the strength and "shown" are read right after the still, and the px of the whole still that differ
#   from the first are counted. 0 px means no answer.
#   It prints: the lights' names and strengths; the px block x 774..905, y 518..558 (rgb hex) of both stills; for five named
#   boxes (screen px) the count of px that differ and the mean Lum by the readers' weights (0.299 R + 0.587 G + 0.114 B) before
#   and after: the whole still; the mouth's box (x 642..961, y 443..660); row 1's block; the lip's top band of rows 7 and 8
#   (x 823..857, y 603..610) and the lip's box (x 823..857, y 604..621), both from the page's own print of the first still.
#   The still is read by no row. No material, normal, shape, weight, row or bar is touched. The lamps' file is not opened.
# Writes /tmp/l99/c129lay/mp.ts only. No src file, no head file, no test of the branch, no fit key, no paint.
# The print limit caps the probe's lines; the count left out is printed in the page's log.
import os, sys
lim = int(sys.argv[1]); LAMP = sys.argv[2]
src = open('/tmp/l99/mp.base.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x[:60])
    return s.replace(x, y)
a1 = '          lamps = await pixels(api.still("eyes"));\n'
n1 = r'''          try { // SCRATCH c129, probe four: a trace, read by no row; the lamp's colour black for ONE still, then put back in a finally
            const all126: string[] = []; const lim126 = @LIM@;
            const hx = (q: number): string => (q < 16 ? "0" : "") + q.toString(16);
            const blk = (px: Uint8ClampedArray): string => { const s: string[] = []; for (let y = 518; y <= 558; y++) for (let x = 774; x <= 905; x++) { const o = 4 * (y * 1600 + x); s.push(hx(px[o]) + hx(px[o + 1]) + hx(px[o + 2])); } return s.join(""); };
            const dif = (p: Uint8ClampedArray, q: Uint8ClampedArray): string => { let c = 0, m = 0; for (let o = 0; o < p.length; o += 4) { const e = Math.abs(p[o] - q[o]) + Math.abs(p[o + 1] - q[o + 1]) + Math.abs(p[o + 2] - q[o + 2]); if (e) { c++; if (e > m) m = e; } } return `${c} px of the whole still differ from the first (the largest sum of the three colours' steps ${m})`; };
            const rect = (nm: string, p: Uint8ClampedArray, q: Uint8ClampedArray, xa: number, xb: number, ya: number, yb: number): string => { let c = 0, c3 = 0, sp = 0, sq = 0, k = 0; for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const o = 4 * (y * 1600 + x); const lp = 0.299 * p[o] + 0.587 * p[o + 1] + 0.114 * p[o + 2], lq = 0.299 * q[o] + 0.587 * q[o + 1] + 0.114 * q[o + 2]; if (p[o] !== q[o] || p[o + 1] !== q[o + 1] || p[o + 2] !== q[o + 2]) c++; if (Math.abs(lp - lq) >= 3) c3++; sp += lp; sq += lq; k++; } return `p3 still rect ${nm} (x ${xa} to ${xb}, y ${ya} to ${yb}, ${k} px): px that differ ${c}, by 3 Lum or more ${c3}; mean Lum by the readers' weights ${(sp / k).toFixed(2)} > ${(sq / k).toFixed(2)}`; };
            const lights126: any[] = []; root.traverse((o: any) => { if (o.isLight) lights126.push(o); });
            const l5 = lights126.filter((o) => o.name === "@LAMP@");
            all126.push(`p3 lamps: lights under the root ${lights126.length}; named @LAMP@ ${l5.length}; names and strengths: ${lights126.map((o) => `${o.name || "(no name)"}=${Number(o.intensity).toPrecision(6)}`).join(", ")}`);
            all126.push(`p3 block first: ${blk(lamps)}`);
            if (l5.length === 1) {
              const L = l5[0]; const keptC = L.color.clone(); let mid = "not read";
              try {
                L.color.setRGB(0, 0, 0); const pic = await pixels(api.still("eyes"));
                mid = `colour ${L.color.r} ${L.color.g} ${L.color.b}; strength ${L.intensity}; shown ${L.visible}`;
                all126.push(`p3 still l5off: ${dif(lamps, pic)}`); all126.push(`p3 block l5off: ${blk(pic)}`);
                all126.push(rect("the whole still", lamps, pic, 0, 1599, 0, 899)); all126.push(rect("the mouth's box", lamps, pic, 642, 961, 443, 660)); all126.push(rect("row 1's block", lamps, pic, 774, 905, 518, 558));
                all126.push(rect("the lip's top band", lamps, pic, 823, 857, 603, 610)); all126.push(rect("the lip's box", lamps, pic, 823, 857, 604, 621));
              } finally { L.color.copy(keptC); }
              all126.push(`p3 lamp: kind ${L.type}; the colour way; colour before ${keptC.r} ${keptC.g} ${keptC.b}; right after the still: ${mid}; put back ${L.color.r} ${L.color.g} ${L.color.b}; stands as it was: ${L.color.r === keptC.r && L.color.g === keptC.g && L.color.b === keptC.b}`);
            } else all126.push(`p3 no still: not exactly one light named @LAMP@ (${l5.length}); nothing set`);
            probe120.push(...all126.slice(0, lim126)); probe120.push(`lines left out: ${Math.max(0, all126.length - lim126)} of ${all126.length}; limit ${lim126}`);
          } catch (e) { probe120.push(`p3 the probe failed: ${String(e)}`); }
'''
a0 = '        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;\n'
n0 = '        const probe120: string[] = []; // SCRATCH c129\n'
a2 = 'columns: cols.length, first, last, outlinePx,'
n2 = 'probe120, /* SCRATCH c129 */ '
a3 = "      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns"
n3 = "      for (const s120 of ((r as unknown as { probe120?: string[] }).probe120 ?? [])) console.log(`[mouthpage SCRATCH c120] ${tier} probe ${s120}`); // SCRATCH c129 (the tag stays c120's)\n"
n1 = n1.replace('@LIM@', str(lim)).replace('@LAMP@', LAMP)
out = swap(src, a0, a0 + n0); out = swap(out, a1, a1 + n1); out = swap(out, a2, n2 + a2); out = swap(out, a3, n3 + a3)
os.makedirs('/tmp/l99/c129lay', exist_ok=True)
open('/tmp/l99/c129lay/mp.ts', 'w').write(out)
added = (n0 + n1 + n3).count('\n')
print('written /tmp/l99/c129lay/mp.ts: %d letters against the base\'s %d; lines added %d; limit %d; the lamp\'s name stands in it %d time(s)' % (len(out), len(src), added, lim, out.count('o.name === "%s"' % LAMP)))
print('(0 lines left out of 2)')
