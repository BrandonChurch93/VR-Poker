# c283.py <limit> <label> <glb A> <glb B>
# By file, read only (B7286 ASK 2). The lip loop as my check counts it (lines 1013 to 1022 of the scratch check): the rows of the head
# draw marked skin (_PART 0) that stand where a row of the mouth's piece stands (_PART over 0), x, y, z each rounded at 0.01 mm.
# For each of the two files: the loop's count, its row of least x and of most x (the two corner points).
# Then: the loop rows of A that are no loop rows of B and the other way; for each, the piece rows that stand with it in the file where
# it is a loop row, and how far those piece rows stand from it in the other file (mm, x y z).
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]
out = []
def P(s): out.append(s)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(js, bn, ai):
    a = js['accessors'][ai]; bv = js['bufferViews'][a['bufferView']]; f, sz = CT[a['componentType']]; n = NC[a['type']]
    base = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or sz * n
    r = np.zeros((a['count'], n))
    for k in range(n): r[:, k] = np.ndarray((a['count'],), dtype=np.dtype('<' + f), buffer=bn, offset=base + k * sz, strides=(stride,))
    return r
def head_of(path):
    b = open(path, 'rb').read(); sha = hashlib.sha256(b).hexdigest()[:12]
    off = 12; js = None; bn = None
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
        elif ty == 0x004E4942 and bn is None: bn = ch
    best = None
    for m in js['meshes']:
        for p in m['primitives']:
            at = p['attributes']
            if 'POSITION' in at and '_PART' in at and (best is None or js['accessors'][at['POSITION']]['count'] > best[1]): best = (m.get('name', '?'), js['accessors'][at['POSITION']]['count'], at)
    if best is None: return sha, None, None, None, None
    pos = acc(js, bn, best[2]['POSITION']); prt = np.floor(acc(js, bn, best[2]['_PART'])[:, 0] + 0.5).astype(int)
    return sha, best[0], pos, prt, len(b)
def keys(pos): return [tuple(int(v) for v in np.floor(pos[i] * 1e5 + 0.5)) for i in range(len(pos))]
def loop(pos, prt):
    k = keys(pos); piece = {}
    for i in range(len(pos)):
        if prt[i] > 0: piece.setdefault(k[i], []).append(i)
    lp = [i for i in range(len(pos)) if prt[i] == 0 and k[i] in piece]
    return lp, piece, k
H = []
for g in sys.argv[3:5]:
    sha, nm, pos, prt, nb = head_of(g)
    if pos is None: P('FILE %s: sha256 %s: no draw with POSITION and _PART: NOT READ.' % (g, sha)); continue
    lp, piece, k = loop(pos, prt)
    ia = min(lp, key=lambda i: (pos[i, 0], i)); ib = max(lp, key=lambda i: (pos[i, 0], -i))
    P('FILE %s: sha256 %s, %d bytes; the head (%s) %d rows, %d marked skin, %d of the piece. THE LOOP: %d rows. Row of least x: %d at %s mm; row of most x: %d at %s mm.' % (
        g, sha, nb, nm, len(pos), int((prt == 0).sum()), int((prt > 0).sum()), len(lp), ia, ', '.join('%.3f' % (v * 1000) for v in pos[ia]), ib, ', '.join('%.3f' % (v * 1000) for v in pos[ib])))
    H.append((sha, pos, prt, lp, piece, k))
if len(H) == 2:
    (sa, pa, ra, la, pca, ka), (sb, pb, rb, lb, pcb, kb) = H
    same_n = len(pa) == len(pb)
    P('THE TWO: rows %d and %d. Rows whose place differs between the two (over 0.0005 mm): %s. Rows whose mark (_PART) differs: %s.' % (len(pa), len(pb),
        ('%d: %s' % (int((np.abs(pa - pb).max(axis=1) > 5e-7).sum()), ', '.join('%d (by %s mm)' % (i, ', '.join('%.3f' % ((pb[i, c] - pa[i, c]) * 1000) for c in range(3))) for i in np.where(np.abs(pa - pb).max(axis=1) > 5e-7)[0][:14]))) if same_n else 'NOT READ, the counts differ',
        str(int((ra != rb).sum())) if same_n else 'NOT READ'))
    for (nm1, s1, p1, l1, pc1, k1, nm2, s2, p2, l2) in (('A', sa, pa, la, pca, ka, 'B', sb, pb, lb), ('B', sb, pb, lb, pcb, kb, 'A', sa, pa, la)):
        only = sorted(set(l1) - set(l2))
        P('LOOP ROWS OF %s (%s) THAT ARE NO LOOP ROWS OF %s (%s): %d.' % (nm1, s1, nm2, s2, len(only)))
        for i in only:
            tw = pc1[k1[i]]
            P('   skin row %d at %s mm; in %s the piece rows with it: %s; in %s those piece rows stand from it by: %s' % (i, ', '.join('%.3f' % (v * 1000) for v in p1[i]), nm1, ', '.join(str(t) for t in tw), nm2,
                ('; '.join('%d: %s mm' % (t, ', '.join('%.3f' % ((p2[t, c] - p2[i, c]) * 1000) for c in range(3))) for t in tw)) if same_n else 'NOT READ'))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
full = '/tmp/l99/c283py.%s.full.txt' % LAB
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:520])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
