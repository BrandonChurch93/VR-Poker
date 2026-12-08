#!/usr/bin/env python3
"""film125.py <pose.json> <rings.npz> <file of px "x,y x,y ..."> : B3859 (1). For each named px of the far frame (film asks GL for no multisample store, so the px's
middle is the one place read), the first thing the game draws there among the head's draw (front triangles only), teeth_upper and teeth_lower: which mesh, which
triangle, its parts, its points by ring and turn (the place round the mouth: 0 his left corner, 0.25 top, 0.5 his right corner, 0.75 bottom), how far the first
all-skin front triangle lies behind it, and whether skin with its back to the eye lies before it. Printed by triangle. Judges nothing."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); Z = np.load(sys.argv[2]); pxs = [tuple(int(v) for v in k.split(',')) for k in open(sys.argv[3]).read().split()]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def proj(P): d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1), z
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
tris = []; names = []
for m in J['pose']:
    if m['name'] not in ('head', 'teeth_upper', 'teeth_lower'): continue
    Pw = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]; q, z = proj(Pw)
    part = dec(m['part'], np.float32).round().astype(int) if m['part'] else None
    if m['name'] == 'head': print('shape weights not 0 on the head:', {k: round(v, 3) for k, v in (m.get('influencesByName') or {}).items()}); hp = part; hI = I
    tris.append((m['name'], I, q, z, part))
# pose point -> the fit's point: teeth_nodes.py takes the two rows' points out and keeps the order of the rest
n_old = int(Z['n_old']); ring = Z['ring']; pturn = Z['pturn']; pp = Z['part']; loop = Z['loop']; lt = Z['loop_turn']
keep = np.ones(n_old + len(ring) + len(loop), bool); keep[n_old:n_old + len(ring)] = ~np.isin(pp, (1, 2)); fitof = np.nonzero(keep)[0]
def nm(p):
    if p >= len(fitof): return "?"
    fp = fitof[p]
    if fp < n_old: return "skin"
    if fp >= n_old + len(ring): return f"loop copy turn {lt[fp - n_old - len(ring)]:.3f}"
    k = fp - n_old; return f"part {int(pp[k])} ring {int(ring[k])} turn {pturn[k]:.3f}"
name, I, q, z, part = tris[0] if tris[0][0] == 'head' else [t_ for t_ in tris if t_[0] == 'head'][0]
a, b, c = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area2 = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
skin = (part[I] == 0).all(1); near = skin & (np.abs(a - np.array([640, 400])).max(1) < 60); sign = 1 if (area2[near] > 0).sum() > (area2[near] < 0).sum() else -1
by = {}
for (x, y) in pxs:
    px, py = x + .5, y + .5; best = None; skins = []; backs = []
    for name, I, q, z, part in tris:
        A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; d = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); okd = np.abs(d) > 1e-12; d = np.where(okd, d, 1)
        w0 = ((B[:, 0] - px) * (C[:, 1] - py) - (B[:, 1] - py) * (C[:, 0] - px)) / d; w1 = ((C[:, 0] - px) * (A[:, 1] - py) - (C[:, 1] - py) * (A[:, 0] - px)) / d; w2 = 1 - w0 - w1
        for k in np.nonzero(okd & (w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]:
            zz = 1 / (w0[k] / z[I[k, 0]] + w1[k] / z[I[k, 1]] + w2[k] / z[I[k, 2]]); fr = d[k] * sign > 0
            if name == 'head' and (part[I[k]] == 0).all():
                (skins if fr else backs).append((zz, int(k)))
                if not fr: continue
            elif not fr: continue
            if best is None or zz < best[0]: best = (zz, name, int(k), part[I[k]].tolist() if part is not None else None, I[k].tolist())
    if best is None: by.setdefault(("nothing", -1), []).append((x, y, None, 0)); continue
    sk = min((s for s in skins), default=None); nb = sum(1 for bz, _ in backs if bz < best[0])
    by.setdefault((best[1], best[2]), []).append((x, y, None if sk is None else 1000 * (sk[0] - best[0]), nb, best[3], best[4], None if sk is None else sk[1]))
for (name, k), v in sorted(by.items(), key=lambda e: -len(e[1])):
    xs = [p[0] for p in v]; ys = [p[1] for p in v]
    if name == "nothing": print(f"nothing of the three draws at the middle: {len(v)} px, x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}"); continue
    mm = [p[2] for p in v if p[2] is not None]; e = v[0]
    what = "the skin's front" if name == 'head' and e[4] == [0, 0, 0] else (f"the piece, parts {e[4]}, points " + "; ".join(f"{p}: {nm(p)}" for p in e[5]) if name == 'head' else name)
    print(f"{name} triangle {k}: {len(v)} px, x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}; {what}" + ("" if what == "the skin's front" else f"; the skin's front behind it " + (f"by {min(mm):.2f} to {max(mm):.2f} mm" if mm else "nowhere") + f" at {len(mm)} px, no skin's front on the ray at {len(v) - len(mm)} px; the skin's backs before it at {sum(1 for p in v if p[3])} px"))
