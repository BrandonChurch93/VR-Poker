# B8017 4 (c): THE PICTURE'S MIPS AND THE UNDER, BY FILE. Rule and F437 in B8017_4_C_0_...md, pushed BEFORE this is run.
# It starts nothing, makes no head, writes only its json. Two halves:
# (1) ON THE PX: b7984.knee.py's own lines down to its "SUMT" line (the loader of the kept rough stills at rest, the pick of the
#     under's px: Z's red under 0.75 of the twin's, the largest patch): the patch's px, its box, and its two spreads (the square
#     roots of the two eigenvalues of the px places' covariance); the px 3 px in.
# (2) ON THE TEXELS: the face's colour picture of the page's rough head (read by git show at REV, no file made) and of scratch Z
#     (ZGLB): the under's marked texels (the pictures differ, red most): their count, box and two spreads. Then the picture's own
#     smaller copies 1 to 4: means of 2 by 2 texels in LINEAR light (as a card makes them for a picture read as sRGB), and on each
#     copy's texels the mask (lights.ts l.1452 to l.1465, the keep 0) and the graded sum Z over the twin: where a copy's texel lies
#     WHOLE in the marked patch, and where it STRADDLES the patch's edge (some marked, some not), by the share marked.
# The texels a px spans = the texels' spread over the px's spread, the long with the long and the short with the short (which way
# lies which on the skin is NOT READ: so two bounds, not a map).
import os, sys, subprocess, json as _j2, struct as _st
here = os.path.dirname(os.path.abspath(__file__)); k5 = open(os.path.join(here, "b7984.knee.py")).read().split("\n")
a0_ = next(i for i, l in enumerate(k5) if l.startswith("import os, sys")); a1_ = next(i for i, l in enumerate(k5) if l.startswith("SUMT"))
exec("\n".join(k5[a0_:a1_]))
def spreads(mask2d):
    ys, xs = np.nonzero(mask2d); c = np.cov(np.stack([xs, ys]).astype(float)); e = np.sort(np.linalg.eigvalsh(c))[::-1]
    return [int(mask2d.sum()), [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())], [round(float(np.sqrt(e[0])), 2), round(float(np.sqrt(max(e[1], 0))), 2)]]
ratio = pz[:, :, 0] / np.maximum(pt[:, :, 0], 1e-9); pk = okp & (ratio < 0.75) & unb
n_, lab, st, cen = cv2.connectedComponentsWithStats(pk.astype(np.uint8), connectivity=8); big = (lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))))
inn = cv2.distanceTransform(big.astype(np.uint8), cv2.DIST_L2, 3) >= 3; sp_px = spreads(big)
def pic(d):
    n = _st.unpack("<I", d[12:16])[0]; j = _j2.loads(d[20:20 + n]); o = 20 + n; m = _st.unpack("<I", d[o:o + 4])[0]; b = d[o + 8:o + 8 + m]
    for mt in j["materials"]:
        t = mt.get("pbrMetallicRoughness", {}).get("baseColorTexture")
        if t is not None and "clay_face" in mt.get("name", ""): ii = j["textures"][t["index"]]["source"]
    v = j["bufferViews"][j["images"][ii]["bufferView"]]; raw = b[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
    return cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float64)
T8 = pic(subprocess.check_output(["git", "-C", arg["REPO"], "show", arg["REV"] + ":public/assets/men/donnie-head.rough.glb"])); Z8 = pic(open(arg["ZGLB"], "rb").read())
slin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
G_ = np.array([1.92, 2.48, 2.28]); Wl_ = np.array([0.2126, 0.7152, 0.0722])
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mask(c): return ss(0.14, 0.26, c @ Wl_) * ss(0.03, 0.09, c[..., 0] - c[..., 2])
d = np.abs(Z8 - T8); und = (d.max(2) > 0) & (d.argmax(2) == 0); sp_tx = spreads(und); tl, zl, fr = slin(T8), slin(Z8), und.astype(float)
f4 = lambda v: [round(float(t), 4) for t in np.asarray(v).ravel()]
out = {"what": "B8017 4 (c): the picture's own smaller copies and the under: the mask and the graded sum by copy; the texels a px spans as two bounds",
       "ON THE PX, the under's patch at rest: px, box (x from, to; y from, to), the two spreads; the px 3 px in": sp_px + [int(inn.sum())],
       "ON THE TEXELS, the under's marked texels: count, box, the two spreads": sp_tx,
       "texels a px spans: by area (root of texels over px); long with long; short with short": [round(float(np.sqrt(sp_tx[0] / sp_px[0])), 2), round(sp_tx[2][0] / sp_px[2][0], 2), round(sp_tx[2][1] / sp_px[2][1], 2)]}
print(_j2.dumps(out))
for L in range(0, 5):
    if L > 0:
        h = tl.shape[0] // 2; tl = tl.reshape(h, 2, h, 2, 3).mean((1, 3)); zl = zl.reshape(h, 2, h, 2, 3).mean((1, 3)); fr = fr.reshape(h, 2, h, 2).mean((1, 3))
    o = {}
    for tag, sel in (("WHOLE in the patch", fr >= 0.9999), ("STRADDLING, half or more marked", (fr >= 0.5) & (fr < 0.9999)), ("STRADDLING, under half marked", (fr > 0) & (fr < 0.5))):
        if not sel.any(): o[tag] = {"texels of this copy": 0}; continue
        t_, z_ = tl[sel], zl[sel]; mt_, mz_ = mask(t_), mask(z_); r = (z_ * (1 + (G_ - 1) * mz_[:, None])) / np.maximum(t_ * (1 + (G_ - 1) * mt_[:, None]), 1e-9)
        o[tag] = {"texels of this copy": int(sel.sum()), "the mask on Z (10th, median, 90th)": f4(np.percentile(mz_, [10, 50, 90])), "the mask on the twin, median": round(float(np.median(mt_)), 4), "graded, Z over the twin, median r, g, b": f4(np.median(r, 0))}
    out["copy %d (%d by %d)" % (L, tl.shape[0], tl.shape[0])] = o; print("copy", L, "|", _j2.dumps(o))
_j2.dump(out, open(sys.argv[2], "w"), indent=1)
