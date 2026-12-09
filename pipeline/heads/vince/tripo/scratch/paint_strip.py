#!/usr/bin/env python3
"""paint_strip.py <pair folder> <folder with page_weights.mjs's laugh.film.json> <cam "fx,fy,fz,ax,ay,az,fov"> <the pair's parts' still, png> <the pair's flat colour still, png> [<out folder or -> [<record json or -> [<the flat colour still drawn from the file this tool writes>]]]
                                                                                   (run from pipeline/heads/vince/tripo)
The ONE paint trial on the skin picture (lead's B4872 (1)), FILM ALONE, print first. The thin red strip on film's lower
lip's inner edge at the laugh's still: in the flat colour still the red's share of rows -2 and -1 stands over row +4's.

WHAT IT CHANGES: texels of his_colour (the skin picture inside film's file) that lie in the triangles joining a point
of the lower lip's fold line with a point of the lip's face ("the strip's triangles"), and up to K.gutter texels past
those triangles where no triangle of the file reads the picture and the strip is the nearest reader. Nothing else: no
point, triangle, UV, points' colour, shape's row, normal, other picture; rough's file is not read and not written
(copied as it is).
THE RULE: a strip texel's green and blue are both raised by one number d, its red kept, so that its flat colour's
red share (red less green, over red) comes down to row +4's share of this still plus K.overFace; a texel already at or
under that is not changed. The flat colour of a texel is forecast by a fit made here on this still's own px of the
lip's and the face's skin (ten terms: 1, r, g, b, their squares and products), printed with what it leaves.
d is laid with the weight m of the texel's place in its triangle: w is the share of the fold line's points there (1
on the line, 0 on the lip's first ring); m is 0 up to K.wFrom, 1 from K.wFull, a smooth step between. A margin texel
takes the d of the strip's texel nearest it.
FILM's picture is a JPEG, 4:2:0 (luma blocks of 8 by 8, colour blocks of 8 by 8 over 16 by 16 texels). It is not
decoded and encoded anew: its stored numbers are read and written by jpeglib 1.0.2 (pip; not in this repo: on this
machine under /dev/shm/vh/pylib), and only blocks of 16 by 16 under an asked texel get new numbers, in two writings:
  first, the change's own DCT is added to the block's numbers and rounded by the file's own tables, K.rounds times,
  each round adding what the read-back picture lacks;
  second, each stored number of those blocks is stepped by whole steps where that brings a weighted lack down: a texel
  of the strip or its margin is to read what was asked (weight 1), a texel another triangle reads (or one within a
  texel and a half of such, for the page reads between texels) is to read what it read before (K.keep), a texel
  nothing reads counts K.free. The picture is read back by the reader itself (PIL) after every pass, and a pass that
  does not lower the lack is not kept.
What the colour planes at half the size cannot part (a strip's texel and another triangle's texel under one colour
sample) stays as a change of the other's texel: the print counts them.

PRINTED before anything is written: the fit; where rows -4 to +7 of the middle six tenths lie in the file (which
triangles, which texels, the points' colour); why the weight by the place does not part row -1 from row 0; where the
strip's triangles show by row; what paint on them can reach at all; the texels changed; the bytes of the picture and of
the file before and after and film's spare; and a FORECAST of the flat still: each px's flat colour plus the fit's
difference between its texel after and before, read by the bars:
  L1 (lead's): rows -2 and -1's red share less row +4's, as lip_inner_edge_print.py reads them (the row's median
      colour over every px of the row, the middle six tenths): 0.03 or less.
  L2 (lead's): no px of the lip's face (row 0 on) changed by more than 8.
  L3 (lead's): film inside 10,000,000 B.          L4 (lead's): rough not touched.
  M1: the same as L1 on the px of those rows that are the head's skin by the parts' still (lip's skin or skin behind
      the lips): 0.03 or less.
  M2: no pale line: on those px the share does not fall under row +4's by more than 0.03, and their Lum does not rise
      over row +4's by more than 8.
  M3: 0 px changed by more than 8 outside rows -4 to -1 of the lower lip's edge; 0 px on or over the upper lip.
  M4: the file: only the picture's view changes.
With <out folder> film is written there, rough and fit_head.json copied as they are, and read back. With the drawn
flat still of that file as the last word, the same bars are read on it as drawn (the rows of the base's parts' still),
beside the forecast."""
import hashlib, io, json, os, shutil, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT, upper_lip_row as U, lower_lip_row as LL
K = {"overFace": 0.010, "wFrom": 0.2, "wFull": 0.6, "gutter": 2, "rounds": 4, "passes": 12, "mostStep": 2, "keep": 4.0, "free": 0.02, "mostLift": 60, "filmBound": 10000000, "rows": [-2, -1], "faceRow": 4, "bar": 0.03, "mostChange": 8}
pair, dumps, CAM, paintp, flatp = sys.argv[1:6]; opt = [None if a_ == "-" else a_ for a_ in sys.argv[6:]] + [None] * 3; out, recp, drawnp = opt[:3]
commit = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
dirty = subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip()
blob = lambda b: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest(); pad = lambda n: (n + 3) // 4 * 4; c = U.K["cut"]; x0, y0, x1, y1 = c
NAMES = ["lip's skin", "skin behind the lips", "lower row", "gum", "tongue", "upper row", "other or blend"]; TN = {-1: "no skin triangle", 0: "the face's", 1: "the strip's", 2: "behind the lips"}
share = lambda v: (v[0] - v[1]) / max(v[0], 1.0); lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
def parts(P):  # lip_inner_edge_print.py's own reading of the parts' still
    r, g, b = P[..., 0], P[..., 1], P[..., 2]; tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6)
    op = red | green | mag | yel | white | tint; full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for ya, yb in zip(ys[:-1], ys[1:]):
            if yb - ya > 1 and not skin[ya + 1:yb, x].any(): full[ya + 1:yb, x] = True
    kind = np.full(r.shape, 6); kind[skin] = 0; kind[tint] = 1; kind[green] = 2; kind[mag] = 3; kind[yel] = 4; kind[red] = 5; return LL.piece(full, red), kind
def feats(t):
    r, g, b = (np.asarray(t, float).reshape(-1, 3) / 255.0).T; return np.stack([np.ones_like(r), r, g, b, r * r, g * g, b * b, r * g, r * b, g * b], 1)
def tex(I, uv):
    h, w = I.shape[:2]; x = np.clip(uv[..., 0] * w - 0.5, 0, w - 1.001); y = np.clip(uv[..., 1] * h - 0.5, 0, h - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
    return (I[yi, xi] * (1 - fx) + I[yi, xi + 1] * fx) * (1 - fy) + (I[yi + 1, xi] * (1 - fx) + I[yi + 1, xi + 1] * fx) * fy
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); enc = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 0) ** (1 / 2.4) - 0.055)
def tris_at(q, T, boxx, boxy, vals):
    """each px (or texel) centre of the box laid on the nearest triangle that holds it: the three corners' values laid between; with the triangle's number"""
    xa0, xb0 = boxx; ya0, yb0 = boxy; nx, ny = xb0 - xa0, yb0 - ya0; Z = np.full((ny, nx), np.inf); O = [np.full((ny, nx) + v.shape[2:], np.nan) for v in vals]; TI = np.full((ny, nx), -1)
    for t in np.nonzero((q[:, :, 0].max(1) >= xa0) & (q[:, :, 0].min(1) <= xb0) & (q[:, :, 1].max(1) >= ya0) & (q[:, :, 1].min(1) <= yb0))[0]:
        a, b, cc = q[t]; den = (b[1] - cc[1]) * (a[0] - cc[0]) + (cc[0] - b[0]) * (a[1] - cc[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], cc[0]) - 0.5)), xa0); xb = min(int(np.ceil(max(a[0], b[0], cc[0]) - 0.5)), xb0 - 1); ya = max(int(np.floor(min(a[1], b[1], cc[1]) - 0.5)), ya0); yb = min(int(np.ceil(max(a[1], b[1], cc[1]) - 0.5)), yb0 - 1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - cc[1]) * (X - cc[0]) + (cc[0] - b[0]) * (Y - cc[1])) / den; w1 = ((cc[1] - a[1]) * (X - cc[0]) + (a[0] - cc[0]) * (Y - cc[1])) / den; w2 = 1 - w0 - w1
        z = w0 * a[2] + w1 * b[2] + w2 * cc[2]; sub = (slice(ya - ya0, yb - ya0 + 1), slice(xa - xa0, xb - xa0 + 1)); m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (z < Z[sub])
        if m.any():
            Z[sub][m] = z[m]; ws = np.stack([w0, w1, w2], -1); TI[sub][m] = t
            for o, v in zip(O, vals): o[sub][m] = (np.einsum("yxk,k...->yx...", ws, v[t]))[m]
    return O, TI
print("paint_strip.py at %s, %s, headMirrored false; FILM ALONE; the pair read: %s; the dumps %s; the eye %s; the parts' still %s (sha256 %s); the flat colour still %s (sha256 %s); the rule's numbers %s" % (
    commit, "zero +changes" if not dirty else "+changes", pair, dumps, CAM, paintp, hashlib.sha256(open(paintp, "rb").read()).hexdigest()[:16], flatp, hashlib.sha256(open(flatp, "rb").read()).hexdigest()[:16], json.dumps(K)))
tier = "film"; f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; pt = A.parts(g); raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
assert json.dumps(G, separators=(",", ":")).encode() == raw[20:20 + jl].rstrip(b" "), "the file's list is not written the way this tool writes it back"
pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
def acc(i):
    ac = G["accessors"][i]; bvv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
    st = bvv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bvv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
    return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"])[:, :3]; mat = G["materials"][pr.get("material", 0)]; ti = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
users = [m.get("name") for m in G["materials"] if (m.get("pbrMetallicRoughness", {}).get("baseColorTexture") or {}).get("index") == ti]; allprims = [(n.get("name"), p_) for n in G["nodes"] if "mesh" in n for p_ in G["meshes"][n["mesh"]]["primitives"] if G["materials"][p_.get("material", 0)].get("name") in users]
assert len(allprims) == 1 and allprims[0][0] == "head", "another mesh reads the skin picture: %s" % [a for a, _ in allprims]
im = G["images"][G["textures"][ti]["source"]]; vi = im["bufferView"]; bv = G["bufferViews"][vi]; o0 = b0 + bv.get("byteOffset", 0); pic = raw[o0:o0 + bv["byteLength"]]; I0 = Image.open(io.BytesIO(pic)); assert I0.format == "JPEG" and I0.mode == "RGB"
NP = np.asarray(I0).astype(float); H, Wd = NP.shape[:2]
# 1. the still: each px of the cut on the nearest front triangle of the skin
spec = json.load(open("%s/laugh.%s.json" % (dumps, tier))); Q = A.lay(g, spec["shapes"]); p = A.proj(Q, spec["world"], CAM); Tall = tri[(part[tri] == 0).all(1)]; q = p[Tall]
T = Tall[(q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]) < 0]; grp = pt["grp"]
def classes(TT):
    isl = pt["loLine"][grp[TT]]; sb = pt["sb"][TT]; return np.where(sb.all(1), 2, np.where(isl.any(1), 1, 0)), isl.astype(float)
tcl, isl = classes(T); (O, VC, WL), TI = tris_at(p[T], T, (x0, x1), (y0, y1), [UV[T], COL[T], isl]); TC = np.where(TI >= 0, tcl[np.maximum(TI, 0)], -1); ok = TI >= 0
PA = np.asarray(Image.open(paintp).convert("RGB")).astype(int)[y0:y1, x0:x1]; op, kind = parts(PA); FL = np.asarray(Image.open(flatp).convert("RGB")).astype(float)[y0:y1, x0:x1]
seen = lambda I: np.clip(enc(lin(tex(I, O[ok]) / 255.0) * VC[ok]) * 255.0, 0, 255)   # the picture's texel under the points' colour (stored linear), as the page multiplies them
TX = np.zeros(FL.shape); TX[ok] = seen(NP); fitpx = ok & (kind == 0) & (TC <= 1); co = np.linalg.lstsq(feats(TX[fitpx]), FL[fitpx] / 255.0, rcond=None)[0]; Ff = lambda t: feats(t) @ co * 255.0; e = Ff(TX[fitpx]) - FL[fitpx]
print("THE FIT of the flat colour from the file's own colour, on %d px of the cut (x %d-%d, y %d-%d) that the parts' still names lip's skin and that lie on a triangle of the face or the strip: it leaves rms %.2f, %.2f, %.2f (R, G, B) and under %.1f, %.1f, %.1f at 95 of 100 px; the file's colours it was made on: R %d-%d, G %d-%d, B %d-%d" % (
    int(fitpx.sum()), x0, x1, y0, y1, *np.sqrt((e ** 2).mean(0)), *np.percentile(np.abs(e), 95, axis=0), TX[fitpx][:, 0].min(), TX[fitpx][:, 0].max(), TX[fitpx][:, 1].min(), TX[fitpx][:, 1].max(), TX[fitpx][:, 2].min(), TX[fitpx][:, 2].max()))
cols = np.nonzero(op.any(0))[0]; w = len(cols); xs = [int(x) for x in cols if cols[0] + 0.2 * (w - 1) <= x <= cols[0] + 0.8 * (w - 1)]; low = {int(x): int(np.nonzero(op[:, x])[0].max()) for x in cols}; top = {int(x): int(np.nonzero(op[:, x])[0].min()) for x in cols}
rowpx = lambda k, xs_=xs: (np.array(xs_), np.array([low[x] + 1 + k for x in xs_]))
def rows(name, F2, first=-4, last=7):
    print("  %s, the middle six tenths (%d columns, still x %d to %d):" % (name, len(xs), x0 + xs[0], x0 + xs[-1])); print("    row | every px of the row: median colour, red's share | the head's skin alone (lip's skin or skin behind the lips by the parts' still): px, median colour, share, Lum | by triangle under the px"); R = {}
    for k in range(first, last + 1):
        xx, yy = rowpx(k); v = np.median(F2[yy, xx], 0); mine = np.isin(kind[yy, xx], [0, 1]); vm = np.median(F2[yy, xx][mine], 0) if mine.sum() else np.full(3, np.nan); tc = TC[yy, xx]
        R[k] = {"all": v, "mine": vm, "n": int(mine.sum())}
        print("    %+3d | (%3d, %3d, %3d) %.3f | %3d px (%3.0f, %3.0f, %3.0f) %.3f Lum %5.1f | %s" % (k, *np.rint(v), share(v), mine.sum(), *vm, share(vm) if mine.sum() else np.nan, lum(vm), "; ".join("%s %d" % (TN[i], int((tc == i).sum())) for i in (1, 0, 2, -1) if (tc == i).any())))
    return R
print("film: the opening %d columns wide (still x %d to %d)" % (w, x0 + cols[0], x0 + cols[-1])); RB = rows("THE STILL AS IT IS", FL)
print("  where rows -4 to +4 lie in the file (px of the head's skin by the parts' still, by the triangle under them): px, the file's colour there (the picture's texel under the points' colour), its share, the still's flat colour, the points' colour (stored), w (the fold line's share at the px)")
for k in range(-4, 5):
    xx, yy = rowpx(k)
    for cl in (1, 0, 2):
        m = (TC[yy, xx] == cl) & np.isin(kind[yy, xx], [0, 1])
        if m.sum() >= 3: a = TX[yy, xx][m].mean(0); b = FL[yy, xx][m].mean(0); print("    %+3d | %-16s %3d px | file (%3.0f, %3.0f, %3.0f) %.3f | still (%3.0f, %3.0f, %3.0f) %.3f | points' colour (%3.0f, %3.0f, %3.0f) | w %.2f" % (k, TN[cl], m.sum(), *a, share(a), *b, share(b), *(VC[yy, xx][m].mean(0) * 255), np.nanmean(WL[yy, xx][m])))
goal = share(RB[K["faceRow"]]["all"]) + K["overFace"]
# 2. the picture: the strip's triangles in the picture's own texels
tcA, islA = classes(Tall); uvq = np.concatenate([UV[tri] * [Wd, H], np.zeros((len(tri), 3, 1))], 2); strip = Tall[tcA == 1]; sq = np.concatenate([UV[strip] * [Wd, H], np.zeros((len(strip), 3, 1))], 2); bx = (0, Wd); by = (0, H)
(WT,), TS = tris_at(sq, strip, bx, by, [islA[tcA == 1]]); _, TAny = tris_at(uvq, tri, bx, by, [])
from scipy import ndimage
instrip = TS >= 0; others = (TAny >= 0) & ~instrip; free = (TAny < 0) & ~instrip; dist, (iy, ix) = ndimage.distance_transform_edt(~instrip, return_indices=True); dOth = ndimage.distance_transform_edt(~others)
gut = free & (dist <= K["gutter"]) & (dist <= dOth); Wt = np.where(instrip, WT, 0.0); Wt[gut] = WT[iy[gut], ix[gut]]; mask = instrip | gut; kept = (others | (free & (dOth < 1.5))) & ~mask
t = np.clip((Wt - K["wFrom"]) / (K["wFull"] - K["wFrom"]), 0, 1); mw = np.where(mask, t * t * (3 - 2 * t), 0.0); sub = NP
def lift(px):   # the least d with the fit's share at the goal, by halving
    lo_ = np.zeros(len(px)); hi_ = np.full(len(px), float(K["mostLift"])); sh = lambda d: (lambda v: (v[:, 0] - v[:, 1]) / np.maximum(v[:, 0], 1.0))(Ff(np.clip(px + np.stack([np.zeros_like(d), d, d], 1), 0, 255)))
    need = sh(lo_) > goal
    for _ in range(12): mid = (lo_ + hi_) / 2; over = sh(mid) > goal; lo_ = np.where(over, mid, lo_); hi_ = np.where(over, hi_, mid)
    return np.where(need, hi_, 0.0)
D = np.zeros((H, Wd)); mm = instrip & (mw > 0); D[mm] = lift(sub[mm]) * mw[mm]; D[gut] = D[iy[gut], ix[gut]]; WANT = NP.copy(); WANT[..., 1] += D; WANT[..., 2] += D; WANT = np.clip(WANT, 0, 255); asked = D >= 0.5
# the weights of the writing: a texel of the strip or its margin is to read what was asked (1); a texel another triangle
# reads, or one within a texel and a half of such (the page reads between texels), is to read what it read (K.keep); a
# texel nothing reads counts K.free, so the blocks may lay there whatever lets the others read true
WG = np.where(mask, 1.0, np.where(kept, float(K["keep"]), float(K["free"])))
sys.path.insert(0, "/dev/shm/vh/pylib"); import jpeglib; from scipy.fft import dctn, idctn
tmp = "/dev/shm/vh/pt"; os.makedirs(tmp, exist_ok=True); open(tmp + "/in.jpg", "wb").write(pic); J = jpeglib.read_dct(tmp + "/in.jpg")
assert J.Y.shape == (H // 8, Wd // 8, 8, 8) and J.Cb.shape == (H // 16, Wd // 16, 8, 8) and list(J.quant_tbl_no) == [0, 1, 1], "not a 4:2:0 picture of whole blocks"
J.write_dct(tmp + "/same.jpg"); samebytes = open(tmp + "/same.jpg", "rb").read(); assert (np.asarray(Image.open(io.BytesIO(samebytes))) == NP).all(), "jpeglib does not write the picture back as it read it"
ycc = lambda d: np.stack([0.299 * d[..., 0] + 0.587 * d[..., 1] + 0.114 * d[..., 2], -0.168735892 * d[..., 0] - 0.331264108 * d[..., 1] + 0.5 * d[..., 2], 0.5 * d[..., 0] - 0.418687589 * d[..., 1] - 0.081312411 * d[..., 2]], -1)
mcu = asked.reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)); mcut = np.repeat(np.repeat(mcu, 16, 0), 16, 1); Y0c, Cb0, Cr0 = J.Y.copy(), J.Cb.copy(), J.Cr.copy(); qY, qC = J.qt[0].astype(float), J.qt[1].astype(float)
assert not (mcu[0].any() or mcu[-1].any() or mcu[:, 0].any() or mcu[:, -1].any()), "a block on the picture's side would change"
def decoded(Yn, Bn, Rn):
    J.Y, J.Cb, J.Cr = Yn, Bn, Rn; J.write_dct(tmp + "/out.jpg"); b_ = open(tmp + "/out.jpg", "rb").read(); return b_, np.asarray(Image.open(io.BytesIO(b_)).convert("RGB")).astype(float)
cost = lambda N_: float((WG[..., None] * (N_ - WANT) ** 2).sum())
# 2a. the first writing: the change's own DCT added to the blocks' numbers and rounded by the file's tables, K.rounds times
FY = Y0c.astype(float) * qY; FB = Cb0.astype(float) * qC; FR = Cr0.astype(float) * qC; NEW = NP.copy(); newpic = pic; ym = np.repeat(np.repeat(mcu, 2, 0), 2, 1)
for rnd in range(K["rounds"]):
    lack = np.where(mcut[..., None], WANT - NEW, 0.0); d = ycc(lack); dc = d[..., 1:].reshape(H // 2, 2, Wd // 2, 2, 2).mean(axis=(1, 3))
    for br, bc in zip(*np.nonzero(mcu)):
        for a_, b_ in ((0, 0), (0, 1), (1, 0), (1, 1)): FY[2 * br + a_, 2 * bc + b_] += dctn(d[(2 * br + a_) * 8:(2 * br + a_) * 8 + 8, (2 * bc + b_) * 8:(2 * bc + b_) * 8 + 8, 0], norm="ortho")
        FB[br, bc] += dctn(dc[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8, 0], norm="ortho"); FR[br, bc] += dctn(dc[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8, 1], norm="ortho")
    Yn, Bn, Rn = Y0c.copy(), Cb0.copy(), Cr0.copy(); Yn[ym] = np.rint(FY[ym] / qY).astype(Yn.dtype); Bn[mcu] = np.rint(FB[mcu] / qC).astype(Bn.dtype); Rn[mcu] = np.rint(FR[mcu] / qC).astype(Rn.dtype)
    newpic, NEW = decoded(Yn, Bn, Rn)
cost1 = cost(NEW); first = {"chgKept": float(np.abs(NEW - NP).max(-1)[kept & mcut].mean()), "errAsked": float(np.abs(NEW - WANT).max(-1)[asked].mean())}
# 2b. the second writing: each stored number of the changed blocks is stepped by whole steps of its table's entry where
# that brings the weighted lack down (one number at a time, every changed block at once), the picture read back by the
# reader itself between the passes
BAS = np.zeros((8, 8, 8, 8))
for i in range(8):
    for j in range(8): u_ = np.zeros((8, 8)); u_[i, j] = 1; BAS[i, j] = idctn(u_, norm="ortho")
def up(c):   # the reader's own doubling of a colour plane (three parts of the near sample, one of the next)
    p_ = np.pad(c, 1, mode="edge"); v = np.empty((c.shape[0] * 2, c.shape[1] + 2)); v[0::2] = (3 * p_[1:-1] + p_[:-2]) / 4; v[1::2] = (3 * p_[1:-1] + p_[2:]) / 4
    o = np.empty((c.shape[0] * 2, c.shape[1] * 2)); o[:, 0::2] = (3 * v[:, 1:-1] + v[:, :-2]) / 4; o[:, 1::2] = (3 * v[:, 1:-1] + v[:, 2:]) / 4; return o
UPB = np.zeros((8, 8, 18, 18))
for i in range(8):
    for j in range(8): z_ = np.zeros((10, 10)); z_[1:9, 1:9] = BAS[i, j]; UPB[i, j] = up(z_)[1:19, 1:19]
VB = np.array([0.0, -0.344136, 1.772]); VR = np.array([1.402, -0.714136, 0.0]); ysb, xsb = np.nonzero(ym); order = sorted(((i, j) for i in range(8) for j in range(8)), key=lambda ij: (ij[0] + ij[1], ij[0]))
def descend(Yn, Bn, Rn, NEWr):
    E = NEWr - WANT; EB = E.reshape(H // 8, 8, Wd // 8, 8, 3).transpose(0, 2, 1, 3, 4)[ysb, xsb].copy(); WB = WG.reshape(H // 8, 8, Wd // 8, 8).transpose(0, 2, 1, 3)[ysb, xsb]; S = EB.sum(-1); dY = np.zeros_like(S); moved = 0
    for i, j in order:
        B = BAS[i, j]; q_ = qY[i, j]; a = 3 * q_ * q_ * (WB * B * B).sum((1, 2)); b = 2 * q_ * (WB * B * S).sum((1, 2)); st = np.clip(np.where(a > 0, np.rint(-b / np.maximum(2 * a, 1e-12)), 0), -K["mostStep"], K["mostStep"])
        S += 3 * st[:, None, None] * q_ * B; dY += st[:, None, None] * q_ * B; Yn[ysb, xsb, i, j] += st.astype(Yn.dtype); moved += int((st != 0).sum())
    Ev = E.reshape(H // 8, 8, Wd // 8, 8, 3).transpose(0, 2, 1, 3, 4); Ev[ysb, xsb] += dY[..., None]   # a view: E itself takes it
    Ep = np.pad(E, ((1, 1), (1, 1), (0, 0))); Wp = np.pad(WG, 1)
    for ca in (0, 1):
        for cb in (0, 1):
            mys_, mxs_ = np.nonzero(mcu & (np.arange(H // 16)[:, None] % 2 == ca) & (np.arange(Wd // 16)[None, :] % 2 == cb))
            if not len(mys_): continue
            rr = (mys_[:, None] * 16 + np.arange(18)[None, :])[:, :, None]; cc_ = (mxs_[:, None] * 16 + np.arange(18)[None, :])[:, None, :]; EP = Ep[rr, cc_].copy(); WP = Wp[rr, cc_]
            for V, C in ((VB, Bn), (VR, Rn)):
                vv = float(V @ V)
                for i, j in order:
                    U_ = UPB[i, j]; q_ = qC[i, j]; a = vv * q_ * q_ * (WP * U_ * U_).sum((1, 2)); b = 2 * q_ * (WP * U_ * (EP @ V)).sum((1, 2)); st = np.clip(np.where(a > 0, np.rint(-b / np.maximum(2 * a, 1e-12)), 0), -K["mostStep"], K["mostStep"])
                    EP += (st[:, None, None] * q_ * U_)[..., None] * V; C[mys_, mxs_, i, j] += st.astype(C.dtype); moved += int((st != 0).sum())
            Ep[rr, cc_] = EP
    return moved
passes = []
for ps in range(K["passes"]):
    Y2, B2, R2 = Yn.copy(), Bn.copy(), Rn.copy(); moved = descend(Y2, B2, R2, NEW); pic2, NEW2 = decoded(Y2, B2, R2); c2 = cost(NEW2); passes.append((moved, c2))
    if c2 >= cost(NEW) or not moved: break
    Yn, Bn, Rn, newpic, NEW = Y2, B2, R2, pic2, NEW2
newpic, NEW = decoded(Yn, Bn, Rn); assert not ((Yn != Y0c).any(axis=(2, 3)) & ~ym).any() and not (((Bn != Cb0) | (Rn != Cr0)).any(axis=(2, 3)) & ~mcu).any()
chg = np.abs(NEW - NP).max(-1); er = np.abs(NEW - WANT).max(-1); mys, mxs = np.nonzero(mcu)
print("THE PICTURE %s (%s, %d by %d, 4:2:0, view %d, %d B; materials that read it: %s; meshes: head alone): the strip's triangles: %d (a lower fold line's point with a point of the lip's face), in the picture's u %d to %d, v %d to %d; texels in them %d, in the margin past them %d (up to %d texels, where no triangle of the file reads the picture)" % (
    im["name"], im["mimeType"], Wd, H, vi, len(pic), users, len(strip), sq[..., 0].min(), sq[..., 0].max(), sq[..., 1].min(), sq[..., 1].max(), int(instrip.sum()), int(gut.sum()), K["gutter"]))
dd = D[D >= 0.5]; print("   the goal: the flat colour's red share at row +4's %.3f plus %.3f = %.3f; texels asked to change (d laid of 0.5 or more): %d; d there: median %.1f, middle half %.1f to %.1f, greatest %.1f; texels with m at 1: %d, of them already at the goal %d" % (
    goal - K["overFace"], K["overFace"], goal, int(asked.sum()), np.median(dd), np.percentile(dd, 25), np.percentile(dd, 75), dd.max(), int((mw >= 1).sum()), int(((mw >= 1) & (D < 0.5)).sum())))
keptin = kept & mcut; freein = ~mask & ~kept & mcut; keptout = kept & ~mcut & (chg > 0)
print("   written: %d blocks of 16 by 16 texels get new numbers (the picture's box u %d to %d, v %d to %d); texels that read otherwise than before: %d of %d. In those blocks: %d texels asked (d of 0.5 or more), %d of the strip and its margin with less asked, %d that another triangle reads (or that lie within a texel and a half of one), %d that nothing reads" % (
    int(mcu.sum()), mxs.min() * 16, mxs.max() * 16 + 15, mys.min() * 16, mys.max() * 16 + 15, int((chg > 0).sum()), H * Wd, int(asked.sum()), int((mask & mcut & ~asked).sum()), int(keptin.sum()), int(freein.sum())))
print("   the first writing (the change's DCT added and rounded, %d rounds): the weighted lack %.0f; the asked texels off what was asked by %.1f on the mean; the others' texels in those blocks off what they read before by %.1f on the mean" % (K["rounds"], cost1, first["errAsked"], first["chgKept"]))
print("   the second writing (whole steps of the stored numbers, at most %d a number a pass; weights: asked 1, another triangle's %.0f, read by nothing %.2f): passes (numbers stepped, the weighted lack after): %s; the last pass named is not kept if its lack is not under the one before" % (K["mostStep"], K["keep"], K["free"], "; ".join("%d, %.0f" % p_ for p_ in passes)))
print("   AS WRITTEN: the asked texels read back within %d levels of what was asked (mean %.1f, median %.1f, 95 of 100 within %.0f); the others' texels in those blocks read within %d levels of before (mean %.1f, 95 of 100 within %.0f; over %d levels: %d); others' texels outside those blocks that read otherwise: %d (by at most %d: the reader's smoothing of the colour planes across a block's side); texels nothing reads, in those blocks: changed by %.1f on the mean, %d at most" % (
    int(er[asked].max()), float(er[asked].mean()), float(np.median(er[asked])), np.percentile(er[asked], 95), int(chg[keptin].max()) if keptin.any() else 0, float(chg[keptin].mean()) if keptin.any() else 0, np.percentile(chg[keptin], 95) if keptin.any() else 0, K["mostChange"], int((chg[keptin] > K["mostChange"]).sum()),
    int(keptout.sum()), int(chg[keptout].max()) if keptout.any() else 0, float(chg[freein].mean()) if freein.any() else 0, int(chg[freein].max()) if freein.any() else 0))
a_, b_ = NP[asked].mean(0), NEW[asked].mean(0); print("   the asked texels' mean colour: (%.0f, %.0f, %.0f) share %.3f before, (%.0f, %.0f, %.0f) share %.3f after" % (*a_, share(a_), *b_, share(b_)))
delta = pad(len(newpic)) - pad(bv["byteLength"]); binl = struct.unpack_from("<I", raw, 20 + jl)[0]; b = raw[b0:b0 + binl]; a0 = bv.get("byteOffset", 0); a1 = a0 + pad(bv["byteLength"]); nb = b[:a0] + newpic + b"\0" * (pad(len(newpic)) - len(newpic)) + b[a1:]; G2 = json.loads(raw[20:20 + jl])
for v in G2["bufferViews"]:
    if v.get("byteOffset", 0) > a0: v["byteOffset"] = v["byteOffset"] + delta
G2["bufferViews"][vi]["byteLength"] = len(newpic); G2["buffers"][0]["byteLength"] = G2["buffers"][0]["byteLength"] + delta; js = json.dumps(G2, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); nb += b"\0" * (-len(nb) % 4)
new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(nb)) + b"BIN\0" + nb; c0 = 20 + len(js) + 8; same = 0
for i, (va, vb) in enumerate(zip(G["bufferViews"], G2["bufferViews"])):
    x = raw[b0 + va.get("byteOffset", 0): b0 + va.get("byteOffset", 0) + va["byteLength"]]; y = new[c0 + vb.get("byteOffset", 0): c0 + vb.get("byteOffset", 0) + vb["byteLength"]]
    if i == vi: assert y == newpic
    else: assert x == y, i; same += 1
print("   BYTES: the picture %d B before, %d B after (%+d; written back by jpeglib with nothing changed it takes %d B, %+d); the file %d B before (git blob %s), %d B after (%+d; git blob %s); film's spare against %d B: %d B before, %d B after; L3 %s; M4: %d of %d views hold the bytes they held, the picture's view holds the new picture" % (
    len(pic), len(newpic), len(newpic) - len(pic), len(samebytes), len(samebytes) - len(pic), len(raw), blob(raw), len(new), len(new) - len(raw), blob(new), K["filmBound"], K["filmBound"] - len(raw), K["filmBound"] - len(new), "MET" if len(new) <= K["filmBound"] else "NOT MET", same, len(G["bufferViews"])))
# 3. the forecast of the flat still, and the bars
rowof = np.full(FL.shape[:2], 99); upper = np.zeros(FL.shape[:2], bool)
for x in cols:
    ys = np.arange(FL.shape[0]); rowof[:, x] = ys - (low[int(x)] + 1); upper[:top[int(x)] + 1, x] = True
face = (rowof >= 0) & (rowof < 99); edge = (rowof >= -4) & (rowof <= -1); midc = np.zeros(FL.shape[:2], bool); midc[:, xs] = True
print("  WHY THE WEIGHT BY THE PLACE DOES NOT PART ROW -1 FROM ROW 0 (the still as it is): the flat colour's red share on the px of the strip's triangles, rows -6 to +6 of every column, by w (the fold line's share at the px): %s; on the px of the face's triangles, the middle six tenths, by row: %s" % (
    "; ".join("w %.1f to %.1f: %d px, %.3f" % (a_, a_ + 0.1, int(m_.sum()), share(FL[m_].mean(0))) for a_ in np.arange(0, 1, 0.1) for m_ in [(TC == 1) & (WL >= a_) & (WL < a_ + 0.1 + (a_ > 0.85)) & (np.abs(rowof) <= 6)] if m_.sum() > 2),
    "; ".join("%+d: %.3f" % (k, share(FL[(rowof == k) & (TC == 0) & midc].mean(0))) for k in range(0, 8))))
print("  WHERE THE STRIP'S TRIANGLES SHOW, by row, every column of the opening: px, w at 5, 50 and 95 of 100, and what the parts' still names them: %s" % "; ".join(
    "%+d: %d px, w %.2f, %.2f, %.2f, %s" % (k, int(m_.sum()), *np.percentile(WL[m_], [5, 50, 95]), ", ".join("%s %d" % (NAMES[i], int((kind[m_] == i).sum())) for i in np.unique(kind[m_]))) for k in range(-6, 5) for m_ in [(rowof == k) & (TC == 1)] if m_.sum() > 2))
f4b = RB[K["faceRow"]]["all"]; FX = FL.copy(); FX[TC == 1] = f4b; RX = {k: np.median(FX[rowpx(k)[1], rowpx(k)[0]], 0) for k in K["rows"]}
print("  WHAT PAINT ON THE STRIP'S TRIANGLES CAN REACH AT ALL: were every px of the strip's triangles laid at row +4's own colour (%d, %d, %d), rows %s would read, every px of the row, %s over row +4's share (L1's bar %.2f): the rest of those rows is tongue, gum and the skin behind the lips, which this picture's change does not reach" % (
    *np.rint(f4b), " and ".join("%+d" % k for k in K["rows"]), " and ".join("%.3f" % (share(RX[k]) - share(f4b)) for k in K["rows"]), K["bar"]))
def read_bars(FC, title, how):
    ch = np.abs(FC - FL).max(-1); RA = rows(title, FC); big = ch > K["mostChange"]; f4 = share(RA[K["faceRow"]]["all"]); l4 = lum(RA[K["faceRow"]]["all"]); bars = {}
    print("  THE BARS on %s (row +4's share %.3f before, %.3f after):" % (how, share(RB[K["faceRow"]]["all"]), f4))
    for k in K["rows"]:
        d0 = share(RB[k]["all"]) - share(RB[K["faceRow"]]["all"]); d1 = share(RA[k]["all"]) - f4; m0 = share(RB[k]["mine"]) - share(RB[K["faceRow"]]["all"]); m1 = share(RA[k]["mine"]) - f4; lm = lum(RA[k]["mine"]) - l4
        bars["L1 row %+d" % k] = d1 <= K["bar"]; bars["M1 row %+d" % k] = m1 <= K["bar"]; bars["M2 row %+d" % k] = (m1 >= -K["bar"]) and (lm <= 8)
        print("    row %+d: L1 every px: %.3f before, %.3f after (bar %.2f): %s | M1 the head's skin alone (%d of %d px): %.3f before, %.3f after: %s | M2 not under by more than %.2f (%.3f) and Lum over row +4's by %.1f (bar 8): %s" % (
            k, d0, d1, K["bar"], "MET" if d1 <= K["bar"] else "NOT MET", RA[k]["n"], len(xs), m0, m1, "MET" if m1 <= K["bar"] else "NOT MET", K["bar"], m1, lm, "MET" if bars["M2 row %+d" % k] else "NOT MET"))
    by = lambda m_: ", ".join("%s %d" % (NAMES[i], int((kind[m_] == i).sum())) for i in np.unique(kind[m_])) + " | by triangle: " + ", ".join("%s %d" % (TN[i], int((TC[m_] == i).sum())) for i in np.unique(TC[m_])) if m_.any() else "none"
    bars["L2"] = not (big & face).any(); out_ = big & ~edge; bars["M3"] = not out_.any() and not (big & upper).any()
    print("    L2 px of the lip's face (row 0 on, every column of the opening) changed by more than %d: %d (the greatest change there %.1f): %s; by what the parts' still names them: %s; by row: %s" % (K["mostChange"], int((big & face).sum()), ch[face].max(), "MET" if bars["L2"] else "NOT MET", by(big & face), ", ".join("%+d: %d" % (k, int((big & (rowof == k)).sum())) for k in range(0, 12) if (big & (rowof == k)).any())))
    print("    M3 px changed by more than %d: %d in all; outside rows -4 to -1 of the lower lip's edge: %d (rows 0 on: %d; over row -4: %d; outside the opening's columns: %d); on or over the upper lip: %d: %s; px changed by more than 2: %d, by row of the lower edge: %s" % (
        K["mostChange"], int(big.sum()), int(out_.sum()), int((big & face).sum()), int((big & (rowof < -4)).sum()), int((big & (rowof == 99)).sum()), int((big & upper).sum()), "MET" if bars["M3"] else "NOT MET", int((ch > 2).sum()), ", ".join("%+d: %d" % (k, int(((ch > 2) & (rowof == k)).sum())) for k in range(-6, 5))))
    return bars, ch
TX2 = np.zeros(FL.shape); TX2[ok] = seen(NEW); FC = FL.copy(); FC[ok] = np.clip(FL[ok] + Ff(TX2[ok]) - Ff(TX[ok]), 0, 255)
bars, chF = read_bars(FC, "THE FORECAST of the flat still with the new picture", "the forecast")
print("    the forecast lays the whole of a texel's change on the px whose centre lies on its triangle; a px the parts' still names other or blend is shared with what lies beside or behind the lip, and the forecast overstates it by the share that is not the lip's: the drawn still says")
print("    L4: rough's file is not read by this tool; with an out folder it is copied byte for byte")
if drawnp:
    DR = np.asarray(Image.open(drawnp).convert("RGB")).astype(float)[y0:y1, x0:x1]; whole = np.abs(np.asarray(Image.open(drawnp).convert("RGB")).astype(int) - np.asarray(Image.open(flatp).convert("RGB")).astype(int)).max(-1); oy, ox = np.nonzero(whole)
    print("AS DRAWN: the flat colour still of the file this tool writes, %s (sha256 %s), read on the rows of the base's parts' still (the points, the triangles and the shapes' rows are the base's); px of the whole still (%d by %d) that differ from the base's flat still: %d (outside the cut: %d), the greatest %d" % (
        drawnp, hashlib.sha256(open(drawnp, "rb").read()).hexdigest()[:16], whole.shape[1], whole.shape[0], len(oy), int(((oy < y0) | (oy >= y1) | (ox < x0) | (ox >= x1)).sum()), int(whole.max())))
    barsD, chD = read_bars(DR, "THE DRAWN flat still with the new picture", "the drawn still"); dfc = np.abs(DR - FC).max(-1); sel = chF > 2
    print("    the forecast against the drawn: on the %d px the forecast changed by more than 2, they differ by %.1f on the mean (95 of 100 within %.0f); the forecast's change there %.1f on the mean, the drawn's %.1f" % (int(sel.sum()), dfc[sel].mean(), np.percentile(dfc[sel], 95), chF[sel].mean(), chD[sel].mean()))
REC = {"what": "the paint trial's film of paint_strip.py: his_colour's texels in the lower lip's strip raised in green and blue; nothing else changes; rough copied as it is", "commit": commit, "changes": "zero +changes" if not dirty else "+changes", "headMirrored": False, "base": pair, "rule": K, "goalShare": round(float(goal), 4),
       "texelsAsked": int(asked.sum()), "blocks16Changed": int(mcu.sum()), "texelsThatReadOtherwise": int((chg > 0).sum()), "pictureBytesBeforeAndAfter": [len(pic), len(newpic)], "fileBytesBeforeAndAfter": [len(raw), len(new)], "gitBlobBeforeAndAfter": [blob(raw), blob(new)], "sha256After": hashlib.sha256(new).hexdigest(),
       "forecastBars": {k: bool(v) for k, v in bars.items()}, "drawnBars": ({k: bool(v) for k, v in barsD.items()} if drawnp else None)}
if out:
    assert not dirty, "the tree has changes"; os.makedirs(out, exist_ok=True); open(out + "/vince-head.film.glb", "wb").write(new); shutil.copyfile(pair + "/vince-head.rough.glb", out + "/vince-head.rough.glb")
    if os.path.exists(pair + "/fit_head.json"): shutil.copyfile(pair + "/fit_head.json", out + "/fit_head.json")
    a = LT.load(f); b = LT.load(out + "/vince-head.film.glb"); assert (a["P"] == b["P"]).all() and (a["tri"] == b["tri"]).all() and (a["part"] == b["part"]).all() and all((a["T"][k] == b["T"][k]).all() for k in a["T"]) and set(a["T"]) == set(b["T"])
    rb = open(out + "/vince-head.rough.glb", "rb").read(); assert rb == open(pair + "/vince-head.rough.glb", "rb").read()
    print("written: %s/vince-head.film.glb, %d B, git blob %s; read back: the points, the triangles, the parts and every shape's rows as the base's; rough copied: %d B, git blob %s, the base's bytes" % (out, len(new), blob(new), len(rb), blob(rb)))
    if recp: json.dump(REC, open(recp, "w"), indent=1)
