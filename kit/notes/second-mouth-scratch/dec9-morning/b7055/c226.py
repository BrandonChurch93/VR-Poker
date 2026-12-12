# c226.py <print limit> <label>  -- B7055 (3), by file, no start: what lifts the 7 hollow px over Lum 40 on the trial.
#  A. From my two kept answers <label>.trial.json and <label>.copy.json (one start, the same tree, the same page; the two head
#     files differ in the stored NORMAL numbers of ONE shape of the head's draw, mouthSmileLeft, nought in the copy: c186.out):
#     the px of each patch whose Lum or part differs between the two, by part; the box's hollow px one by one where the
#     copy is dark and the trial is not.
#  B. From the kept trial file itself, opened for reading only (/tmp/l11/s6650.film.glb): the rows of that shape's stored
#     NORMAL by the _PART of their points (0 is skin; over 0 is the mouth's piece), and how large the step is there.
# It is a read. It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, struct, hashlib
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40
TR = '/tmp/l11/s6650.film.glb'; SHAPE = 'mouthSmileLeft'
NAMES = ["none of his head's draws", 'hollow', 'gums', 'lower teeth', 'tongue', 'another draw of his head', 'upper teeth', 'skin']
nm = lambda k: NAMES[k] if 0 <= k < len(NAMES) else 'part %d' % k
out = []; P = out.append
P('c226.py: label %s. Dark is Lum under %d. Trial 6a754a5a against copy 561730da, the film tier, the hold.' % (label, DARK))
ht = json.load(open('%s/%s.trial.json' % (D, label)))['hold']; hc = json.load(open('%s/%s.copy.json' % (D, label)))['hold']
for n, pit in enumerate(ht['pits']):
    pa = ht['c218']['patches'][n]; pb = hc['c218']['patches'][n]
    X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; w = X1 - X0 + 1
    if (pb['X0'], pb['X1'], pb['Y0'], pb['Y1']) != (X0, X1, Y0, Y1) or hc['pits'][n]['box'] != pit['box']:
        P('%s: the two patches or boxes do not stand at the same px; NOT READ' % pit['side']); continue
    x0, y0, x1, y1 = pit['box']
    px = []
    for y in range(Y0, Y1 + 1):
        for x in range(X0, X1 + 1):
            i = (y - Y0) * w + (x - X0)
            px.append((x, y, int(pa['k'][i]), int(pb['k'][i]), pa['L'][i] / 10.0, pb['L'][i] / 10.0))
    dif = [q for q in px if q[4] != q[5] or q[2] != q[3]]
    P('%s: patch x %d to %d, y %d to %d (%d px); px whose part differs %d; px whose Lum differs %d' % (pit['side'], X0, X1, Y0, Y1, len(px), sum(1 for q in px if q[2] != q[3]), sum(1 for q in px if q[4] != q[5])))
    by = {}
    for q in dif: by.setdefault(q[2], []).append(q[4] - q[5])
    for k in sorted(by):
        v = by[k]; P('   of them %s: %d px; Lum on the trial over the copy: greatest rise %.1f, greatest fall %.1f, mean %.1f' % (nm(k), len(v), max(v), min(v), sum(v) / len(v)))
    if dif:
        P('   they stand in columns %d to %d, rows %d to %d (the point\'s column %d, the box x %d to %d, y %d to %d)' % (min(q[0] for q in dif), max(q[0] for q in dif), min(q[1] for q in dif), max(q[1] for q in dif), pa['cx'], x0, x1, y0, y1))
    box = [q for q in px if x0 <= q[0] <= x1 and y0 <= q[1] <= y1 and q[2] == 1]
    lifted = [q for q in box if q[5] < DARK <= q[4]]
    P('   THE BOX\'S HOLLOW PX: %d; dark on the copy %d, on the trial %d; dark on the copy and not on the trial %d; not dark on the copy and dark on the trial %d' % (
        len(box), sum(1 for q in box if q[5] < DARK), sum(1 for q in box if q[4] < DARK), len(lifted), sum(1 for q in box if q[4] < DARK <= q[5])))
    if box:
        P('   Lum of the box\'s hollow px: copy %.1f to %.1f (mean %.1f); trial %.1f to %.1f (mean %.1f); px that rose %d, fell %d, the same %d' % (
            min(q[5] for q in box), max(q[5] for q in box), sum(q[5] for q in box) / len(box), min(q[4] for q in box), max(q[4] for q in box), sum(q[4] for q in box) / len(box),
            sum(1 for q in box if q[4] > q[5]), sum(1 for q in box if q[4] < q[5]), sum(1 for q in box if q[4] == q[5])))
    if lifted:
        P('   THE LIFTED PX (x,y: Lum on the copy to Lum on the trial): %s' % '; '.join('%d,%d: %.1f to %.1f' % (q[0], q[1], q[5], q[4]) for q in lifted[:16]))
# B. the kept trial file, read only
raw = open(TR, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; FM = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def view(bvi, off, ct, ncomp, count):
    bv = J['bufferViews'][bvi]; el = CS[ct] * ncomp; st = bv.get('byteStride', el); s = B0 + bv.get('byteOffset', 0) + off
    return [struct.unpack_from('<%d%s' % (ncomp, FM[ct]), raw, s + i * st) for i in range(count)]
nd = [q for q in J['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mesh = J['meshes'][nd['mesh']]; pp = mesh['primitives'][0]
names = mesh.get('extras', {}).get('targetNames', [])
P('THE TRIAL FILE %s, sha256 %s, read only: the head\'s draw has %d shapes; attributes %s' % (TR, sha[:8], len(names), ' '.join(sorted(pp['attributes'].keys()))))
if SHAPE not in names or '_PART' not in pp['attributes']:
    P('   no shape %s or no _PART on the head\'s draw: NOT READ' % SHAPE)
else:
    k = names.index(SHAPE); a = J['accessors'][pp['targets'][k]['NORMAL']]; pa_ = J['accessors'][pp['attributes']['_PART']]
    if 'sparse' not in a or 'bufferView' not in pa_ or 'sparse' in pa_:
        P('   the shape\'s NORMAL is not stored sparse, or _PART is not stored plain: NOT READ')
    else:
        part = [int(round(v[0])) for v in view(pa_['bufferView'], pa_.get('byteOffset', 0), pa_['componentType'], NC[pa_['type']], pa_['count'])]
        sp = a['sparse']; cnt = sp['count']
        idx = [v[0] for v in view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], 1, cnt)]
        val = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), a['componentType'], 3, cnt)
        tot = {}
        for v in part: tot[v] = tot.get(v, 0) + 1
        rows = {}
        for i, v in zip(idx, val): rows.setdefault(part[i], []).append((v[0] ** 2 + v[1] ** 2 + v[2] ** 2) ** 0.5)
        P('   %s is shape %d; its stored NORMAL is accessor %d: sparse, %d rows of %d points. The points of the draw by _PART: %s' % (SHAPE, k, pp['targets'][k]['NORMAL'], cnt, a['count'], ', '.join('_PART %d: %d' % kv for kv in sorted(tot.items()))))
        for p_ in sorted(rows):
            v = rows[p_]; P('   rows on points of _PART %d: %d; the step\'s length there: least %.3f, greatest %.3f, mean %.3f' % (p_, len(v), min(v), max(v), sum(v) / len(v)))
        P('   rows on the skin (_PART 0): %d; rows on the mouth\'s piece (_PART over 0): %d' % (len(rows.get(0, [])), sum(len(v) for p_, v in rows.items() if p_ > 0)))
P('   The trial file after the read: sha256 %s (%s)' % (hashlib.sha256(open(TR, 'rb').read()).hexdigest()[:8], 'the same' if hashlib.sha256(open(TR, 'rb').read()).hexdigest() == sha else 'CHANGED'))
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c226py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:300])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
