#!/usr/bin/env python3
# c116.py <film glb> <scratch copy of the page test (for the peak's shapes and the box)> <c114 log> [limit of print lines, default 40]
# B6475 (4): by file alone, no draw. The head's own point colours (COLOR_0 of the draw named head) on the film
# file my chain draws from: how many points stand under 0.10 (largest of the three channels, as stored), by _PART;
# inside the mouth's box of the picture; in which rows of points (rings counted from the opening: a skin point's
# ring is its count of edges to the nearest point marked tongue, gums or hollow; points at one place are one);
# and whether they lie on the outline's right tenth or in row 1's columns.
# The place on the picture is by a FIT, not a draw: the points' places with the peak's shapes laid on by sum, sent
# to the picture by the straight map that best carries the points my kept prints name at px (c112's px over the
# outline's top, c113's px on the head's draw). Its miss in px is printed. Beside it, with no fit: the colours of
# the very points my kept prints name at those px.
# Reads a file and a kept log. Writes no file, draws nothing, moves no number.
# The print stops at the limit and says how many lines it left out.
import sys, re, json, struct, importlib.util
import numpy as np
GLB, LAY, LOG = sys.argv[1:4]; LIM = int(sys.argv[4]) if len(sys.argv) > 4 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1500] + (' ...[%d letters left out]' % (len(s) - 1500) if len(s) > 1500 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
raw = open(GLB, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); BIN = raw[20 + jl + 8:]
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = J['accessors'][i]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    if 'bufferView' not in a:  # a thin accessor: noughts, with the few places named in "sparse" laid on
        arr = np.zeros((a['count'], n)); sp = a.get('sparse')
        if sp:
            bi = J['bufferViews'][sp['indices']['bufferView']]; ii = np.frombuffer(BIN, dtype=CT[sp['indices']['componentType']], count=sp['count'], offset=bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
            bw = J['bufferViews'][sp['values']['bufferView']]; arr[ii] = np.frombuffer(BIN, dtype=dt, count=sp['count'] * n, offset=bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return arr, a
    bv = J['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or dt.itemsize * n
    if st == dt.itemsize * n: arr = np.frombuffer(BIN, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
    else: arr = np.stack([np.frombuffer(BIN, dtype=dt, count=n, offset=off + k * st) for k in range(a['count'])])
    arr = arr.astype(np.float64)
    if a.get('normalized'):
        mx = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']]; arr = np.maximum(arr / mx, -1.0)
    return arr, a
hn = [k for k, nd in enumerate(J['nodes']) if nd.get('name') == 'head' and 'mesh' in nd]
_m0 = J['meshes'][J['nodes'][hn[0]]['mesh']] if hn else None
out('THE FILE\'S WAYS OF PACKING: extensionsUsed %s; the head\'s first part\'s own: %s; accessors with no bufferView: %d of %d; pip holds DracoPy: %s' % (J.get('extensionsUsed', []), list((_m0['primitives'][0].get('extensions') or {}).keys()) if _m0 else '?', sum(1 for q in J['accessors'] if 'bufferView' not in q), len(J['accessors']), importlib.util.find_spec('DracoPy') is not None))
if _m0 and 'bufferView' not in J['accessors'][_m0['primitives'][0]['attributes']['POSITION']]: out('The head\'s points are packed; this tool cannot read them as they stand. Nothing is counted.'); done()
if not hn: out('no node named head with a draw in the file; nothing is counted'); done()
mesh = J['meshes'][J['nodes'][hn[0]]['mesh']]; prims = mesh['primitives']
out('THE FILE: %s, %d bytes. The node named head: draw "%s", %d part(s). Its first part holds: %s; shapes %d' % (GLB, len(raw), mesh.get('name'), len(prims), ', '.join(sorted(prims[0]['attributes'].keys())), len(prims[0].get('targets', []))))
p = prims[0]; A = p['attributes']
if 'COLOR_0' not in A: out('THE HEAD\'S DRAW HOLDS NO POINT COLOUR (no COLOR_0) on the film file: 0 points under 0.10; nothing for the page to multiply by.'); done()
C, ca = acc(A['COLOR_0']); P, _ = acc(A['POSITION']); idx = acc(p['indices'])[0].astype(int).reshape(-1, 3)
part = np.round(acc(A['_PART'])[0][:, 0]).astype(int) if '_PART' in A else np.full(len(P), -1)
v = C[:, :3].max(1); PN = {0: 'skin', 1: 'part 1', 2: 'part 2', 3: 'tongue', 4: 'gums', 5: 'hollow', -1: 'no mark'}
dark = v < 0.10
out('THE POINT COLOURS: %d points, stored as %s of %d parts%s. Largest channel: least %.3f, most %.3f, mean %.3f; points under 0.10: %d; under 0.50: %d; at 0.999 or over: %d. Under 0.10 by _PART: %s' % (len(P), CT[ca['componentType']].__name__, C.shape[1], ' normalized' if ca.get('normalized') else '', v.min(), v.max(), v.mean(), int(dark.sum()), int((v < 0.5).sum()), int((v >= 0.999).sum()), ', '.join('%s %d of %d' % (PN.get(q, 'part %d' % q), int((dark & (part == q)).sum()), int((part == q).sum())) for q in sorted(set(part.tolist()))) ))
mat = J['materials'][p['material']] if 'material' in p else {}
out('THE DRAW\'S PAINT in the file: "%s"; colour picture: %s; colour factor %s. Whether the page multiplies by the point colour: UNKNOWN by this tool; it is not measured here.' % (mat.get('name'), 'yes' if mat.get('pbrMetallicRoughness', {}).get('baseColorTexture') else 'no', mat.get('pbrMetallicRoughness', {}).get('baseColorFactor', 'none')))
# the peak's shapes laid on by sum
lay = open(LAY).read(); m = re.search(r'const LAUGH_PEAK[^=]*=\s*\{([^}]*)\}', lay); shapes = {k: float(q) for k, q in re.findall(r'"?([A-Za-z_]\w*)"?\s*:\s*(-?\d+(?:\.\d+)?)', m.group(1))} if m else {}
names = mesh.get('extras', {}).get('targetNames', []); Pm = P.copy(); used = []
for k, t in enumerate(p.get('targets', [])):
    nm = names[k] if k < len(names) else str(k)
    if nm in shapes and shapes[nm] and 'POSITION' in t: Pm += shapes[nm] * acc(t['POSITION'])[0]; used.append('%s %g' % (nm, shapes[nm]))
bx = re.search(r'const BOX = \{ x0: (\d+), y0: (\d+), x1: (\d+), y1: (\d+) \}', lay); X0, Y0, X1, Y1 = (int(q) for q in bx.groups()) if bx else (642, 443, 962, 661)
out('THE PEAK\'S SHAPES from the copy of the page test: %s; laid on the points by sum: %s. The box: x %d to %d, y %d to %d of the picture.' % (shapes if shapes else 'NOT FOUND', ', '.join(used) if used else 'none', X0, X1, Y0, Y1))
# the px my kept prints name
a = open(LOG, errors='replace').read().split('\n'); s12 = [s for s in a if '[mouthpage SCRATCH c112]' in s]
pairs = []; top3 = []
for s in s12:
    if 'no bar: px: ' in s:
        for q in re.finditer(r'(\d+),(\d+): lit ([\d.]+), paint ([\d.]+); head<donnie_head, ([^,]+), (front|back), point (\d+)', s): top3.append((int(q.group(1)), int(q.group(2)), int(q.group(7)), float(q.group(3)), float(q.group(4)), q.group(5)))
h13 = [s for s in s12 if "c113 the teeth's px, head line" in s]
hd = [int(q.group(1)) for q in re.finditer(r'(\d+) (\S+) \(shape steps', h13[0]) if q.group(2).startswith('head<')] if h13 else []
in13 = []; colrun = {}
for s in s12:
    if 'c113 px: ' not in s: continue
    for tok in s.split('c113 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):([\d.]+),([\d.]+),(\d+),(\d+),', tok)
        if not q: continue
        x_, y_ = int(q.group(1)), int(q.group(2)); r = colrun.setdefault(x_, [y_, y_]); r[0] = min(r[0], y_); r[1] = max(r[1], y_)
        if int(q.group(5)) in hd: in13.append((x_, y_, int(q.group(6)), float(q.group(3)), float(q.group(4)), 'on the outline'))
pairs = [(t[0], t[1], t[2]) for t in top3] + [(t[0], t[1], t[2]) for t in in13]
cols = sorted(colrun); nc = len(cols); tenth = max(1, round(nc / 10)); right = set(cols[nc - tenth:]) if cols else set()
s99 = [s for s in a if '[mouthpage SCRATCH c99]' in s]; r1 = {}
for q in re.finditer(r'x (\d+): (\d+) px, y (\d+) to (\d+)', s99[0] if s99 else ''): r1[int(q.group(1)) - X0] = (int(q.group(3)), int(q.group(4)))
out('MY KEPT PRINTS (c114 log): %d px over the outline\'s top with a head point named (c112), %d outline px on the head\'s draw (c113); the outline %d columns, box x %s to %s, right tenth %d columns from box x %s; row 1\'s dark runs stand in %d columns: box x %s' % (len(top3), len(in13), nc, cols[0] if cols else '?', cols[-1] if cols else '?', tenth, min(right) if right else '?', len(r1), ' '.join(str(q) for q in sorted(r1))))
# with no fit: the colours of the very points named at px
def named(lst, what):
    if not lst: out('   %s: no px' % what); return
    pts = sorted(set(t[2] for t in lst)); vv = v[pts]
    out('   %s: %d px, %d points named (the triangle\'s least point); their colour: least %.3f, mean %.3f; under 0.10: %d points, standing at %d px; under 0.50: %d points; mean Lum of the px as lit %.1f, with the paint alone %.1f' % (what, len(lst), len(pts), vv.min(), vv.mean(), int((vv < 0.10).sum()), sum(1 for t in lst if v[t[2]] < 0.10), int((vv < 0.5).sum()), np.mean([t[3] for t in lst]), np.mean([t[4] for t in lst])))
out('WITH NO FIT, the points my prints name at px, by their stored colour:')
named(top3, 'the 3 px over the outline\'s top, all columns'); named([t for t in top3 if t[0] in r1], 'the same in row 1\'s columns'); named([t for t in top3 if t[0] in right], 'the same in the right tenth\'s columns')
named(in13, 'outline px on the head\'s draw'); named([t for t in in13 if t[0] in right], 'the same in the right tenth\'s columns'); named([t for t in in13 if t[0] in r1], 'the same in row 1\'s columns')
dk = [t for t in top3 + in13 if v[t[2]] < 0.10]
if dk: out('   the px whose named point stands under 0.10 (box x,y: point, colour, lit, paint), the first 12: %s' % ' | '.join('%d,%d: %d, %.3f, %.1f, %.1f' % (t[0], t[1], t[2], v[t[2]], t[3], t[4]) for t in dk[:12]))
# the fit
if len(pairs) < 20: out('too few px with a head point for a fit; the place on the picture is not made'); done()
Q = np.array([[Pm[t[2], 0], Pm[t[2], 1], Pm[t[2], 2], 1.0] for t in pairs]); U = np.array([[t[0], t[1]] for t in pairs], dtype=float)
M, *_ = np.linalg.lstsq(Q, U, rcond=None); res = Q @ M - U; rm = float(np.sqrt((res ** 2).sum(1).mean())); mx = float(np.sqrt((res ** 2).sum(1)).max())
S = np.c_[Pm, np.ones(len(Pm))] @ M; d = np.cross(M[:3, 0], M[:3, 1]); d /= np.linalg.norm(d); dep = Pm @ d; dq = Q[:, :3] @ d
span = np.ptp(Pm, axis=0).max(); pad = 0.03 * span
near = (dep >= dq.min() - 4 * pad) & (dep <= dq.max() + 4 * pad)
out('THE FIT: %d px to their named points; the straight map misses by %.1f px in the mean (root of squares), %.1f at the most; px a unit of the file %.0f across, %.0f down. Points kept: those within the named points\' depth and %.3f of the file\'s units more on each side (the head\'s largest span is %.3f).' % (len(pairs), rm, mx, np.linalg.norm(M[:3, 0]), np.linalg.norm(M[:3, 1]), 4 * pad, span))
inbox = near & (S[:, 0] >= 0) & (S[:, 0] < X1 - X0) & (S[:, 1] >= Y0) & (S[:, 1] < Y1)
out('INSIDE THE MOUTH\'S BOX by the fit: %d points; under 0.10: %d; by _PART: %s. Their colour over the box: least %.3f, mean %.3f.' % (int(inbox.sum()), int((inbox & dark).sum()), ', '.join('%s %d of %d' % (PN.get(q, 'part %d' % q), int((inbox & dark & (part == q)).sum()), int((inbox & (part == q)).sum())) for q in sorted(set(part[inbox].tolist()))), v[inbox].min() if inbox.any() else 0, v[inbox].mean() if inbox.any() else 0))
# rings from the opening
key = {}; rep = np.zeros(len(P), dtype=int)
for i, q in enumerate(np.round(P, 5)): rep[i] = key.setdefault((q[0], q[1], q[2]), i)
nb = {}
for t in idx:
    for u_, w_ in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
        ru, rw = rep[u_], rep[w_]
        if ru != rw: nb.setdefault(ru, set()).add(rw); nb.setdefault(rw, set()).add(ru)
inner = set(rep[i] for i in range(len(P)) if part[i] in (3, 4, 5)); ring = {q: 0 for q in inner}; front = list(inner); r = 0
while front and r < 12:
    r += 1; nxt = []
    for q in front:
        for w_ in nb.get(q, ()):
            if w_ not in ring: ring[w_] = r; nxt.append(w_)
    front = nxt
rg = np.array([ring.get(rep[i], 99) for i in range(len(P))])
sel = inbox & dark
if sel.any():
    out('   the %d dark points in the box, by ring from the opening (0: marked tongue, gums or hollow; 99: over 12 rings off): %s' % (int(sel.sum()), ', '.join('ring %d: %d' % (q, int((sel & (rg == q)).sum())) for q in sorted(set(rg[sel].tolist())))))
    sk = sel & (part == 0)
    out('   of them marked skin: %d; by ring: %s; of all skin points in the box by ring, dark of all: %s' % (int(sk.sum()), ', '.join('ring %d: %d' % (q, int((sk & (rg == q)).sum())) for q in sorted(set(rg[sk].tolist()))) if sk.any() else 'none', ', '.join('ring %d: %d of %d' % (q, int((sk & (rg == q)).sum()), int((inbox & (part == 0) & (rg == q)).sum())) for q in range(1, 7))))
    tol = max(2.0, 2 * rm)
    def at(colsd, rows_of):
        n = 0
        for i in np.where(sk)[0]:
            cx, cy = S[i]
            for c in colsd:
                if abs(cx - c) <= tol:
                    y0_, y1_ = rows_of(c)
                    if y0_ - tol <= cy <= y1_ + tol: n += 1; break
        return n
    out('   skin points under 0.10 lying, within %.1f px (twice the fit\'s miss), ON THE OUTLINE\'S RIGHT TENTH (its columns and their runs): %d; IN ROW 1\'S COLUMNS at the dark runs: %d; over the outline\'s top (3 px) anywhere: %d' % (tol, at(right, lambda c: tuple(colrun[c])), at(r1, lambda c: r1[c]), at(colrun, lambda c: (colrun[c][0] - 3, colrun[c][0] - 1))))
    half = (X1 - X0) / 2.0; o = np.where(sk)[0]; o = o[np.argsort(v[o])]
    out('   dark skin points by side of the box\'s middle: picture\'s left %d, picture\'s right %d; the outline stands on box x %s to %s, y %s to %s' % (int((S[sk, 0] < half).sum()), int((S[sk, 0] >= half).sum()), cols[0], cols[-1], min(q[0] for q in colrun.values()), max(q[1] for q in colrun.values())))
    out('   the dark skin points, darkest first (point: colour, ring, box x, picture y), the first 16 of %d: %s' % (len(o), ' | '.join('%d: %.3f, %d, %.0f, %.0f' % (i, v[i], rg[i], S[i, 0], S[i, 1]) for i in o[:16])))
else: out('   no point under 0.10 inside the box by the fit')
sk_all = part == 0
out('THE SKIN\'S POINT COLOURS BY RING over the whole head, no fit (ring: points, least, mean, under 0.10, under 0.50, under 0.90): %s; skin in all: least %.3f, under 0.50: %d, under 0.90: %d of %d' % (' | '.join('%d: %d, %.3f, %.3f, %d, %d, %d' % (q, int((sk_all & (rg == q)).sum()), v[sk_all & (rg == q)].min(), v[sk_all & (rg == q)].mean(), int((sk_all & (rg == q) & (v < 0.1)).sum()), int((sk_all & (rg == q) & (v < 0.5)).sum()), int((sk_all & (rg == q) & (v < 0.9)).sum())) for q in range(1, 9) if (sk_all & (rg == q)).any()), v[sk_all].min(), int((sk_all & (v < 0.5)).sum()), int((sk_all & (v < 0.9)).sum()), int(sk_all.sum())))
npts = sorted(set(t[2] for t in in13))
out('THE POINTS NAMED AT THE 91 OUTLINE PX ON THE HEAD\'S DRAW, by _PART (points, under 0.10): %s; the px there read a mean Lum of %.1f with the paint alone' % (', '.join('%s %d, %d' % (PN.get(q, 'part %d' % q), sum(1 for i in npts if part[i] == q), sum(1 for i in npts if part[i] == q and v[i] < 0.10)) for q in sorted(set(part[npts].tolist()))), np.mean([t[4] for t in in13])))
out('WHAT THIS IS NOT: a count by file with a fit for the place, not a draw. The fit\'s miss is printed. Whether the page multiplies the paint by the point colour is not measured here.')
done()
