#!/usr/bin/env python3
"""piece_before_skin.py <pose.json> : B3880 (2), lead, Dec 8, 2026: "no triangle of the mouth's piece stands before the skin's front at a px that shows".

<pose.json>: {eye, aim, fov, W, H, px: [[x, y], ...], meshes: [{name, world: base64 float32 xyz as the game poses each point, index: base64 uint32,
part: base64 float32 or null}]} as tests/world.donnie.fardots.test.ts writes it from the page: the head's mesh (the one with _PART that holds the piece's
triangles) and the two teeth nodes. px: the px where the piece shows by the row's two flat-colour stills.

Each px is read at its middle, the one place a draw without multisampling reads. Of the triangles that face the eye there: the nearest of the piece (a head
triangle with no skin point), the nearest of the teeth nodes and the nearest of the skin (a head triangle of skin points only). A px counts when the piece's
is the nearest of the three and the skin's front lies behind it on the same line from the eye. Which way is the front is taken from the skin itself: the turn
that most skin triangles within 60 px of the frame's mouth point (W/2, H/2 + 40) show. Prints one JSON line: the count, each px with its triangle, the
triangle's parts and how far behind it the skin's front lies in mm, and beside them with no bar the px where a teeth node is nearest with the skin's front
behind it. Judges no look."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = np.array(J['px'], int).reshape(-1, 2)
if len(px) == 0: print(json.dumps({'px': 0, 'at': [], 'teethBeside': 0, 'read': 0})); sys.exit(0)
x0, y0 = px.min(0) - 1; x1, y1 = px.max(0) + 1; w, h = x1 - x0 + 1, y1 - y0 + 1
INF = 1e9; zb = {k: np.full((h, w), INF) for k in ('piece', 'teeth', 'skin')}; tri = {k: np.full((h, w), -1, int) for k in ('piece', 'teeth', 'skin')}
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); sign = None; parts_of = None
for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m is head:
        part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1); parts_of = pt
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        kind = np.where(skin, 2, np.where(piece, 0, -1))
    else: kind = np.full(len(I), 1)
    lo = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); hi = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int)
    ok = (area * sign > 1e-12) & (kind >= 0) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1)
    for k in np.nonzero(ok)[0]:
        ax0, ay0 = max(lo[k, 0], x0), max(lo[k, 1], y0); ax1, ay1 = min(hi[k, 0], x1), min(hi[k, 1], y1)
        if ax1 < ax0 or ay1 < ay0: continue
        X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + .5, np.arange(ay0, ay1 + 1) + .5); a, b, c = A[k], B[k], C[k]
        w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
        inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not inside.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); name = ('piece', 'teeth', 'skin')[kind[k]]
        sl = (slice(ay0 - y0, ay1 - y0 + 1), slice(ax0 - x0, ax1 - x0 + 1)); better = inside & (zz < zb[name][sl])
        zb[name][sl] = np.where(better, zz, zb[name][sl]); tri[name][sl] = np.where(better, k, tri[name][sl])
at = []; teeth = 0
for x, y in px:
    i, j = y - y0, x - x0; zp, zt, zs = zb['piece'][i, j], zb['teeth'][i, j], zb['skin'][i, j]
    if zs >= INF: continue
    if zp < zt and zp < zs: k = int(tri['piece'][i, j]); at.append({'x': int(x), 'y': int(y), 'triangle': k, 'parts': parts_of[k].tolist(), 'mm': round(1000 * (zs - zp), 2)})
    elif zt < zp and zt < zs: teeth += 1
print(json.dumps({'px': len(at), 'at': at, 'teethBeside': teeth, 'read': int(len(px))}))
