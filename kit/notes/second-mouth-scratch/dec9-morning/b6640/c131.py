#!/usr/bin/env python3
# c131.py <scratch head glb> <the fit's own input head glb> <x0> <y0> <z0> <x1> <y1> <z1> <print limit>
# B6640 (2): one read BY FILE of Donnie's scratch film head beside the film head my piece is fitted to. No draw, no fit,
# no build; reads two files, writes none.
# The box is my fit's own "mouthBoxMm" (pipeline/mouth/fit/donnie.json line 62 at bcbbbe7c), in mm of the head's own rest
# space, as fit_mouth.py line 422 uses it (points times 1000).
# (a) what my fit's tools ask of a head, by their lines at bcbbbe7c (read by c122.sh, prints c122e.out and c122f.out),
#     checked on the scratch head's own json: glbio.py 11 (glTF), 101 (no skins, no animations); fit_mouth.py 412 (the
#     shapes' keys are POSITION, or NORMAL and POSITION, or none); teeth_nodes.py 40 (each shape has POSITION and nothing
#     but POSITION and NORMAL), 48 (names as many as shapes).
# (b) rows, shapes, normals: the two heads' draws side by side: rows, triangles, each attribute and each shape by sha256
#     of its numbers and by the largest difference; inside the box: rows, the shapes' NORMAL rows that are not 0, the
#     angle a shape turns the rest normal by at weight 1, and at the laugh's hold (the weights my kept c124 log prints:
#     jawOpen 0.6, mouthSmile 0.75, cheekSquint 0.5, mouthLowerDown 0.4, mouthUpperUp 0.22, browInnerUp 0.36,
#     browOuterUp 0.34 left and 0.38 right) the angle between the rest normal and the normal with the steps added
#     (rest + sum of weight times step, made unit: the sum three's shader makes; BY FILE, not drawn).
# Print limit as an argument; the count of lines left out is printed.
import sys, json, struct, hashlib
import numpy as np
A_, B_ = sys.argv[1:3]; BOX = [float(v) for v in sys.argv[3:9]]; LIM = int(sys.argv[9]) if len(sys.argv) > 9 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1600] + (' ...[%d letters left out]' % (len(s) - 1600) if len(s) > 1600 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
class G:
    def __init__(self, path):
        self.path = path; raw = open(path, 'rb').read(); self.bytes = len(raw); self.sha = hashlib.sha256(raw).hexdigest(); self.magic = raw[:4]
        jl = struct.unpack('<I', raw[12:16])[0]; self.J = json.loads(raw[20:20 + jl]); self.BIN = raw[20 + jl + 8:]
    def acc(self, i):
        J, BIN = self.J, self.BIN; a = J['accessors'][i]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
        if 'bufferView' not in a: arr = np.zeros((a['count'], n))
        else:
            bv = J['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or dt.itemsize * n
            if st == dt.itemsize * n: arr = np.frombuffer(BIN, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
            else: arr = np.stack([np.frombuffer(BIN, dtype=dt, count=n, offset=off + k * st) for k in range(a['count'])])
            arr = arr.astype(np.float64)
            if a.get('normalized'): arr = np.maximum(arr / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']], -1.0)
        sp = a.get('sparse')
        if sp:
            arr = np.array(arr, dtype=np.float64)
            bi = J['bufferViews'][sp['indices']['bufferView']]; ii = np.frombuffer(BIN, dtype=CT[sp['indices']['componentType']], count=sp['count'], offset=bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
            bw = J['bufferViews'][sp['values']['bufferView']]; v = np.frombuffer(BIN, dtype=dt, count=sp['count'] * n, offset=bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n).astype(np.float64)
            if a.get('normalized'): v = np.maximum(v / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']], -1.0)
            arr[ii] = v
        return np.array(arr, dtype=np.float64)
    def draws(self):
        d = []
        for q in self.J.get('nodes', []):
            if 'mesh' in q:
                m = self.J['meshes'][q['mesh']]; d.append((q.get('name', '(no name)'), m, q))
        return d
sh = lambda a: hashlib.sha256(np.ascontiguousarray(np.round(a, 7)).tobytes()).hexdigest()[:8]
S, F = G(A_), G(B_)
for nm, g in (('THE SCRATCH HEAD', S), ("THE FIT'S INPUT HEAD", F)):
    J = g.J; dr = g.draws()
    out('%s: %s; %d B; sha256 %s; nodes %d, with a mesh %d (%s); nodes with children %d; skins %d; animations %d; materials %d; images %d (bytes %s); textures %d; extensions used %s' % (
        nm, g.path, g.bytes, g.sha[:8], len(J.get('nodes', [])), len(dr), ', '.join('%s: %d prim' % (n, len(m['primitives'])) for n, m, q in dr), sum(1 for q in J.get('nodes', []) if q.get('children')), len(J.get('skins', [])), len(J.get('animations', [])),
        len(J.get('materials', [])), len(J.get('images', [])), [J['bufferViews'][im['bufferView']]['byteLength'] if 'bufferView' in im else 'uri' for im in J.get('images', [])], len(J.get('textures', [])), J.get('extensionsUsed', [])))
def head(g):
    c = [(n, m, q) for n, m, q in g.draws() if m['primitives'][0].get('targets')]
    c.sort(key=lambda t: -g.J['accessors'][t[1]['primitives'][0]['attributes']['POSITION']]['count']); return c[0] if c else None
hs, hf = head(S), head(F)
if not hs or not hf: out('a file has no draw with shapes; no read'); done()
def facts(g, h):
    n, m, q = h; p = m['primitives'][0]; T = p.get('targets', []); names = list(m.get('extras', {}).get('targetNames', []))
    keys = sorted({k for t in T for k in t}); return dict(node=n, attrs=sorted(p['attributes']), rows=g.J['accessors'][p['attributes']['POSITION']]['count'], tris=g.J['accessors'][p['indices']]['count'] // 3, T=T, names=names, keys=keys,
        nN=sum(1 for t in T if 'NORMAL' in t), sparse=sum(1 for t in T for k in t if 'sparse' in g.J['accessors'][t[k]]), p=p, extras=sorted(m.get('extras', {})), nodeKeys=sorted(q))
fs, ff = facts(S, hs), facts(F, hf)
for nm, f in (('THE SCRATCH HEAD', fs), ("THE FIT'S INPUT HEAD", ff)):
    out('%s, its draw with shapes: node %s (keys %s); attributes %s; rows %d; triangles %d; shapes %d, names %d; the shapes\' keys %s; shapes with NORMAL %d; shape accessors stored sparsely %d; the mesh\'s extras %s' % (
        nm, f['node'], f['nodeKeys'], f['attrs'], f['rows'], f['tris'], len(f['T']), len(f['names']), f['keys'], f['nN'], f['sparse'], f['extras']))
# ---- (a)
a1 = S.magic == b'glTF'; a2 = not S.J.get('skins') and not S.J.get('animations'); a3 = fs['keys'] in (['POSITION'], [], ['NORMAL', 'POSITION'])
a4 = all('POSITION' in t and set(t) <= {'POSITION', 'NORMAL'} for t in fs['T']); a5 = len(fs['names']) == len(fs['T']); a6 = len(hs[1]['primitives']) == 1
out('(a) BY FILE, the scratch head against my tools\' own lines at bcbbbe7c: glbio.py 11 (glTF): %s; glbio.py 101 (no skins, no animations): %s; fit_mouth.py 412 (the shapes\' keys POSITION, or NORMAL and POSITION, or none): %s; teeth_nodes.py 40 (each shape has POSITION, and nothing but POSITION and NORMAL): %s; teeth_nodes.py 48 (names as many as shapes): %s; one primitive on the draw: %s; _PART on the draw: %s (fit_mouth.py 407 gives the mark where a head has none)' % (
    a1, a2, a3, a4, a5, a6, '_PART' in fs['attrs']))
# ---- (b)
ps, pf = fs['p'], ff['p']; same_rows = fs['rows'] == ff['rows']
for k in sorted(set(ps['attributes']) | set(pf['attributes'])):
    if k not in ps['attributes'] or k not in pf['attributes']: out('(b) ATTRIBUTE %s: in the scratch head %s, in the fit\'s input %s' % (k, k in ps['attributes'], k in pf['attributes'])); continue
    x, y = S.acc(ps['attributes'][k]), F.acc(pf['attributes'][k])
    out('(b) ATTRIBUTE %s: sha of the numbers %s against %s; %s' % (k, sh(x), sh(y), ('rows that differ %d of %d, the largest difference %.3g' % (int((np.abs(x - y).max(1) > 1e-7).sum()), len(x), float(np.abs(x - y).max()))) if x.shape == y.shape else 'shapes of the tables differ: %s against %s' % (x.shape, y.shape)))
ix, iy = S.acc(ps['indices']).astype(int).ravel(), F.acc(pf['indices']).astype(int).ravel()
out('(b) TRIANGLES: %d against %d; the same row numbers in the same order: %s' % (len(ix) // 3, len(iy) // 3, len(ix) == len(iy) and bool((ix == iy).all())))
out('(b) SHAPES\' NAMES: the same names in the same order: %s; only in the scratch head %s; only in the fit\'s input %s' % (fs['names'] == ff['names'], [n for n in fs['names'] if n not in ff['names']][:12], [n for n in ff['names'] if n not in fs['names']][:12]))
PS = S.acc(ps['attributes']['POSITION']); NS = S.acc(ps['attributes']['NORMAL']); PF = F.acc(pf['attributes']['POSITION'])
inb = lambda P: (P[:, 0] * 1000 >= BOX[0]) & (P[:, 0] * 1000 <= BOX[3]) & (P[:, 1] * 1000 >= BOX[1]) & (P[:, 1] * 1000 <= BOX[4]) & (P[:, 2] * 1000 >= BOX[2]) & (P[:, 2] * 1000 <= BOX[5])
bs, bf = inb(PS), inb(PF)
out('(b) INSIDE THE BOX (my fit\'s mouthBoxMm %s): rows %d in the scratch head, %d in the fit\'s input; the same rows: %s; triangles wholly inside %d against %d' % (BOX, int(bs.sum()), int(bf.sum()), same_rows and bool((bs == bf).all()),
    int(bs[ix.reshape(-1, 3)].all(1).sum()), int(bf[iy.reshape(-1, 3)].all(1).sum())))
dif = []; ndp = 0; DS = {}; NSH = {}
for k, nmk in enumerate(fs['names']):
    t = fs['T'][k]; DS[nmk] = S.acc(t['POSITION'])
    if 'NORMAL' in t: NSH[nmk] = S.acc(t['NORMAL'])
    if nmk in ff['names'] and same_rows:
        y = F.acc(ff['T'][ff['names'].index(nmk)]['POSITION']); d = np.abs(DS[nmk] - y).max(1)
        if (d > 1e-7).any(): ndp += 1; dif.append('%s: rows %d (in the box %d), largest %.3g mm' % (nmk, int((d > 1e-7).sum()), int(((d > 1e-7) & bs).sum()), float(d.max() * 1000)))
out('(b) SHAPES\' POSITION steps, the scratch head against the fit\'s input, shape by shape: shapes that differ %d of %d%s' % (ndp, len(fs['names']), ('; ' + '; '.join(dif[:12])) if dif else '') if same_rows else '(b) SHAPES\' POSITION steps: the rows differ in count; not laid side by side')
out('(b) SHAPES WITH NORMAL: the scratch head %d (%s); the fit\'s input %d' % (len(NSH), ', '.join(NSH), ff['nN']))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1), 1e-12)[:, None]
ang = lambda a, b: np.degrees(np.arccos(np.clip((unit(a) * unit(b)).sum(1), -1, 1)))
tot = 0; tot10 = 0; totb = 0; totb10 = 0; anyrow = np.zeros(len(PS), bool)
for nmk, st in NSH.items():
    nz = np.abs(st).max(1) > 1e-9; a = ang(NS, NS + st); tot += int(nz.sum()); tot10 += int((nz & (a > 10)).sum()); totb += int((nz & bs).sum()); totb10 += int((nz & bs & (a > 10)).sum()); anyrow |= nz
    mv = np.linalg.norm(DS[nmk], axis=1) > 1e-9
    out('(b) NORMAL OF %s: rows with a step not 0: %d (in the box %d); rows the shape moves %d (in the box %d); turned at weight 1 by over 10 deg: %d (in the box %d); the largest turn %.1f deg; the longest step %.3f' % (
        nmk, int(nz.sum()), int((nz & bs).sum()), int(mv.sum()), int((mv & bs).sum()), int((nz & (a > 10)).sum()), int((nz & bs & (a > 10)).sum()), float(a[nz].max()) if nz.any() else 0.0, float(np.linalg.norm(st, axis=1).max())))
out('(b) NORMAL ROWS, summed over the shapes that carry them: not 0: %d (in the box %d); over 10 deg at weight 1: %d (in the box %d); rows of the head with a step in any shape %d (in the box %d). His words to the lead: 3,143 rows; 342 of 799 over 10 degrees.' % (tot, totb, tot10, totb10, int(anyrow.sum()), int((anyrow & bs).sum())))
W = {'jawOpen': 0.6, 'mouthSmileLeft': 0.75, 'mouthSmileRight': 0.75, 'cheekSquintLeft': 0.5, 'cheekSquintRight': 0.5, 'mouthLowerDownLeft': 0.4, 'mouthLowerDownRight': 0.4, 'mouthUpperUpLeft': 0.22, 'mouthUpperUpRight': 0.22, 'browInnerUp': 0.36, 'browOuterUpLeft': 0.34, 'browOuterUpRight': 0.38}
add = np.zeros_like(NS); mov = np.zeros_like(PS); used = []
for nmk, w in W.items():
    if nmk in NSH: add += w * NSH[nmk]; used.append(nmk)
    if nmk in DS: mov += w * DS[nmk]
a = ang(NS, NS + add); nz = np.abs(add).max(1) > 1e-9; mvb = (np.linalg.norm(mov, axis=1) > 1e-6) & bs
out('(b) AT THE LAUGH\'S HOLD, BY FILE (not drawn): of its 12 shapes %d carry NORMAL (%s); without NORMAL: %s. Rows whose normal the steps turn: %d (in the box %d of the %d rows the hold moves there); in the box turned by over 1 deg %d, over 5 deg %d, over 10 deg %d, over 20 deg %d; the mean turn of the turned rows in the box %.1f deg, the largest %.1f deg. On the fit\'s input head every one of these is 0: it has no NORMAL on a shape.' % (
    len(used), ', '.join(used), ', '.join(n for n in W if n not in NSH), int(nz.sum()), int((nz & bs).sum()), int(mvb.sum()), int((bs & (a > 1)).sum()), int((bs & (a > 5)).sum()), int((bs & (a > 10)).sum()), int((bs & (a > 20)).sum()),
    float(a[nz & bs].mean()) if (nz & bs).any() else 0.0, float(a[nz & bs].max()) if (nz & bs).any() else 0.0))
# by height in the box: the upper lip's side and the lower (the middle of the box's y as the cut is not the lips' line: so by thirds)
ys = PS[:, 1] * 1000; t1 = BOX[1] + (BOX[4] - BOX[1]) / 3; t2 = BOX[1] + 2 * (BOX[4] - BOX[1]) / 3
out('(b) AT THE HOLD, the box by thirds of its height (y %.1f, %.1f mm): rows turned by over 10 deg: the low third %d, the middle %d, the top %d; by halves of its width: x under 0 %d, x over 0 %d' % (
    t1, t2, int((bs & (a > 10) & (ys < t1)).sum()), int((bs & (a > 10) & (ys >= t1) & (ys < t2)).sum()), int((bs & (a > 10) & (ys >= t2)).sum()), int((bs & (a > 10) & (PS[:, 0] < 0)).sum()), int((bs & (a > 10) & (PS[:, 0] >= 0)).sum())))
imS = [hashlib.sha256(S.BIN[S.J['bufferViews'][im['bufferView']].get('byteOffset', 0):][:S.J['bufferViews'][im['bufferView']]['byteLength']]).hexdigest()[:8] for im in S.J.get('images', []) if 'bufferView' in im]
imF = [hashlib.sha256(F.BIN[F.J['bufferViews'][im['bufferView']].get('byteOffset', 0):][:F.J['bufferViews'][im['bufferView']]['byteLength']]).hexdigest()[:8] for im in F.J.get('images', []) if 'bufferView' in im]
out('(b) THE PICTURES INSIDE THE FILES, sha256 of their bytes: the scratch head %s; the fit\'s input %s; the same: %s' % (imS, imF, imS == imF))
done()
