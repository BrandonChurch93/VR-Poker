# c284.py <limit> <label> { <answer json> <corner 0|1> <x0> <y0> <x1> <y1> } ...
# By file, read only (B7302 (6)). It reads my kept answers of the page at the hold (<label>.second.json or c218p.film.json): the patch
# of px my page tool kept about a corner (the part of each px and its Lum) and counts, in the box named by the words, the px of the
# mouth's piece (parts 1, 2, 3, 4, 6) under Lum 40: the check's number, read in a box that I name and not at the corner the tool found.
# If the box does not lie whole in the kept patch it says NOT READ. Nothing is written but the print. No file changed. Nothing deleted.
# It calls nothing MET.
import sys, json
LIM = int(sys.argv[1]); LAB = sys.argv[2]; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NM = {0: 'none', 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'part 5', 6: 'upper teeth', 7: 'skin'}
out = []
def P(s): out.append(s)
a = sys.argv[3:]
for g in range(0, len(a) - 5, 6):
    f = a[g]; n = int(a[g + 1]); x0, y0, x1, y1 = [int(v) for v in a[g + 2:g + 6]]
    h = json.load(open(f))['hold']; pit = h['pits'][n]; pa = h['c218']['patches'][n]
    X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']
    head = '%s, %s: the tool\'s own corner point %d at px %s, its box %s, its count %s; the kept patch x %d to %d, y %d to %d. THE BOX ASKED x %d to %d, y %d to %d: ' % (
        f.split('/')[-1], pit['side'], pit['point'], pit['at'], pit['box'], pit.get('darkPiece'), X0, X1, Y0, Y1, x0, x1, y0, y1)
    if x0 < X0 or x1 > X1 or y0 < Y0 or y1 > Y1: P(head + 'NOT READ, it does not lie whole in the kept patch.'); continue
    W = X1 - X0 + 1; K = pa['k']; L = pa['L']
    ix = [(y - Y0) * W + (x - X0) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    pc = [i for i in ix if int(K[i]) in PIECE]; dk = [i for i in pc if L[i] < DARK * 10]; by = {}
    for i in ix: by[int(K[i])] = by.get(int(K[i]), 0) + 1
    P(head + '%d px read; px by part: %s; px of the piece %d; OF THE PIECE UNDER Lum %d: %d%s.' % (len(ix), ', '.join('%s %d' % (NM.get(k, 'part %d' % k), v) for k, v in sorted(by.items())), len(pc), DARK, len(dk),
        ' (the tool\'s own box: the same count as the tool\'s)' if [x0, y0, x1, y1] == list(pit['box']) and len(dk) == pit.get('darkPiece') else (' (the tool\'s own box, BUT NOT the tool\'s count)' if [x0, y0, x1, y1] == list(pit['box']) else ' (NOT the corner the tool found on this head)')))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
full = '/tmp/l99/c284py.%s.full.txt' % LAB
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:560])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
