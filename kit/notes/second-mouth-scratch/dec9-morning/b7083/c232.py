# c232.py <print limit> <label of the second copy's answer>  -- B7083 (1) and (2), by file and from kept prints. No make, no start, no fetch.
#  A. From my three kept answers (c224p.trial.json, c224p.copy.json of 8:39 AM; <label>.second.json of 10:08 AM): the px that
#     differ trial against first copy, those among the px the 65 rows change (second copy differs from the trial) and those
#     BEYOND them, by the part that draws the px (the page's own part number per px). For each hollow or tooth px beyond:
#     the skin px among its 8 neighbours and how many of those differ. And over all px of the piece in the patch: does a
#     differing skin neighbour go with a differing px.
#  B. From the kept trial file, opened for reading only: the draws of the file; the faces of the head's draw by the _PART of
#     their corners; whether a face with a corner of the piece holds one of the 380 skin points with a row as a corner.
#  C. My tool's line: line 1580 of my kept copy against pipeline/mouth/fit_mouth.py at 9fb3d6fd (line 1499) and bcbbbe7c
#     (line 1580), read from my main clone's objects with GIT_NO_LAZY_FETCH=1: the line and the 6 lines of its block.
# It is a read. It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, os, struct, hashlib, subprocess
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; PIECE = {1, 2, 3, 4, 6}
TR = '/tmp/l11/s6650.film.glb'; SHAPE = 'mouthSmileLeft'; KEPT = D + '/s6650tool/fit_mouth.py'; REPO = '/home/user/workspace/vr-poker'
NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}
nm = lambda k: NAMES.get(k, 'part %d' % k)
out = []; P = out.append
P('c232.py: label %s. The trial 6a754a5a, the first copy 561730da (all 445 rows nought), the second copy 798744e2 (the 65 nought, the 380 kept); the film tier, the hold.' % label)
fs = {'second': '%s/%s.second.json' % (D, label), 'trial': D + '/c224p.trial.json', 'copy': D + '/c224p.copy.json'}
miss = [f for f in fs.values() if not os.path.exists(f)]
if miss: P('A. NO FILE: %s. NOT READ.' % ' '.join(miss))
else:
    J = {k: json.load(open(f)) for k, f in fs.items()}; S, T, C = 'second', 'trial', 'copy'
    for n in range(2):
        pit = {k: J[k]['hold']['pits'][n] for k in fs}; pa = {k: J[k]['hold']['c218']['patches'][n] for k in fs}
        g = lambda k: (pa[k]['X0'], pa[k]['X1'], pa[k]['Y0'], pa[k]['Y1'], tuple(pit[k]['box']), pa[k]['cx'])
        side = pit[S]['side']
        if not (g(S) == g(T) == g(C)): P('A. %s: the three do not stand at the same px: NOT READ' % side); continue
        X0, X1, Y0, Y1 = pa[S]['X0'], pa[S]['X1'], pa[S]['Y0'], pa[S]['Y1']; w = X1 - X0 + 1; h = Y1 - Y0 + 1; N = w * h
        xy = [(X0 + i % w, Y0 + i // w) for i in range(N)]
        K = {k: [int(v) for v in pa[k]['k'][:N]] for k in fs}; Lm = {k: pa[k]['L'][:N] for k in fs}
        df = lambda a, b, i: K[a][i] != K[b][i] or Lm[a][i] != Lm[b][i]
        dTC = [i for i in range(N) if df(T, C, i)]; sTC = set(dTC); d30 = set(i for i in range(N) if df(S, T, i))
        beyond = [i for i in dTC if i not in d30]; both = [i for i in dTC if i in d30]
        P('A. %s (patch x %d to %d, y %d to %d): px whose part differs between any two of the three answers: %d. Px that differ trial against first copy: %d; of them among the %d px the 65 rows change: %d; BEYOND those: %d' % (
            side, X0, X1, Y0, Y1, sum(1 for i in range(N) if not (K[S][i] == K[T][i] == K[C][i])), len(dTC), len(d30), len(both), len(beyond)))
        by = {}
        for i in beyond: by.setdefault(K[T][i], []).append(i)
        P('   BEYOND, by the part that draws the px: %s' % '; '.join('%s %d (columns %d to %d, rows %d to %d; Lum on the trial over the first copy from %.1f to %.1f)' % (
            nm(k), len(v), min(xy[i][0] for i in v), max(xy[i][0] for i in v), min(xy[i][1] for i in v), max(xy[i][1] for i in v),
            min(Lm[T][i] - Lm[C][i] for i in v) / 10.0, max(Lm[T][i] - Lm[C][i] for i in v) / 10.0) for k, v in sorted(by.items())))
        P('   AMONG the %d px the 65 rows change and differing trial against first copy, by part: %s; px of the %d that the trial and the first copy draw alike: %d' % (
            len(d30), ', '.join('%s %d' % (nm(k), sum(1 for i in both if K[T][i] == k)) for k in sorted(set(K[T][i] for i in both))) or 'none', len(d30), len(d30) - len(both)))
        def nb(i):
            x, y = i % w, i // w
            return [(y + dy) * w + (x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx or dy) and 0 <= x + dx < w and 0 <= y + dy < h]
        edge = lambda i: i % w in (0, w - 1) or i // w in (0, h - 1)
        ns = [i for i in beyond if K[T][i] != 7]
        a = b = c = 0; lines = []
        for i in ns:
            sk = [j for j in nb(i) if K[T][j] == 7]; skd = [j for j in sk if j in sTC]
            if skd: a += 1
            elif sk: b += 1
            else: c += 1
            lines.append('%d,%d %s %.1f to %.1f, skin neighbours %d, of them differing %d%s' % (xy[i][0], xy[i][1], nm(K[T][i]), Lm[C][i] / 10.0, Lm[T][i] / 10.0, len(sk), len(skd), ' (on the patch\'s edge)' if edge(i) else ''))
        P('   THE %d HOLLOW OR TOOTH PX BEYOND: with a differing skin px among the 8 neighbours %d; with skin neighbours, none differing %d; with no skin neighbour %d' % (len(ns), a, b, c))
        for q in range(0, min(len(lines), 12), 4): P('      (x,y part, Lum first copy to trial) ' + '; '.join(lines[q:q + 4]))
        pc = [i for i in range(N) if K[T][i] in PIECE]
        wd = [i for i in pc if any(K[T][j] == 7 and j in sTC for j in nb(i))]; swd = set(wd); wo = [i for i in pc if i not in swd]
        P('   ALL %d PX OF THE PIECE in the patch: with a differing skin px among the 8 neighbours %d, of them differing themselves %d (among the 65 rows\' px %d); with none %d, of them differing %d (among the 65 rows\' px %d)' % (
            len(pc), len(wd), sum(1 for i in wd if i in sTC), sum(1 for i in wd if i in sTC and i in d30), len(wo), sum(1 for i in wo if i in sTC), sum(1 for i in wo if i in sTC and i in d30)))
# B. the kept trial file, read only
raw = open(TR, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
jl = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; FM = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def view(bvi, off, ct, ncomp, count):
    bv = G['bufferViews'][bvi]; el = CS[ct] * ncomp; st = bv.get('byteStride', el); s = B0 + bv.get('byteOffset', 0) + off
    return [struct.unpack_from('<%d%s' % (ncomp, FM[ct]), raw, s + i * st) for i in range(count)]
def plain(ai): q = G['accessors'][ai]; return view(q['bufferView'], q.get('byteOffset', 0), q['componentType'], NC[q['type']], q['count'])
hn = [q for q in G['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mesh = G['meshes'][hn['mesh']]; pp = mesh['primitives'][0]
names = mesh.get('extras', {}).get('targetNames', [])
dr = []
for q in G['nodes']:
    if 'mesh' not in q: continue
    for pr in G['meshes'][q['mesh']]['primitives']:
        dr.append((q.get('name', '?'), pr['attributes'].get('POSITION'), G['accessors'][pr['attributes']['POSITION']]['count'], G['accessors'][pr['indices']]['count'] // 3 if 'indices' in pr else 0, len(pr.get('targets', [])), '_PART' in pr['attributes']))
P('B. THE TRIAL FILE %s, sha256 %s, read only. Its draws (name: points, faces, shapes, _PART or none): %s' % (TR, sha[:8], '; '.join('%s: %d, %d, %d, %s' % (d[0], d[2], d[3], d[4], '_PART' if d[5] else 'none') for d in dr[:12])))
hp = pp['attributes']['POSITION']
P('   draws other than the head\'s: %d; of them reading the head\'s own points (the same POSITION accessor): %d' % (sum(1 for d in dr if d[1] != hp), sum(1 for d in dr if d[1] == hp) - 1))
if SHAPE not in names or '_PART' not in pp['attributes']: P('   no shape %s or no _PART on the head\'s draw: NOT READ' % SHAPE)
else:
    part = [int(round(v[0])) for v in plain(pp['attributes']['_PART'])]; tri = [v[0] for v in plain(pp['indices'])]
    a_ = G['accessors'][pp['targets'][names.index(SHAPE)]['NORMAL']]; sp = a_['sparse']; cnt = sp['count']
    idx = [v[0] for v in view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], 1, cnt)]
    s380 = set(i for i in idx if part[i] == 0); s65 = set(i for i in idx if part[i] != 0)
    F = [tri[i:i + 3] for i in range(0, len(tri), 3)]; cl = {}
    for f in F: k = tuple(sorted(set(part[v] for v in f))); cl[k] = cl.get(k, 0) + 1
    P('   THE HEAD\'S DRAW: %d points, %d faces. Faces by the _PART of their corners: %s' % (len(part), len(F), '; '.join('%s: %d' % ('_PART ' + ' and '.join(str(x) for x in k), v) for k, v in sorted(cl.items()))))
    pf = [f for f in F if any(part[v] != 0 for v in f)]
    P('   FACES WITH A CORNER OF THE PIECE (_PART over 0): %d; of them with a corner among the 380 skin points with a row: %d; with any skin point as a corner: %d; with a corner among the 65: %d. Rows: %d skin points, %d of the piece' % (
        len(pf), sum(1 for f in pf if any(v in s380 for v in f)), sum(1 for f in pf if any(part[v] == 0 for v in f)), sum(1 for f in pf if any(v in s65 for v in f)), len(s380), len(s65)))
P('   The trial file after the read: sha256 %s' % hashlib.sha256(open(TR, 'rb').read()).hexdigest()[:8])
# C. my tool's line
kl = open(KEPT).read().split('\n'); KL = kl[1579]
P('C. MY TOOL\'S LINE, my kept copy %s (sha256 %s), line 1580: %s' % (KEPT, hashlib.sha256(open(KEPT, 'rb').read()).hexdigest()[:12], KL.strip()[:140]))
P('   its block, lines 1576 to 1581: %s' % ' | '.join(s.strip()[:60] for s in kl[1575:1581]))
env = dict(os.environ, GIT_NO_LAZY_FETCH='1', GIT_OPTIONAL_LOCKS='0')
def sets(lines, word): return [(i + 1, s.strip()) for i, s in enumerate(lines) if s.strip().startswith(word + ' =') or (word + ' = ') in s and 'def ' not in s and s.strip().split(' = ')[0].replace(',', ' ').split()[-1:] == [word]]
for ref, ln in (('9fb3d6fd', 1499), ('bcbbbe7c', 1580)):
    try:
        r = subprocess.run(['git', '-C', REPO, 'show', ref + ':pipeline/mouth/fit_mouth.py'], capture_output=True, text=True, timeout=20, env=env)
    except Exception as e:
        P('   %s: git did not answer (%s): NOT READ' % (ref, str(e)[:60])); continue
    if r.returncode: P('   %s: the file\'s bytes are not in my clone (rc %d): NOT READ' % (ref, r.returncode)); continue
    gl = r.stdout.split('\n')
    line = '   %s, line %d: the line my kept copy\'s: %s; the 6 lines of its block (%d to %d) my kept copy\'s 1576 to 1581: %s' % (
        ref, ln, 'YES' if gl[ln - 1] == KL else 'NO', ln - 4, ln + 1, 'YES' if gl[ln - 5:ln + 1] == kl[1575:1581] else 'NO')
    for wd_ in ('used_rows', 'loop_rows', 'n_new', 'shape_normals'):
        a1 = sets(kl, wd_); a2 = sets(gl, wd_)
        line += '; %s is set at line %s there (kept copy %s), the same words: %s' % (wd_, ','.join(str(x[0]) for x in a2[:3]) or 'none', ','.join(str(x[0]) for x in a1[:3]) or 'none', 'YES' if [x[1] for x in a1] == [x[1] for x in a2] else 'NO')
    P(line)
P('Read only. No fetch. Nothing started. Nothing made. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c232py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:400])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
