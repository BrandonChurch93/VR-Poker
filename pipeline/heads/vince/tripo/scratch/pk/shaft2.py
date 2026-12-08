"""shaft2.py <pair> [tiers=film,rough]: scratch print, no draw, builds nothing (lead's B3921 (3)(b), B3947 (2)): the rest of shaft.py's print.
The stick at the faces' pose c, from the seat's eye of the faces' file (5d14bb45), in each of his faces (presets rest, scowl, sideEye, smile; the
faces' own laugh of f4a01da7) and at every tenth of the laugh's rise. A place = one of 12 round the stick every 1 mm along it, on its near side;
it SHOWS where the line from it to the eye meets no triangle of the head. In the eye's picture (mm at the mouth's distance, columns of 0.5 mm) the
upper row covers, in a column, from its lowest tip to its highest point: a showing place inside that stretch is IN THE ROW'S BAND, and of those
the ones behind the row's front in that column are seen THROUGH A SLIT, the others lie BEFORE the teeth.
(1) the part that is NOT carried on (from ON mm to the outer end), as it is: its showing places in the row's band.
(2) which tooth the stick passes: every point of a tooth that lies inside the stick's surface, by tooth (the upper and the lower row's teeth are
the pieces of each row that share no point; counted from the middle outward on his left, +x, and his right, -x), and how deep the deepest lies.
(3) the carried-on part thinned to a point (its thickness falls evenly from what it is at ON mm to 0 at its end; B3779's thickness stands for
anything built: a print), whole and shorter; (4) bent at places nearer the inner end than ON; (5) bent sideways at ON."""
import json, struct, sys, numpy as np
sys.path.insert(0, '/dev/shm/vh/op'); import rd
POSE = {'offsetM': [-0.011, 0.001, -0.011], 'turnZRad': np.radians(9.5)}
EYE = np.array([-0.033391, -0.098559, 1.145566]); UP = np.array([-0.003477, 0.999942, 0.010196])
peak = json.load(open('/dev/shm/vh/op/peak.json')); PR = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json')); FACES = {**PR['faces'], **PR.get('more', {})}
def stick(p):
    raw = open(p, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; j = json.loads(raw[20:20 + jl]); b = raw[20 + jl + 8:]
    n = [x for x in j['nodes'] if x.get('name') == 'toothpick'][0]; pr = j['meshes'][n['mesh']]['primitives'][0]; a = j['accessors'][pr['attributes']['POSITION']]
    o = j['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0); P = np.frombuffer(b, '<f4', a['count'] * 3, o).reshape(-1, 3).astype(float)
    return P, np.array(n['translation']), n.get('extras', {})
def hit(o, d, A, E1, E2):
    h = np.cross(d, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-14; dd = np.where(ok, det, 1)
    s = o - A; u = (s * h).sum(1) / dd; q = np.cross(s, E1); v = (q @ d) / dd; t = (E2 * q).sum(1) / dd
    return bool((ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)).any())
def rot(v, k, a): return v * np.cos(a) + np.cross(k, v) * np.sin(a) + k * (k @ v) * (1 - np.cos(a))
def teeth_of(P, F, part, row):
    idx = np.nonzero(part == row)[0]; key = {}; rep = {}
    for i in idx: rep[i] = key.setdefault(tuple(np.round(P[i] * 1e5).astype(int)), i)
    par = {i: i for i in set(rep.values())}
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in F[(part[F] == row).all(1)]:
        a, b, c = (f(rep[i]) for i in t); par[b] = a; par[f(c)] = a
    comp = {i: f(rep[i]) for i in idx}; roots = sorted(set(comp.values()), key=lambda r: np.mean([P[i, 0] for i in idx if comp[i] == r]))
    xs = [float(np.mean([P[i, 0] for i in idx if comp[i] == r])) for r in roots]; nm = {}
    left = [k for k, x in enumerate(xs) if x >= 0]; right = [k for k, x in enumerate(xs) if x < 0][::-1]
    for n_, k in enumerate(left): nm[roots[k]] = "%s row, tooth %d from the middle on his left (its middle at x %+.1f mm)" % ('upper' if row == 1 else 'lower', n_ + 1, xs[k] * 1000)
    for n_, k in enumerate(right): nm[roots[k]] = "%s row, tooth %d from the middle on his right (its middle at x %+.1f mm)" % ('upper' if row == 1 else 'lower', n_ + 1, xs[k] * 1000)
    return idx, np.array([comp[i] for i in idx]), nm
def run(d, t):
    P, T, part, eyes, F = rd.load(f'{d}/vince-head.{t}.glb'); S, tr, ex = stick(f'{d}/vince-head.{t}.glb'); ride = ex.get('rideM', {}); ON = float(ex.get('innerOnMm', 21))
    c, s = np.cos(POSE['turnZRad']), np.sin(POSE['turnZRad']); R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    TE = {row: teeth_of(P, F, part, row) for row in (1, 2)}
    print(f"{d.split('/')[-1]} {t}: pieces that share no point: upper row {len(TE[1][2])}, lower row {len(TE[2][2])}")
    poses = [(n, FACES[n]) for n in ('rest', 'scowl', 'sideEye', 'smile')] + [('laugh', peak)] + [(f'rise {k / 10:g}', {n: x * k / 10 for n, x in peak.items()}) for k in range(11)]
    # name, length kept, bend place (mm from the inner end), way, deg, thinned to a point
    VAR = [('as it is', ON, ON, None, 0.0, False)]
    VAR += [(f'thinned to a point, {L:g} mm carried on', float(L), ON, None, 0.0, True) for L in (21, 18, 15, 12, 9, 6, 3)]
    VAR += [(f'bent {a} deg {w} at {pv} mm from the inner end', ON, float(pv), w, float(a), False) for pv in (15, 10) for w in ('down', 'up', 'back') for a in (10, 20, 30)]
    VAR += [(f'bent {a} deg to his {w} at {ON:g} mm', ON, ON, w, float(a), False) for w in ('left', 'right') for a in (5, 10, 15, 20, 30)]
    VAR += [(f'thinned to a point, {L:g} mm carried on, bent 30 deg up at {ON:g} mm', float(L), ON, 'up', 30.0, True) for L in (21, 15, 9)]
    res = {v[0]: {} for v in VAR}; unc = {}; passes = {}; first = True
    for pn, w in poses:
        Q = P + sum(x * T[n] for n, x in w.items() if n in T); A = Q[F[:, 0]]; E1 = Q[F[:, 1]] - A; E2 = Q[F[:, 2]] - A
        at = tr + np.array(POSE['offsetM']) + sum(x * np.array(ride[n]) for n, x in w.items() if n in ride)
        W = S @ R.T + at; cen = W.mean(0); ax = np.linalg.svd(W - cen, full_matrices=False)[2][0]; sv = (W - cen) @ ax; inner = cen + sv.min() * ax; outer = cen + sv.max() * ax
        if abs(inner[0]) > abs(outer[0]): inner, outer = outer, inner
        ax = outer - inner; L = np.linalg.norm(ax); ax /= L; al = (W - inner) @ ax; rr = np.linalg.norm((W - inner) - np.outer(al, ax), axis=1); o_ = np.argsort(al)
        rad = lambda mm: float(np.interp(mm / 1000, al[o_], rr[o_]))
        up = part == 1; mc = np.array([0, (Q[up, 1].min() + Q[part == 2, 1].max()) / 2, Q[up, 2].max()]); fw = mc - EYE; D = np.linalg.norm(fw); fw /= D; rt = np.cross(fw, UP); rt /= np.linalg.norm(rt); u2 = np.cross(rt, fw)
        def pic(X): r = X - EYE; z = r @ fw; return (r @ rt) / z * D * 1000, (r @ u2) / z * D * 1000
        Fu = F[(part[F] == 1).all(1)]; xu, vu = pic(Q); n = 400; x0 = -100.0; col = 0.5; lo = np.full(n, 1e9); hi = np.full(n, -1e9); zf = np.full(n, -1e9)
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            for i, j in zip(Fu[:, a_], Fu[:, b_]):
                xa, xb = xu[i], xu[j]
                if xa > xb: i, j, xa, xb = j, i, xb, xa
                c0, c1 = int(np.ceil((xa - x0) / col - 0.5)), int(np.floor((xb - x0) / col - 0.5))
                if c1 < c0 or c1 < 0 or c0 >= n: continue
                cc = np.arange(max(c0, 0), min(c1, n - 1) + 1); tt = (x0 + (cc + 0.5) * col - xa) / (xb - xa) if xb > xa else np.zeros(len(cc)); v = vu[i] + tt * (vu[j] - vu[i]); z = Q[i, 2] + tt * (Q[j, 2] - Q[i, 2])
                lo[cc] = np.minimum(lo[cc], v); hi[cc] = np.maximum(hi[cc], v); zf[cc] = np.maximum(zf[cc], z)
        un = np.cross(ax, [0, 1, 0]); un /= np.linalg.norm(un); vn = np.cross(ax, un)
        teeth = Q[(part == 1) | (part == 2)]
        keep = np.linalg.norm((A + (E1 + E2) / 3) - (inner + ax * 0.04), axis=1) < 0.12; A, E1, E2 = A[keep], E1[keep], E2[keep]
        if first: print(f"  the stick {L * 1000:.1f} mm, carried on {ON:g} mm; its radius at the inner end {rad(0.3) * 1000:.2f} mm, at {ON:g} mm {rad(ON) * 1000:.2f} mm, at its outer end {rad(L * 1000 - 0.3) * 1000:.2f} mm"); first = False
        def where(o):
            x, v = pic(o); ci = int((x - x0) / col)
            if 0 <= ci < n and lo[ci] <= v <= hi[ci]: return 'slit' if o[2] < zf[ci] else 'before'
            if 0 <= ci < n and lo[ci] < 1e8 and v < lo[ci]: return 'opening'
            return 'else'
        # (1) the part that is not carried on
        k = {'slit': 0, 'before': 0, 'opening': 0, 'else': 0}; mmb = []
        for mm in np.arange(ON + 0.5, L * 1000, 1.0):
            r = rad(mm); m0 = inner + ax * mm / 1000
            for a in np.linspace(0, 2 * np.pi, 12, endpoint=False):
                nn = np.cos(a) * un + np.sin(a) * vn; o = m0 + r * nn; de = EYE - o; de /= np.linalg.norm(de)
                if nn @ de <= 0 or hit(o + de * 1e-5, de, A, E1, E2): continue
                wh = where(o); k[wh] += 1
                if wh in ('slit', 'before'): mmb.append(mm)
        unc[pn] = (k, (min(mmb), max(mmb)) if mmb else None)
        # (2) the teeth's points inside the stick
        rows = []
        for row in (1, 2):
            idx, comp, nm = TE[row]; X = Q[idx]; a1 = (X - inner) @ ax; dist = np.linalg.norm((X - inner) - np.outer(a1, ax), axis=1); rs = np.interp(a1, al[o_], rr[o_]); ins = (a1 >= 0) & (a1 <= L) & (dist < rs)
            for cmp_ in sorted(set(comp[ins])):
                m = ins & (comp == cmp_); dp = (rs - dist)[m]; rows.append((nm[cmp_], int(m.sum()), float(dp.max()) * 1000, float(a1[m][dp.argmax()]) * 1000, float(a1[m].min()) * 1000, float(a1[m].max()) * 1000))
        passes[pn] = rows
        for name, Lon, pv, way, deg, thin in VAR:
            kax = None; piv = inner + ax * pv / 1000
            if way:
                dirv = {'down': np.array([0, -1.0, 0]), 'up': np.array([0, 1.0, 0]), 'back': np.array([0, 0, -1.0]), 'left': np.array([1.0, 0, 0]), 'right': np.array([-1.0, 0, 0])}[way]; dirv = dirv - (dirv @ ax) * ax; dirv /= np.linalg.norm(dirv); kax = np.cross(-ax, dirv); kax /= np.linalg.norm(kax)
            def place(X, mm): return piv + rot(X - piv, kax, np.radians(deg)) if (kax is not None and mm < pv) else X
            def nrm(v, mm): return rot(v, kax, np.radians(deg)) if (kax is not None and mm < pv) else v
            def rd_(mm): return rad(mm) * ((mm - (ON - Lon)) / Lon if thin else 1.0)
            cnt = {'slit': 0, 'before': 0, 'opening': 0, 'else': 0}; near = 1e9
            for mm in np.arange(ON - Lon + 0.5, ON, 1.0):
                r = rd_(mm); m0 = place(inner + ax * mm / 1000, mm); near = min(near, float(np.sqrt(((teeth - m0) ** 2).sum(1)).min()) * 1000 - r * 1000)
                for a in np.linspace(0, 2 * np.pi, 12, endpoint=False):
                    nn = nrm(np.cos(a) * un + np.sin(a) * vn, mm); o = m0 + r * nn; de = EYE - o; de /= np.linalg.norm(de)
                    if nn @ de <= 0 or hit(o + de * 1e-5, de, A, E1, E2): continue
                    cnt[where(o)] += 1
            e0 = place(inner + ax * (ON - Lon) / 1000, ON - Lon); r = 0.0 if thin else rad(ON - Lon); ends = 0
            for o in ([e0] if thin else [e0] + [e0 + r * nrm(np.cos(a) * un + np.sin(a) * vn, ON - Lon) for a in np.linspace(0, 2 * np.pi, 12, endpoint=False)]):
                de = EYE - o; de /= np.linalg.norm(de); ends += not hit(o + de * 1e-5, de, A, E1, E2)
            res[name][pn] = (cnt['slit'], cnt['before'], cnt['opening'], cnt['else'], ends, near)
    faces5 = ['rest', 'scowl', 'sideEye', 'smile', 'laugh']; rises = [f'rise {k / 10:g}' for k in range(11)]
    print("  (1) the part NOT carried on, as it is: showing places before the upper row's teeth / through a slit / in the opening under the row / elsewhere; and from which mm to which mm of the stick (from its inner end) the ones in the row's band lie")
    for pn in faces5 + rises:
        k, mmb = unc[pn]; print(f"    {pn}: {k['before']} / {k['slit']} / {k['opening']} / {k['else']}" + (f"; in the band from {mmb[0]:.1f} to {mmb[1]:.1f} mm" if mmb else ""))
    print("  (2) teeth with points inside the stick's surface, as it is: tooth, points inside, the deepest's depth under the surface mm, at which mm of the stick, from mm to mm")
    for pn in faces5 + rises:
        print(f"    {pn}: " + ("none" if not passes[pn] else "; ".join(f"{a}: {b} points, deepest {c_:.2f} mm at {d_:.1f} mm, from {e:.1f} to {f_:.1f} mm" for a, b, c_, d_, e, f_ in passes[pn])))
    print("  (3) to (5) | the carried-on part | through a slit by face: rest, scowl, sideEye, smile, laugh | through a slit at the tenths of the rise 0 to 1 | before the teeth in the row's band: five faces; tenths | in the opening under the row: five faces | the end's places showing at the tenths (13 places; 1 where it is a point) | least way from its surface to a tooth's point over all, mm (under 0: a tooth's point inside it) |")
    for name, *_ in VAR:
        r = res[name]
        print(f"  | {name} | " + ", ".join(str(r[f][0]) for f in faces5) + " | " + " ".join(str(r[f][0]) for f in rises) + " | " + ", ".join(str(r[f][1]) for f in faces5) + "; " + " ".join(str(r[f][1]) for f in rises) + " | " + ", ".join(str(r[f][2]) for f in faces5) + " | " + " ".join(str(r[f][4]) for f in rises) + f" | {min(r[f][5] for f in faces5 + rises):+.2f} |")
for t in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['film', 'rough']): run(sys.argv[1], t)
