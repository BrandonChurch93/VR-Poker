"""corner_print.py <pair folder> <folder with page_weights.mjs's laugh.film.json> <cam "fx,fy,fz,ax,ay,az,fov"> <the parts' still, png> <the flat colour still, png> <the lit still, png> [<box "x0,y0,x1,y1">]
A PRINT, film alone, nothing written, no draw: the opening's corner at the picture's left on one laugh still, by the
triangle and the texel that draw it. For two of the readers' finds on the laugh mouth that the first mouth's trace
(9bdd6e03) lays on the head's skin at the lips' inside and leaves without triangles: the flat bright red shape inside
the lip at lower left, and the slivers with slits (dark runs) at the left corner. His still is another view (1080 by
1080, under a fit); this one is the head's own pair at the readers' eye, so a px here is not a px of his.
THE BOX: without the seventh word, from 12 px left of the opening's leftmost column to 70 px right of it, and from 12 px
over the opening's highest px in those columns to 12 px under its lowest.
EACH PX of the box is laid on the nearest triangle of the head's skin that holds its centre, whichever way it faces:
  the face's / the strip's (a lower fold line's point with a point of the lip's face) / behind the lips (every point
  named behind the lips), each seen from its front or from its BACK (the file's material is single sided if it says
  nothing; what the page lays over the file is not read here), or none.
1. the px of the box by that and by what the parts' still names them.
2. BRIGHT RED by the first mouth's rule (R 150 or more, G and B 80 or less) on the lit still: its pieces of 15 px or
   more in the box; for each, the lit and the flat colour, the triangles, and on the px that lie on a front triangle:
   the picture's own texel, the points' colour (stored linear, said here as 0 to 255 of the same curve the picture is
   stored in), and the two multiplied as the page multiplies them; each with its red share (R less G, over R). So one
   reads whether the red is the picture's or the points'.
3. DARK RUNS by the first mouth's rule (cornerbox.py: along a row of px, 1 to 6 px with Lum under 45 between px with
   Lum 60 or more on both sides; Lum = 0.2126 R + 0.7152 G + 0.0722 B) on the lit still: rows that hold one, the runs'
   px by triangle and by the parts' still, and the same px on the flat colour still (Lum there; how many read under
   45 there too), so one reads whether the dark is in the flat colour or comes on in the light; and how many of the
   runs' px touch (at a side or a corner) a px of another triangle class or of none (an edge between sheets)."""
import hashlib, io, json, struct, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT, upper_lip_row as U, lower_lip_row as LL
pair, dumps, CAM, paintp, flatp, litp = sys.argv[1:7]
commit = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(); dirty = subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip()
NAMES = ["lip's skin", "skin behind the lips", "lower row", "gum", "tongue", "upper row", "other or blend"]; CN = {-1: "none", 0: "the face's", 1: "the strip's", 2: "behind the lips", 3: "the face's BACK", 4: "the strip's BACK", 5: "behind the lips' BACK"}
share = lambda v: (v[0] - v[1]) / max(v[0], 1.0); sh8 = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]; lum = lambda v: v @ np.array([0.2126, 0.7152, 0.0722])
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); enc = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 0) ** (1 / 2.4) - 0.055)
def parts(P):  # lip_inner_edge_print.py's own reading of the parts' still
    r, g, b = P[..., 0], P[..., 1], P[..., 2]; tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6)
    op = red | green | mag | yel | white | tint; full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for ya, yb in zip(ys[:-1], ys[1:]):
            if yb - ya > 1 and not skin[ya + 1:yb, x].any(): full[ya + 1:yb, x] = True
    kind = np.full(r.shape, 6); kind[skin] = 0; kind[tint] = 1; kind[green] = 2; kind[mag] = 3; kind[yel] = 4; kind[red] = 5; return LL.piece(full, red), kind
def tex(I, uv):
    h, w = I.shape[:2]; x = np.clip(uv[..., 0] * w - 0.5, 0, w - 1.001); y = np.clip(uv[..., 1] * h - 0.5, 0, h - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
    return (I[yi, xi] * (1 - fx) + I[yi, xi + 1] * fx) * (1 - fy) + (I[yi + 1, xi] * (1 - fx) + I[yi + 1, xi + 1] * fx) * fy
def tris_at(q, boxx, boxy, vals):
    """each px centre of the box laid on the nearest triangle that holds it: the three corners' values laid between; with the triangle's number"""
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
f = "%s/vince-head.film.glb" % pair; g = LT.load(f); part, tri = g["part"], g["tri"]; pt = A.parts(g); raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]; mat = G["materials"][pr.get("material", 0)]
def acc(i):
    ac = G["accessors"][i]; bvv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
    st = bvv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bvv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
    return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"])[:, :3]; ti = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]; bv = G["bufferViews"][G["images"][G["textures"][ti]["source"]]["bufferView"]]; o0 = b0 + bv.get("byteOffset", 0)
NP = np.asarray(Image.open(io.BytesIO(raw[o0:o0 + bv["byteLength"]])).convert("RGB")).astype(float)
rd = lambda p_: np.asarray(Image.open(p_).convert("RGB")).astype(float); PAw = rd(paintp).astype(int); FLw, LIw = rd(flatp), rd(litp); c = U.K["cut"]; cx0 = min(c[0], 300)
op, kindc = parts(PAw[c[1]:c[3], cx0:c[2]]); cols = np.nonzero(op.any(0))[0]; lc = int(cols[0])
if len(sys.argv) > 7: x0, y0, x1, y1 = [int(v) for v in sys.argv[7].split(",")]; how = "given by word"
else:
    cc_ = [int(x) for x in cols if x <= lc + 70]; x0 = cx0 + lc - 12; x1 = cx0 + lc + 71; y0 = c[1] + min(int(np.nonzero(op[:, x])[0].min()) for x in cc_) - 12; y1 = c[1] + max(int(np.nonzero(op[:, x])[0].max()) for x in cc_) + 13; how = "the tool's own, from the opening's leftmost column (still x %d)" % (cx0 + lc)
print("corner_print.py at %s, %s, headMirrored false; FILM ALONE; the pair %s (film's git blob %s, %d B); the dumps %s; the eye %s; the parts' still %s (sha256 %s); the flat colour still %s (sha256 %s); the lit still %s (sha256 %s); the box still x %d to %d, y %d to %d (%s), %d px; the file's skin material %s: doubleSided %s" % (
    commit, "zero +changes" if not dirty else "+changes", pair, subprocess.run(["git", "hash-object", f], capture_output=True, text=True).stdout.strip(), len(raw), dumps, CAM, paintp, sh8(paintp), flatp, sh8(flatp), litp, sh8(litp), x0, x1 - 1, y0, y1 - 1, how, (x1 - x0) * (y1 - y0), mat.get("name"), json.dumps(mat.get("doubleSided", "not said (single sided)"))))
spec = json.load(open("%s/laugh.film.json" % dumps)); p = A.proj(A.lay(g, spec["shapes"]), spec["world"], CAM); T = tri[(part[tri] == 0).all(1)]; q = p[T]
front = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]) < 0; isl = pt["loLine"][pt["grp"][T]]; tcl = np.where(pt["sb"][T].all(1), 2, np.where(isl.any(1), 1, 0)) + np.where(front, 0, 3)
(O, VC), TI = tris_at(q, (x0, x1), (y0, y1), [UV[T], COL[T]]); TC = np.where(TI >= 0, tcl[np.maximum(TI, 0)], -1); ok = (TI >= 0) & (TC <= 2)
PA = PAw[y0:y1, x0:x1]; _, kind = parts(PA); FL, LI = FLw[y0:y1, x0:x1], LIw[y0:y1, x0:x1]
TXp = np.full(FL.shape, np.nan); TXp[TI >= 0] = tex(NP, O[TI >= 0]); VCs = np.full(FL.shape, np.nan); VCs[TI >= 0] = enc(np.clip(VC[TI >= 0], 0, 1)) * 255.0; SEEN = np.full(FL.shape, np.nan); SEEN[TI >= 0] = np.clip(enc(lin(TXp[TI >= 0] / 255.0) * np.clip(VC[TI >= 0], 0, 1)) * 255.0, 0, 255)
byc = lambda m: "; ".join("%s %d" % (CN[i], int((m & (TC == i)).sum())) for i in (0, 1, 2, 3, 4, 5, -1) if (m & (TC == i)).any()) or "none"; byk = lambda m: "; ".join("%s %d" % (NAMES[i], int((m & (kind == i)).sum())) for i in range(7) if (m & (kind == i)).any()) or "none"
allm = np.ones(TC.shape, bool); print("1. THE BOX'S PX by the nearest skin triangle: %s | by the parts' still: %s" % (byc(allm), byk(allm)))
for i in (0, 1, 2, 3, 4, 5, -1):
    m = TC == i
    if m.any(): print("    %-22s %5d px | the parts' still: %s | lit median (%3d, %3d, %3d) Lum %5.1f | flat median (%3d, %3d, %3d) Lum %5.1f" % (CN[i], m.sum(), byk(m), *np.median(LI[m], 0), lum(np.median(LI[m], 0)), *np.median(FL[m], 0), lum(np.median(FL[m], 0))))
br = lambda I: (I[..., 0] >= 150) & (I[..., 1] <= 80) & (I[..., 2] <= 80); bl = br(LI); bf = br(FL); lab, n = ndimage.label(bl, structure=np.ones((3, 3)))
print("2. BRIGHT RED on the lit still in the box: %d px (%s); on the flat colour still: %d px (%s); on both: %d. The lit still's pieces of 15 px or more (%d of %d pieces; touching at a side or a corner):" % (bl.sum(), byc(bl), bf.sum(), byc(bf), (bl & bf).sum(), sum(1 for i in range(1, n + 1) if (lab == i).sum() >= 15), n))
def colours(m, pre="      "):
    mo = m & ok
    if not mo.any(): print(pre + "no px of it on a front triangle"); return
    t_, v_, s_ = TXp[mo].mean(0), VCs[mo].mean(0), SEEN[mo].mean(0); nw = int((VC[mo].min(-1) < 0.98).sum())
    print(pre + "on its %d px on a front triangle: the picture's texel (%3d, %3d, %3d) share %.3f | the points' colour (%3d, %3d, %3d) share %.3f, not white (a part under 0.98) on %d px | the two multiplied (%3d, %3d, %3d) share %.3f | the flat still there (%3d, %3d, %3d) share %.3f" % (
        mo.sum(), *t_, share(t_), *v_, share(v_), nw, *s_, share(s_), *FL[mo].mean(0), share(FL[mo].mean(0))))
    for i in (0, 1, 2):
        mi = mo & (TC == i)
        if mi.sum() >= 5: print(pre + "  %-16s %4d px: texel (%3d, %3d, %3d) %.3f | points' colour (%3d, %3d, %3d) %.3f | multiplied (%3d, %3d, %3d) %.3f | flat still (%3d, %3d, %3d) %.3f | lit still (%3d, %3d, %3d) %.3f" % (
            CN[i], mi.sum(), *TXp[mi].mean(0), share(TXp[mi].mean(0)), *VCs[mi].mean(0), share(VCs[mi].mean(0)), *SEEN[mi].mean(0), share(SEEN[mi].mean(0)), *FL[mi].mean(0), share(FL[mi].mean(0)), *LI[mi].mean(0), share(LI[mi].mean(0))))
for i in sorted(range(1, n + 1), key=lambda i: -(lab == i).sum()):
    m = lab == i
    if m.sum() < 15: break
    yy, xx = np.nonzero(m); print("    %4d px, still x %d to %d, y %d to %d | lit mean (%3d, %3d, %3d) | flat mean (%3d, %3d, %3d), bright red there too on %d px | triangles: %s | the parts' still: %s" % (
        m.sum(), x0 + xx.min(), x0 + xx.max(), y0 + yy.min(), y0 + yy.max(), *LI[m].mean(0), *FL[m].mean(0), (m & bf).sum(), byc(m), byk(m))); colours(m)
print("   FOR COMPARISON, the lip's face in the box not bright red on the lit still (%d px):" % (ok & (TC == 0) & ~bl).sum()); colours((TC == 0) & ~bl)
L = lum(LI); Lf = lum(FL); run = np.zeros(L.shape, bool); rows = 0; most = 0; nruns = 0
for y in range(L.shape[0]):
    d = L[y] < 45; x = 0; k = 0
    while x < len(d):
        if d[x]:
            e = x
            while e + 1 < len(d) and d[e + 1]: e += 1
            if x > 0 and e < len(d) - 1 and e - x + 1 <= 6 and L[y, x - 1] >= 60 and L[y, e + 1] >= 60: k += 1; run[y, x:e + 1] = True
            x = e + 1
        else: x += 1
    rows += k > 0; most = max(most, k); nruns += k
edge = np.zeros(TC.shape, bool)
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        sh = np.roll(np.roll(TC, dy, 0), dx, 1); ch = sh != TC
        if dy == 1: ch[0] = False
        if dy == -1: ch[-1] = False
        if dx == 1: ch[:, 0] = False
        if dx == -1: ch[:, -1] = False
        edge |= ch
print("3. DARK RUNS on the lit still in the box: rows of px holding one: %d of %d; runs %d; the most in one row %d; the runs' px: %d" % (rows, L.shape[0], nruns, most, run.sum()))
if run.any():
    yy, xx = np.nonzero(run); print("    still x %d to %d, y %d to %d | triangles: %s | the parts' still: %s | touching another triangle class or none: %d of %d" % (x0 + xx.min(), x0 + xx.max(), y0 + yy.min(), y0 + yy.max(), byc(run), byk(run), (run & edge).sum(), run.sum()))
    print("    the same px on the flat colour still: Lum median %.1f, least %.1f, most %.1f; under 45 there too: %d of %d; 60 or more there: %d | lit Lum median %.1f" % (np.median(Lf[run]), Lf[run].min(), Lf[run].max(), (Lf[run] < 45).sum(), run.sum(), (Lf[run] >= 60).sum(), np.median(L[run])))
    mo = run & (TI >= 0)
    if mo.any(): print("    on the %d of them that lie on a skin triangle: the picture's texel mean (%3d, %3d, %3d) Lum %.1f | the points' colour mean (%3d, %3d, %3d) | multiplied (%3d, %3d, %3d) Lum %.1f" % (mo.sum(), *TXp[mo].mean(0), lum(TXp[mo].mean(0)), *VCs[mo].mean(0), *SEEN[mo].mean(0), lum(SEEN[mo].mean(0))))
dk = L < 45; print("   EVERY PX of the box with Lum under 45 on the lit still: %d (%s | the parts' still: %s); of them with flat Lum 60 or more: %d (%s); with flat Lum under 45: %d (%s)" % (dk.sum(), byc(dk), byk(dk), (dk & (Lf >= 60)).sum(), byc(dk & (Lf >= 60)), (dk & (Lf < 45)).sum(), byc(dk & (Lf < 45))))
