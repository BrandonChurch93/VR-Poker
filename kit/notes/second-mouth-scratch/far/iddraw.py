#!/usr/bin/env python3
"""iddraw.py <far-frame pose.json> <the game's still.png> <out prefix> <tier> <tick> : B3980, an id draw of the two corners of his mouth, RECKONED from the page's
pose (far_frame_j.mjs --pose: every mesh of donnie.built as the game posed it), not drawn by the page: at each px's middle the nearest triangle of all draws.
The head's draw and the teeth nodes are read one-sided (their materials' side 0), the film tier's hair draw both ways (side 2), other draws one-sided.
Names: lip/skin = the head's part 0; piece = the head's parts 3 tongue, 4 gums, 5 inside; hair = the head's part 6 (rough) or the hair draw (film); body = any
other draw. Prints, for each corner's box, the px by name, by name and how light the game's still is there, and the triangles. Judges no look."""
import sys, json, base64, numpy as np, collections
from PIL import Image
J = json.load(open(sys.argv[1])); still = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); out, tier, tick = sys.argv[3], sys.argv[4], sys.argv[5]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
X0, Y0, X1, Y1 = 360, 310, 680, 450; w, h = X1 - X0, Y1 - Y0; INF = 1e9
zb = np.full((h, w), INF); kind = np.full((h, w), -1); tri = np.full((h, w), -1); mesh = np.full((h, w), -1)
NAMES = ['lip/skin (head part 0)', 'piece: tongue (part 3)', 'piece: gums (part 4)', 'piece: inside (part 5)', 'hair', 'teeth_upper', 'teeth_lower', 'body or other draw']
COL = [(235, 190, 165), (255, 0, 0), (255, 140, 0), (255, 0, 255), (0, 150, 0), (255, 255, 255), (150, 200, 255), (0, 0, 255)]
names = [m['name'] for m in J['pose']]; sign = None
order = sorted(range(len(names)), key=lambda i: names[i] != 'head')
for mi in order:
    m = J['pose'][mi]; P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m['name'] == 'head':
        part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1)
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        k = np.full(len(I), -1); k[skin] = 0
        for p_, kk in ((3, 1), (4, 2), (5, 3), (6, 4)): k[(pt == p_).all(1)] = kk
        mixed = int((k < 0).sum()); both = np.zeros(len(I), bool)
    else:
        k = np.full(len(I), {'hair': 4, 'teeth_upper': 5, 'teeth_lower': 6}.get(m['name'], 7)); both = np.full(len(I), m['name'] == 'hair')
    lo = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); hi = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int)
    ok = (((area * sign > 1e-12) | (both & (np.abs(area) > 1e-12)))) & (k >= 0) & (z[I].min(1) > 0) & (hi[:, 0] >= X0) & (lo[:, 0] < X1) & (hi[:, 1] >= Y0) & (lo[:, 1] < Y1)
    for j in np.nonzero(ok)[0]:
        ax0, ay0 = max(lo[j, 0], X0), max(lo[j, 1], Y0); ax1, ay1 = min(hi[j, 0], X1 - 1), min(hi[j, 1], Y1 - 1)
        if ax1 < ax0 or ay1 < ay0: continue
        X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + .5, np.arange(ay0, ay1 + 1) + .5); a, b, c = A[j], B[j], C[j]
        w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area[j]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[j]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[j, 0]] + w1 / z[I[j, 1]] + w2 / z[I[j, 2]]); sl = (slice(ay0 - Y0, ay1 - Y0 + 1), slice(ax0 - X0, ax1 - X0 + 1)); better = ins & (zz < zb[sl])
        zb[sl] = np.where(better, zz, zb[sl]); kind[sl] = np.where(better, k[j], kind[sl]); tri[sl] = np.where(better, j, tri[sl]); mesh[sl] = np.where(better, mi, mesh[sl])
idp = np.zeros((h, w, 3), np.uint8)
for kk, c in enumerate(COL): idp[kind == kk] = c
lum = 0.299 * still[..., 0] + 0.587 * still[..., 1] + 0.114 * still[..., 2]
S = 4; boxes = {"the corner at the picture's left (his right)": (372, 330, 432, 380), "the corner at the picture's right (his left)": (618, 330, 678, 380)}
sheet = Image.new('RGB', (2 * 60 * S + 8, 2 * 50 * S + 8), (128, 128, 128))
print(f"{tier}, tick {tick}: an id draw reckoned from the page's pose; draws read: {', '.join(names)}; head triangles of mixed parts left out: {mixed}")
for bi, (nm, (x0, y0, x1, y1)) in enumerate(boxes.items()):
    K = kind[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]; T = tri[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]; M = mesh[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]; L = lum[y0:y1, x0:x1]
    print(f"  {nm}, x {x0} to {x1 - 1}, y {y0} to {y1 - 1} ({K.size} px):")
    for kk, n in enumerate(NAMES):
        sel = K == kk
        if not sel.any(): continue
        tc = collections.Counter(zip(M[sel].tolist(), T[sel].tolist())).most_common(8)
        print(f"    {n}: {int(sel.sum())} px; the game's still there: Lum under 70 at {int((L[sel] < 70).sum())}, 70 to 140 at {int(((L[sel] >= 70) & (L[sel] < 140)).sum())}, 140 or over at {int((L[sel] >= 140).sum())}; triangles ({len(set(zip(M[sel].tolist(), T[sel].tolist())))}): " + ", ".join(f"{names[a]} {b} ({c} px)" for (a, b), c in tc))
    if (K < 0).any(): print(f"    no draw: {int((K < 0).sum())} px")
    a = Image.fromarray(still[y0:y1, x0:x1].astype(np.uint8)).resize(((x1 - x0) * S, (y1 - y0) * S), Image.NEAREST); b = Image.fromarray(idp[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]).resize(((x1 - x0) * S, (y1 - y0) * S), Image.NEAREST)
    sheet.paste(a, (bi * (60 * S + 8), 0)); sheet.paste(b, (bi * (60 * S + 8), 50 * S + 8))
sheet.save(out + '.png'); np.savez_compressed(out + '.npz', kind=kind, tri=tri, mesh=mesh); print('   picture', out + '.png', sheet.size)
