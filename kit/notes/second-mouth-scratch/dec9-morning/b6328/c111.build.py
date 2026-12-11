#!/usr/bin/env python3
# c111.build.py -- B6328 (2): the scratch copy for draw c111. ONE thing is added against c110's copy (c110lay/mp.ts) and
# it is named: on the HOLD's still (the weights of LAUGH_HOLD, the seat's eye), for each px of row 15's two corner boxes
# (60 px each), the nearest triangle as drawn under the px (its draw, the head's three part marks, front or back, mm from
# the eye, its least point) and the next one behind it of another kind; with the totals over the box and over its px
# under the row's own dark cut. The print's sums are c109's own lines (the draws laid by the page's weights, cull9,
# hit9, tot9, say9), carried letter for letter but for the eye (the hold's own a.eye), the picture's size (a.W, a.H) and
# the list's name. A check line: the two corner points put through the print's own sums against the row's own px.
# Print lines only, read by no row. No row, no bar, no fit key, no paint, no src line. Writes /tmp/l99/c111lay/mp.ts only.
import os
src = open('/tmp/l99/c110lay/mp.ts').read()
L = src.split('\n')
def one(pred):
    k = [i for i, l in enumerate(L) if pred(l)]; assert len(k) == 1, (len(k)); return k[0]
a = one(lambda l: l.strip().startswith('const NM9 = ['))
b = one(lambda l: l.strip().startswith('const say9 = '))
blk = L[a:b + 1]
k = [i for i, l in enumerate(blk) if l.strip().startswith('const cd9 = ')]; assert len(k) == 1; del blk[k[0]]
blk = '\n'.join(blk)
def swap(s, x, y):
    assert s.count(x) == 1, x
    return s.replace(x, y)
blk = swap(blk, 'const H9 = lamps.length / 4 / WW, E9 = eyeUsed,', 'const WW = a.W, H9 = a.H, E9 = a.eye,')
blk = swap(blk, 'gapTriScratch.push(`draws under the mount:', 'pitTriScratch.push(`draws under the mount:')
assert 'partsPic' not in blk and 'lamps' not in blk and 'eyeUsed' not in blk and 'gapTriScratch' not in blk and 'inRow' not in blk
new = '''        const pitTriScratch: string[] = []; // SCRATCH c111, print lines only, read by no row
        try {
''' + blk + '''
            const hd9 = cs9.find((c: any) => c.nm.startsWith("head"));
            pitTriScratch.push(`the check: ${pits.map((p) => `loop point ${p.point} by the print's own sums at px ${hd9 ? `${hd9.sx[p.point].toFixed(1)}, ${hd9.sy[p.point].toFixed(1)}, ${(1000 * hd9.sz[p.point]).toFixed(1)} mm from the eye` : "no head draw"}, by the row's at ${p.at.join(", ")}`).join("; ")}`);
            for (const p of pits) {
              const tl = cull9(p.box[0]!, p.box[2]!, p.box[1]!, p.box[3]!);
              const allBy = new Map<string, number[]>(), darkBy9 = new Map<string, number[]>(), px9: string[] = [];
              for (let y = p.box[1]!; y <= p.box[3]!; y++) for (let x = p.box[0]!; x <= p.box[2]!; x++) {
                const h = hit9(x, y, tl), Lq = lum(x, y); tot9(allBy, h); if (Lq < a.dark) tot9(darkBy9, h);
                px9.push(`${x},${y} (${NM9[partAt(x, y)]}, Lum ${Lq.toFixed(1)}${Lq < a.dark ? " dark" : ""}): as drawn ${h.lab}; next ${h.next}`);
              }
              pitTriScratch.push(`${p.side}, box x ${p.box[0]} to ${p.box[2]}, y ${p.box[1]} to ${p.box[3]}: the box's px as drawn: ${say9(allBy)} | ${p.side}, the px under Lum ${a.dark} as drawn: ${say9(darkBy9)} | ${p.side}, px by px: ${px9.join("; ")}`);
            }
        } catch (e) { pitTriScratch.push(`the print failed: ${String(e)}`); }'''
out = src
anchor = '        return { pitPxScratch, /* SCRATCH c106 */ linePxScratch,'
out = swap(out, anchor, new + '\n' + '        return { pitTriScratch, /* SCRATCH c111 */ pitPxScratch, /* SCRATCH c106 */ linePxScratch,')
log = "      console.log(`[mouthhold SCRATCH c106] ${tier} the hold's two corner boxes, px by px, no bar"
assert out.count(log) == 1
i = out.index(log)
add = "      console.log(`[mouthhold SCRATCH c111] ${tier} the hold's two corner boxes by the nearest triangle as drawn, no bar: ${((h as unknown as { pitTriScratch?: string[] }).pitTriScratch ?? []).join(' || ')}`); // SCRATCH c111\n"
out = out[:i] + add + out[i:]
os.makedirs('/tmp/l99/c111lay', exist_ok=True)
open('/tmp/l99/c111lay/mp.ts', 'w').write(out)
print('written', len(out))
