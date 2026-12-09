#!/usr/bin/env python3
# gap.py: the list's item 4 (B5411 (4)), ROWS FIRST, reads only: the dark px beside the lower row's ends at the laugh's peak on the carried film file
# (e681627e), seat 1's still at 70 degrees (lit/vt94_twin, px for px B5266's), by the part masks (shares_cull/laugh.film.fitted.npz) and the cells
# (roof/laugh.film.cells.npy: for each of 64 cells a px, the kind and the three file rows of the triangle nearest the eye, with their weights).
# "The gap" here: on each line of the box where the lower row shows or one line above it, the px between the row's end and the first px that is
# half or more showing skin, on each side. No build, no draw, no bar.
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
CF, PF = glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"
m = np.load(f"{LIT}/shares_cull/laugh.film.fitted.npz"); sh = m["share"]; x0, y0, x1, y1 = [int(v) for v in m["box"]]
T = np.asarray(Image.open(f"{LIT}/vt94_twin/vince_film_cam_laugh.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = T @ W
C = np.load("/dev/shm/mi/roof/laugh.film.cells.npy"); cx = C[:, 0].astype(int) - x0; cy = C[:, 1].astype(int) - y0
KN = {1: "skin", 3: "skin behind the lips", 4: "skin behind, flat", 5: "upper teeth", 6: "lower teeth", 7: "gums", 8: "tongue", 9: "lining", 12: "skin behind, off the line"}
def part(r): return "upper teeth" if 22155 <= r <= 22958 else "upper gum" if 22959 <= r <= 23120 else "lower teeth" if 23121 <= r <= 23924 else "lower gum" if 23925 <= r <= 24086 else "tongue" if 24087 <= r <= 24208 else "lining" if r >= 24209 else "head"  # the file's own _PART ranges, read by mouth_read
low = sh[:, :, 6] >= 32; skin = (sh[:, :, 1] + sh[:, :, 2] + sh[:, :, 3] + sh[:, :, 4] + sh[:, :, 12]) >= 32; ys = np.where(low.any(1))[0]; up = sh[:, :, 5] >= 32
print(f"the lower row (px half or more lower teeth): {int(low.sum())} px, x {x0 + np.where(low.any(0))[0].min()}..{x0 + np.where(low.any(0))[0].max()}, y {y0 + ys.min()}..{y0 + ys.max()}; middle luma {np.median(L[low]):.1f}; the upper row {int(up.sum())} px, x {x0 + np.where(up.any(0))[0].min()}..{x0 + np.where(up.any(0))[0].max()}, middle luma {np.median(L[up]):.1f}")
xl, xr = np.where(low.any(0))[0].min(), np.where(low.any(0))[0].max(); G = {"left": [], "right": []}
for y in range(ys.min() - 1, ys.max() + 1):
    for side, rng in (("left", range(xl - 1, -1, -1)), ("right", range(xr + 1, sh.shape[1]))):
        if side == "left": start = (np.where(low[y])[0].min() - 1) if low[y].any() else xl + 2
        else: start = (np.where(low[y])[0].max() + 1) if low[y].any() else xr - 2
        x = start
        while 0 <= x < sh.shape[1] and not skin[y, x] and abs(x - start) < 30: G[side].append((y, x)); x += -1 if side == "left" else 1
for side in ("left", "right"):
    g = G[side]; print(f"== the {side} side of the picture: {len(g)} px between the lower row's end and the skin")
    if not g: continue
    gy = np.array([p[0] for p in g]); gx = np.array([p[1] for p in g]); lum = L[gy, gx]; kk = sh[gy, gx]
    print(f"   x {x0 + gx.min()}..{x0 + gx.max()}, y {y0 + gy.min()}..{y0 + gy.max()}; luma least {lum.min():.1f}, middle {np.median(lum):.1f}, greatest {lum.max():.1f}; px under luma 35: {int((lum < 35).sum())}, under 70: {int((lum < 70).sum())}; lit middle colour {tuple(int(v) for v in np.median(T[gy, gx], 0))}")
    print("   area by kind (px): " + "; ".join(f"{KN.get(i, i)} {kk[:, i].sum() / 64:.1f}" for i in np.argsort(-kk.sum(0)) if kk[:, i].sum() > 0))
    sel = np.zeros(len(C), bool); gs = set(g)
    inb = (cx >= 0) & (cy >= 0) & (cx < sh.shape[1]) & (cy < sh.shape[0]); idx = np.where(inb)[0]; sel[idx] = [(a, b) in gs for a, b in zip(cy[idx], cx[idx])]
    rows = C[sel][:, 3:6].astype(int); wq = C[sel][:, 6:9]; kinds = C[sel][:, 2].astype(int); tot = {}
    for r3, w3, k in zip(rows, wq, kinds):
        for r, w in zip(r3, w3): tot[r] = tot.get(r, 0) + w / 64
    byp = {}
    for r, a in tot.items(): byp.setdefault(part(r), []).append((a, r))
    for p, lst in sorted(byp.items(), key=lambda t: -sum(a for a, _ in t[1])):
        lst.sort(reverse=True); rr = np.array([r for _, r in lst])
        print(f"   {p}: {sum(a for a, _ in lst):.1f} px on {len(lst)} rows ({rr.min()}..{rr.max()}); stored colour middle {tuple(int(v) for v in np.median(CF[rr][:, :3], 0))}; rest place mm x {PF[rr, 0].min() * 1000:.1f}..{PF[rr, 0].max() * 1000:.1f}, y {PF[rr, 1].min() * 1000:.1f}..{PF[rr, 1].max() * 1000:.1f}, z {PF[rr, 2].min() * 1000:.1f}..{PF[rr, 2].max() * 1000:.1f}; the five rows that carry most: " + ", ".join(f"{r} ({a:.1f} px, stored {tuple(int(v) for v in CF[r][:3])})" for a, r in lst[:5]))
    for y in sorted(set(gy)):
        xs = sorted(gx[gy == y]); print(f"   y {y0 + y}: x {x0 + xs[0]}..{x0 + xs[-1]} ({len(xs)} px): " + " ".join(f"{int(L[y, x])}{'T' if sh[y, x, 8] >= 32 else 'L' if sh[y, x, 9] >= 32 else 'G' if sh[y, x, 7] >= 32 else '?'}" for x in xs))
print("letters: T tongue, L lining, G gums, ? no kind holds half the px; the number is the px's lit luma")
print(f"the tongue {int((sh[:, :, 8] >= 32).sum())} px, middle luma {np.median(L[sh[:, :, 8] >= 32]):.1f}; the lining {int((sh[:, :, 9] >= 32).sum())} px, middle luma {np.median(L[sh[:, :, 9] >= 32]):.1f}, under luma 35: {int(((sh[:, :, 9] >= 32) & (L < 35)).sum())}")
