#!/usr/bin/env python3
"""read10_b7398.py (B7398 (4); WORDS_b7398.md pushed first; pushed before it runs; run ONCE; by file; no page, no still). Lines from the eye of the px read through
the middle of each px of columns 544 to 549, rows 534 to 558, against every draw of the head file at the page's weights of frame 46: the nearest triangle that faces
the eye, its draw, rows and parts. The 34 px come from b7390's pushed print. Film is read alongside as a control alone. It names no cause."""
import hashlib, json, math, os, re, struct, subprocess, time, numpy as np
t0 = time.time(); HERE = os.path.dirname(os.path.abspath(__file__))
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def glb(raw): jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl + 8; return J, raw[bo:bo + struct.unpack('<I', raw[20 + jl:24 + jl])[0]]
def view(J, BIN, bvi, off, ct, n, count):
    bv = J['bufferViews'][bvi]; dt = np.dtype('<' + CT[ct]); st = bv.get('byteStride') or dt.itemsize * n; o = bv.get('byteOffset', 0) + off
    return np.frombuffer(BIN, dt, n * count, o).reshape(count, n) if st == dt.itemsize * n else np.stack([np.frombuffer(BIN, dt, n, o + st * r) for r in range(count)])
def acc(J, BIN, i):
    a = J['accessors'][i]; n = NC[a['type']]; out = view(J, BIN, a['bufferView'], a.get('byteOffset', 0), a['componentType'], n, a['count']).astype(float) if 'bufferView' in a else np.zeros((a['count'], n))
    if 'sparse' in a: s = a['sparse']; out = out.copy(); ix = view(J, BIN, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, s['count'])[:, 0].astype(int); out[ix] = view(J, BIN, s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], n, s['count'])
    return out
nrm = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def local(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    M = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1]); Rq = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M[:3, :3] = Rq * np.array(n.get('scale', [1, 1, 1]), float)[None, :]; M[:3, 3] = n.get('translation', [0, 0, 0]); return M
PR = {'rough': json.load(open('/dev/shm/mi/b7296/draw/print_rough.json')), 'film': json.load(open('/dev/shm/mi/b7311/draw/print_film.json'))}
FPX = 540 / math.tan(math.radians(35)); YW = np.array([0.0, 1.0, 0.0]); C0, C1, Y0, Y1 = 544, 549, 534, 558; LT = {0: 'S', 1: '1', 2: '2', 3: 'T', 4: 'G', 5: 'L', 6: 'H', 7: 'B'}
MASK = {}; sec = None   # the masks' maps from b7390's own pushed print
for ln in open(os.path.join(HERE, '..', 'b7390', 'out', 'read9_1.txt')):
    if ln.startswith('FILM:'): sec = 'film'
    elif ln.startswith('ROUGH:'): sec = 'rough'
    m = re.match(r'^\s+(\d{3}): (.+?)\s+mean', ln)
    if m and sec: MASK.setdefault(sec, {})[int(m.group(1))] = [tok[-1] for tok in m.group(2).split()]
print("the masks' maps as b7390's print has them: " + '; '.join(f"{k}: rows {min(v)} to {max(v)}, {len(v)} rows of {set(len(r) for r in v.values())} px" for k, v in MASK.items()))
def tier(name, raw, pr, LIPZ):
    t = name.lower(); W = pr['cells'][0]['weightsAfterTheLift']; su = pr['setup']; E = np.array(pr['cells'][0]['eye'], float); A = np.array(su['aim'], float); fw = nrm(su['headForward']['vector']); midp = np.array(su['middleOfParts1And2AtRestInTheHeadsFrame'], float)
    J, BIN = glb(raw); nodes = J['nodes']; par = {c: i for i, n in enumerate(nodes) for c in n.get('children', [])}
    def world(i): M = local(nodes[i]); return world(par[i]) @ M if i in par else M
    hi = next(i for i, n in enumerate(nodes) if 'mesh' in n and J['meshes'][n['mesh']].get('name') == 'head'); Hinv = np.linalg.inv(world(hi))
    print(f"==== {name}: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; headSide by the print: {su.get('headSide')}; the file's nodes with a mesh: " + '; '.join(f"{n.get('name')} (mesh {J['meshes'][n['mesh']].get('name')}, {len(J['meshes'][n['mesh']]['primitives'])} draw(s), under {nodes[par[i]].get('name') if i in par else 'the scene'})" for i, n in enumerate(nodes) if 'mesh' in n))
    TA, TB, TC, TD, TP, TR = [], [], [], [], [], []; draws = []; em = None; HX = None; hpart = None; HD = None   # HD: the head's own draw, found by name (changed before any run: it was taken as draw 0)
    ey = {n['name']: np.array(n['translation']) for n in nodes if n.get('name', '').startswith('eyeball') and 'translation' in n}; em = (ey['eyeball_L'] + ey['eyeball_R']) / 2
    for i, n in enumerate(nodes):
        if 'mesh' not in n: continue
        me = J['meshes'][n['mesh']]; Mr = Hinv @ world(i)
        for pi, p in enumerate(me['primitives']):
            P = acc(J, BIN, p['attributes']['POSITION']); names = (me.get('extras') or {}).get('targetNames') or []; moved = 0
            if i == hi and pi == 0:
                for k in W:
                    if k in names: P = P + W[k] * acc(J, BIN, p['targets'][names.index(k)]['POSITION']); moved += 1
            X = P @ Mr[:3, :3].T + Mr[:3, 3]; idx = acc(J, BIN, p['indices']).astype(int).reshape(-1, 3) if 'indices' in p else np.arange(len(P)).reshape(-1, 3)
            part = np.rint(acc(J, BIN, p['attributes']['_PART'])[:, 0]).astype(int) if '_PART' in p['attributes'] else np.full(len(P), -1)
            if p.get('mode', 4) != 4: print(f"   draw {me.get('name')}/{pi}: mode {p.get('mode')}: not triangles: NOT READ"); continue
            d = len(draws); draws.append(f"{me.get('name')}/{pi}"); TA.append(X[idx[:, 0]]); TB.append(X[idx[:, 1]]); TC.append(X[idx[:, 2]]); TD.append(np.full(len(idx), d)); TP.append(part[idx]); TR.append(idx)
            if i == hi and pi == 0: HX = X; hpart = part; HD = d
            print(f"   draw {d}: {me.get('name')}/{pi}: rows {len(P)}, triangles {len(idx)}, shapes moved by the weights {moved} of {len(names)}; has parts: {'_PART' in p['attributes']}; material {p.get('material')}")
    TA, TB, TC, TD, TP, TR = map(np.concatenate, (TA, TB, TC, TD, TP, TR)); E1 = TB - TA; E2 = TC - TA
    xh = nrm(np.cross(YW, fw)); yh = np.cross(fw, xh); R = np.stack([xh, yh, fw], 1); cf = nrm(A - E); cr = nrm(np.cross(cf, YW)); cup = np.cross(cr, cf); O = midp + R.T @ (E - A)
    seamrows = set(TR[(TD == HD) & (TP == 5).any(1) & (TP == 0).any(1)].ravel().tolist())
    def cast(x, y):
        dw = cf + ((x + 0.5 - 540) / FPX) * cr - ((y + 0.5 - 540) / FPX) * cup; dl = R.T @ dw; zs = np.linalg.norm(dw); p = np.cross(dl[None, :], E2); det = (E1 * p).sum(1); ok = np.abs(det) > 1e-14; dd = np.where(ok, det, 1.0); tv = O[None, :] - TA; u = (tv * p).sum(1) / dd; q = np.cross(tv, E1); v = (q @ dl) / dd; tt = (E2 * q).sum(1) / dd
            # tt is along dw's own length; depth along the eye's axis = tt (dw has 1 along cf)
        hit = ok & (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9) & (tt > 0); fr = hit & (det > 0); res = []
        for msk in (fr, hit):
            if msk.any(): k = np.where(msk)[0][tt[msk].argmin()]; res.append((int(k), float(tt[k]), O + tt[k] * dl))
            else: res.append(None)
        return res
    def letter(h):
        if h is None: return '-'
        k = h[0]
        if TD[k] != HD: return 'k'
        ps = set(TP[k].tolist()); return LT.get(ps.pop(), '?') if len(ps) == 1 else 'm'
    H = {(x, y): cast(x, y) for y in range(Y0, Y1 + 1) for x in range(C0, C1 + 1)}
    print(f"   the map by file, rows {Y0} to {Y1}, columns {C0} to {C1}: the nearest triangle that faces the eye, then of either side, then the kept mask's letter (S skin, 1, 2 teeth, T tongue, G gums, L lining, H hair, B brow, m rows of mixed parts, k another draw than the head, - nothing; the mask's: ? unsorted, = not changed, . none of parts 1 to 5)")
    for y in range(Y0, Y1 + 1): print(f"       {y}: " + ' '.join(letter(H[(x, y)][0]) + letter(H[(x, y)][1]) + (MASK.get(t, {}).get(y, ['?'] * 6)[x - C0]) for x in range(C0, C1 + 1)) + f"   depth of the facing one, mm: " + ' '.join(f"{H[(x, y)][0][1] * 1e3:7.1f}" if H[(x, y)][0] else '      -' for x in range(C0, C1 + 1)))
    g4 = [(x, y) for y in range(543, 554) for x in range(C0, C1 + 1) if MASK.get(t, {}).get(y, [''] * 6)[x - C0] == 'G']; g4ok = sum(letter(H[k][0]) == 'G' for k in g4)
    t1 = [(x, y) for y in range(Y0, Y1 + 1) for x in range(C0, C1 + 1) if MASK.get(t, {}).get(y, [''] * 6)[x - C0] == '1']; t1ok = sum(letter(H[k][0]) == '1' for k in t1)
    print(f"   CONTROL: px the mask calls part 4 in rows 543 to 553: {len(g4)}; of them the line finds part 4 on {g4ok}; what it finds on the others: {[ (k, letter(H[k][0])) for k in g4 if letter(H[k][0]) != 'G'][:12]}; px the mask calls part 1 in the map: {len(t1)}; the line finds part 1 on {t1ok}")
    out = dict(g4=len(g4), g4ok=g4ok)
    if t == 'rough':
        px = [(x, y) for y in range(543, 554) for x in range(C0, C1 + 1) if MASK[t][y][x - C0] == '.']; print(f"   THE {len(px)} PX the mask calls none of parts 1 to 5 in rows 543 to 553 (column, row): the draw; the triangle; its three rows; their parts; depth along the eye's axis mm; the hit's height under the eyes' middle and forward z in the head's frame, mm; rows on the skin's edge to the lining; the nearest of either side if it is another")
        kinds = {}; rows = {}; deep = 0; skin = 0; other = 0; zs = []; hs = []
        for k in px:
            h, ha = H[k]
            if h is None: kinds['nothing'] = kinds.get('nothing', 0) + 1; print(f"       {k}: nothing facing the eye; of either side: {letter(ha)}"); continue
            ti, dep, hp = h; ps = tuple(sorted(TP[ti].tolist())); kd = f"{draws[TD[ti]]} parts {ps}"; kinds[kd] = kinds.get(kd, 0) + 1; other += TD[ti] != HD
            if TD[ti] == HD:
                for r in TR[ti].tolist(): rows[r] = rows.get(r, 0) + 1
                if ps == (0, 0, 0): skin += 1; deep += (dep - LIPZ) >= 0.003; zs.append(hp[2]); hs.append(hp[1] - em[1])
            print(f"       {k}: {draws[TD[ti]]}; triangle {ti}; rows {TR[ti].tolist()}; parts {TP[ti].tolist()}; depth {dep * 1e3:.2f}; height {(hp[1] - em[1]) * 1e3:.2f}, z {hp[2] * 1e3:.2f}; on the edge to the lining: {[r for r in TR[ti].tolist() if TD[ti] == HD and r in seamrows]}; either side: {'the same' if ha and ha[0] == ti else (letter(ha) + (f' at {ha[1] * 1e3:.2f}' if ha else ''))}")
        print(f"   OF THE {len(px)} PX, by draw and parts of the three rows: {kinds}")
        print(f"   the head's rows that stand along them ({len(rows)} rows; row: px it serves, part, place at the laugh x, height under the eyes' middle, z in mm): " + '; '.join(f"{r}: {c}, {int(hpart[r])}, {HX[r, 0] * 1e3:.2f}, {(HX[r, 1] - em[1]) * 1e3:.2f}, {HX[r, 2] * 1e3:.2f}" for r, c in sorted(rows.items())))
        if zs: print(f"   the skin hits: depth along the eye's axis against read7's lower lip's upper edge ({LIPZ * 1e3:.2f} mm): deeper by 3 mm or more on {deep} of {skin}; their height under the eyes' middle {min(hs) * 1e3:.2f} to {max(hs) * 1e3:.2f} mm (read7: the lower lip's upper edge -124.13, the upper teeth's lowest -108.79); their z {min(zs) * 1e3:.2f} to {max(zs) * 1e3:.2f} mm (read7: the lower lip's edge 46.49, the upper teeth 51.57)")
        out.update(n=len(px), skin=skin, other=int(other), deep=int(deep), kinds=kinds)
    return out
out = {}
try: out['rough'] = tier('ROUGH', open('/dev/shm/mi/b6374/draw/vince_tip.rough.glb', 'rb').read(), PR['rough'], 1.08214)
except Exception as e: print(f"ROUGH: NOT READ: {type(e).__name__}: {str(e)[:300]}")
try: out['film'] = tier('FILM', subprocess.run(['git', '-C', '/dev/shm/c79', 'cat-file', 'blob', '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:public/assets/men/vince-head.film.glb'], capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), check=True).stdout, PR['film'], 1.08221)
except Exception as e: print(f"FILM (the control): NOT READ: {type(e).__name__}: {str(e)[:300]}")
print("==== THE ROWS OF THE FORECAST")
if 'rough' in out:
    R = out['rough']; row('K1', 20 <= R['skin'] <= 34, "of the 34 px, the head's draw with all three rows of part 0 on 30 (low 20, high 34)", f"{R['skin']} of {R['n']}; {R['kinds']}")
    row('K2', R['other'] <= 2, 'of the 34 px, another draw than the head: 0 (low 0, high 2)', R['other'])
    row('K3', R['deep'] >= 20, "the skin stands behind read7's lower lip's upper edge by 3 mm or more on at least 20 of the 34", f"{R['deep']} of {R['skin']} skin px")
    row('K4', 20 <= R['g4ok'] <= 29, 'control on rough: the line finds part 4 on 26 of the 29 px the mask calls part 4 (low 20, high 29)', f"{R['g4ok']} of {R['g4']}")
if 'film' in out: F = out['film']; row('K5', 40 <= F['g4ok'] <= 51, 'control on film: the line finds part 4 on 46 of the 51 px the mask calls part 4 (low 40, high 51)', f"{F['g4ok']} of {F['g4']}")
print(f"seconds {time.time() - t0:.1f}")
