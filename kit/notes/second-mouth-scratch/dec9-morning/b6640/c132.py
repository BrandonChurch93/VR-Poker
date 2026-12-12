#!/usr/bin/env python3
# c132.py <fitted film glb (the base)> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <scratch head glb>
# B6640 (2) (b), (c): by file and by sum, no draw, no fit, no build. Writes nothing. See c132.words.txt.
# It runs c125.py's own first part to the letter out of /tmp/l99/c125.py (which runs c123.py's): the base film file's read,
# the lay through the page's printed matrices, the front triangle at a px, the lamps' sum, the stored normals and the
# probe's "turned" normals of the c124 still, and c125's own check G1 against the probe's print.
# Then: the scratch head's normals AT THE HOLD (rest normal + sum of the page's printed weights times the shape's NORMAL
# step, made unit) are carried onto the base's head rows: a base row takes the scratch row at the same rest place
# (to 1 micrometre) whose rest normal is nearest; a base row with no such row (my piece's rows, skin my fit moved)
# keeps its stored normal and is counted apart.
# Printed: how the scratch head's hold normals stand to the probe's turned normals (the still c124 drew), over the rows
# that carry a step and at row 1's px (the low end's 19, the +x end's 7, the dark px of the four columns that the turned
# still newly darkened), with the lamps' sum for stored, turned and scratch. The sum is my c123 sum; its score against the
# page stands in c125.out; it leaves out the wrap term of lights.ts line 1511.
# Print limit as an argument; the count of lines left out is printed.
import sys, re, json, struct, hashlib
import numpy as np
from scipy.spatial import cKDTree
SCR = sys.argv[7]
SRC5 = open('/tmp/l99/c125.py').read().split('\n')
a5 = [k for k, s in enumerate(SRC5) if s.startswith('import sys, re')][0]; b5 = [k for k, s in enumerate(SRC5) if s.strip() == "# (2) the sum's score against the page"][0]
exec('\n'.join(SRC5[a5:b5]))
a6 = [k for k, s in enumerate(SRC5) if s.startswith('run = {}')][0]; b6 = [k for k, s in enumerate(SRC5) if s.startswith("out('G4")][0]
exec('\n'.join(SRC5[a6:b6]))
# ---- the scratch head
raw = open(SCR, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J2 = json.loads(raw[20:20 + jl]); BIN2 = raw[20 + jl + 8:]
CT2 = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
def acc2(i):
    a = J2['accessors'][i]; dt = np.dtype(CT2[a['componentType']]); n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    if 'bufferView' not in a: arr = np.zeros((a['count'], n))
    else:
        bv = J2['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or dt.itemsize * n
        if st == dt.itemsize * n: arr = np.frombuffer(BIN2, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
        else: arr = np.stack([np.frombuffer(BIN2, dtype=dt, count=n, offset=off + k * st) for k in range(a['count'])])
    arr = np.array(arr, dtype=np.float64); nd = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}
    if a.get('normalized') and 'bufferView' in a: arr = np.maximum(arr / nd[a['componentType']], -1.0)
    sp = a.get('sparse')
    if sp:
        bi = J2['bufferViews'][sp['indices']['bufferView']]; ii = np.frombuffer(BIN2, dtype=CT2[sp['indices']['componentType']], count=sp['count'], offset=bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
        bw = J2['bufferViews'][sp['values']['bufferView']]; v = np.frombuffer(BIN2, dtype=dt, count=sp['count'] * n, offset=bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n).astype(np.float64)
        if a.get('normalized'): v = np.maximum(v / nd[a['componentType']], -1.0)
        arr[ii] = v
    return arr
nd2 = [q for q in J2['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; m2 = J2['meshes'][nd2['mesh']]; p2 = m2['primitives'][0]; names2 = list(m2.get('extras', {}).get('targetNames', []))
PS = acc2(p2['attributes']['POSITION']); NS = acc2(p2['attributes']['NORMAL']); NS = NS / np.maximum(np.linalg.norm(NS, axis=1, keepdims=True), 1e-30)
Wh = draws['head']['w']; add = np.zeros_like(NS); carried = []; none = []
for k, t in enumerate(p2.get('targets', [])):
    nmk = names2[k] if k < len(names2) else '?'
    if nmk in Wh and Wh[nmk] != 0:
        st = acc2(t['NORMAL']) if 'NORMAL' in t else None
        if st is not None and np.abs(st).max() > 1e-9: add += Wh[nmk] * st; carried.append('%s=%.3g' % (nmk, Wh[nmk]))
        else: none.append(nmk)
NH = NS + add; NH = NH / np.maximum(np.linalg.norm(NH, axis=1, keepdims=True), 1e-30); stepped = np.abs(add).max(1) > 1e-9
out('THE SCRATCH HEAD: %s, sha256 %s; head rows %d. The page\'s printed weights at the hold that are not 0: %d shapes; of them with a NORMAL step not 0: %s; with none: %s. Rows whose normal the hold turns: %d' % (
    SCR, hashlib.sha256(raw).hexdigest()[:8], len(PS), len([k for k in Wh if Wh[k] != 0]), ', '.join(carried), ', '.join(none), int(stepped.sum())))
# ---- carried onto the base's head rows
tree = cKDTree(PS); near = tree.query_ball_point(P0, 1e-6); src = np.full(len(P0), -1); offn = np.zeros(len(P0))
for i, c in enumerate(near):
    if c:
        d = [float(np.degrees(np.arccos(np.clip(NS[j] @ N0[i], -1, 1)))) for j in c]; j = int(np.argmin(d)); src[i] = c[j]; offn[i] = d[j]
ok = src >= 0; NSC = N0.copy(); NSC[ok] = NH[src[ok]]; st_b = np.zeros(len(P0), bool); st_b[ok] = stepped[src[ok]]
part = hd['part']
out('CARRIED ONTO THE BASE\'S HEAD (%d rows): rows with a scratch row at the same rest place %d (their rest normals apart by over 0.5 deg: %d); rows with none %d (marked skin %d, my piece\'s parts %d): these keep the stored normal. Base rows that take a step at the hold: %d' % (
    len(P0), int(ok.sum()), int((offn[ok] > 0.5).sum()), int((~ok).sum()), int(((~ok) & (part == 0)).sum()), int(((~ok) & (part != 0)).sum()), int(st_b.sum())))
dS = dg(N0, NSC); dT = dg(N0, NT); dST = dg(NSC, NT)
out('THE SCRATCH HEAD\'S HOLD NORMALS AGAINST THE PROBE\'S TURNED (the c124 still), over the %d base rows that take a step: stored to scratch mean %.1f deg; stored to turned mean %.1f deg; scratch to turned mean %.1f deg, median %.1f deg; within 5 deg %d, within 10 deg %d, over 20 deg %d. Over the %d skin rows the probe turned by over 1 deg that take NO scratch step: stored to turned mean %.1f deg' % (
    int(st_b.sum()), dS[st_b].mean(), dT[st_b].mean(), dST[st_b].mean(), float(np.median(dST[st_b])), int((dST[st_b] <= 5).sum()), int((dST[st_b] <= 10).sum()), int((dST[st_b] > 20).sum()),
    int(((~st_b) & (dT > 1) & (part == 0)).sum()), float(dT[(~st_b) & (dT > 1) & (part == 0)].mean()) if ((~st_b) & (dT > 1) & (part == 0)).any() else 0.0))
# ---- at row 1's px
def px_read(bx, y):
    f = front(bx + 642 + 0.5, y + 0.5)
    if f is None: return None
    z, nm, t, w = f
    if nm != 'head': return dict(nm=nm)
    i = tri[t]; G = w[0] * hd['W'][i[0]] + w[1] * hd['W'][i[1]] + w[2] * hd['W'][i[2]]
    def nrm(N):
        n = NM @ (w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]); return n / np.linalg.norm(n)
    n0, nt, ns = nrm(N0), nrm(NT), nrm(NSC)
    return dict(nm=nm, pts=[int(v) for v in i], held=int(ok[i].sum()), step=int(st_b[i].sum()), a0s=ang(n0, ns), a0t=ang(n0, nt), ast=ang(ns, nt), E0=light(G, n0, 'A')[0], Et=light(G, nt, 'A')[0], Es=light(G, ns, 'A')[0])
skinpx = [(x, y) for x, y, inside in rowpx if (x, y) in c112 and c112[(x, y)]['draw'] == 'head' and 'skin' in c112[(x, y)]['part']]
r0 = row1('first'); rT = row1('turned'); newc = [bx for bx in sorted(rT) if rT[bx][1] and not r0[bx][1]]; newpx = [(bx, y) for bx in newc for y in rT[bx][1]]
def group(nm, pxs, each):
    R = [(p, px_read(*p)) for p in pxs]; H = [(p, r) for p, r in R if r and r['nm'] == 'head']
    if not H: out('%s: %d px; none with a head triangle in front in the lay' % (nm, len(pxs))); return
    m = lambda k: float(np.mean([r[k] for p, r in H]))
    out('%s: %d px, %d with a head triangle in front in the lay. Px whose three points all have a scratch row: %d; px where a point takes a scratch step at the hold: %d. Mean angles: stored to scratch %.1f deg, stored to turned %.1f deg, scratch to turned %.1f deg. The lamps\' sum in the mean: stored %.4f, turned %.4f, scratch %.4f. Px where the sum says lighter than stored: turned %d, scratch %d; darker: turned %d, scratch %d; the page\'s turned still against the first at these px: lighter by 3 Lum or more %d, darker by 3 or more %d' % (
        nm, len(pxs), len(H), sum(1 for p, r in H if r['held'] == 3), sum(1 for p, r in H if r['step'] > 0), m('a0s'), m('a0t'), m('ast'), m('E0'), m('Et'), m('Es'),
        sum(1 for p, r in H if r['Et'] > r['E0'] * 1.02), sum(1 for p, r in H if r['Es'] > r['E0'] * 1.02), sum(1 for p, r in H if r['Et'] < r['E0'] * 0.98), sum(1 for p, r in H if r['Es'] < r['E0'] * 0.98),
        sum(1 for p, r in H if L('turned', *p) - L('first', *p) >= 3), sum(1 for p, r in H if L('turned', *p) - L('first', *p) <= -3)))
    if each:
        out('%s, px by px (box x,y: points with a step of 3; stored to scratch, scratch to turned deg; sum stored>turned>scratch; the page first>turned Lum): %s' % (nm, ' | '.join(
            '%d,%d: %d; %.0f, %.0f; %.3f>%.3f>%.3f; %.0f>%.0f' % (p[0], p[1], r['step'], r['a0s'], r['ast'], r['E0'], r['Et'], r['Es'], L('first', *p), L('turned', *p)) for p, r in H)))
group('ROW 1\'S LOW END (skin px at box x 134 to 142)', [p for p in skinpx if p[0] <= 142], False)
group('ROW 1\'S +x END (the 7 skin px)', [p for p in skinpx if p[0] >= 256], True)
group('THE COLUMNS THE TURNED STILL NEWLY DARKENED %s' % newc, newpx, True)
done()
