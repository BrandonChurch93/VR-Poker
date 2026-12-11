#!/usr/bin/env python3
# c114.build.py -- B6434 (3): the scratch copy for draw c114. ONE thing is added against c113's copy (c113lay/mp.ts) and
# it is named: on the PEAK's still, for every px of the teeth_upper outline that c113's print lays on a triangle, the
# STORED normal's three parts in the file's own frame (the three points' stored normals laid by the px's weights in
# the triangle, made of length 1) with the PAGE's normal's three parts in the room beside (the same three points'
# normals through the draw's normal matrix, laid by the same weights, made of length 1). A head line gives each draw's
# normal matrix (9 numbers, columns first). The lines go out through c112's own print, each beginning "c114".
# c113's own lines are left to the letter. Print lines only, read by no row. No row, no bar, no fit key, no paint,
# no src line. Writes /tmp/l99/c114lay/mp.ts only.
import os
src = open('/tmp/l99/c113lay/mp.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x[:60])
    return s.replace(x, y)
a1 = "                let n13 = 0, sL13 = 0, sP13 = 0, sLp13 = 0, sPp13 = 0, o13 = 0, part13: string[] = []; const by13 = new Map<string, number>();\n"
n1 = r'''                let part14: string[] = []; // SCRATCH c114
                lipTriScratch.push(`c114 the teeth's px, head line: each draw's normal matrix by number (9 numbers, columns first): ${ms9.map((o: any, k: number) => `${k} ${tl13[k].nm}: ${nm13.getNormalMatrix(o.matrixWorld).elements.map((q: number) => q.toFixed(5)).join(" ")}`).join("; ")}; each px: box x,picture y:the stored normal's three parts in the file's frame (the three points' stored normals laid by the px's weights in the triangle, made of length 1),the page's normal's three parts in the room (the same through the draw's normal matrix)`); // SCRATCH c114
'''
a2 = "                    part13.push(`${c.x - x0},${y}:${Ll.toFixed(1)},${Lp.toFixed(1)},${h.ci},${Math.min(h.i0, h.i1, h.i2)},${up}${out}`);\n"
n2 = r'''                    { const na14 = ms9[h.ci].geometry.attributes.normal; if (na14 && N) { // SCRATCH c114
                      const s14 = [h.w0 * na14.getX(h.i0) + h.w1 * na14.getX(h.i1) + h.w2 * na14.getX(h.i2), h.w0 * na14.getY(h.i0) + h.w1 * na14.getY(h.i1) + h.w2 * na14.getY(h.i2), h.w0 * na14.getZ(h.i0) + h.w1 * na14.getZ(h.i1) + h.w2 * na14.getZ(h.i2)];
                      const w14 = [h.w0 * N[3 * h.i0]! + h.w1 * N[3 * h.i1]! + h.w2 * N[3 * h.i2]!, h.w0 * N[3 * h.i0 + 1]! + h.w1 * N[3 * h.i1 + 1]! + h.w2 * N[3 * h.i2 + 1]!, h.w0 * N[3 * h.i0 + 2]! + h.w1 * N[3 * h.i1 + 2]! + h.w2 * N[3 * h.i2 + 2]!];
                      const ls14 = Math.hypot(s14[0]!, s14[1]!, s14[2]!) || 1, lw14 = Math.hypot(w14[0]!, w14[1]!, w14[2]!) || 1;
                      part14.push(`${c.x - x0},${y}:${s14.map((q) => (q / ls14).toFixed(4)).join(",")},${w14.map((q) => (q / lw14).toFixed(4)).join(",")}`);
                    } }
'''
a3 = "                  if ((k + 1) % 12 === 0 || k === cols.length - 1) { lipTriScratch.push(`c113 px: ${part13.join(\" \")}`); part13 = []; }\n"
n3 = r'''                  if ((k + 1) % 12 === 0 || k === cols.length - 1) { lipTriScratch.push(`c114 px: ${part14.join(" ")}`); part14 = []; } // SCRATCH c114
'''
out = swap(src, a1, a1 + n1); out = swap(out, a2, a2 + n2); out = swap(out, a3, a3 + n3)
os.makedirs('/tmp/l99/c114lay', exist_ok=True)
open('/tmp/l99/c114lay/mp.ts', 'w').write(out)
print('written /tmp/l99/c114lay/mp.ts: %d letters against c113\'s %d; lines added %d' % (len(out), len(src), (n1 + n2 + n3).count('\n')))
