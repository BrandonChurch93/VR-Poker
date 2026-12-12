# c234.py <print limit> <label>  -- B7094 (1): THE ONE READ BY FILE of the standing film kept at /tmp/s113 (1b847a62), as c226 and c227
#  read the trial. No make, no start, no fetch. Both head files are opened for reading only.
#  A. The standing film's head draw: mouthSmileLeft's stored NORMAL rows by the _PART of their points and by the side of the
#     middle, the step's length; the rows on the piece against a skin point at the same rest place; the trial's same numbers
#     beside; and how many of the trial's skin rows the standing film holds at the same rest place with the same step.
#  B. The two records (base.film.json, s6650.film.json): keys in one alone, keys whose words differ, and what each says of
#     the shapes' normals, the one light and the corner band.
#  C. From my kept prints (no file of the game's): the standing film's answer of 6:44 AM (c218p.film.json) against the trial's
#     and the second copy's: the box's hollow px and their Lum at both corners, and the px of each patch that differ.
# It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, os, struct, hashlib
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; SHAPE = 'mouthSmileLeft'
SF = '/tmp/s113/base.film.glb'; TR = '/tmp/l11/s6650.film.glb'; RS = '/tmp/s113/base.film.json'; RT = '/tmp/l11/s6650.film.json'
NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}
nm = lambda k: NAMES.get(k, 'part %d' % k)
out = []; P = out.append
P('c234.py: label %s. The standing film %s and the trial %s, both read only. Shape %s.' % (label, SF, TR, SHAPE))
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; FM = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def load(path):
    raw = open(path, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
    jl = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
    def view(bvi, off, ct, ncomp, count):
        bv = G['bufferViews'][bvi]; el = CS[ct] * ncomp; st = bv.get('byteStride', el); s = B0 + bv.get('byteOffset', 0) + off
        return [struct.unpack_from('<%d%s' % (ncomp, FM[ct]), raw, s + i * st) for i in range(count)]
    def plain(ai): q = G['accessors'][ai]; return view(q['bufferView'], q.get('byteOffset', 0), q['componentType'], NC[q['type']], q['count'])
    R = {'sha': sha, 'len': len(raw), 'note': ''}
    hn = [q for q in G['nodes'] if q.get('name') == 'head' and 'mesh' in q]
    if not hn: R['note'] = 'no draw named head'; return R
    mesh = G['meshes'][hn[0]['mesh']]; pp = mesh['primitives'][0]; names = mesh.get('extras', {}).get('targetNames', [])
    R['pos'] = plain(pp['attributes']['POSITION']); R['faces'] = G['accessors'][pp['indices']]['count'] // 3; R['shapes'] = len(names)
    R['part'] = [int(round(v[0])) for v in plain(pp['attributes']['_PART'])] if '_PART' in pp['attributes'] else None
    R['withN'] = sum(1 for t in pp.get('targets', []) if 'NORMAL' in t)
    if SHAPE not in names: R['note'] = 'no shape %s' % SHAPE; return R
    t = pp['targets'][names.index(SHAPE)]; R['k'] = names.index(SHAPE)
    if 'NORMAL' not in t: R['rows'] = None; return R
    a = G['accessors'][t['NORMAL']]; rows = {}
    if 'bufferView' in a:
        for i, v in enumerate(plain(t['NORMAL'])):
            if any(v): rows[i] = v
        R['stored'] = 'plain'
    if 'sparse' in a:
        sp = a['sparse']; cnt = sp['count']
        ix = [v[0] for v in view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], 1, cnt)]
        for i, v in zip(ix, view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), a['componentType'], 3, cnt)): rows[i] = v
        R['stored'] = 'sparse, %d rows' % cnt
    R['rows'] = rows; return R
ln = lambda v: (v[0] ** 2 + v[1] ** 2 + v[2] ** 2) ** 0.5
key = lambda p: (round(p[0], 6), round(p[1], 6), round(p[2], 6))
A = {}
for nme, path, want in (('THE STANDING FILM', SF, '1b847a62'), ('THE TRIAL', TR, '6a754a5a')):
    R = load(path); A[nme] = R
    P('A. %s %s: %d B, sha256 %s (%s). %s' % (nme, path, R['len'], R['sha'][:8], 'as kept' if R['sha'].startswith(want) else 'NOT ' + want, R['note']))
    if 'pos' not in R: continue
    pc = {}
    if R['part']:
        for v in R['part']: pc[v] = pc.get(v, 0) + 1
    P('   the head\'s draw: %d points, %d faces, %d shapes, of them with a stored NORMAL %d; points by _PART: %s' % (len(R['pos']), R['faces'], R['shapes'], R['withN'], ', '.join('_PART %d: %d' % kv for kv in sorted(pc.items())) or 'NO _PART'))
    if 'k' not in R: continue
    if R['rows'] is None: P('   %s is shape %d: it holds NO stored NORMAL at all' % (SHAPE, R['k'])); continue
    rows = R['rows']; part = R['part'] or [0] * len(R['pos'])
    P('   %s is shape %d: stored NORMAL %s; rows not nought %d' % (SHAPE, R['k'], R.get('stored'), sum(1 for v in rows.values() if any(v))))
    for p_ in sorted(set(part[i] for i in rows)):
        r = [i for i in rows if part[i] == p_ and any(rows[i])]; l = [ln(rows[i]) for i in r]
        if not r: P('   _PART %d: rows not nought 0' % p_); continue
        P('   _PART %d: %d rows not nought; his left (x over 0) %d, his right %d; rest x from %.1f to %.1f mm; the step\'s length %.3f to %.3f, mean %.3f' % (
            p_, len(r), sum(1 for i in r if R['pos'][i][0] > 0), sum(1 for i in r if R['pos'][i][0] < 0), min(R['pos'][i][0] for i in r) * 1000, max(R['pos'][i][0] for i in r) * 1000, min(l), max(l), sum(l) / len(l)))
    sk = {}
    for i in range(len(R['pos'])):
        if part[i] == 0: sk.setdefault(key(R['pos'][i]), i)
    pr = [i for i in rows if part[i] != 0 and any(rows[i])]
    tw = [(i, sk.get(key(R['pos'][i]))) for i in pr]
    P('   rows on the piece: %d; standing at a skin point\'s rest place %d; that skin point has a row %d; with the same step %d' % (
        len(pr), sum(1 for i, j in tw if j is not None), sum(1 for i, j in tw if j is not None and j in rows), sum(1 for i, j in tw if j is not None and j in rows and max(abs(rows[i][q] - rows[j][q]) for q in range(3)) < 1e-6)))
    P('   after the read: sha256 %s' % hashlib.sha256(open(path, 'rb').read()).hexdigest()[:8])
S_, T_ = A.get('THE STANDING FILM', {}), A.get('THE TRIAL', {})
if S_.get('rows') and T_.get('rows') and T_.get('part') and S_.get('part'):
    sk = {key(S_['pos'][i]): i for i in range(len(S_['pos'])) if S_['part'][i] == 0}
    tr = [i for i in T_['rows'] if T_['part'][i] == 0 and any(T_['rows'][i])]
    at = [(i, sk.get(key(T_['pos'][i]))) for i in tr]
    P('   THE TRIAL\'S %d SKIN ROWS on the standing film: a skin point at the same rest place %d; it has a row %d; with the same step %d' % (
        len(tr), sum(1 for i, j in at if j is not None), sum(1 for i, j in at if j is not None and j in S_['rows']), sum(1 for i, j in at if j is not None and j in S_['rows'] and max(abs(T_['rows'][i][q] - S_['rows'][j][q]) for q in range(3)) < 1e-6)))
elif 'pos' in S_ and 'pos' in T_:
    ks = set(key(p) for p in S_['pos'])
    P('   the standing film holds no row of the shape to set beside the trial\'s. Points of the trial\'s draw at a rest place the standing film has too: %d of %d' % (sum(1 for p in T_['pos'] if key(p) in ks), len(T_['pos'])))
# B. the records
try:
    rs = json.load(open(RS)); rt = json.load(open(RT))
    flat = lambda d: {k: json.dumps(v, sort_keys=True) for k, v in d.items()} if isinstance(d, dict) else {}
    fs_, ft = flat(rs), flat(rt)
    P('B. THE RECORDS: the standing film\'s %s (%d keys), the trial\'s %s (%d keys).' % (RS, len(fs_), RT, len(ft)))
    P('   keys in the trial\'s alone (%d): %s' % (len(set(ft) - set(fs_)), ' '.join(sorted(set(ft) - set(fs_)))[:330]))
    P('   keys in the standing film\'s alone (%d): %s' % (len(set(fs_) - set(ft)), ' '.join(sorted(set(fs_) - set(ft)))[:330]))
    dk = sorted(k for k in fs_ if k in ft and fs_[k] != ft[k])
    P('   keys in both whose words differ (%d): %s' % (len(dk), ' '.join(dk)[:330]))
    for k in ('shapesNormalsKept', 'oneLight', 'cornerBand'):
        P('   %s: the standing film\'s: %s || the trial\'s: %s' % (k, fs_.get(k, 'NOT THERE')[:150], ft.get(k, 'NOT THERE')[:150]))
except Exception as e:
    P('B. THE RECORDS: NOT READ (%s)' % str(e)[:120])
# C. my kept prints
fs = {'film': D + '/c218p.film.json', 'trial': D + '/c224p.trial.json', 'second': D + '/c229p.second.json'}
miss = [f for f in fs.values() if not os.path.exists(f)]
if miss: P('C. NO FILE: %s. NOT READ.' % ' '.join(miss))
else:
    J = {k: json.load(open(f)) for k, f in fs.items()}
    P('C. MY KEPT PRINTS: the standing film as the page drew it at 6:44 AM (%s), the trial at 8:39 AM, the second copy at 10:08 AM.' % str(J['film'].get('head'))[:60])
    for n in range(2):
        pit = {k: J[k]['hold']['pits'][n] for k in fs}; pa = {k: J[k]['hold']['c218']['patches'][n] for k in fs}
        g = lambda k: (pa[k]['X0'], pa[k]['X1'], pa[k]['Y0'], pa[k]['Y1'], tuple(pit[k]['box']), pa[k]['cx'])
        side = pit['film']['side']
        if not (g('film') == g('trial') == g('second')): P('   %s: the three do not stand at the same px (film %s; trial %s): NOT READ' % (side, str(g('film'))[:70], str(g('trial'))[:70])); continue
        X0, X1, Y0, Y1 = pa['film']['X0'], pa['film']['X1'], pa['film']['Y0'], pa['film']['Y1']; w = X1 - X0 + 1; N = w * (Y1 - Y0 + 1)
        x0, y0, x1, y1 = pit['film']['box']
        K = {k: [int(v) for v in pa[k]['k'][:N]] for k in fs}; Lm = {k: pa[k]['L'][:N] for k in fs}
        box = [i for i in range(N) if x0 <= X0 + i % w <= x1 and y0 <= Y0 + i // w <= y1]
        for k in ('film', 'trial', 'second'):
            hb = [i for i in box if K[k][i] == 1]; l = [Lm[k][i] / 10.0 for i in hb]
            P('   %s, %s: the box\'s hollow px %d, dark %d; Lum %.1f to %.1f, mean %.1f; at Lum 30 or over %d; at 20 or over %d; other px of the piece in the box %d' % (
                side, k, len(hb), sum(1 for v in l if v < DARK), min(l) if l else 0, max(l) if l else 0, sum(l) / len(l) if l else 0, sum(1 for v in l if v >= 30), sum(1 for v in l if v >= 20), sum(1 for i in box if K[k][i] in (2, 3, 4, 6))))
        for o in ('trial', 'second'):
            dif = [i for i in range(N) if K['film'][i] != K[o][i] or Lm['film'][i] != Lm[o][i]]; by = {}
            for i in dif: by[K['film'][i]] = by.get(K['film'][i], 0) + 1
            db = [i for i in dif if i in set(box) and K['film'][i] == 1]
            P('   %s: px of the patch that differ, the standing film against the %s: %d of %d (part differs %d); by part: %s; of the box\'s hollow px %d differ, by %.1f at most' % (
                side, 'trial' if o == 'trial' else 'second copy', len(dif), N, sum(1 for i in dif if K['film'][i] != K[o][i]), ', '.join('%s %d' % (nm(k), v) for k, v in sorted(by.items())) or 'none', len(db), max([abs(Lm['film'][i] - Lm[o][i]) for i in db] or [0]) / 10.0))
P('Read only. No fetch. Nothing started. Nothing made. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c234py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:400])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
