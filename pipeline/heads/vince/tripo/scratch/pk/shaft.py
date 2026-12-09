"""shaft.py <pair> [tiers=film,rough]: scratch print, no draw (lead's B3921 (3)(b)). The stick's carried-on part (the first ON mm from its inner
end; the pair's extras say how many, else 21) at the faces' pose c, from the seat's eye of the faces' file (5d14bb45), in each of his faces
(presets rest, scowl, sideEye, smile; the faces' own laugh of f4a01da7) and at every tenth of the laugh's rise.
A place = one of 12 round the stick every 1 mm along it, on its near side. It SHOWS where the line from it to the eye meets no triangle of the head.
In the eye's picture (mm at the mouth's distance, columns of 0.5 mm) the upper row covers, in a column, from its lowest tip to its highest point: a
showing place inside that stretch is IN THE ROW'S BAND (seen through a slit between teeth, or lying before them: said apart by whether it lies behind
the row's front in that column); under it, IN THE OPENING. The end: its middle and 12 round its rim (B3855 (2)).
Then the same counts with the carried-on part made shorter mm by mm, and bent at the place 21 mm from the end by some degrees down, up, back."""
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
def run(d, t):
    P, T, part, eyes, F = rd.load(f'{d}/vince-head.{t}.glb'); S, tr, ex = stick(f'{d}/vince-head.{t}.glb'); ride = ex.get('rideM', {}); ON = float(ex.get('innerOnMm', 21))
    c, s = np.cos(POSE['turnZRad']), np.sin(POSE['turnZRad']); R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]); pt = part[F[:, 0]]
    poses = [(n, FACES[n]) for n in ('rest', 'scowl', 'sideEye', 'smile')] + [('laugh', peak)] + [(f'rise {k / 10:g}', {n: x * k / 10 for n, x in peak.items()}) for k in range(11)]
    VAR = [('as it is', ON, None, 0.0)] + [(f'{L:g} mm carried on', float(L), None, 0.0) for L in range(int(ON) - 1, -1, -1)] + [(f'bent {a} deg {w}', ON, w, float(a)) for w in ('down', 'up', 'back') for a in (5, 10, 15, 20, 30)]
    res = {v[0]: {} for v in VAR}; first = True
    for pn, w in poses:
        Q = P + sum(x * T[n] for n, x in w.items() if n in T); A = Q[F[:, 0]]; E1 = Q[F[:, 1]] - A; E2 = Q[F[:, 2]] - A
        at = tr + np.array(POSE['offsetM']) + sum(x * np.array(ride[n]) for n, x in w.items() if n in ride)
        W = S @ R.T + at; cen = W.mean(0); ax = np.linalg.svd(W - cen, full_matrices=False)[2][0]; sv = (W - cen) @ ax; inner = cen + sv.min() * ax; outer = cen + sv.max() * ax
        if abs(inner[0]) > abs(outer[0]): inner, outer = outer, inner
        ax = outer - inner; L = np.linalg.norm(ax); ax /= L; al = (W - inner) @ ax; rr = np.linalg.norm((W - inner) - np.outer(al, ax), axis=1); o_ = np.argsort(al)
        rad = lambda mm: float(np.interp(mm / 1000, al[o_], rr[o_]))
        up = part == 1; mc = np.array([0, (Q[up, 1].min() + Q[part == 2, 1].max()) / 2, Q[up, 2].max()]); fw = mc - EYE; D = np.linalg.norm(fw); fw /= D; rt = np.cross(fw, UP); rt /= np.linalg.norm(rt); u2 = np.cross(rt, fw)
        def pic(X): r = X - EYE; z = r @ fw; return (r @ rt) / z * D * 1000, (r @ u2) / z * D * 1000
        # the upper row's band by column, from its triangles' edges
        Fu = F[(part[F] == 1).all(1)]; xu, vu = pic(Q); n = 400; x0 = -100.0; col = 0.5; lo = np.full(n, 1e9); hi = np.full(n, -1e9); zf = np.full(n, -1e9)
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            for i, j in zip(Fu[:, a_], Fu[:, b_]):
                xa, xb = xu[i], xu[j]
                if xa > xb: i, j, xa, xb = j, i, xb, xa
                c0, c1 = int(np.ceil((xa - x0) / col - 0.5)), int(np.floor((xb - x0) / col - 0.5))
                if c1 < c0 or c1 < 0 or c0 >= n: continue
                cc = np.arange(max(c0, 0), min(c1, n - 1) + 1); tt = (x0 + (cc + 0.5) * col - xa) / (xb - xa) if xb > xa else np.zeros(len(cc)); v = vu[i] + tt * (vu[j] - vu[i]); z = Q[i, 2] + tt * (Q[j, 2] - Q[i, 2])
                lo[cc] = np.minimum(lo[cc], v); hi[cc] = np.maximum(hi[cc], v); zf[cc] = np.maximum(zf[cc], z)
        un = np.cross(ax, [0, 1, 0]); un /= np.linalg.norm(un); vn = np.cross(ax, un); piv = inner + ax * ON / 1000
        teeth = Q[(part == 1) | (part == 2)]
        keep = np.linalg.norm((A + (E1 + E2) / 3) - piv, axis=1) < 0.09; A, E1, E2 = A[keep], E1[keep], E2[keep]
        if first: print(f"{d.split('/')[-1]} {t}: the stick {L * 1000:.1f} mm, carried on {ON:g} mm; its radius at the inner end {rad(0.3) * 1000:.2f} mm, at {ON:g} mm {rad(ON) * 1000:.2f} mm; inner end at rest pose ({pn}) x {inner[0] * 1000:+.1f} y {inner[1] * 1000:+.1f} z {inner[2] * 1000:+.1f} mm; the upper row's front z {Q[up, 2].max() * 1000:.1f}"); first = False
        for name, Lon, way, deg in VAR:
            kax = None
            if way:
                dirv = {'down': np.array([0, -1.0, 0]), 'up': np.array([0, 1.0, 0]), 'back': np.array([0, 0, -1.0])}[way]; dirv = dirv - (dirv @ ax) * ax; dirv /= np.linalg.norm(dirv); kax = np.cross(-ax, dirv); kax /= np.linalg.norm(kax)
            def place(X): return piv + rot(X - piv, kax, np.radians(deg)) if kax is not None else X
            def nrm(v): return rot(v, kax, np.radians(deg)) if kax is not None else v
            band = slit = openg = over = shown = 0; near = 1e9
            for mm in np.arange(ON - Lon + 0.5, ON, 1.0):
                r = rad(mm); m0 = place(inner + ax * mm / 1000); near = min(near, float(np.sqrt(((teeth - m0) ** 2).sum(1)).min()) * 1000 - r * 1000)
                for a in np.linspace(0, 2 * np.pi, 12, endpoint=False):
                    nn = nrm(np.cos(a) * un + np.sin(a) * vn); o = m0 + r * nn; de = EYE - o; de /= np.linalg.norm(de)
                    if nn @ de <= 0 or hit(o + de * 1e-5, de, A, E1, E2): continue
                    shown += 1; x, v = pic(o); ci = int((x - x0) / col)
                    if 0 <= ci < n and lo[ci] <= v <= hi[ci]:
                        band += 1; slit += o[2] < zf[ci]
                    elif 0 <= ci < n and lo[ci] < 1e8 and v < lo[ci]: openg += 1
                    else: over += 1
            e0 = place(inner + ax * (ON - Lon) / 1000); r = rad(ON - Lon); endn = nrm(-ax); ends = 0
            for o in [e0] + [e0 + r * nrm(np.cos(a) * un + np.sin(a) * vn) for a in np.linspace(0, 2 * np.pi, 12, endpoint=False)]:
                de = EYE - o; de /= np.linalg.norm(de); ends += not hit(o + de * 1e-5, de, A, E1, E2)
            res[name][pn] = (shown, band, slit, openg, over, ends, near)
    faces5 = ['rest', 'scowl', 'sideEye', 'smile', 'laugh']; rises = [f'rise {k / 10:g}' for k in range(11)]
    print("  | the carried-on part | showing places in the row's band (of them behind the row's front) by face: rest, scowl, sideEye, smile, laugh | the same at the tenths of the rise 0 to 1 | showing in the opening under the row: the five faces | showing elsewhere: five faces | the end's 13 places showing at the tenths | least room to a tooth's point over all, mm |")
    for name, *_ in VAR:
        r = res[name]
        print(f"  | {name} | " + ", ".join(f"{r[f][1]} ({r[f][2]})" for f in faces5) + " | " + " ".join(f"{r[f][1]}" for f in rises) + " | " + ", ".join(str(r[f][3]) for f in faces5) + " | " + ", ".join(str(r[f][4]) for f in faces5) + " | " + " ".join(str(r[f][5]) for f in rises) + f" | {min(r[f][6] for f in faces5 + rises):+.2f} |")
for t in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['film', 'rough']): run(sys.argv[1], t)
