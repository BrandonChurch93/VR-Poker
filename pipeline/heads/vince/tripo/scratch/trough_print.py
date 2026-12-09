#!/usr/bin/env python3
"""trough_print.py <folder with the pair> [<shares, 0.25,0.5,0.75>]

A print, no picture, nothing written, no head file made (lead's B4738 (5)): the sculpted trough under each lower lid
over the cheekbone's ridge, as the two files hold it at rest, and what a shallower trough would take: the points, the
greatest move in mm, and what it does to the lids' rows.

THE FORM: the showing skin (part 0, triangles that face the front) is read down columns of x (every 1 mm from 12 mm to
the nose's side of the eye's middle to 20 mm to the ear's side: nearer the nose the column's lower end is the nose's
own side and no cheek; the eye's middle is the eyeball's node) from the lower
lid to 50 mm under the eye's middle, every 0.5 mm: z of the foremost skin there, mm, in the file's own space and units.
In each column THE CHORD is the upper hull of that profile from the lid's bag (the foremost z between 4 and 20 mm
under the eye's middle) to the cheek (the foremost z between 34 and 50 mm under): the straight line over the dip.
DEPTH = the chord less the skin, mm. The trough is where the depth stands over 0.5 mm.
WHAT THE LIGHT NAMED (STATED by the light, lead's B4738 (5)): rest y -22.5 to -12.2 mm (under the lower lid) and
-36.8 to -29.0 mm (the cheekbone's ridge). For each band: how far the form looks down or up there (degrees over level,
from the profile's slope down the column; under 0 looks down), as it stands and with the trough made shallower.
A SHALLOWER TROUGH, for the print alone: every skin point in the trough is moved forward (z alone) by the share times
its own depth, the share eased to nothing over the outer 4 mm of the columns at both sides. Shares as given. For each:
points moved (over 0.01 mm), triangles that hold one, the greatest and the median move; the looks of the two bands.
THE LIDS' ROWS: the move changes rest places alone, so every shape's rows keep their bytes; printed is which shapes
hold a row (over 0.01 mm) at a moved point, with how many such points and the longest row there; how many moved points
are the lids' own (eyeBlink's row over 1 mm) and the greatest move among them; and the least gap from a moved point to
the eyeball's middle less the same before the move (a move forward takes skin away from the eyeball, never into it).
THE PICTURE OF NORMALS: down the eye's own column, the texel of the normals' picture under the skin (red, green; 128 is
level) and the stored normal's look up, so that a tilt that stands in the picture and not in the form is seen: such a
tilt would stay under any move of points.
"""
import io, json, os, struct, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT
pair = sys.argv[1]; SHARES = [float(v) for v in (sys.argv[2] if len(sys.argv) > 2 else "0.25,0.5,0.75").split(",")]
BANDS = (("under the lower lid, y -22.5 to -12.2", -22.5, -12.2), ("the cheekbone's ridge, y -36.8 to -29.0", -36.8, -29.0))
YS = np.arange(-4.0, -50.01, -0.5); DS = np.arange(-12, 20.01, 1.0)
def more(f):
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; mesh = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]; pr = mesh["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; assert ac["componentType"] == 5126 and not bv.get("byteStride")
        return np.frombuffer(raw, "<f4", ac["count"] * w, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, w).astype(float)
    t = G["materials"][pr["material"]].get("normalTexture"); pic = None
    if t: im = G["images"][G["textures"][t["index"]]["source"]]; bv = G["bufferViews"][im["bufferView"]]; o = b0 + bv.get("byteOffset", 0); pic = np.asarray(Image.open(io.BytesIO(raw[o:o + bv["byteLength"]])).convert("RGB")).astype(float)
    eyes = {n["name"]: np.array(n["translation"]) * 1000 for n in G["nodes"] if n.get("name", "").startswith("eyeball_")}
    return acc(pr["attributes"]["NORMAL"]), acc(pr["attributes"]["TEXCOORD_0"]), pic, eyes
def hull(y, z):
    """The upper hull of the profile (y falling), as z at every y."""
    keep = []
    for i in range(len(y)):
        while len(keep) >= 2:
            a, b = keep[-2], keep[-1]
            if (z[b] - z[a]) * (y[i] - y[a]) - (z[i] - z[a]) * (y[b] - y[a]) >= 0: keep.pop()
            else: break
        keep.append(i)
    return np.interp(-y, -y[keep], z[keep])
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); N, UV, pic, eyes = more(f); P, part, tri, T = g["P"] * 1000, g["part"], g["tri"], g["T"]
    print("== %s == %d points; the file's own space, mm; the eyeballs' middles: %s" % (tier, len(P), "; ".join("%s %.1f, %.1f, %.1f" % (k, *v) for k, v in sorted(eyes.items()))))
    ti = np.nonzero((part[tri] == 0).all(1))[0]; A, B, C = P[tri[ti, 0]], P[tri[ti, 1]], P[tri[ti, 2]]; fr = np.cross(B - A, C - A)[:, 2] > 0; ti, A, B, C = ti[fr], A[fr], B[fr], C[fr]
    den = (B[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 1] - C[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1); lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    def column(x):
        """z of the foremost skin down the column at x, the triangle there and its weights."""
        c = np.nonzero(ok & (lo[:, 0] <= x) & (hi[:, 0] >= x) & (hi[:, 1] >= YS.min()) & (lo[:, 1] <= YS.max()))[0]; z = np.full(len(YS), np.nan); at = np.full(len(YS), -1); wt = np.zeros((len(YS), 3))
        for j, y in enumerate(YS):
            la = ((B[c, 1] - C[c, 1]) * (x - C[c, 0]) + (C[c, 0] - B[c, 0]) * (y - C[c, 1])) / den[c]; lb = ((C[c, 1] - A[c, 1]) * (x - C[c, 0]) + (A[c, 0] - C[c, 0]) * (y - C[c, 1])) / den[c]; lc = 1 - la - lb; m = (la >= 0) & (lb >= 0) & (lc >= 0)
            if m.any(): zz = la[m] * A[c[m], 2] + lb[m] * B[c[m], 2] + lc[m] * C[c[m], 2]; k = int(np.argmax(zz)); z[j] = zz[k]; at[j] = ti[c[m][k]]; wt[j] = (la[m][k], lb[m][k], lc[m][k])
        return z, at, wt
    def chord(z, ex_z):
        """The chord over the dip of one column; nan where the column holds no skin in front of the eyeball's middle."""
        good = ~np.isnan(z) & (z > ex_z); up = good & (YS <= -4) & (YS >= -20); dn = good & (YS <= -34) & (YS >= -50)
        if not up.any() or not dn.any(): return np.full(len(YS), np.nan), None
        a = np.nonzero(up)[0][np.argmax(z[up])]; b = np.nonzero(dn)[0][np.argmax(z[dn])]; s = np.arange(a, b + 1); s = s[good[s]]; out = np.full(len(YS), np.nan); out[s] = hull(YS[s], z[s]); return out, (a, b)
    look = lambda z, m: np.degrees(np.arctan(np.gradient(z, YS)))[m] * -1  # under 0 looks down: z falls as y falls
    for name, e in sorted(eyes.items()):
        side = 1 if e[0] > 0 else -1; DX = DS * side; xs = e[0] + DX; cols = [column(x) for x in xs]; Z = np.array([c[0] for c in cols]); CH = np.array([chord(z, e[2])[0] for z in Z]); D = CH - Z; ease = np.clip(np.minimum(DS - DS.min(), DS.max() - DS) / 4.0, 0, 1)
        deep = np.nanmax(D); iy, ix = np.unravel_index(np.nanargmax(D.T), D.T.shape); wide = (np.nan_to_num(D) > 0.5)
        print("-- %s (his %s eye), middle x %.1f y %.1f --" % (name, "left" if side > 0 else "right", e[0], e[1]))
        print("   the trough (depth over 0.5 mm under the chord): %d of %d columns hold it; it spans x %.1f to %.1f, y %.1f to %.1f (rest y, the file's mm); about %.0f square mm seen from the front; deepest %.2f mm at x %.1f y %.1f" % (wide.any(1).sum(), len(xs), xs[wide.any(1)].min(), xs[wide.any(1)].max(), YS[wide.any(0)].min(), YS[wide.any(0)].max(), wide.sum() * 0.5, deep, xs[ix], YS[iy]))
        print("   depth by column, mm (mm from the eye's middle, under 0 to the nose's side: deepest depth at its y; the lid's bag z at its y; the cheek's z at its y):")
        for k in range(0, len(xs), 4):
            z = Z[k]; ab = chord(z, e[2])[1]
            if ab is None: print("      %+5.1f: no chord" % DS[k]); continue
            j = int(np.nanargmax(D[k])); print("      %+5.1f: %.2f at y %.1f; bag %.1f at y %.1f; cheek %.1f at y %.1f" % (DS[k], D[k][j], YS[j], z[ab[0]], YS[ab[0]], z[ab[1]], YS[ab[1]]))
        # the points in the trough: each one's own depth under its own column's chord
        cand = np.nonzero((part == 0) & (P[:, 0] >= xs.min()) & (P[:, 0] <= xs.max()) & (P[:, 1] <= -4) & (P[:, 1] >= -50) & (P[:, 2] > e[2]))[0]; frontp = np.zeros(len(P), bool); frontp[np.unique(tri[ti])] = True; cand = cand[frontp[cand]]
        dep = np.zeros(len(P)); wgt = np.zeros(len(P))
        for p in cand:
            z, _, _ = column(P[p, 0]); ch, ab = chord(z, e[2])
            if ab is None: continue
            j = (P[p, 1] - YS[0]) / -0.5
            if j < ab[0] or j > ab[1]: continue
            c_at = np.interp(j, np.arange(len(YS))[~np.isnan(ch)], ch[~np.isnan(ch)]); z_at = np.interp(j, np.arange(len(YS))[~np.isnan(z)], z[~np.isnan(z)])
            if abs(z_at - P[p, 2]) > 0.5: continue  # the point is not the foremost skin of its column
            dep[p] = max(c_at - P[p, 2], 0); wgt[p] = np.clip(min(P[p, 0] - xs.min(), xs.max() - P[p, 0]) / 4.0, 0, 1)
        blink = np.linalg.norm(T["eyeBlink" + ("Left" if side > 0 else "Right")], axis=1) * 1000
        for sh in SHARES:
            mv = sh * dep * wgt; m = mv > 0.01; Z2 = Z + sh * np.nan_to_num(D) * ease[:, None]
            row = "   share %.2f: points moved %d, triangles that hold one %d; greatest move %.2f mm, median %.2f mm; at x %.1f y %.1f" % (sh, m.sum(), m[tri].any(1).sum(), mv.max(), np.median(mv[m]) if m.any() else 0, P[np.argmax(mv), 0], P[np.argmax(mv), 1]); print(row)
            for bn, y0, y1 in BANDS:
                bm = (YS >= y0) & (YS <= y1); a = np.concatenate([look(Z[k], bm) for k in range(4, len(xs) - 4) if not np.isnan(Z[k][bm]).any()]); b = np.concatenate([look(Z2[k], bm) for k in range(4, len(xs) - 4) if not np.isnan(Z[k][bm]).any()])
                print("      %s: the form's look over level, degrees, median and the lowest: as it stands %.1f and %.1f; shallower %.1f and %.1f" % (bn, np.median(a), a.min(), np.median(b), b.min()))
            lids = m & (blink > 1.0); gap0 = np.linalg.norm(P[m] - e, axis=1); P2 = P[m].copy(); P2[:, 2] += mv[m]; gap1 = np.linalg.norm(P2 - e, axis=1)
            print("      the lids' own points among them (eyeBlink's row over 1 mm): %d, greatest move %.2f mm; points with any row of eyeBlink over 0.01 mm: %d, greatest move %.2f mm; least distance of a moved point from the eyeball's middle: %.2f mm before, %.2f after" % (lids.sum(), mv[lids].max() if lids.any() else 0, (m & (blink > 0.01)).sum(), mv[m & (blink > 0.01)].max() if (m & (blink > 0.01)).any() else 0, gap0.min(), gap1.min()))
            hi_ = m & (P[:, 1] > -14); print("      the highest moved point stands at y %.1f; moved points over y -14 (the lid's bag and the lid): %d, greatest move %.2f mm" % (P[m, 1].max() if m.any() else 0, hi_.sum(), mv[hi_].max() if hi_.any() else 0))
            if sh == SHARES[-1]:
                rows = sorted([(int((m & (np.linalg.norm(d, axis=1) * 1000 > 0.01)).sum()), nm, float((np.linalg.norm(d, axis=1) * 1000)[m].max())) for nm, d in T.items()], reverse=True)
                print("      shapes with a row at a moved point (shape: such points, longest row there mm), %d of %d shapes: %s" % (sum(1 for r in rows if r[0]), len(rows), "; ".join("%s: %d, %.2f" % (nm, n, l) for n, nm, l in rows if n)))
        k = int(np.argmin(np.abs(DS))); z, at, wt = cols[k]; js = [j for j in range(0, len(YS), 4) if at[j] >= 0 and z[j] > e[2]]; unit = lambda v: v / max(np.linalg.norm(v), 1e-12)
        print("   down the eye's own column, every 2 mm, y %.0f to %.0f: z mm: %s" % (YS[js[0]], YS[js[-1]], " ".join("%.1f" % z[j] for j in js)))
        print("      the stored normal's look over level, degrees: %s" % " ".join("%.0f" % np.degrees(np.arcsin(np.clip(unit(wt[j] @ N[tri[at[j]]])[1], -1, 1))) for j in js))
        if pic is not None:
            hh, ww = pic.shape[:2]; tx = [wt[j] @ UV[tri[at[j]]] for j in js]; print("      the normals' picture there (red,green of the texel; %d by %d): %s" % (ww, hh, " ".join("%.0f,%.0f" % tuple(pic[min(int(v * hh), hh - 1), min(int(u * ww), ww - 1)][:2]) for u, v in tx)))
