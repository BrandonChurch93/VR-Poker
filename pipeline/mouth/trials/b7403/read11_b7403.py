#!/usr/bin/env python3
"""read11_b7403.py (B7403 (5); WORDS_b7403.md pushed first; pushed before it runs; run ONCE; by file; no page, no still). The point colours, as the file holds them, of
rough rows 3951, 3969, 3970, 3964, 3990 and of at most six rows of film chosen by the rule of the words; and the colour the rough rows give at each of the 34 px
(read10's cast, as it stood). The 34 px come from b7390's pushed print. It names no cause."""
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
def tier(name, raw, pr):
    t = name.lower(); W = pr['cells'][0]['weightsAfterTheLift']; su = pr['setup']; E = np.array(pr['cells'][0]['eye'], float); A = np.array(su['aim'], float); fw = nrm(su['headForward']['vector']); midp = np.array(su['middleOfParts1And2AtRestInTheHeadsFrame'], float)
    J, BIN = glb(raw); nodes = J['nodes']; me = next(m for m in J['meshes'] if m.get('name') == 'head'); p = me['primitives'][0]; names = (me.get('extras') or {}).get('targetNames') or []
    ey = {n['name']: np.array(n['translation']) for n in nodes if n.get('name', '').startswith('eyeball') and 'translation' in n}; em = (ey['eyeball_L'] + ey['eyeball_R']) / 2
    cn = [k for k in p['attributes'] if k.upper().startswith('COLOR')]; print(f"==== {name}: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; the head's draw holds the attributes {sorted(p['attributes'])}")
    if not cn: print("   no colour attribute: NOT READ"); return None
    ca = J['accessors'][p['attributes'][cn[0]]]; kind = {5121: 'unsigned bytes', 5123: 'unsigned shorts', 5126: 'floats'}.get(ca['componentType'], str(ca['componentType'])); mul = {5121: 1.0, 5123: 1 / 257.0, 5126: 255.0}.get(ca['componentType'], 1.0)
    COL = acc(J, BIN, p['attributes'][cn[0]]) * mul; print(f"   the colour: attribute {cn[0]}, {ca['type']}, {kind}, normalised {ca.get('normalized', False)}, {ca['count']} rows; printed as 0 to 255")
    P = acc(J, BIN, p['attributes']['POSITION']); X = P + sum(W[k] * acc(J, BIN, p['targets'][names.index(k)]['POSITION']) for k in W if k in names); part = np.rint(acc(J, BIN, p['attributes']['_PART'])[:, 0]).astype(int); idx = acc(J, BIN, p['indices']).astype(int).reshape(-1, 3)
    TA, TB, TC = X[idx[:, 0]], X[idx[:, 1]], X[idx[:, 2]]; E1 = TB - TA; E2 = TC - TA
    xh = nrm(np.cross(YW, fw)); yh = np.cross(fw, xh); R = np.stack([xh, yh, fw], 1); cf = nrm(A - E); cr = nrm(np.cross(cf, YW)); cup = np.cross(cr, cf); O = midp + R.T @ (E - A)
    def cast(x, y):   # the nearest triangle of the head's draw that faces the eye: (triangle, its three rows' weights)
        dw = cf + ((x + 0.5 - 540) / FPX) * cr - ((y + 0.5 - 540) / FPX) * cup; dl = R.T @ dw; pp = np.cross(dl[None, :], E2); det = (E1 * pp).sum(1); ok = np.abs(det) > 1e-14; dd = np.where(ok, det, 1.0); tv = O[None, :] - TA; u = (tv * pp).sum(1) / dd; q = np.cross(tv, E1); v = (q @ dl) / dd; tt = (E2 * q).sum(1) / dd
        fr = ok & (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9) & (tt > 0) & (det > 0)
        if not fr.any(): return None
        k = np.where(fr)[0][tt[fr].argmin()]; return int(k), np.array([1 - u[k] - v[k], u[k], v[k]])
    L9 = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    def say(r): return f"row {r}: part {int(part[r])}; colour {COL[r].round(1).tolist()} (Lum of the first three {L9(COL[r]):.1f}); at the laugh x {X[r, 0] * 1e3:.2f}, height under the eyes' middle {(X[r, 1] - em[1]) * 1e3:.2f}, z {X[r, 2] * 1e3:.2f} mm"
    out = dict(kind=(cn[0], ca['type'], ca['componentType'], bool(ca.get('normalized', False))))
    if t == 'rough':
        rows5 = [3951, 3969, 3970, 3964, 3990]; print("   THE FIVE ROWS:")
        for r in rows5: print("       " + say(r))
        px = [(x, y) for y in range(543, 554) for x in range(C0, C1 + 1) if MASK[t][y][x - C0] == '.']; cols = []; used = {}; bad = 0
        for k in px:
            h = cast(*k)
            if h is None: bad += 1; continue
            ti, w = h; rs = idx[ti].tolist(); bad += any(r not in rows5 for r in rs)
            for r, ww in zip(rs, w): used[r] = used.get(r, 0.0) + float(ww)
            cols.append(w @ COL[rs])
        cols = np.array(cols); mean = cols.mean(0); print(f"   THE {len(px)} PX: px whose triangle is not of the five rows or is none: {bad}; the colour the rows give, the mean over {len(cols)} px: {mean.round(1).tolist()}; least {cols.min(0).round(1).tolist()}; greatest {cols.max(0).round(1).tolist()}; each row's share of the {len(cols)} px: " + '; '.join(f"{r}: {v / len(cols):.3f}" for r, v in sorted(used.items())))
        out.update(col={r: COL[r] for r in rows5}, part={r: int(part[r]) for r in rows5}, mean=mean, bad=bad)
    else:
        chosen = []; print("   THE ROWS CHOSEN BY THE RULE (the triangles under px (546, 550), (547, 550), (546, 549), (547, 551); the first six different rows):")
        for k in [(546, 550), (547, 550), (546, 549), (547, 551)]:
            h = cast(*k); print(f"       px {k}: " + (f"triangle {h[0]}, rows {idx[h[0]].tolist()}, parts {part[idx[h[0]]].tolist()}" if h else 'nothing'))
            for r in (idx[h[0]].tolist() if h else []):
                if r not in chosen and len(chosen) < 6: chosen.append(r)
        for r in chosen: print("       " + say(r))
        out.update(col={r: COL[r] for r in chosen}, part={r: int(part[r]) for r in chosen})
    return out
out = {}
try: out['rough'] = tier('ROUGH', open('/dev/shm/mi/b6374/draw/vince_tip.rough.glb', 'rb').read(), PR['rough'])
except Exception as e: print(f"ROUGH: NOT READ: {type(e).__name__}: {str(e)[:300]}")
try: out['film'] = tier('FILM', subprocess.run(['git', '-C', '/dev/shm/c79', 'cat-file', 'blob', '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:public/assets/men/vince-head.film.glb'], capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), check=True).stdout, PR['film'])
except Exception as e: print(f"FILM: NOT READ: {type(e).__name__}: {str(e)[:300]}")
print("==== BESIDE THEM, from Report 497's paper (not read again): the px of the 34 on rough 106.3, 34.5, 26.1; part 4's px on rough 97.5, 27.1, 21.0; part 4's px on film 63.4, 13.9, 10.1")
print("==== THE ROWS OF THE FORECAST"); inr = lambda c, lo, hi: all(lo[i] <= c[i] <= hi[i] for i in range(3)); L9 = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
R, F = out.get('rough'), out.get('film')
if R:
    c = R['col']; row('L1', all(R['part'][r] == 4 and inr(c[r], (115, 29, 29), (133, 36, 34)) for r in (3969, 3964, 3990)), 'rough rows 3969, 3964, 3990 (part 4): each R 115 to 133, G 29 to 36, B 29 to 34', '; '.join(f"{r}: {c[r][:3].round(1).tolist()}" for r in (3969, 3964, 3990)))
    row('L2', all(R['part'][r] == 3 and inr(c[r], (115, 29, 29), (200, 80, 80)) and L9(c[r]) > 47.3 for r in (3951, 3970)), 'rough rows 3951, 3970 (part 3): R 150 (115 to 200), G 45 (29 to 80), B 45 (29 to 80); each over Lum 47.3', '; '.join(f"{r}: {c[r][:3].round(1).tolist()}, Lum {L9(c[r]):.1f}" for r in (3951, 3970)))
    m = R['mean']; ra = [m[0] / 115, m[1] / 29, m[2] / 29]; row('L4', inr(m, (115, 29, 29), (165, 55, 55)), 'the mean colour the rows give over the 34 px: R 130 (115 to 165), G 36 (29 to 55), B 36 (29 to 55); over 115, 29, 29: 1.13, 1.25, 1.25', f"{m[:3].round(1).tolist()}; over 115, 29, 29: {ra[0]:.2f}, {ra[1]:.2f}, {ra[2]:.2f}; the px of the 34 over part 4's px on rough: 1.09, 1.27, 1.24")
if F:
    c = F['col']; same = sum(1 for r in c if np.array_equal(np.rint(c[r][:3]), [115, 29, 29])); row('L3', len(c) > 0 and all(v == 4 for v in F['part'].values()) and same >= len(c) - 1, "film's rows: all of part 4; 115, 29, 29 to the number on at least all but one", f"{len(c)} rows; parts {sorted(F['part'].values())}; to the number on {same}; " + '; '.join(f"{r}: {c[r][:3].round(1).tolist()}" for r in c))
if R and F: row('L5', all(o['kind'] == ('COLOR_0', 'VEC4', 5121, True) for o in (R, F)), 'the colour is COLOR_0, 4 numbers a row, unsigned bytes, normalised, on both tiers', f"rough {R['kind']}; film {F['kind']}")
print(f"seconds {time.time() - t0:.1f}")
