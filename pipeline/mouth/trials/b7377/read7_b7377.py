#!/usr/bin/env python3
"""read7_b7377.py (B7377 (6); WORDS_b7377.md pushed first; pushed before it runs; run ONCE; no page, no still). The two head files at the laugh as the page plays
it (each file's rest plus its own shapes at the weights the page read back at frame 46): the lips' gap at the mouth's middle in mm and in IOD, the teeth's place,
and the gap's difference between the tiers split by rest and by shape. It names no cause past the split."""
import hashlib, json, os, struct, subprocess, time, numpy as np
t0 = time.time(); row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def glb(raw): jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl + 8; return J, raw[bo:bo + struct.unpack('<I', raw[20 + jl:24 + jl])[0]]
def view(J, BIN, bvi, off, ct, n, count):
    bv = J['bufferViews'][bvi]; dt = np.dtype('<' + CT[ct]); st = bv.get('byteStride') or dt.itemsize * n; o = bv.get('byteOffset', 0) + off
    return np.frombuffer(BIN, dt, n * count, o).reshape(count, n) if st == dt.itemsize * n else np.stack([np.frombuffer(BIN, dt, n, o + st * r) for r in range(count)])
def acc(J, BIN, i):
    a = J['accessors'][i]; n = NC[a['type']]; out = view(J, BIN, a['bufferView'], a.get('byteOffset', 0), a['componentType'], n, a['count']).astype(float) if 'bufferView' in a else np.zeros((a['count'], n))
    if 'sparse' in a: s = a['sparse']; out = out.copy(); ix = view(J, BIN, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, s['count'])[:, 0].astype(int); out[ix] = view(J, BIN, s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], n, s['count'])
    return out
WR = json.load(open('/dev/shm/mi/b7296/draw/print_rough.json'))['cells'][0]['weightsAfterTheLift']
try: WF = json.load(open('/dev/shm/mi/b7311/draw/print_film.json'))['cells'][0]['weightsAfterTheLift']; wfrom = "b7311's film page"
except Exception as e: WF = dict(WR); wfrom = f"NOT READ on film ({type(e).__name__}); the rough page's are used for film"
print(f"the weights at frame 46: rough (b7296's page) {len(WR)}: {WR}"); print(f"   film ({wfrom}) {len(WF)}; the same as rough's: {WF == WR}; where they differ: { {k: (WF.get(k), WR.get(k)) for k in sorted(set(WF) | set(WR)) if WF.get(k) != WR.get(k)} }")
row('G3', WF == WR and wfrom.startswith('b7311'), 'the film page read back the same 22 weights as the rough page', f"{WF == WR}; film's from {wfrom}")
GROUPS = [('jawOpen', ['jawOpen']), ('mouthLowerDown', ['mouthLowerDownLeft', 'mouthLowerDownRight']), ('mouthUpperUp', ['mouthUpperUpLeft', 'mouthUpperUpRight']), ('mouthSmile', ['mouthSmileLeft', 'mouthSmileRight']), ('mouthStretch', ['mouthStretchLeft', 'mouthStretchRight'])]
def tier(name, raw, W):
    J, BIN = glb(raw); m = next(m for m in J['meshes'] if m.get('name') == 'head'); pr = m['primitives'][0]; names = (m.get('extras') or {}).get('targetNames') or []
    assert J['accessors'][pr['attributes']['POSITION']]['componentType'] == 5126 and len(names) == len(pr['targets']), (len(names), len(pr['targets']))
    P = acc(J, BIN, pr['attributes']['POSITION']); part = np.rint(acc(J, BIN, pr['attributes']['_PART'])[:, 0]).astype(int); idx = acc(J, BIN, pr['indices']).astype(int).reshape(-1, 3)
    missing = [k for k in W if k not in names]; D = {k: acc(J, BIN, pr['targets'][names.index(k)]['POSITION']) for k in W if k in names}; X = P + sum(W[k] * D[k] for k in D)
    ey = {n['name']: np.array(n['translation']) for n in J['nodes'] if n.get('name', '').startswith('eyeball')}; iod = float(np.linalg.norm(ey['eyeball_L'] - ey['eyeball_R'])); em = (ey['eyeball_L'] + ey['eyeball_R']) / 2
    print(f"==== {name}: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; rows {len(P)}, triangles {len(idx)}, shapes {len(names)}; weights with no shape of that name: {missing}; the eyeball nodes {ey['eyeball_L'].round(5).tolist()} and {ey['eyeball_R'].round(5).tolist()}: IOD {iod * 1e3:.2f} mm; their middle {em.round(5).tolist()}")
    tp = part[idx]; seam = np.array([set(t.tolist()) == {0, 5} for t in tp]); re = set()
    for t in idx[seam]:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if part[a] == 0 and part[b] == 0: re.add((min(a, b), max(a, b)))
    re = np.array(sorted(re)); rp = np.unique(re)
    def cut(A, edges, xm):   # crossings of edges with the plane x = xm: rows (a, b, t)
        xa, xb = A[edges[:, 0], 0] - xm, A[edges[:, 1], 0] - xm; k = (xa * xb < 0); t = xa[k] / (xa[k] - xb[k]); return edges[k], t
    def at(A, e, t): return A[e[:, 0]] * (1 - t)[:, None] + A[e[:, 1]] * t[:, None]
    sk = idx[(tp == 0).all(1)]; se = np.unique(np.sort(np.concatenate([sk[:, [0, 1]], sk[:, [1, 2]], sk[:, [2, 0]]]), 1), axis=0)
    def lips(A, label):
        xm = float(A[rp, 0].mean()); e, t = cut(A, re, xm); c = at(A, e, t)
        if len(c) < 2: print(f"   {label}: the rim crosses the plane {len(c)} times: NOT READ"); return None
        iu, il = int(c[:, 1].argmax()), int(c[:, 1].argmin()); cu, cl = c[iu], c[il]; e2, t2 = cut(A, se, xm); s = at(A, e2, t2); du = np.hypot(s[:, 1] - cu[1], s[:, 2] - cu[2]); dl = np.hypot(s[:, 1] - cl[1], s[:, 2] - cl[2])
        up = (du <= 0.012) & (du < dl); lo = (dl <= 0.012) & (dl < du); ju = np.where(up)[0][s[up, 1].argmin()] if up.any() else None; jl = np.where(lo)[0][s[lo, 1].argmax()] if lo.any() else None
        U = (e2[ju], t2[ju]) if ju is not None and s[ju, 1] < cu[1] else (e[iu], t[iu]); L = (e2[jl], t2[jl]) if jl is not None and s[jl, 1] > cl[1] else (e[il], t[il])
        return dict(xm=xm, crossings=len(c), rimU=(e[iu], t[iu]), rimL=(e[il], t[il]), U=U, L=L, cutPointsUpper=int(up.sum()), cutPointsLower=int(lo.sum()))
    def y(A, pt): e, t = pt; return float(A[e[0], 1] * (1 - t) + A[e[1], 1] * t)
    def xyz(A, pt): e, t = pt; return A[e[0]] * (1 - t) + A[e[1]] * t
    R0 = lips(P, 'at rest'); Q = lips(X, 'at the laugh'); mm = lambda v: f"{v * 1e3:.2f} mm ({v / iod:.4f} IOD)"
    if R0: print(f"   AT REST (every weight 0): the plane x {R0['xm'] * 1e3:.2f} mm; the rim crosses it {R0['crossings']} times; the rim's gap {mm(y(P, R0['rimU']) - y(P, R0['rimL']))}; the lips' gap (upper lip's lowest less lower lip's highest within 12 mm) {mm(y(P, R0['U']) - y(P, R0['L']))}")
    sl = lambda p: np.where((part == p) & (np.abs(X[:, 0] - Q['xm']) <= 0.004))[0]; s1, s2 = sl(1), sl(2); tu = int(s1[X[s1, 1].argmin()]); tl = int(s2[X[s2, 1].argmax()]); TU = (np.array([tu, tu]), 0.0); TL = (np.array([tl, tl]), 0.0)
    pts = {'U': Q['U'], 'L': Q['L'], 'rimU': Q['rimU'], 'rimL': Q['rimL'], 'TU': TU, 'TL': TL}; Y = {k: y(X, v) - em[1] for k, v in pts.items()}
    print(f"   AT THE LAUGH: the plane x {Q['xm'] * 1e3:.2f} mm; the rim crosses it {Q['crossings']} times; cut points within 12 mm: upper {Q['cutPointsUpper']}, lower {Q['cutPointsLower']}; teeth rows in the slab: upper {len(s1)}, lower {len(s2)}")
    print(f"   heights under the eyes' middle, mm: upper lip's lower edge {Y['U'] * 1e3:.2f} (the rim's {Y['rimU'] * 1e3:.2f}); upper teeth's lowest {Y['TU'] * 1e3:.2f}; lower teeth's highest {Y['TL'] * 1e3:.2f}; lower lip's upper edge {Y['L'] * 1e3:.2f} (the rim's {Y['rimL'] * 1e3:.2f}); forward (z), mm: upper lip {xyz(X, Q['U'])[2] * 1e3:.2f}, upper teeth {X[tu, 2] * 1e3:.2f}, lower teeth {X[tl, 2] * 1e3:.2f}, lower lip {xyz(X, Q['L'])[2] * 1e3:.2f}")
    gap = Y['U'] - Y['L']; shown = Y['U'] - Y['TU']; floor = max(Y['L'], Y['TL']); dark = Y['TU'] - floor
    print(f"   THE LIPS' GAP at the middle {mm(gap)}; the rim's gap {mm(Y['rimU'] - Y['rimL'])}; in 3D between the two edge points {np.linalg.norm(xyz(X, Q['U']) - xyz(X, Q['L'])) * 1e3:.2f} mm")
    print(f"   the upper teeth shown under the upper lip {mm(shown)}; from the upper teeth's edge down to the lower lip's edge {mm(Y['TU'] - Y['L'])}; down to the lower teeth's highest {mm(Y['TU'] - Y['TL'])}; the lower teeth over the lower lip's edge {mm(Y['TL'] - Y['L'])}; the open under the teeth over the teeth shown {dark / shown if shown > 0 else float('nan'):.3f}")
    def split(pt):
        e, t = pt; f = lambda A: float(A[e[0], 1] * (1 - t) + A[e[1], 1] * t); out = {'rest': f(P) - em[1]}; used = set()
        for g, ks in GROUPS: out[g] = sum(W[k] * f(D[k]) for k in ks if k in D); used |= set(ks)
        out['the others'] = sum(W[k] * f(D[k]) for k in D if k not in used); out['sum'] = sum(out.values()); return out
    S = {k: split(v) for k, v in pts.items()}
    for k, lab in (('U', "upper lip's edge"), ('L', "lower lip's edge"), ('TU', "upper teeth's lowest"), ('TL', "lower teeth's highest")): print(f"   split of the height of the {lab}, mm: " + '; '.join(f"{g} {v * 1e3:.2f}" for g, v in S[k].items()))
    return dict(iod=iod, gap=gap, rim=Y['rimU'] - Y['rimL'], Y=Y, S=S, shown=shown, dark=dark, rest=(y(P, R0['U']) - y(P, R0['L'])) if R0 else None)
out = {}
try: out['film'] = tier('FILM', subprocess.run(['git', '-C', '/dev/shm/c79', 'cat-file', 'blob', '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:public/assets/men/vince-head.film.glb'], capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), check=True).stdout, WF)
except Exception as e: print(f"FILM: NOT READ: {type(e).__name__}: {str(e)[:300]}")
try: out['rough'] = tier('ROUGH', open('/dev/shm/mi/b6374/draw/vince_tip.rough.glb', 'rb').read(), WR)
except Exception as e: print(f"ROUGH: NOT READ: {type(e).__name__}: {str(e)[:300]}")
if len(out) == 2:
    F, R = out['film'], out['rough']; d = F['gap'] - R['gap']; di = F['gap'] / F['iod'] - R['gap'] / R['iod']
    print(f"==== FILM LESS ROUGH: the lips' gap {d * 1e3:.2f} mm; in IOD {di:.4f} (film {F['gap'] / F['iod']:.4f}, rough {R['gap'] / R['iod']:.4f}); the rim's gap {(F['rim'] - R['rim']) * 1e3:.2f} mm; at rest the lips' gap film {F['rest'] * 1e3:.2f} mm, rough {R['rest'] * 1e3:.2f} mm")
    row('G1', 0.0014 <= d <= 0.0042 and 0.014 <= di <= 0.042, "the lips' gap, film less rough: 2.8 mm (1.4 to 4.2); 0.028 IOD (0.014 to 0.042)", f"{d * 1e3:.2f} mm; {di:.4f} IOD")
    terms = {g: (F['S']['U'][g] - F['S']['L'][g]) - (R['S']['U'][g] - R['S']['L'][g]) for g in F['S']['U'] if g != 'sum'}
    print("   the difference split, mm (the upper edge's term less the lower edge's, film less rough): " + '; '.join(f"{g} {v * 1e3:.2f}" for g, v in terms.items()) + f"; their sum {sum(terms.values()) * 1e3:.2f}")
    for k, lab in (('U', "the upper lip's edge"), ('L', "the lower lip's edge"), ('TU', "the upper teeth's lowest"), ('TL', "the lower teeth's highest")): print(f"   {lab}, film less rough, mm: height {(F['Y'][k] - R['Y'][k]) * 1e3:.2f}; by term: " + '; '.join(f"{g} {(F['S'][k][g] - R['S'][k][g]) * 1e3:.2f}" for g in terms))
    big = max(terms, key=lambda g: abs(terms[g])); print(f"   the greatest term of the difference: {big} ({terms[big] * 1e3:.2f} mm of {d * 1e3:.2f})")
    row('G2', d != 0 and terms['rest'] / d > 0.5 and abs(terms['jawOpen'] / d) < 0.25, "the rest's term is over half of the difference; jawOpen's term under a quarter of it", f"rest {terms['rest'] / d if d else float('nan'):.2f} of it; jawOpen {terms['jawOpen'] / d if d else float('nan'):.2f} of it")
    row('G4', abs(R['iod'] * 1e3 - 100.7) < 0.1 and abs(F['iod'] - R['iod']) * 1e3 < 0.5, 'IOD by the files: 100.7 mm on rough; film within 0.5 mm of it', f"rough {R['iod'] * 1e3:.2f} mm; film {F['iod'] * 1e3:.2f} mm")
    row('G5', abs(F['Y']['TU'] - R['Y']['TU']) < 0.0005 and abs(F['Y']['TL'] - R['Y']['TL']) < 0.0005, "the upper teeth's lowest and the lower teeth's highest stand within 0.5 mm of the same height on both tiers", f"upper {(F['Y']['TU'] - R['Y']['TU']) * 1e3:.2f} mm; lower {(F['Y']['TL'] - R['Y']['TL']) * 1e3:.2f} mm")
    rf, rr = F['dark'] / F['shown'], R['dark'] / R['shown']; row('G6', rf > rr, 'the open under the teeth over the teeth shown: film over rough', f"film {rf:.3f}; rough {rr:.3f}")
print(f"seconds {time.time() - t0:.1f}")
