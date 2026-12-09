#!/usr/bin/env python3
"""scratch print (lead's B4776): the lower lip's colour by row across its inner edge at the laugh's still, by parts.
   python3 -B scratch/lip_inner_edge_print.py <work of lip_crest_lit.sh on the pair: lit/ and paint/> <folder of the stills with the light's mouth box off> <folder of the stills in flat colour> <the copy of F2's laughing face, png> <pair folder> [<folder of the stills with the men's skin grade off>]     (run from pipeline/heads/vince/tripo)
Nothing is drawn and nothing is written. The stills are the seat's eye, 13.3 degrees upright, 1280 by 720: lit as the
first mouth's drawer lays it, the same with the light's mouth box off, and with every material of the head giving its
flat colour (laugh_cut.mjs). The parts are my own paint's (lip_crest_paint.py): the lip's skin grey, the skin the file
names behind the lips blue, the lower row green, the gum magenta, the tongue yellow, the upper row red.
The rule, the same on the stills and on the copy: the opening is read as lower_lip_row.py reads it (on a still: the
mouth's own parts and the blue skin behind the lips, the one piece that holds the upper row; on the copy: teeth and
dark inside opening_row.py's copyMouthBox); in a column, row 0 is the first row under the opening's lowest px, rows
under 0 are in the opening, rows over 0 go down the lip. Printed for each tier and for the copy: at five places across
the opening's width (5 columns each, laid row 0 to row 0), and over every column of the middle six tenths of the
width, the rows -4 to +11: the part (the most px of the row), the lit colour, the colour with the mouth box off, the
flat colour, and the red's share (red less green, over red) lit and flat. Then the files' own: the vertex colour and
the picture's colour at the points of the lower lip's fold line and of the skin behind it.
With the sixth folder (lead's B4831 (4)): for each tier that has a still in it (laugh_cut.mjs --mengrade off: the page
opened with its own word mengrade=0), one more column, "men's grade off", in every table, and the px of the cut that
differ by more than 8 between lit and it, by part. The mouth box off and the flat colour stay drawn with the grade on."""
import json, os, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, ".")
import upper_lip_row as U, opening_row as O, lower_lip_row as LL
work, nobox, flat, copyp, pair = sys.argv[1:6]; gradeoff = sys.argv[6] if len(sys.argv) > 6 else None; ROWS = range(-4, 12); c = U.K["cut"]; blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
NAMES = ["lip's skin", "skin behind the lips", "lower row", "gum", "tongue", "upper row", "other or blend"]
def parts(P):
    r, g, b = P[..., 0], P[..., 1], P[..., 2]; tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6)
    op = red | green | mag | yel | white | tint; full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for y0, y1 in zip(ys[:-1], ys[1:]):
            if y1 - y0 > 1 and not skin[y0 + 1:y1, x].any(): full[y0 + 1:y1, x] = True
    kind = np.full(r.shape, 6); kind[skin] = 0; kind[tint] = 1; kind[green] = 2; kind[mag] = 3; kind[yel] = 4; kind[red] = 5; return LL.piece(full, red), kind
rgb = lambda v: "(%3d, %3d, %3d)" % tuple(int(round(x)) for x in v); share = lambda v: (v[0] - v[1]) / max(v[0], 1.0)
def table(name, op, pics, kind, xs):
    out = {k: [] for k in ROWS}
    for x in xs:
        ys = np.nonzero(op[:, x])[0]
        if not len(ys): continue
        for k in ROWS:
            y = ys.max() + 1 + k
            if 0 <= y < op.shape[0]: out[k].append((x, y))
    print("  %s (%d columns):" % (name, len(set(x for v in out.values() for x, _ in v)))); print("    row | part (px of the row) | " + " | ".join("%-15s" % n for n in pics) + " | red's share " + ", ".join(pics))
    for k in ROWS:
        px = out[k]
        if not px: continue
        xx = np.array([p[0] for p in px]); yy = np.array([p[1] for p in px]); cols = {n: np.median(A[yy, xx], 0) for n, A in pics.items()}
        if kind is not None: cnt = np.bincount(kind[yy, xx], minlength=7); what = "%-20s %3d of %3d" % (NAMES[int(cnt.argmax())], cnt.max(), len(px))
        else: what = "%-28s" % ("in the opening" if k < 0 else "under the opening")
        print("    %+3d | %s | %s | %s" % (k, what, " | ".join(rgb(v) for v in cols.values()), ", ".join("%.2f" % share(v) for v in cols.values())))
def places(op):
    cols = np.nonzero(op.any(0))[0]; w = len(cols); return cols, w, [(s, int(cols[0] + round(s * (w - 1)))) for s in (0.2, 0.35, 0.5, 0.65, 0.8)]
print("the pair read: %s: film blob %s, rough blob %s" % (pair, blob(pair + "/vince-head.film.glb"), blob(pair + "/vince-head.rough.glb")))
for tier in ("film", "rough"):
    P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; op, kind = parts(P)
    pics = {n: np.asarray(Image.open("%s/vince_%s_cam_laugh.png" % (f, tier)).convert("RGB")).astype(float)[c[1]:c[3], c[0]:c[2]] for n, f in (("lit", work + "/lit"), ("mouth box off", nobox), ("flat colour", flat), ("men's grade off", gradeoff)) if f and os.path.exists("%s/vince_%s_cam_laugh.png" % (f, tier))}
    cols, w, pl = places(op); d = np.abs(pics["lit"] - pics["mouth box off"]).max(2)
    print("%s: the opening %d columns wide (still x %d to %d); px of the still's cut that differ by more than 8 between lit and the mouth box off: %d, of them on the lip's skin %d, on the skin behind the lips %d" % (tier, w, c[0] + cols[0], c[0] + cols[-1], int((d > 8).sum()), int(((d > 8) & (kind == 0)).sum()), int(((d > 8) & (kind == 1)).sum())))
    if "men's grade off" in pics:
        g = np.abs(pics["lit"] - pics["men's grade off"]).max(2) > 8; print("  px of the still's cut that differ by more than 8 between lit and the men's grade off: %d; by part: %s" % (int(g.sum()), "; ".join("%s %d of %d" % (NAMES[i], int((g & (kind == i)).sum()), int((kind == i).sum())) for i in range(7))))
    for s, x in pl: table("at %.2f of the width, still x %d to %d" % (s, c[0] + x - 2, c[0] + x + 2), op, pics, kind, range(x - 2, x + 3))
    mid = [x for x in cols if cols[0] + 0.2 * (w - 1) <= x <= cols[0] + 0.8 * (w - 1)]; table("every column of the middle six tenths of the width", op, pics, kind, mid)
    # the blue skin's height in sight over the lip's skin, by column
    h = []
    for x in mid:
        ys = np.nonzero(op[:, x])[0]; y = ys.max(); n = 0
        while y - n >= 0 and kind[y - n, x] == 1: n += 1
        h.append(n)
    h = np.array(h); print("  the skin behind the lips in sight right over the lip's skin, in those columns: in %d of %d columns, its height there %.1f px at the middle, %d at the most" % ((h > 0).sum(), len(h), np.median(h[h > 0]) if (h > 0).any() else 0, h.max()))
A = np.asarray(Image.open(copyp).convert("RGB")).astype(float); x0, y0, x1, y1 = O.K["copyMouthBox"]; r, b = A[..., 0], A[..., 2]
teeth = (r - b < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); op = np.zeros(teeth.shape, bool); op[y0:y1, x0:x1] = (teeth | (U.lum(A) < O.K["copyDarkUnderLum"]))[y0:y1, x0:x1]
u0, v0, u1, v1 = U.K["copyUpperRowBox"]; row = np.zeros(teeth.shape, bool); row[v0:v1, u0:u1] = teeth[v0:v1, u0:u1]; op = LL.piece(op, row); cols, w, pl = places(op)
print("the copy (%s, %d by %d, sha256 %s): the opening %d columns wide (x %d to %d); seen from the front, the stills from the seat" % (os.path.basename(copyp), A.shape[1], A.shape[0], subprocess.check_output(["sha256sum", copyp], text=True).split()[0][:16], w, cols[0], cols[-1]))
for s, x in pl: table("at %.2f of the width, x %d to %d" % (s, x - 2, x + 2), op, {"the copy": A}, None, range(x - 2, x + 3))
table("every column of the middle six tenths of the width", op, {"the copy": A}, None, [x for x in cols if cols[0] + 0.2 * (w - 1) <= x <= cols[0] + 0.8 * (w - 1)])
# the files' own colours at the fold
import lip_teeth_row as LT, at_still as AS, mouth_read as mr, io
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); pt = AS.parts(g); m = mr.load(f); raw = open(f, "rb").read(); import struct
    jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); node = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][node["mesh"]]["primitives"][0]; at = pr["attributes"]
    col = np.asarray(m["acc"](at["COLOR_0"])).astype(float) if "COLOR_0" in at else None; uv = np.asarray(m["acc"](at["TEXCOORD_0"])).astype(float); mat = G["materials"][pr["material"]]; tex = G["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]; img = G["images"][tex["source"]]; bv = G["bufferViews"][img["bufferView"]]
    bin0 = 20 + jl + 8; T = np.asarray(Image.open(io.BytesIO(raw[bin0 + bv.get("byteOffset", 0):bin0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float); th, tw = T.shape[:2]
    if col is not None and col.max() <= 1.0 and G["accessors"][at["COLOR_0"]]["componentType"] == 5126: col = col * 255
    texel = lambda i: T[np.clip((uv[i, 1] * th).astype(int), 0, th - 1), np.clip((uv[i, 0] * tw).astype(int), 0, tw - 1)]
    lo = pt["loLine"]; sb = pt["sb"] & ~pt["line"]; st = np.linalg.norm(g["T"]["jawOpen"], axis=1); low = st >= 0.5 * st.max(); front = (g["part"] == 0) & ~pt["sb"] & low
    for nm, sel in (("the lower lip's fold line's points", lo), ("the points of the skin behind the lips of the lower lip, off the line", sb & low), ("the lower lip's showing skin's points (jawOpen moves them by half its greatest step or more)", front)):
        idx = np.nonzero(sel)[0]
        if not len(idx): print("%s: %s: none" % (tier, nm)); continue
        print("%s: %s (%d): the picture's colour there at the middle %s; the vertex colour %s; the two multiplied %s" % (tier, nm, len(idx), rgb(np.median(texel(idx), 0)), rgb(np.median(col[idx, :3], 0)) if col is not None else "none in the file", rgb(np.median(texel(idx) * (col[idx, :3] / 255 if col is not None else 1), 0))))
    print("%s: the picture %d by %d; base colour factor %s" % (tier, tw, th, mat["pbrMetallicRoughness"].get("baseColorFactor")))
