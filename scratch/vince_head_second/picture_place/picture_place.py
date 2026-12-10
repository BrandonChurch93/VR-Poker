#!/usr/bin/env python3
"""picture_place.py <placed rough glb> <rough_fold_swap.px.print.txt (the four points' px)> [line]: a read by the file, no draw, writes nothing.
With the word "line" the made triangles read the pictures as they would with AN ADDED POINT at 1776's place whose picture place is on the line
1689 - 1767 at 1776's share along it (0.5337): a forecast by the file, nothing made.
With a MADE rough glb in the word's stead the made triangles read the pictures by the made file's own rows: its triangles 4022 and 4023 must be
[k, 1767, 1870] and [k, 1870, 1689], and the picture place of their corner k is taken from the made file's TEXCOORD_0 (rough_fold_point's A7).
At each px of the close stills that lies in a made triangle ([1776, 1767, 1870], [1776, 1870, 1689]) the place in the head's pictures
(TEXCOORD_0) that the MADE triangle reads there, and the place the PLACED triangle reads there (4023 [1689, 1767, 1870] where the px lies in
it, else the sliver 4022 [1689, 1776, 1767]); px in both placed triangles (the fold's own) are set apart. The colour picture (his_colour) and
the normal picture (his_normal) are read at both places (the nearest four texels mixed, no smaller copies). Shares inside a triangle are
taken flat on the screen (the triangles are 12 to 34 px wide at a 13.3 degree camera; the depth's share is left out and said). Lum is Rec. 709
of 255 of the picture's own numbers: it is the picture's, not the lit still's."""
import io, json, re, struct, sys, numpy as np
from PIL import Image
glb, pxprint = sys.argv[1:3]; LINE = len(sys.argv) > 3 and sys.argv[3] == "line"; b = open(glb, "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + jl]); b0 = 20 + jl + 8
def acc(i, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; return np.frombuffer(b, "<f4", a["count"] * n, b0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, n).astype(float)
at = [p["attributes"] for m in J["meshes"] for p in m["primitives"] if p["attributes"].get("NORMAL") == 12][0]; UV = acc(at["TEXCOORD_0"], 2); UVM = UV.copy()
if len(sys.argv) > 3 and not LINE:
    mb = open(sys.argv[3], "rb").read(); ml = struct.unpack("<I", mb[12:16])[0]; MJ = json.loads(mb[20:20 + ml]); m0 = 20 + ml + 8
    mp = [p for m in MJ["meshes"] for p in m["primitives"] if "TANGENT" in p["attributes"]][0]
    def macc(i, n, ty="<f4"):
        a = MJ["accessors"][i]; bv = MJ["bufferViews"][a["bufferView"]]; return np.frombuffer(mb, ty, a["count"] * n, m0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, n)
    MU = macc(mp["attributes"]["TEXCOORD_0"], 2).astype(float); mt = macc(mp["indices"], 3, "<u2"); k = int(mt[4022][0])
    assert mt[4022].tolist() == [k, 1767, 1870] and mt[4023].tolist() == [k, 1870, 1689] and (MU[[1689, 1767, 1870, 1776]] == UV[[1689, 1767, 1870, 1776]]).all(), (mt[4022], mt[4023])
    UVM[1776] = MU[k]; print("THE MADE FILE %s (%d B): its triangles 4022 %s and 4023 %s; their corner %d reads the pictures at (%.8f, %.8f) where 1776 reads them at (%.8f, %.8f); the other three corners' picture places are the placed's" % (sys.argv[3], len(mb), mt[4022].tolist(), mt[4023].tolist(), k, *MU[k], *UV[1776]))
if LINE: UVM[1776] = UV[1689] * (1 - 0.5337) + UV[1767] * 0.5337; print("FORECAST with an added point: the made triangles' corner at 1776's place reads the pictures at (%.5f, %.5f) where 1776 reads them at (%.5f, %.5f)" % (*UVM[1776], *UV[1776]))
def img(i):
    bv = J["bufferViews"][J["images"][i]["bufferView"]]; o = b0 + bv.get("byteOffset", 0); return np.asarray(Image.open(io.BytesIO(b[o:o + bv["byteLength"]])).convert("RGB")).astype(float)
COL, NOR = img(0), img(1); print("his_colour %d x %d; his_normal %d x %d" % (COL.shape[1], COL.shape[0], NOR.shape[1], NOR.shape[0]))
def read(im, uv):
    h, w = im.shape[:2]; x = np.clip(uv[:, 0] * w - 0.5, 0, w - 1.001); y = np.clip(uv[:, 1] * h - 0.5, 0, h - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (im[y0, x0] * (1 - fx) + im[y0, x0 + 1] * fx) * (1 - fy) + (im[y0 + 1, x0] * (1 - fx) + im[y0 + 1, x0 + 1] * fx) * fy
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def shares(tr, px, X, Y):
    a, bb, c = [np.array(px[i]) for i in tr]; den = (bb[1] - c[1]) * (a[0] - c[0]) + (c[0] - bb[0]) * (a[1] - c[1])
    u = ((bb[1] - c[1]) * (X - c[0]) + (c[0] - bb[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return u, v, 1 - u - v
def place(tr, px, X, Y, U=None):
    U = UV if U is None else U; u, v, w = shares(tr, px, X, Y); return (u >= 0) & (v >= 0) & (w >= 0), u[..., None] * U[tr[0]] + v[..., None] * U[tr[1]] + w[..., None] * U[tr[2]]
PX = {}
for l in open(pxprint):
    m = re.match(r"\s+(\w+) (\{.*\}) camera", l)
    if m: PX[m.group(1)] = {int(k): v for k, v in json.loads(m.group(2)).items()}
OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); NEW = ([1776, 1767, 1870], [1776, 1870, 1689]); Y, X = np.mgrid[0:720, 0:1280]; X = X + 0.5; Y = Y + 0.5
vec = lambda t: (lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True))(t / 255.0 * 2 - 1)
for nm in ("close_rest", "close_laugh", "close_speak_t14"):
    px = PX[nm]; (oA, uA), (oB, uB) = place(OLD[0], px, X, Y), place(OLD[1], px, X, Y); both = oA & oB; a_, b_, k_ = np.array(px[1689]), np.array(px[1767]), np.array(px[1776]); on = a_ * (1 - 0.5337) + b_ * 0.5337; print("%s   1776 stands %.2f px from the place 0.5337 along the side 1689 - 1767 on this still (%+.2f, %+.2f)" % (nm, np.linalg.norm(k_ - on), *(k_ - on)))
    for tr in NEW:
        m, um = place(tr, px, X, Y, UVM); m = m & ~both & (oA | oB); up = np.where(oB[..., None], uB, uA)[m]; um = um[m]
        if not m.any(): print("   made %s: 0 px" % tr); continue
        cm, cp = read(COL, um), read(COL, up); nm_, np_ = vec(read(NOR, um)), vec(read(NOR, up)); d = np.linalg.norm((um - up) * [COL.shape[1], COL.shape[0]], axis=1)
        ang = np.degrees(np.arccos(np.clip((nm_ * np_).sum(1), -1, 1))); tilt = lambda n: np.degrees(np.arccos(np.clip(n[:, 2], -1, 1)))
        print("   made %s: %d px (in a placed triangle, the fold's own set apart; %d of them in the placed 4023); the two places stand apart in the colour picture by a mean of %.1f texels, greatest %.1f" % (tr, m.sum(), (m & oB).sum(), d.mean(), d.max()))
        print("      the colour picture's Lum at the made's place less at the placed's: mean %+.2f, least %+.1f, greatest %+.1f (the picture's mean Lum there: made %.1f, placed %.1f); px where it is under -3.0: %d, over +3.0: %d" % ((lum(cm) - lum(cp)).mean(), (lum(cm) - lum(cp)).min(), (lum(cm) - lum(cp)).max(), lum(cm).mean(), lum(cp).mean(), ((lum(cm) - lum(cp)) < -3).sum(), ((lum(cm) - lum(cp)) > 3).sum()))
        print("      the normal picture's vector at the made's place against at the placed's: mean %.2f degrees apart, greatest %.2f; its lean off the surface's own normal: made mean %.2f degrees, placed mean %.2f" % (ang.mean(), ang.max(), tilt(nm_).mean(), tilt(np_).mean()))
