#!/usr/bin/env python3
"""read8_b7383.py (B7383 (5), (6); WORDS_b7383.md pushed first; pushed before it runs; run ONCE; no page, no still, no px). The four points of read7 on both tiers,
set in the room by the page's own aim and forward vector (roll taken as none: STATED), seen from the eye of the px read: depth, column, row, and the open under the
teeth over the teeth shown. Then the rows that set the rough upper teeth's lowest point and whether they are the piece's rows under the fit. It names no cause."""
import hashlib, json, math, os, struct, subprocess, time, numpy as np
t0 = time.time(); HERE = os.path.dirname(os.path.abspath(__file__)); MOUTH = os.path.normpath(os.path.join(HERE, '..', '..'))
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
PR = {'rough': json.load(open('/dev/shm/mi/b7296/draw/print_rough.json')), 'film': json.load(open('/dev/shm/mi/b7311/draw/print_film.json'))}
PX = {'film': dict(ratio=1.197, teeth=411 / 68, dark=492 / 68), 'rough': dict(ratio=0.349, teeth=490 / 69, dark=171 / 69)}   # b7365's RESULT, lines 50 to 54
FPX = 540 / math.tan(math.radians(35)); YW = np.array([0.0, 1.0, 0.0])
def tier(name, raw, pr):
    W = pr['cells'][0]['weightsAfterTheLift']; su = pr['setup']; cell = pr['cells'][0]; E = np.array(cell['eye'], float); A = np.array(su['aim'], float); fw = nrm(su['headForward']['vector']); midp = np.array(su['middleOfParts1And2AtRestInTheHeadsFrame'], float)
    J, BIN = glb(raw); mi = next(i for i, m in enumerate(J['meshes']) if m.get('name') == 'head'); m = J['meshes'][mi]; pr0 = m['primitives'][0]; names = (m.get('extras') or {}).get('targetNames') or []
    hn = [n for n in J['nodes'] if n.get('mesh') == mi]; print(f"==== {name}: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; the head's node: { {k: hn[0].get(k) for k in ('translation', 'rotation', 'scale', 'matrix')} if hn else 'none' }; the page's eye {E.tolist()}, aim {A.tolist()}, {cell['fovDegrees']} degrees, forward {fw.round(4).tolist()}")
    P = acc(J, BIN, pr0['attributes']['POSITION']); part = np.rint(acc(J, BIN, pr0['attributes']['_PART'])[:, 0]).astype(int); idx = acc(J, BIN, pr0['indices']).astype(int).reshape(-1, 3)
    D = {k: acc(J, BIN, pr0['targets'][names.index(k)]['POSITION']) for k in W if k in names}; X = P + sum(W[k] * D[k] for k in D)
    ey = {n['name']: np.array(n['translation']) for n in J['nodes'] if n.get('name', '').startswith('eyeball')}; iod = float(np.linalg.norm(ey['eyeball_L'] - ey['eyeball_R'])); em = (ey['eyeball_L'] + ey['eyeball_R']) / 2
    midf = P[(part == 1) | (part == 2)].mean(0); print(f"   the middle of parts 1 and 2 at rest: by the file {(midf * 1e3).round(2).tolist()} mm; the print's {(midp * 1e3).round(2).tolist()} mm; apart {np.linalg.norm(midf - midp) * 1e3:.3f} mm")
    tp = part[idx]; seam = np.array([set(t.tolist()) == {0, 5} for t in tp]); re = set()
    for t in idx[seam]:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if part[a] == 0 and part[b] == 0: re.add((min(a, b), max(a, b)))
    re = np.array(sorted(re)); rp = np.unique(re)
    def cut(Ar, edges, xm): xa, xb = Ar[edges[:, 0], 0] - xm, Ar[edges[:, 1], 0] - xm; k = (xa * xb < 0); t = xa[k] / (xa[k] - xb[k]); return edges[k], t
    def at(Ar, e, t): return Ar[e[:, 0]] * (1 - t)[:, None] + Ar[e[:, 1]] * t[:, None]
    sk = idx[(tp == 0).all(1)]; se = np.unique(np.sort(np.concatenate([sk[:, [0, 1]], sk[:, [1, 2]], sk[:, [2, 0]]]), 1), axis=0)
    xm = float(X[rp, 0].mean()); e, t = cut(X, re, xm); c = at(X, e, t); iu, il = int(c[:, 1].argmax()), int(c[:, 1].argmin()); cu, cl = c[iu], c[il]; e2, t2 = cut(X, se, xm); s = at(X, e2, t2); du = np.hypot(s[:, 1] - cu[1], s[:, 2] - cu[2]); dl = np.hypot(s[:, 1] - cl[1], s[:, 2] - cl[2])
    up = (du <= 0.012) & (du < dl); lo = (dl <= 0.012) & (dl < du); ju = np.where(up)[0][s[up, 1].argmin()] if up.any() else None; jl = np.where(lo)[0][s[lo, 1].argmax()] if lo.any() else None
    U = s[ju] if ju is not None and s[ju, 1] < cu[1] else cu; L = s[jl] if jl is not None and s[jl, 1] > cl[1] else cl
    sl = lambda p: np.where((part == p) & (np.abs(X[:, 0] - xm) <= 0.004))[0]; s1, s2 = sl(1), sl(2); tu = int(s1[X[s1, 1].argmin()]); tl = int(s2[X[s2, 1].argmax()])
    pts = {'U': U, 'TU': X[tu], 'TL': X[tl], 'L': L}; lab = {'U': "upper lip's lower edge", 'TU': "upper teeth's lowest", 'TL': "lower teeth's highest", 'L': "lower lip's upper edge"}
    print(f"   the plane x {xm * 1e3:.2f} mm; heights under the eyes' middle, mm (to set beside read7): " + '; '.join(f"{lab[k]} {(v[1] - em[1]) * 1e3:.2f}" for k, v in pts.items()))
    # the head in the room: forward from the print; roll taken as none (STATED)
    xh = nrm(np.cross(YW, fw)); yh = np.cross(fw, xh); R = np.stack([xh, yh, fw], 1); room = lambda p: A + R @ (np.asarray(p) - midp)
    cf = nrm(A - E); cr = nrm(np.cross(cf, YW)); cup = np.cross(cr, cf)
    def see(p): d = room(p) - E; z = float(d @ cf); return z, 540 + FPX * float(d @ cr) / z, 540 - FPX * float(d @ cup) / z, float(d @ cup)
    S = {k: see(v) for k, v in pts.items()}; zA = float((A - E) @ cf); eh = R.T @ nrm(E - A)
    print(f"   the eye stands {np.linalg.norm(A - E) * 1e3:.1f} mm from the aim; in the head's own frame the way to the eye is {eh.round(4).tolist()}: {math.degrees(math.atan2(eh[0], eh[2])):.2f} degrees to the side of forward, {math.degrees(math.asin(eh[1])):.2f} degrees up; {FPX / zA / 1e3:.4f} px a mm at the aim")
    for k in ('U', 'TU', 'TL', 'L'): z, cx, cy, h = S[k]; print(f"   {lab[k]}: depth {z * 1e3:.2f} mm ({(z - zA) * 1e3:+.2f} against the aim); column {cx:.2f}, row {cy:.2f}; the row if it stood at the aim's depth {540 - FPX * h / zA:.2f}")
    rowf = lambda k: 540 - FPX * S[k][3] / zA
    shown = S['TU'][2] - S['U'][2]; fl = min(S['L'][2], S['TL'][2]); opn = fl - S['TU'][2]; ratio = opn / shown; shown0 = rowf('TU') - rowf('U'); opn0 = min(rowf('L'), rowf('TL')) - rowf('TU'); ratio0 = opn0 / shown0
    print(f"   ALONG THE EYE: the teeth shown {shown:.2f} px; the open under them {opn:.2f} px (down to {'the lower lip' if S['L'][2] <= S['TL'][2] else 'the lower teeth'}; the lower lip's row {S['L'][2]:.2f}, the lower teeth's {S['TL'][2]:.2f}); the open over the teeth shown {ratio:.3f}; with all four at the aim's depth {ratio0:.3f} (shown {shown0:.2f}, open {opn0:.2f}); by file in read7's way {((pts['TU'][1] - max(pts['L'][1], pts['TL'][1])) / (pts['U'][1] - pts['TU'][1])):.3f}")
    print(f"   BESIDE THE PX READ (b7365): its ratio {PX[name.lower()]['ratio']:.3f}; its teeth a column {PX[name.lower()]['teeth']:.2f} px; its dark a column {PX[name.lower()]['dark']:.2f} px; the teeth shown less its teeth {shown - PX[name.lower()]['teeth']:+.2f} px; the open less its dark {opn - PX[name.lower()]['dark']:+.2f} px")
    # (6): the rows of the upper teeth's lowest
    o = s1[np.argsort(X[s1, 1])]; print(f"   (6) part 1 rows in the slab (4 mm each side of the plane): {len(s1)}; the lowest five, row: x, height under the eyes' middle, z (mm): " + '; '.join(f"{int(i)}: {X[i, 0] * 1e3:.2f}, {(X[i, 1] - em[1]) * 1e3:.2f}, {X[i, 2] * 1e3:.2f}" for i in o[:5]))
    p1 = np.where(part == 1)[0]; bins = {}
    for b in range(-12, 12, 2):
        k = p1[(X[p1, 0] * 1e3 >= b) & (X[p1, 0] * 1e3 < b + 2)]; bins[b] = (float((X[k, 1].min() - em[1]) * 1e3), len(k)) if len(k) else (float('nan'), 0)
    print(f"   (6) part 1: rows {len(p1)}; its lowest of all {(X[p1, 1].min() - em[1]) * 1e3:.2f} mm at x {X[p1[X[p1, 1].argmin()], 0] * 1e3:.2f}; lowest by bin of 2 mm of x from -12 (height, rows): " + '; '.join(f"{b}: {v[0]:.2f} ({v[1]})" for b, v in bins.items()))
    pc = {}
    try:
        t = name.lower(); pf = os.path.join(MOUTH, 'built', f'piece.{t}.npz'); rawp = open(pf, 'rb').read(); z = np.load(pf); v = z['v'].astype(float); pp = z['part'].astype(int); fit = json.load(open(os.path.join(MOUTH, 'built', f'vince.{t}.json')))['fit']; sc = float(fit['scale']); og = np.array(fit['origin'], float)
        H = og + sc * v / 1e3; d = np.linalg.norm(P[p1][:, None, :] - H[None, :, :], axis=2); nn = d.argmin(1); dm = d.min(1); j = int(np.where(p1 == tu)[0][0]); q = int(nn[j])
        print(f"   (6) the piece: built/piece.{t}.npz, {len(rawp)} B, sha256 {hashlib.sha256(rawp).hexdigest()[:16]}; rows {len(v)}; rows a part { {int(a): int((pp == a).sum()) for a in np.unique(pp)} }; the fit by built/vince.{t}.json: scale {sc}, origin {og.tolist()}, pitch {fit.get('pitchDegrees')}")
        print(f"       the head's part 1 rows against origin + scale times v: nearest piece row, mm: middle {np.median(dm) * 1e3:.4f}, greatest {dm.max() * 1e3:.4f}; parts of the nearest rows { {int(a): int((pp[nn] == a).sum()) for a in np.unique(pp[nn])} }")
        print(f"       the head's lowest row {tu} (rest {(P[tu] * 1e3).round(3).tolist()} mm): nearest piece row {q}, part {int(pp[q])}, {dm[j] * 1e3:.4f} mm away; in the piece's own frame {v[q].round(3).tolist()} mm")
        k = np.where((pp == pp[q]) & (np.abs(H[:, 0] - xm) <= 0.004))[0]; pc = dict(match=float(np.median(dm)), y0=float(v[q, 1]), low=float(v[k, 1].min()), n=len(k), sc=sc, lowall=float(v[pp == pp[q], 1].min()))
        print(f"       in the piece's own frame, its part {int(pp[q])} rows in the same slab: {len(k)}; their lowest y {pc['low']:.3f} mm at x {v[k[v[k, 1].argmin()], 0]:.3f}, z {v[k[v[k, 1].argmin()], 2]:.3f}; the lowest of the whole part {pc['lowall']:.3f} mm")
    except Exception as ex: print(f"   (6) the piece: NOT READ: {type(ex).__name__}: {str(ex)[:300]}")
    return dict(S=S, ratio=ratio, ratio0=ratio0, shown=shown, opn=opn, midgap=float(np.linalg.norm(midf - midp)), bins=bins, pc=pc, tu=tu, ytu=float(X[tu, 1] - em[1]))
out = {}
try: out['film'] = tier('FILM', subprocess.run(['git', '-C', '/dev/shm/c79', 'cat-file', 'blob', '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:public/assets/men/vince-head.film.glb'], capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), check=True).stdout, PR['film'])
except Exception as e: print(f"FILM: NOT READ: {type(e).__name__}: {str(e)[:300]}")
try: out['rough'] = tier('ROUGH', open('/dev/shm/mi/b6374/draw/vince_tip.rough.glb', 'rb').read(), PR['rough'])
except Exception as e: print(f"ROUGH: NOT READ: {type(e).__name__}: {str(e)[:300]}")
if len(out) == 2:
    F, R = out['film'], out['rough']; print("==== THE ROWS OF THE FORECAST")
    row('H1', 1.70 <= F['ratio'] <= 1.94 and 1.33 <= R['ratio'] <= 1.57, 'the open over the teeth shown along the eye: film 1.82 (1.70 to 1.94); rough 1.45 (1.33 to 1.57)', f"film {F['ratio']:.3f}; rough {R['ratio']:.3f}")
    near = abs(F['ratio'] - 1.197) <= 0.15 and abs(R['ratio'] - 0.349) <= 0.15
    row('H2', not near, 'NOT near the px read (within 0.15 on both tiers; film 1.197, rough 0.349)', f"film {F['ratio'] - 1.197:+.3f} from it; rough {R['ratio'] - 0.349:+.3f} from it; near: {near}")
    row('H3', 5.6 <= F['shown'] <= 6.8 and 6.7 <= R['shown'] <= 7.9 and abs(F['shown'] - PX['film']['teeth']) <= 1 and abs(R['shown'] - PX['rough']['teeth']) <= 1, "the teeth shown, px: film 6.2 (5.6 to 6.8); rough 7.3 (6.7 to 7.9); each within 1 px of the px read's teeth a column", f"film {F['shown']:.2f} ({F['shown'] - PX['film']['teeth']:+.2f}); rough {R['shown']:.2f} ({R['shown'] - PX['rough']['teeth']:+.2f})")
    df, dr = F['opn'] - PX['film']['dark'], R['opn'] - PX['rough']['dark']
    row('H4', 10.4 <= F['opn'] <= 12.0 and 9.7 <= R['opn'] <= 11.3 and 3.0 <= df <= 5.0 and 7.0 <= dr <= 9.0, "the open under the teeth, px: film 11.2 (10.4 to 12.0); rough 10.5 (9.7 to 11.3); over the px read's dark a column by film 4.0 (3.0 to 5.0), rough 8.0 (7.0 to 9.0)", f"film {F['opn']:.2f} ({df:+.2f}); rough {R['opn']:.2f} ({dr:+.2f})")
    zf, zr = (F['S']['L'][0] - F['S']['TU'][0]) * 1e3, (R['S']['L'][0] - R['S']['TU'][0]) * 1e3
    row('H5', 4.6 <= zf <= 6.6 and 4.0 <= zr <= 6.0 and abs(F['ratio'] - F['ratio0']) < 0.03 and abs(R['ratio'] - R['ratio0']) < 0.03, "the lower lip's edge farther from the eye than the upper teeth's edge: film 5.6 mm (4.6 to 6.6); rough 5.0 (4.0 to 6.0); depth changes the ratio by under 0.03", f"film {zf:.2f} mm, ratio {F['ratio'] - F['ratio0']:+.3f}; rough {zr:.2f} mm, ratio {R['ratio'] - R['ratio0']:+.3f}")
    inb = all(497 <= T['S'][k][1] <= 579 and 525 <= T['S'][k][2] <= 565 for T in (F, R) for k in T['S'])
    row('H6', inb and F['midgap'] < 5e-5 and R['midgap'] < 5e-5, "all four points in columns 497 to 579, rows 525 to 565 on both tiers; the middle of parts 1 and 2 by the file within 0.05 mm of the print's", f"in the box: {inb}; apart film {F['midgap'] * 1e3:.3f} mm, rough {R['midgap'] * 1e3:.3f} mm")
    print("   (6) part 1's lowest by bin of 2 mm of x, rough less film, mm: " + '; '.join(f"{b}: {R['bins'][b][0] - F['bins'][b][0]:+.2f}" for b in F['bins']))
    if F['pc'] and R['pc']:
        dp = F['pc']['low'] - R['pc']['low']; row('H7', R['pc']['match'] < 5e-5 and abs(R['pc']['y0']) <= 0.1 and 0.35 <= dp <= 0.70, "the rough head's part 1 rows are piece.rough.npz's under the fit (middle under 0.05 mm); the rough's lowest at the piece's height 0 within 0.1 mm; in the piece's frame rough's lowest in the slab 0.53 mm (0.35 to 0.70) under film's", f"middle {R['pc']['match'] * 1e3:.4f} mm (film's {F['pc']['match'] * 1e3:.4f}); the rough's lowest at piece y {R['pc']['y0']:.3f} mm (film's {F['pc']['y0']:.3f}); rough under film in the piece's frame {dp:.3f} mm, times the scale {dp * R['pc']['sc']:.3f} mm; in the head {(F['ytu'] - R['ytu']) * 1e3:.2f} mm")
    else: row('H7', False, "the rough head's part 1 rows are piece.rough.npz's under the fit", 'NOT READ')
print(f"seconds {time.time() - t0:.1f}")
