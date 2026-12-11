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
behind it.

THE TWO CLASSES (B3954 (1), lead, Dec 8, 2026, 12:05 PM MT: "The row's bar of 0 stands on one class: px where the piece shows before the skin's front with NO
skin triangle between that has its back to the eye (the piece stands outside the skin). The other class (a back between: the eye's line is inside the head when
it meets the piece) is printed beside it with its count and has no bar."): each counted px says "back": whether a skin triangle with its back to the eye lies
between the piece's point and that skin's front on the px's middle line; "outside" counts those with none, "inside" those with one or more. "skin" is the
triangle of the skin's front behind the piece.

THE SLIT (B3954 (4): "The four dots on the lips' slit are the skin's own gap: bring the slit into the opening's rule"): for each px of "dots" in the input (the
px the row's rule has left as dots), 8 x 8 points of the px are read, each at the middle of its cell. A point is a GAP POINT when the nearest of all triangles on
the eye's line there (his skin whichever way it faces, the piece and the teeth where they face the eye) is the piece's or the teeth's, and the first skin triangle
behind it has its back to the eye: the line has come in between his lips without meeting his skin and leaves the head behind the piece. "slit" gives, per dot px,
how many of the 64 points are gap points. Judges no look.

THE TWO COUNTS SIDE BY SIDE (B6035 (5), lead, Dec 10, 2026, 9:48 PM MT: "as a mend of the tool's own fault and not of the row ... then the tool prints both counts
side by side, the old rule's and the new"): the old rule above takes "the nearest" from the triangles that FACE the eye. The row's flat STILLS draw his skin either way round
(maskhead.py lays a turned copy of the skin, head_2, in them), so in the stills a skin triangle with its back to the eye that lies BEFORE the piece holds the px's middle,
and the old rule still counts the px. SET RIGHT Dec 10, 2026, 11:16 PM MT (B6059 (1), (5), words alone, no rule changed): this header said "the page draws his skin either way
round". That holds for the stills alone. By files the GAME draws his skin's fronts alone (the head's material says doubleSided false; three's GLTFLoader sets two sides only
where a file says true); by a draw that is UNKNOWN until the settling draw of B6059 (4) is read. If so, the old rule is the one that says what the seat is shown.
ALSO: both counts read the px of the list alone (the px where the piece shows by the stills). A px where a skin's back hides the piece in the stills is not in the list;
the old rule read past the list (box38.py, the list's bounds widened 25 px) counts more: film 0, 78, 93, 0 where the list gives 0, 71, 78, 0. Each counted px now
says "backBefore": whether such a back lies before the piece's point on the px's middle line. "px", "outside", "inside" and "at" are the old rule's, as they were;
"drawn" gives the count without the px that say backBefore, with its own outside and inside: the px where the piece is the nearest of all the STILLS draw at the
middle (its name in every print and mail from B6059 (2): "by what the stills draw"). Triangles with both skin points and piece points are read by neither rule, as before."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = np.array(J['px'], int).reshape(-1, 2)
if len(px) == 0: print(json.dumps({'px': 0, 'outside': 0, 'inside': 0, 'at': [], 'teethBeside': 0, 'read': 0, 'slit': []})); sys.exit(0)
x0, y0 = px.min(0) - 1; x1, y1 = px.max(0) + 1; w, h = x1 - x0 + 1, y1 - y0 + 1
INF = 1e9; zb = {k: np.full((h, w), INF) for k in ('piece', 'teeth', 'skin')}; tri = {k: np.full((h, w), -1, int) for k in ('piece', 'teeth', 'skin')}
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); sign = None; parts_of = None; every = []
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
    every.append((A, B, C, area * sign, z, I, kind))
    if m is head:
        H_A, H_B, H_C, H_area, H_z, H_I, H_lo, H_hi = A, B, C, area, z, I, lo, hi
        H_ok_back = (area * sign < -1e-12) & skin & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1)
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
# B3954 (1): a skin triangle with its back to the eye between the piece's point and the skin's front, at the px's middle
between = np.zeros((h, w), bool); before = np.zeros((h, w), bool)
for k in np.nonzero(H_ok_back)[0]:
    ax0, ay0 = max(H_lo[k, 0], x0), max(H_lo[k, 1], y0); ax1, ay1 = min(H_hi[k, 0], x1), min(H_hi[k, 1], y1)
    if ax1 < ax0 or ay1 < ay0: continue
    X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + .5, np.arange(ay0, ay1 + 1) + .5); a, b, c = H_A[k], H_B[k], H_C[k]
    w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / H_area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / H_area[k]; w2 = 1 - w0 - w1
    inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    if not inside.any(): continue
    zz = 1 / (w0 / H_z[H_I[k, 0]] + w1 / H_z[H_I[k, 1]] + w2 / H_z[H_I[k, 2]]); sl = (slice(ay0 - y0, ay1 - y0 + 1), slice(ax0 - x0, ax1 - x0 + 1))
    between[sl] |= inside & (zz > zb['piece'][sl]) & (zz < zb['skin'][sl])
    before[sl] |= inside & (zz < zb['piece'][sl])      # B6035 (5): this back lies BEFORE the piece at the px's middle: the page draws the skin there
at = []; teeth = 0
for x, y in px:
    i, j = y - y0, x - x0; zp, zt, zs = zb['piece'][i, j], zb['teeth'][i, j], zb['skin'][i, j]
    if zs >= INF: continue
    if zp < zt and zp < zs: k = int(tri['piece'][i, j]); at.append({'x': int(x), 'y': int(y), 'triangle': k, 'parts': parts_of[k].tolist(), 'mm': round(1000 * (zs - zp), 2), 'back': bool(between[i, j]), 'skin': int(tri['skin'][i, j]), 'backBefore': bool(before[i, j])})
    elif zt < zp and zt < zs: teeth += 1
# B3954 (4): the gap points of each dot px
G = 8; slit = []
for x, y in np.array(J.get('dots', []), int).reshape(-1, 2):
    gx, gy = np.meshgrid(x + (np.arange(G) + .5) / G, y + (np.arange(G) + .5) / G); X, Y = gx.ravel(), gy.ravel(); n = len(X)
    zn = np.full(n, INF); zskin = [[] for _ in range(n)]      # the nearest piece or teeth that faces the eye; every skin hit (depth, faces the eye)
    for A, B, C, ar, z, I, kind in every:
        lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
        for k in np.nonzero((np.abs(ar) > 1e-12) & (kind >= 0) & (hi[:, 0] >= x) & (lo[:, 0] <= x + 1) & (hi[:, 1] >= y) & (lo[:, 1] <= y + 1))[0]:
            a, b, c = A[k], B[k], C[k]; ark = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / ark; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / ark; w2 = 1 - w0 - w1
            ins = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
            if not len(ins): continue
            zz = 1 / (w0[ins] / z[I[k, 0]] + w1[ins] / z[I[k, 1]] + w2[ins] / z[I[k, 2]])
            if kind[k] == 2:
                for i_, zv in zip(ins, zz): zskin[i_].append((float(zv), bool(ar[k] > 0)))
            elif ar[k] > 0: zn[ins] = np.minimum(zn[ins], zz)
    gap = 0
    for i_ in range(n):
        if zn[i_] >= INF or any(zv <= zn[i_] for zv, _ in zskin[i_]): continue
        behind = sorted(h for h in zskin[i_] if h[0] > zn[i_])
        if behind and not behind[0][1]: gap += 1
    slit.append({'x': int(x), 'y': int(y), 'gap': gap, 'of': n})
outside = sum(1 for p in at if not p['back'])
drawn = [p for p in at if not p['backBefore']]; d_out = sum(1 for p in drawn if not p['back'])
print(json.dumps({'px': len(at), 'outside': outside, 'inside': len(at) - outside, 'drawn': {'px': len(drawn), 'outside': d_out, 'inside': len(drawn) - d_out}, 'at': at, 'teethBeside': teeth, 'read': int(len(px)), 'slit': slit}))
