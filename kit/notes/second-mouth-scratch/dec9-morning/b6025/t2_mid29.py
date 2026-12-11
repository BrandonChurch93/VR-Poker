#!/usr/bin/env python3
"""SCRATCH t2_mid29.py <pose record json> <x,y> [<x,y> ...]: at the MIDDLE of each named px, every triangle of the head's mesh and the two teeth nodes that covers
it, nearest first, from the kept record of the page's own pose (the same eye, aim, fov and points as pipeline/mouth/piece_before_skin.py reads, the same
projection and the same float cover rule w >= 0, copied from it): its number, its kind (skin: skin points only; piece: no skin point; mixed; teeth), whether it
faces the eye (the skin's own turn, piece_before_skin.py's rule), and how far behind the nearest it lies in mm along the eye's forward line.
'drawn by the page' is my reading of how the page draws, as dots17 laid it: an all-skin triangle either way, any other only when it faces the eye.
A print; nothing written. Words first: b6025/mid29.words.txt."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); rows = []; sign = None
for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m is head:
        part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        kind = np.where(skin, 'skin', np.where(piece, 'piece', 'mixed')); pts = pt
    else: kind = np.full(len(I), 'teeth'); pts = np.zeros((len(I), 3), int)
    rows.append((m['name'], A, B, C, area, z, I, kind, pts))
unit = 1000.0 if np.linalg.norm(aim - eye) < 50 else 1.0
for s in sys.argv[2:]:
    x, y = (int(v) for v in s.split(',')); X, Y = x + .5, y + .5; hits = []
    for name, A, B, C, area, z, I, kind, pts in rows:
        ok = np.abs(area) > 1e-12; w0 = np.where(ok, ((B[:, 0] - X) * (C[:, 1] - Y) - (B[:, 1] - Y) * (C[:, 0] - X)) / np.where(ok, area, 1), -1)
        w1 = np.where(ok, ((C[:, 0] - X) * (A[:, 1] - Y) - (C[:, 1] - Y) * (A[:, 0] - X)) / np.where(ok, area, 1), -1); w2 = 1 - w0 - w1
        for k in np.flatnonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0)):
            zz = 1 / (w0[k] / z[I[k, 0]] + w1[k] / z[I[k, 1]] + w2[k] / z[I[k, 2]]); faces = area[k] * sign > 0
            hits.append((zz, name if kind[k] == 'teeth' else 'head', int(k), str(kind[k]), pts[k].tolist(), bool(faces), bool(kind[k] == 'skin' or faces), min(w0[k], w1[k], w2[k])))
    hits.sort(); z0 = hits[0][0] if hits else 0
    print('px %d,%d, its middle: %d triangles cover it' % (x, y, len(hits)))
    for zz, nm, k, kd, p, fc, drawn, wm in hits[:8]:
        print('   %-11s %5d  %-5s parts %s  %s  %s  %.3f mm behind the nearest  (least weight %.4f)' % (nm, k, kd, p, 'faces the eye' if fc else 'its back to the eye', 'drawn by the page' if drawn else 'not drawn', (zz - z0) * unit, wm))
    dr = [h for h in hits if h[6]]
    if dr: print('   the nearest that the page draws: %s %d, %s%s' % (dr[0][1], dr[0][2], dr[0][3], '' if dr[0][5] else ', its back'))
