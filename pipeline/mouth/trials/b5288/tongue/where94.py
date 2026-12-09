#!/usr/bin/env python3
# where94.py: B5370 (5): WHERE the laugh's tongue px that VT94f moves lie (no bar; a print beside (u4), which reads the middle only).
# For both poses: each line of the box with tongue px: how many move by more than 1 and by more than 10 levels a channel against the twin, their x run,
# their middle colour twin -> made, their rest depth (from the cells of the carried file), and what kind lies next to them in the picture.
import numpy as np, importlib.util
from PIL import Image
def glbcol(p):
    import json, struct
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; bn = b[o + 8:]
    m = [x for x in j['meshes'] if x.get('name') == 'head'][0]; pr = m['primitives'][0]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[a['componentType']]; nc = {'VEC3': 3, 'VEC4': 4}[a['type']]
        assert not v.get('byteStride') or v['byteStride'] == np.dtype(dt).itemsize * nc
        return np.frombuffer(bn, dt, count=a['count'] * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], nc)
    return acc(pr['attributes']['COLOR_0'])[:, :3].astype(float), acc(pr['attributes']['POSITION']).astype(float)
CF, PF = glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); z = PF[:, 2] * 1000; W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"
KN = {5: "upper teeth", 6: "lower teeth", 7: "gums", 8: "tongue", 9: "lining"}
def still(d, fn): return np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_{fn}.png").convert("RGB")).astype(float)
def sat(F): return (F.max(-1) - F.min(-1)) / np.maximum(F.max(-1), 1)
for p, pn, fn in (("laugh", "the laugh's peak", "laugh"), ("wide", "the widest speech", "aaWidest")):
    m = np.load(f"{LIT}/shares_cull/{p}.film.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in m["box"]]; sh = m["share"]
    M, T = still("vt94_made", fn)[y0:y1 + 1, x0:x1 + 1], still("vt94_twin", fn)[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8); d = np.abs(M - T).max(2)
    C = np.load(f"/dev/shm/mi/roof/{p}.film.cells.npy"); xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0
    ok = (xx >= 0) & (yy >= 0) & (xx < tg.shape[1]) & (yy < tg.shape[0]); g = ok & (C[:, 2] == 8); g[ok] &= tg[yy[ok], xx[ok]]
    a = np.zeros(tg.shape); c = np.zeros(tg.shape); np.add.at(a, (yy[g], xx[g]), (C[g, 6:9] * z[C[g, 3:6].astype(int)]).sum(1)); np.add.at(c, (yy[g], xx[g]), 1); zp = np.where(c > 0, a / np.maximum(c, 1), np.nan)
    kind = np.where(sh[:, :, 5:10].sum(2) >= 32, sh[:, :, 5:10].argmax(2) + 5, 0)
    mv = tg & (d > 10); m1 = tg & (d > 1); ys, xs = np.where(tg)
    print(f"== film | {pn}: the tongue {int(tg.sum())} px in x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}; moved by more than 1 level: {int(m1.sum())}; by more than 10: {int(mv.sum())}; by more than 20: {int((tg & (d > 20)).sum())}; the greatest {d[tg].max():.0f}")
    if mv.any():
        yv, xv = np.where(mv); print(f"   the px moved by more than 10 lie in x {x0 + xv.min()}..{x0 + xv.max()}, y {y0 + yv.min()}..{y0 + yv.max()}; their rest depth: least {np.nanmin(zp[mv]):.1f}, middle {np.nanmedian(zp[mv]):.1f}, greatest {np.nanmax(zp[mv]):.1f} mm (px with no cell: {int(np.isnan(zp[mv]).sum())}); luma twin {np.median((T @ W)[mv]):.1f} -> made {np.median((M @ W)[mv]):.1f}; the number twin {np.median(sat(T)[mv]):.2f} -> made {np.median(sat(M)[mv]):.2f}")
        nb = {}
        for y, x in zip(yv, xv):
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                Y, X = y + dy, x + dx
                if 0 <= Y < tg.shape[0] and 0 <= X < tg.shape[1] and not tg[Y, X]: nb[KN.get(int(kind[Y, X]), "skin or other")] = nb.get(KN.get(int(kind[Y, X]), "skin or other"), 0) + 1
        print("   px sides of theirs that touch what is not tongue: " + ("; ".join(f"{k} {v}" for k, v in sorted(nb.items(), key=lambda t: -t[1])) or "none"))
    for y in range(tg.shape[0]):
        if not tg[y].any(): continue
        r = tg[y]; q = mv[y]; xr = np.where(r)[0]; line = f"   y {y0 + y}: tongue {int(r.sum())} px x {x0 + xr.min()}..{x0 + xr.max()}; moved >1: {int(m1[y].sum())}; >10: {int(q.sum())}"
        if q.any(): xq = np.where(q)[0]; line += f" in x {x0 + xq.min()}..{x0 + xq.max()}; twin {tuple(int(v) for v in np.median(T[y][q], 0))} -> made {tuple(int(v) for v in np.median(M[y][q], 0))}; rest depth {np.nanmedian(zp[y][q]):.1f} mm"
        print(line)
