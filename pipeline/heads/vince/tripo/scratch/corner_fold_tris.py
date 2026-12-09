#!/usr/bin/env python3
"""scratch print (lead's B3921 (4)): which triangles of the head's draw carry the corner fold's px on the laugh's lit still.
   python3 corner_fold_tris.py <pair folder> <tier> <work of lip_crest_lit.sh (lit/, paint/)> <spec json: shapes, world, cam> <x0,x1,y0,y1 of the still> [lumOver 60]
The px are lip_crest_lit.py's own: in the box, the px with blue in them on the paint (blue is the skin the head's file names
in extras.skinBehindTheLips; from 12 in 100 of blue upward, so the count reaches into the triangles that join it to the skin
before it), lit over lumOver. The file is laid with the weights the page laid (at_still.py), every triangle of the head's
draw is drawn into a depth picture of the box (the nearest wins, both facings), and each such px is given to the triangle
that stands there. Prints the triangles by count of px with what they are. Writes nothing."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
from PIL import Image
import at_still as A, lip_teeth_row as LT
pair, tier, work, specf, box = sys.argv[1:6]; lumU = float(sys.argv[6]) if len(sys.argv) > 6 else 60.0
x0, x1, y0, y1 = [int(v) for v in box.split(',')]; spec = json.load(open(specf))
g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]
Q = A.lay(g, spec["shapes"]); px = A.proj(Q, spec["world"], spec["cam"])
lit = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)
pa = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)
lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
SS = 4; Wd = (x1 - x0 + 1) * SS; Hd = (y1 - y0 + 1) * SS; zb = np.full((Hd, Wd), np.inf); ib = np.full((Hd, Wd), -1, int)
a, b, c = px[tri[:, 0]], px[tri[:, 1]], px[tri[:, 2]]
near = (np.minimum(np.minimum(a[:, 0], b[:, 0]), c[:, 0]) <= x1 + 1) & (np.maximum(np.maximum(a[:, 0], b[:, 0]), c[:, 0]) >= x0 - 1) & (np.minimum(np.minimum(a[:, 1], b[:, 1]), c[:, 1]) <= y1 + 1) & (np.maximum(np.maximum(a[:, 1], b[:, 1]), c[:, 1]) >= y0 - 1)
for t in np.nonzero(near)[0]:
    A_, B_, C_ = (px[tri[t, k]] for k in range(3)); sx = lambda v: (v - x0 + 0.5) * SS - 0.5; sy = lambda v: (v - y0 + 0.5) * SS - 0.5
    X = np.array([sx(A_[0]), sx(B_[0]), sx(C_[0])]); Y = np.array([sy(A_[1]), sy(B_[1]), sy(C_[1])]); Z = np.array([A_[2], B_[2], C_[2]])
    den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2])
    if abs(den) < 1e-12: continue
    xa, xb = max(0, int(np.floor(X.min()))), min(Wd - 1, int(np.ceil(X.max()))); ya, yb = max(0, int(np.floor(Y.min()))), min(Hd - 1, int(np.ceil(Y.max())))
    if xa > xb or ya > yb: continue
    gx, gy = np.meshgrid(np.arange(xa, xb + 1), np.arange(ya, yb + 1))
    l0 = ((Y[1] - Y[2]) * (gx - X[2]) + (X[2] - X[1]) * (gy - Y[2])) / den; l1 = ((Y[2] - Y[0]) * (gx - X[2]) + (X[0] - X[2]) * (gy - Y[2])) / den; l2 = 1 - l0 - l1
    ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = l0 * Z[0] + l1 * Z[1] + l2 * Z[2]; sub = zb[ya:yb + 1, xa:xb + 1]; w = ins & (z < sub)
    sub[w] = z[w]; ib[ya:yb + 1, xa:xb + 1][w] = t
r_, g_, b_ = pa[..., 0], pa[..., 1], pa[..., 2]
piece = ((r_ > 240) & (g_ < 60) & (b_ < 60)) | ((r_ > 240) & (g_ < 80) & (b_ > 180)) | ((r_ > 225) & (g_ > 205) & (b_ > 205)) | ((r_ < 60) & (g_ > 200) & (b_ < 60)) | ((r_ > 200) & (g_ > 200) & (b_ < 80))
bg = (abs(r_ - 92) < 6) & (abs(g_ - 61) < 6) & (abs(b_ - 43) < 6)
tint = (b_ - r_ > 16) & (b_ - g_ > 8)
# check of the lay: share of the box's px the paint gives to a piece of the mouth where the depth picture's nearest triangle is a piece's too
cnt = {}; ok = n = 0; darkpx = 0; cols = set(); part_t = part[tri]
for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
        blk = ib[(y - y0) * SS:(y - y0 + 1) * SS, (x - x0) * SS:(x - x0 + 1) * SS].ravel(); blk = blk[blk >= 0]
        if not len(blk): continue
        v, cn = np.unique(blk, return_counts=True); top = int(v[cn.argmax()]); isp = bool((part_t[top] != 0).any()); n += 1; ok += (isp == bool(piece[y, x]))
        if lum[y, x] > lumU and tint[y, x]:
            darkpx += 1; cols.add(x)
            for tt, k in zip(v, cn): cnt[int(tt)] = cnt.get(int(tt), 0) + k / (SS * SS)
print("%s %s box x %d-%d y %d-%d: the lay agrees with the paint (piece of the mouth or not) on %d of %d px (%.3f)" % (pair, tier, x0, x1, y0, y1, ok, n, ok / max(n, 1)))
print("px with blue in them on the paint, lit over Lum %g: %d in %d columns" % (lumU, darkpx, len(cols)))
Mw = np.array(spec["world"], float).reshape(4, 4).T[:3, :3]; c_ = [float(v) for v in spec["cam"].split(',')]; eye = np.array(c_[:3]); Tw = np.array(spec["world"], float).reshape(4, 4).T[:3, 3]
names = [k for k, v in spec["shapes"].items() if k in T and abs(v) > 1e-6]
tot = sum(cnt.values()); print("triangles that hold them: %d; px by kind:" % len(cnt)); kinds = {}
rows = []
for t, k in sorted(cnt.items(), key=lambda q: -q[1]):
    ix = tri[t]; pp = part[ix]; sb = pt["sb"][ix]; ln = pt["line"][ix]; qw = Q[ix] @ Mw.T + Tw; nrm = np.cross(qw[1] - qw[0], qw[2] - qw[0]); ar = np.linalg.norm(nrm) / 2; nrm = nrm / (np.linalg.norm(nrm) + 1e-30)
    to_eye = eye - qw.mean(0); to_eye /= np.linalg.norm(to_eye); facing = float(nrm @ to_eye)
    kind = ("piece " + str(sorted(set(int(v) for v in pp)))) if (pp != 0).any() else ("skin behind the lips" if sb.all() else "skin before the line" if not sb.any() else "skin across the line (%d of 3 points behind)" % int(sb.sum()))
    kinds[kind] = kinds.get(kind, 0) + k
    mv = {nm: float(np.linalg.norm(T[nm][ix] * spec["shapes"][nm], axis=1).max() * 1000) for nm in names}; top = sorted(mv.items(), key=lambda q: -q[1])[:3]
    rows.append((t, k, kind, facing, nrm[1], ar * 1e6, P[ix].mean(0) * 1000, top, ix))
for kd, k in sorted(kinds.items(), key=lambda q: -q[1]): print("  %-48s %7.1f px (%.2f)" % (kd, k, k / max(tot, 1e-9)))
print("the first 40 by px: triangle, px, kind, facing the eye (cos; under 0 = seen from behind), its normal's up part in the world, area mm2 as laid, rest middle mm (x, y, z), the three shapes that move it most (mm), its points")
for t, k, kind, facing, ny, ar, mid, top, ix in rows[:40]:
    print("  %6d %6.1f %-40s %+.2f %+.2f %6.2f [%6.1f %6.1f %6.1f] %s %s" % (t, k, kind, facing, ny, ar, mid[0], mid[1], mid[2], ", ".join("%s %.2f" % (a_, b_) for a_, b_ in top), list(int(v) for v in ix)))
bk = sum(k for t, k, kind, facing, *_ in rows if facing < 0); dn = sum(k for t, k, kind, facing, ny, *_ in rows if ny < -0.5)
print("of the px: %.1f on triangles seen from behind; %.1f on triangles whose normal points down by more than 0.5" % (bk, dn))
# the painted picture's own shade under those triangles (the file's base colour picture, sampled at 16 places a triangle)
import struct, io
raw = open("%s/vince-head.%s.glb" % (pair, tier), 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n_ for n_ in G['nodes'] if n_.get('name') == 'head'][0]; prm = G['meshes'][head['mesh']]['primitives'][0]
def accf(i):
    ac = G['accessors'][i]; bv = G['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); w = {'VEC2': 2, 'VEC3': 3}[ac['type']]; st = bv.get('byteStride', 4 * w)
    return np.array([struct.unpack_from('<%df' % w, raw, off + st * k) for k in range(ac['count'])])
uv = accf(prm['attributes']['TEXCOORD_0']); N0 = accf(prm['attributes']['NORMAL']); mat = G['materials'][prm['material']]; tx = G['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; im = G['images'][tx['source']]; bv = G['bufferViews'][im['bufferView']]
pic = np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get('byteOffset', 0): b0 + bv.get('byteOffset', 0) + bv['byteLength']])).convert("RGB")).astype(float); ph, pw = pic.shape[:2]
plum = 0.2126 * pic[..., 0] + 0.7152 * pic[..., 1] + 0.0722 * pic[..., 2]
def texlum(t):
    u = uv[tri[t]]; out = []
    for i in range(1, 6):
        for j in range(1, 6 - i):
            a_ = i / 6; b_ = j / 6; c2 = 1 - a_ - b_; q = a_ * u[0] + b_ * u[1] + c2 * u[2]; out.append(plum[min(ph - 1, max(0, int(q[1] % 1 * ph))), min(pw - 1, max(0, int(q[0] % 1 * pw)))])
    return float(np.mean(out)), float(np.min(out))
# the lit still's Lum on each triangle's own px (all its px in the box, dark or not)
own = {}
for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
        blk = ib[(y - y0) * SS:(y - y0 + 1) * SS, (x - x0) * SS:(x - x0 + 1) * SS].ravel(); blk = blk[blk >= 0]
        if len(blk) and (blk == blk[0]).all(): own.setdefault(int(blk[0]), []).append(lum[y, x])
print("the picture in the file is %d by %d; for the first 14 triangles: the picture's Lum under it (mean, least), the lit still's Lum on its own whole px (mean, least, count), its points' normals' up part in the world at rest (mean)" % (pw, ph))
for t, k, kind, facing, ny, ar, mid, top, ix in rows[:14]:
    m, mn = texlum(t); o = own.get(t, [0]); nw = (N0[ix] @ Mw.T)[:, 1].mean()
    print("  %6d  picture %5.1f %5.1f  lit %5.1f %5.1f (%d px)  points' normals up %+.2f" % (t, m, mn, np.mean(o), np.min(o), len(o), nw))
