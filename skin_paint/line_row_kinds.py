"""line_row_kinds.py <tier> <line's row>: a read by the raster alone (upper_lip_whole.py's, the page's own read at rest from seat1,
stick not drawn, 8 by 8 to a px), no draw, no file made: for the px of the 11 middle columns x 637..647 in the rows line's row - 3
.. line's row + 2, how many of the px's 64 parts show each kind; and for the line's row, the points of the showing skin triangles
(kinds 1, 2) there, their place on the picture and their COLOR_0, whether the second form writes them, the points of the triangles
shown as skin behind the lips (kind 3), and the mean stored COLOR_0 of each kind by column. Kinds are shade_sum.py's: 1, 2 showing
skin; 3, 4, 12 skin behind the lips. Run in the clone at agent/head-vince (the placed pair). Written after the lips' line's numbers
were read (Report 73's next item); it sets no bar and rules nothing."""
import sys, io, contextlib, collections, numpy as np
t, ly = sys.argv[1], int(sys.argv[2]); ns = {}; sys.argv = ['x', t, str(ly)]
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/vh/ul/upper_lip_whole.py').read(), ns)
tid, T0, S, x0b, y0b, shows = ns['tid'], ns['T0'], ns['S'], ns['x0b'], ns['y0b'], ns['shows']
print(t, 'S', S, 'names in ns with colour:', [k for k in ns if 'col' in k.lower() or k in ('C0', 'P', 'pos')][:12])
def cells(x, y): return (slice(y * S - y0b, (y + 1) * S - y0b), slice(x * S - x0b, (x + 1) * S - x0b))
for y in range(ly - 3, ly + 3):
    print(' y', y, ' | '.join('%d:' % x + ','.join('%s=%d' % (k, n) for k, n in sorted(collections.Counter(shows[cells(x, y)].ravel().tolist()).items())) for x in range(637, 648)))
for x in range(637, 648):
    c = cells(x, ly); m = np.isin(shows[c], [1, 2]); tr = T0[tid[c][m]]
    print(' x', x, 'row', ly, 'skin parts', int(m.sum()), 'triangles', len(set(map(tuple, tr.tolist()))), 'points', sorted(set(tr.ravel().tolist())))
X = np.asarray(ns['X'], float); Y = np.asarray(ns['Y'], float); col = np.asarray(ns['col'], float); C = np.asarray(ns['C'], float)
assert len(col) == len(T0), (len(col), len(T0))  # col is by TRIANGLE: the texture at the triangle's middle times the mean COLOR_0 of its corners
PTS = sorted(set().union(*[set(T0[tid[cells(x, ly)][np.isin(shows[cells(x, ly)], [1, 2])]].ravel().tolist()) for x in range(637, 648)]))
print(" the parts of the px in the line's row that show skin (kind 1 or 2), by the part's row in the px (0 the top .. %d the bottom):" % (S - 1))
for x in range(637, 648):
    c = cells(x, ly); m = np.isin(shows[c], [1, 2])
    if m.any(): print('  x', x, [int(v) for v in m.sum(1)])
for p in PTS:
    print('  point', p, 'on the picture x %.2f y %.2f' % ((X[p] + x0b) / S, (Y[p] + y0b) / S), 'COLOR_0 as the raster holds it', np.round(C[p], 3).tolist())
import json
F2 = json.load(open('/tmp/vh/ulr2/upper_lip_red_form2.json'))[t]; inset = set(); [inset.update(g['points']) for g in F2['groups']]
print("  in the second form's written points:", {p: p in inset for p in PTS}, '| left white:', {p: p in F2['leftWhite'] for p in PTS})
print(" by column in the line's row: the parts of each kind and the mean over them of the triangle's colour (the texture at the triangle's middle times the mean COLOR_0 of its corners, shade_sum.py's col; no light in it), with its Rec. 709 luma:")
def lum(c): return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
for x in range(637, 648):
    c = cells(x, ly); out = []
    for kinds in ([3, 4, 12], [1, 2]):
        m = np.isin(shows[c], kinds) & (tid[c] >= 0) & (tid[c] < len(T0))
        if not m.any(): out.append('none'); continue
        mean = col[tid[c][m]].mean(0); out.append('%d parts, mean colour (%.0f,%.0f,%.0f) luma %.0f, points %s' % (int(m.sum()), mean[0], mean[1], mean[2], lum(mean), sorted(set(T0[tid[c][m]].ravel().tolist()))))
    print('  x', x, '| behind the lips:', out[0], '| showing skin:', out[1])
