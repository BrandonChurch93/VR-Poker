#!/usr/bin/env python3
# c126.build.py <print limit> [<lamp name>]  -- B6585 (1): one film draw with ONE trace still more, in a scratch copy of my page test alone.
# It makes /tmp/l99/c126lay/mp.ts from /tmp/l99/mp.base.ts (the page test of bcbbbe7c, to the letter) with one probe added, named:
# PROBE THREE. A trace, no trial. After the first still (as lit, the laugh's peak, the test's own take, tick and eye) the probe
#   finds the lights under the page's root, takes the ONE named "man-fill-donnie" (L5), keeps its strength, sets it to 0 on the
#   page (in memory only), takes ONE still more, and puts the strength back to the kept number. The stored normal stands as it is.
#   If there is not exactly one light of that name, it takes no still and says so.
#   It prints: the lights' names and strengths; the px block x 774..905, y 518..558 (rgb hex) of the first still and of the one
#   still more; the count of px of the whole still that differ; the lamp's strength before, right after the still, and put back.
#   The still is read by no row. No material, normal, shape, weight, row or bar is touched. The lamps' file is not opened.
# Writes /tmp/l99/c126lay/mp.ts only. No src file, no head file, no test of the branch, no fit key, no paint.
# The print limit caps the probe's lines; the count left out is printed in the page's log.
import os, sys
lim = int(sys.argv[1]); LAMP = sys.argv[2] if len(sys.argv) > 2 else "man-fill-donnie"  # the name is an argument since the draw c126: the page names the lamp world.light.man-fill-donnie
src = open('/tmp/l99/mp.base.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x[:60])
    return s.replace(x, y)
a1 = '          lamps = await pixels(api.still("eyes"));\n'
n1 = r'''          try { // SCRATCH c126, probe three: a trace, read by no row; L5 man-fill-donnie at strength 0 for ONE still, then put back
            const all126: string[] = []; const lim126 = @LIM@;
            const hx = (q: number): string => (q < 16 ? "0" : "") + q.toString(16);
            const blk = (px: Uint8ClampedArray): string => { const s: string[] = []; for (let y = 518; y <= 558; y++) for (let x = 774; x <= 905; x++) { const o = 4 * (y * 1600 + x); s.push(hx(px[o]) + hx(px[o + 1]) + hx(px[o + 2])); } return s.join(""); };
            const dif = (p: Uint8ClampedArray, q: Uint8ClampedArray): string => { let c = 0, m = 0; for (let o = 0; o < p.length; o += 4) { const e = Math.abs(p[o] - q[o]) + Math.abs(p[o + 1] - q[o + 1]) + Math.abs(p[o + 2] - q[o + 2]); if (e) { c++; if (e > m) m = e; } } return `${c} px of the whole still differ from the first (the largest sum of the three colours' steps ${m})`; };
            const lights126: any[] = []; root.traverse((o: any) => { if (o.isLight) lights126.push(o); });
            const l5 = lights126.filter((o) => o.name === "@LAMP@");
            all126.push(`p3 lamps: lights under the root ${lights126.length}; named man-fill-donnie ${l5.length}; names and strengths: ${lights126.map((o) => `${o.name || "(no name)"}=${Number(o.intensity).toPrecision(6)}`).join(", ")}`);
            all126.push(`p3 block first: ${blk(lamps)}`);
            if (l5.length === 1) {
              const L = l5[0]; const kept = L.intensity; let mid = NaN;
              try { L.intensity = 0; const pic = await pixels(api.still("eyes")); mid = L.intensity; all126.push(`p3 still l5off: ${dif(lamps, pic)}`); all126.push(`p3 block l5off: ${blk(pic)}`); }
              finally { L.intensity = kept; }
              all126.push(`p3 lamp: kind ${L.type}; shown ${L.visible}; strength before ${kept}; right after the still ${mid}; put back ${L.intensity}; stands as it was: ${L.intensity === kept}`);
            } else all126.push(`p3 no still: not exactly one light named man-fill-donnie (${l5.length}); nothing set`);
            probe120.push(...all126.slice(0, lim126)); probe120.push(`lines left out: ${Math.max(0, all126.length - lim126)} of ${all126.length}; limit ${lim126}`);
          } catch (e) { probe120.push(`p3 the probe failed: ${String(e)}`); }
'''
a0 = '        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;\n'
n0 = '        const probe120: string[] = []; // SCRATCH c126\n'
a2 = 'columns: cols.length, first, last, outlinePx,'
n2 = 'probe120, /* SCRATCH c126 */ '
a3 = "      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns"
n3 = "      for (const s120 of ((r as unknown as { probe120?: string[] }).probe120 ?? [])) console.log(`[mouthpage SCRATCH c120] ${tier} probe ${s120}`); // SCRATCH c126 (the tag stays c120's)\n"
n1 = n1.replace('@LIM@', str(lim)).replace('@LAMP@', LAMP)
out = swap(src, a0, a0 + n0); out = swap(out, a1, a1 + n1); out = swap(out, a2, n2 + a2); out = swap(out, a3, n3 + a3)
os.makedirs('/tmp/l99/c126lay', exist_ok=True)
open('/tmp/l99/c126lay/mp.ts', 'w').write(out)
added = (n0 + n1 + n3).count('\n')
print('written /tmp/l99/c126lay/mp.ts: %d letters against the base\'s %d; lines added %d; limit %d; "root" stands in the 40 lines before the first still: %s' % (len(out), len(src), added, lim, 'root' in out[max(0, out.index(a1) - 6000):out.index(a1)]))
print('(0 lines left out of 2)')
