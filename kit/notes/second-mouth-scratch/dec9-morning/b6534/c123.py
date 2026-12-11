#!/usr/bin/env python3
# c123.py <film glb> <page_c120.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit>
# B6534 (3) (a), (b), (c): by file and kept logs alone. No draw, no make. Writes nothing. See c123.words.txt.
import sys, re, json, struct
import numpy as np
GLB, LOG, LOG115, LOG114, LOG112 = sys.argv[1:6]; LIM = int(sys.argv[6]) if len(sys.argv) > 6 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1700] + (' ...[%d letters left out]' % (len(s) - 1700) if len(s) > 1700 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
rd = lambda f: open(f, errors='replace').read().split('\n')
log = rd(LOG); pr = [s.split('] film probe ', 1)[1] for s in log if 'SCRATCH c120] film probe ' in s]
nums = lambda t: [float(q) for q in t.strip().split(' ')]
e = [s for s in pr if s.startswith('eye: ')][0]
PJ = np.array(nums(e.split('projectionMatrix ')[1].split(';')[0])).reshape(4, 4).T; CW = np.array(nums(e.split('matrixWorld ')[1])).reshape(4, 4).T
EYE = CW[:3, 3]; VP = PJ @ np.linalg.inv(CW)
draws = {}
for s in pr:
    if not s.startswith('draw: '): continue
    w = s.split('weights not 0: ')[1].split('; matrixWorld')[0]
    draws[s[6:].split('; ')[0]] = dict(w={k.split('=')[0]: float(k.split('=')[1]) for k in w.split(',') if '=' in k}, M=np.array(nums(s.split('matrixWorld ')[1])).reshape(4, 4).T)
raw = open(GLB, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); BIN = raw[20 + jl + 8:]
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = J['accessors'][i]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    if 'bufferView' not in a:
        arr = np.zeros((a['count'], n)); sp = a.get('sparse')
        if sp:
            bi = J['bufferViews'][sp['indices']['bufferView']]; ii = np.frombuffer(BIN, dtype=CT[sp['indices']['componentType']], count=sp['count'], offset=bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
            bw = J['bufferViews'][sp['values']['bufferView']]; arr[ii] = np.frombuffer(BIN, dtype=dt, count=sp['count'] * n, offset=bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return arr
    bv = J['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or dt.itemsize * n
    if st == dt.itemsize * n: arr = np.frombuffer(BIN, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
    else: arr = np.stack([np.frombuffer(BIN, dtype=dt, count=n, offset=off + k * st) for k in range(a['count'])])
    arr = arr.astype(np.float64)
    if a.get('normalized'): arr = np.maximum(arr / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']], -1.0)
    return arr
D = {}
for nm in ('head', 'teeth_upper', 'teeth_lower'):
    nd = [q for q in J['nodes'] if q.get('name') == nm and 'mesh' in q][0]; mesh = J['meshes'][nd['mesh']]; p = mesh['primitives'][0]; A = p['attributes']
    P0 = acc(A['POSITION']).copy(); P1 = P0.copy(); names = mesh.get('extras', {}).get('targetNames', []); tn = 0
    for k, t in enumerate(p.get('targets', [])):
        tn += 1 if 'NORMAL' in t else 0
        if k < len(names) and names[k] in draws[nm]['w'] and 'POSITION' in t: P1 += draws[nm]['w'][names[k]] * acc(t['POSITION'])
    M = draws[nm]['M']; Wd = (M @ np.concatenate([P1, np.ones((len(P1), 1))], 1).T).T[:, :3]
    V = VP @ np.concatenate([Wd, np.ones((len(Wd), 1))], 1).T
    D[nm] = dict(P0=P0, P1=P1, W=Wd, px=np.stack([(V[0] / V[3] + 1) * 800, (1 - V[1] / V[3]) * 450], 1), z=V[2] / V[3], tri=acc(p['indices']).astype(int).reshape(-1, 3),
                 N=acc(A['NORMAL']) if 'NORMAL' in A else None, part=np.round(acc(A['_PART'])[:, 0]).astype(int) if '_PART' in A else None, M=M, shapes=len(p.get('targets', [])), tn=tn)
out('THE FILE: head %d points, %d shapes, shapes that carry a NORMAL: %d; teeth_upper %d points; teeth_lower %d points. The head\'s span in the file\'s units: %.3f (so a unit is a metre: %s)' % (len(D['head']['P0']), D['head']['shapes'], D['head']['tn'], len(D['teeth_upper']['P0']), len(D['teeth_lower']['P0']), float((D['head']['P0'].max(0) - D['head']['P0'].min(0)).max()), float((D['head']['P0'].max(0) - D['head']['P0'].min(0)).max()) < 2))
def bary(nm, x, y):
    d = D[nm]; T = d['px'][d['tri']]; a, b, c = T[:, 0], T[:, 1], T[:, 2]
    den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1])
    den = np.where(np.abs(den) < 1e-12, np.nan, den)
    w0 = ((b[:, 1] - c[:, 1]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (y - c[:, 1])) / den; w1 = ((c[:, 1] - a[:, 1]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y - c[:, 1])) / den; w2 = 1 - w0 - w1
    return w0, w1, w2, den
def front(x, y, which=('head', 'teeth_upper', 'teeth_lower')):
    best = None
    for nm in which:
        w0, w1, w2, den = bary(nm, x, y); ins = np.where((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
        for t in ins:
            i = D[nm]['tri'][t]; z = w0[t] * D[nm]['z'][i[0]] + w1[t] * D[nm]['z'][i[1]] + w2[t] * D[nm]['z'][i[2]]
            if best is None or z < best[0]: best = (z, nm, int(t), (float(w0[t]), float(w1[t]), float(w2[t])))
    return best
# the outline (c115, first still) and row 1's px
ol = {}; W709 = np.array([0.2126, 0.7152, 0.0722])
for s in rd(LOG115):
    if 'c115 px: ' not in s: continue
    for tok in s.split('c115 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):(\d+),(\d+),(\d+),', tok)
        if q: ol.setdefault(int(q.group(1)), {})[int(q.group(2))] = float(np.array([int(q.group(3)), int(q.group(4)), int(q.group(5))]) @ W709)
seg = [s for s in rd(LOG114) if 'SCRATCH c103 columns' in s and 'cut 127: ' in s]
colsaid = re.findall(r'(\d+) (\d+) (\d+) ([\d.]+) (\d+) (\d+) (\d+)', re.split(r'cut \d+: ', seg[0].split('cut 127: ')[1])[0]) if seg else []
dark = {int(q[0]) - 642: int(q[4]) for q in colsaid if int(q[4]) > 0}
R1 = set([132] + list(range(134, 143)) + [256, 257, 258, 260, 263])
out('H1, row 1\'s px by c114\'s column print: %d columns read; dark px %d in %d columns (forecast 33 in 15); the columns are row 1\'s 15: %s. %s' % (len(colsaid), sum(dark.values()), len(dark), set(dark) == R1, 'HELD' if sum(dark.values()) == 33 and set(dark) == R1 else 'MISSED'))
rowpx = []
for x in sorted(dark):
    ys = sorted(ol.get(x, {})); top = ys[0]; end = top
    while end + 1 in ol[x]: end += 1
    frm = end + 1
    for y in range(top, end + 1):
        if ol[x][y] >= 90: frm = y; break
    for k in range(dark[x]): rowpx.append((x, frm - 1 - k, frm - 1 - k >= top))
# c112's px print
c112 = {}
for s in rd(LOG112):
    for q in re.finditer(r'(\d+),(\d+): lit ([\d.]+), paint ([\d.]+); (\w+)<\w+, ([\w ]+), (front|back), point (\d+), [\d.]+ mm, at (-?\d+) (-?\d+) (-?\d+); up (\d+)', s):
        c112[(int(q.group(1)), int(q.group(2)))] = dict(lit=float(q.group(3)), paint=float(q.group(4)), draw=q.group(5), part=q.group(6), pt=int(q.group(8)), at=np.array([float(q.group(9)), float(q.group(10)), float(q.group(11))]) / 1000, up=float(q.group(12)))
PN = {0: 'skin', 1: 'part 1', 2: 'part 2', 3: 'tongue', 4: 'gums', 5: 'hollow', -1: 'no mark'}
hits = []; by = {}; same = 0; both = 0; atm = []
for x, y, inside in rowpx:
    f = front(x + 642 + 0.5, y + 0.5)
    if f is None: hits.append((x, y, inside, None)); by['nothing'] = by.get('nothing', 0) + 1; continue
    z, nm, t, w = f; i = D[nm]['tri'][t]; pt = int(i[int(np.argmax(w))]); what = nm if nm != 'head' else 'head ' + PN.get(int(D['head']['part'][pt]), '?')
    by[what] = by.get(what, 0) + 1; hits.append((x, y, inside, (nm, t, w, what)))
    c = c112.get((x, y))
    if c and nm == 'head':
        both += 1; same += 1 if int(i.min()) == c['pt'] else 0
        G = w[0] * D[nm]['W'][i[0]] + w[1] * D[nm]['W'][i[1]] + w[2] * D[nm]['W'][i[2]]; atm.append(float(np.linalg.norm(G - c['at'])) * 1000)
out('(a) THE 33 PX BY THE LAY (front triangle at the px\'s middle among head, teeth_upper, teeth_lower): %s; inside the outline\'s run %d. H2 (28 skin, 5 lower teeth): %s' % (', '.join('%s %d' % kv for kv in sorted(by.items())), sum(1 for h in hits if h[2]), 'HELD' if by.get('head skin', 0) == 28 and by.get('teeth_lower', 0) == 5 else 'MISSED'))
out('H3, against c112\'s print at the same px: %d px stand in both on the head; the same least point on %d; the lay\'s place on the triangle against c112\'s triangle middle: mean %.1f mm. %s' % (both, same, float(np.mean(atm)) if atm else float('nan'), 'HELD' if both and same >= 0.9 * both else 'MISSED'))
skin = [h for h in hits if h[3] and h[3][3] == 'head skin']
pts = sorted(set(int(q) for h in skin for q in D['head']['tri'][h[3][1]]))
out('   the skin px, box x,picture y: least point of its triangle: %s' % ' '.join('%d,%d:%d' % (h[0], h[1], int(D['head']['tri'][h[3][1]].min())) for h in skin))
out('   the other px: %s' % ' '.join('%d,%d:%s' % (h[0], h[1], h[3][3] if h[3] else 'nothing') for h in hits if not (h[3] and h[3][3] == 'head skin')))
out('   the skin px\'s points, %d in all: %s' % (len(pts), ' '.join(str(q) for q in pts)))
# his +x
hd = D['head']
for nm, c in (('his +x corner at the laugh', (0.0497, -0.0806, -0.0003)), ('his -x corner at the laugh', (-0.0499, -0.0825, 0.0003))):
    V = VP @ hd['M'] @ np.array([c[0], c[1], c[2], 1.0]); out('   %s (STATED by him, mm; laid through the head\'s matrixWorld as the file\'s frame): px %.1f, %.1f; box x %.1f (the row\'s outline stands on box x 132 to 263)' % (nm, (V[0] / V[3] + 1) * 800, (1 - V[1] / V[3]) * 450, (V[0] / V[3] + 1) * 800 - 642))
# (b) normals
key = {}; grp = np.zeros(len(hd['P0']), dtype=int)
for i, p in enumerate(np.round(hd['P0'], 6)): grp[i] = key.setdefault((int(hd['part'][i]),) + tuple(p), len(key))  # MEND 2: points at one place are one within a _PART only
def smooth(P):
    fn = np.cross(P[hd['tri'][:, 1]] - P[hd['tri'][:, 0]], P[hd['tri'][:, 2]] - P[hd['tri'][:, 0]]); acc3 = np.zeros((len(key), 3))
    for k in range(3): np.add.at(acc3, grp[hd['tri'][:, k]], fn)
    n = acc3[grp]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-30)
S0 = smooth(hd['P0']); S1 = smooth(hd['P1']); N0 = hd['N'] / np.maximum(np.linalg.norm(hd['N'], axis=1, keepdims=True), 1e-30)
def turn(a, b, v):
    ax = np.cross(a, b); s = np.linalg.norm(ax); c = float(a @ b)
    if s < 1e-9: return v
    ax = ax / s; return v * c + np.cross(ax, v) * s + ax * float(ax @ v) * (1 - c)
N1 = np.array([turn(S0[i], S1[i], N0[i]) if i in set(pts) else N0[i] for i in range(len(N0))])
ang = lambda a, b: float(np.degrees(np.arccos(np.clip(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)), -1, 1))))
NM = np.linalg.inv(hd['M'][:3, :3]).T
# lamps of c112
lamps = []; ll = [s for s in rd(LOG112) if 'lamps: under the root' in s]
srgb = lambda h: float(np.array([((int(h[k:k + 2], 16) / 255) ** 2.2) for k in (0, 2, 4)]) @ W709)
if ll:
    for q in re.finditer(r'L(\d+) (\w+) ([\w.\-]+), strength ([\d.]+), colour (\w{6}), at (-?\d+) (-?\d+) (-?\d+) mm(?:, aimed at (-?\d+) (-?\d+) (-?\d+) mm, cone ([\d.]+) degrees, softness ([\d.]+))?(?:, reach ([\d.]+) m, decay (\d+))?(?:, casts shadow)?(?:, ground (\w{6}))?', ll[0]):
        lamps.append(dict(k=int(q.group(1)), kind=q.group(2), name=q.group(3), s=float(q.group(4)), c=srgb(q.group(5)), at=np.array([float(q.group(6)), float(q.group(7)), float(q.group(8))]) / 1000,
                          aim=np.array([float(q.group(9)), float(q.group(10)), float(q.group(11))]) / 1000 if q.group(9) else None, cone=float(q.group(12)) if q.group(12) else None, soft=float(q.group(13)) if q.group(13) else None,
                          reach=float(q.group(14)) if q.group(14) else 0.0, decay=int(q.group(15)) if q.group(15) else 0, ground=srgb(q.group(16)) if q.group(16) else None))
def light(G, n, which):
    E = 0.0; said = {}
    for L in lamps:
        if which == 'B' and L['kind'] != 'HemisphereLight': continue
        if L['kind'] == 'HemisphereLight': v = L['s'] * (L['ground'] + (L['c'] - L['ground']) * (0.5 + 0.5 * n[1]))
        else:
            l = L['at'] - G; d = np.linalg.norm(l); l = l / d; att = 1.0
            if L['decay']: att = 1 / max(d * d, 0.01) * (max(0.0, 1 - (d / L['reach']) ** 4) ** 2 if L['reach'] else 1)
            if L['kind'] == 'SpotLight':
                ca = float(-l @ ((L['aim'] - L['at']) / np.linalg.norm(L['aim'] - L['at']))); c0 = np.cos(np.radians(L['cone'])); c1 = np.cos(np.radians(L['cone']) * (1 - L['soft']))
                t = min(1.0, max(0.0, (ca - c0) / max(c1 - c0, 1e-9))); att *= t * t * (3 - 2 * t)
            v = L['s'] * L['c'] * att * max(0.0, float(n @ l))
        E += v; said[L['k']] = v
    return E, said
rows = []; lampsum = {}
for x, y, inside, h in skin:
    nm, t, w, what = h; i = hd['tri'][t]; G = w[0] * hd['W'][i[0]] + w[1] * hd['W'][i[1]] + w[2] * hd['W'][i[2]]
    n0 = NM @ (w[0] * N0[i[0]] + w[1] * N0[i[1]] + w[2] * N0[i[2]]); n0 /= np.linalg.norm(n0); n1 = NM @ (w[0] * N1[i[0]] + w[1] * N1[i[1]] + w[2] * N1[i[2]]); n1 /= np.linalg.norm(n1)
    fl = np.cross(hd['W'][i[1]] - hd['W'][i[0]], hd['W'][i[2]] - hd['W'][i[0]]); fl /= np.linalg.norm(fl)
    base = np.mean([ang(N0[q], S0[q]) for q in i]); c = c112.get((x, y))
    A0, sa = light(G, n0, 'A'); A1, _ = light(G, n1, 'A'); B0, _ = light(G, n0, 'B'); B1, _ = light(G, n1, 'B')
    ff = fl if float(fl @ (EYE - G)) > 0 else -fl; Af, _ = light(G, ff, 'A'); Bf, _ = light(G, ff, 'B')  # MEND 3: the flat face's own normal, turned to the eye
    for k, v in sa.items(): lampsum[k] = lampsum.get(k, 0) + v
    lit = c['lit'] if c else float('nan')
    rows.append(dict(Af=Af, Bf=Bf, x=x, y=y, a=ang(n0, n1), af=ang(n0, fl), base=base, up0=ang(n0, np.array([0, 1.0, 0])), up1=ang(n1, np.array([0, 1.0, 0])), eye0=ang(n0, EYE - G), eye1=ang(n1, EYE - G), A0=A0, A1=A1, B0=B0, B1=B1, lit=lit, paint=c['paint'] if c else float('nan'), upc=c['up'] if c else float('nan'), upf=ang(fl, np.array([0, 1.0, 0]))))
if not rows or not lamps: out('(b) not made: skin px %d, lamps read %d' % (len(rows), len(lamps))); done()
m = lambda k: float(np.nanmean([r[k] for r in rows])); g = lambda r, a, b: (r[b] / r[a]) ** (1 / 2.2) if r[a] > 0 else float('nan')
out('(b) THE LAMPS read from c112\'s line: %d (%s). The light they give the skin px with the REST normal, by sum A, lamp by lamp (mean): %s' % (len(lamps), ', '.join('L%d %s' % (L['k'], L['name'].split('.')[-1]) for L in lamps), ', '.join('L%d %.4f' % (k, v / len(rows)) for k, v in sorted(lampsum.items()) if v > 0)))
out('(b) THE NORMALS at the %d skin px: the rest normal against the moved normal: mean %.1f degrees, least %.1f, most %.1f (H5, 10 to 40 in the mean: %s). The tool\'s own miss (stored against smooth at rest, the px\'s three points): mean %.1f degrees. The rest normal against the moved FLAT face: mean %.1f. Angle with straight up: rest %.1f, moved %.1f; with the way to the eye: rest %.1f, moved %.1f. The flat face\'s angle with up against c112\'s own print at the same px: mine %.1f, c112\'s %.1f' % (len(rows), m('a'), min(r['a'] for r in rows), max(r['a'] for r in rows), 'HELD' if 10 <= m('a') <= 40 else 'MISSED', m('base'), m('af'), m('up0'), m('up1'), m('eye0'), m('eye1'), float(np.nanmean([r['upf'] for r in rows if r['upc'] == r['upc']])) if any(r['upc'] == r['upc'] for r in rows) else float('nan'), m('upc')))
for nm, a, b in (('A, all lamps', 'A0', 'A1'), ('B, the two sky lamps alone', 'B0', 'B1')):
    more = sum(1 for r in rows if r[b] > r[a]); gs = [g(r, a, b) for r in rows]; lit = [r['lit'] for r in rows if r['lit'] == r['lit']]
    dl = [r['lit'] * (g(r, a, b) - 1) for r in rows if r['lit'] == r['lit'] and g(r, a, b) == g(r, a, b)]
    fk = 'Af' if a == 'A0' else 'Bf'; out('(b) SUM %s, with the FLAT face\'s own normal turned to the eye (no made normal in it): light %.4f in the mean against the rest normal\'s %.4f; more light than the rest normal on %d of %d px; by a 2.2 curve %.2f of now in the mean' % (nm, m(fk), m(a), sum(1 for r in rows if r[fk] > r[a]), len(rows), float(np.nanmean([g(r, a, fk) for r in rows]))))
    out('(b) SUM %s: light with the rest normal %.4f, with the moved normal %.4f (means); the moved normal takes MORE light on %d of %d px; by a 2.2 curve the px\'s Lum would stand at %.2f of now in the mean (least %.2f, most %.2f); on the %d px whose Lum as lit c112 prints (mean %.1f): %+.1f Lum in the mean, least %+.1f, most %+.1f' % (nm, m(a), m(b), more, len(rows), float(np.nanmean(gs)), float(np.nanmin(gs)), float(np.nanmax(gs)), len(lit), float(np.mean(lit)) if lit else float('nan'), float(np.mean(dl)) if dl else float('nan'), min(dl) if dl else float('nan'), max(dl) if dl else float('nan')))
out('   px by px (box x,y: degrees rest to moved; sum A rest>moved; sum B rest>moved; Lum as lit, paint): %s' % ' '.join('%d,%d:%.0f;%.3f>%.3f;%.3f>%.3f;%.0f,%.0f' % (r['x'], r['y'], r['a'], r['A0'], r['A1'], r['B0'], r['B1'], r['lit'], r['paint']) for r in rows))
# (c) the columns over 1 px
tu = D['teeth_upper']; low = {}
for a, b, c in tu['tri']:
    T3 = tu['px'][[a, b, c]]
    for col in range(int(np.ceil(T3[:, 0].min() - 0.5)), int(np.floor(T3[:, 0].max() - 0.5)) + 1):
        xc = col + 0.5; ys = []
        for u, v in ((0, 1), (1, 2), (2, 0)):
            x1, y1 = T3[u]; x2, y2 = T3[v]
            if (x1 - xc) * (x2 - xc) <= 0 and x1 != x2: ys.append(y1 + (y2 - y1) * (xc - x1) / (x2 - x1))
        if len(ys) >= 2: low[col] = max(low.get(col, -1e9), max(ys))
off = [(c, int(np.floor(low[c + 642] - 0.5)) - max(ol[c])) for c in sorted(ol) if c + 642 in low and abs(int(np.floor(low[c + 642] - 0.5)) - max(ol[c])) > 1]
out('(c) THE COLUMNS where the lay\'s lowest px of teeth_upper and the outline\'s end stand over 1 px apart: %d (forecast 3): box x %s' % (len(off), [c for c, d in off]))
sub = [(k + 0.5) / 4 for k in range(4)]
for c, d in off:
    said = []
    for y in range(max(ol[c]) + d + 1, max(ol[c]) + 1) if d < 0 else range(max(ol[c]) + 1, max(ol[c]) + d + 1):
        cov = 0
        for sx in sub:
            for sy in sub:
                w0, w1, w2, den = bary('teeth_upper', c + 642 + sx, y + sy); cov += 1 if np.any((w0 >= 0) & (w1 >= 0) & (w2 >= 0)) else 0
        f = front(c + 642 + 0.5, y + 0.5); what = 'nothing' if f is None else (f[1] if f[1] != 'head' else 'head ' + PN.get(int(D['head']['part'][D['head']['tri'][f[2]][int(np.argmax(f[3]))]]), '?'))
        said.append('y %d: %d of 16 covered, in front at the middle: %s, Lum as lit %s' % (y, cov, what, ('%.0f' % ol[c][y]) if y in ol[c] else 'not in the outline'))
    out('   box x %d: the outline\'s run y %d to %d; the lay\'s lowest px y %d (%+d). The px between: %s' % (c, min(ol[c]), max(ol[c]), max(ol[c]) + d, d, '; '.join(said)))
done()
