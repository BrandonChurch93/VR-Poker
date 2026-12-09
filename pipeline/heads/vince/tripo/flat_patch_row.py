#!/usr/bin/env python3
"""flat_patch_row.py <work of lip_crest_lit.sh on the pair> <folder with the lit stills to read> <folder with tri_paint's stills> <the copy of F2's laughing face, png> <out json>

Flat patches on the upper lip at the laugh's still (lead's B3298 (3): px whose shade steps by more than 8 levels across
one triangle's edge, with the copy's count beside it; a reader on m175 saw "flat straight-sided patches" on the lip's
front). Read on three stills of one tier from the seat's eye at 13.3 degrees upright, 1280 by 720: the lit still, the
paint of lip_crest_lit.sh (which px are the head's skin before the line) and the paint of tri_paint.py (every triangle
of the upper lip one flat colour of six, no two that share an edge alike).

(1) ACROSS A TRIANGLE'S EDGE: the upper lip's px are the px that are skin before the line in the first paint and
coloured in the second. A px counts when one of its four neighbours is an upper lip's px of another triangle's colour
and their Lum (Rec. 709 luma of the lit still's 8 bit values) differ by more than stepOverLevels. The copy has no
triangles: its count by this rule is 0 by its nature and bounds nothing. The skin's own picture steps too (stubble,
pores), inside a triangle as across its edge, so the count alone cannot reach 0. THE BAR, this tool's own proposal and
the lead's to rule: of the pairs of neighbouring px of the upper lip that lie ACROSS a triangle's edge, the share that
step is no greater than the share that step of the pairs that lie INSIDE one triangle (a face made of flat facings
steps more at its edges than inside them; a face with one facing a point does not). Both shares and both counts are
printed.
(2) BETWEEN ANY TWO NEIGHBOURS, read alike on the pair and on the copy: in every column that holds px of the upper row
of teeth, the band of skin px directly over the teeth's top, tall bandShareOfTheRowsWidth of the upper row's width; a px
of the band counts when one of its four neighbours in the band differs from it by more than stepOverLevels. Written as
a count and as a share of the band's px (the copy's row is about half as wide as the still's). It carries NO BAR: the
copy is a painted picture whose grain steps at 0.39 of the band's px, more than any still of the page's (0.07 and 0.05
on trial s), so this count does not see the fault.
Writes "zero +changes" only when git status is empty.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U
K = {"stepOverLevels": 8, "bandShareOfTheRowsWidth": 0.2, "colourOver": 128}


def pairs(L, m, cls, same):
    """(pairs of 4-neighbours in m of one class / of two, those that step)"""
    n = k = 0
    for ax in (0, 1):
        a = [slice(None)] * 2; b = [slice(None)] * 2; a[ax] = slice(0, -1); b[ax] = slice(1, None); a = tuple(a); b = tuple(b)
        s = m[a] & m[b] & ((cls[a] == cls[b]) if same else (cls[a] != cls[b])); n += int(s.sum()); k += int((s & (np.abs(L[a] - L[b]) > K["stepOverLevels"])).sum())
    return n, k


def steps(L, m, other=None, same=False):
    """px of m with a 4-neighbour in m (of another class where `other` is given) whose Lum differs by more than the step."""
    hit = np.zeros(m.shape, bool)
    for ax in (0, 1):
        a = [slice(None)] * 2; b = [slice(None)] * 2; a[ax] = slice(0, -1); b[ax] = slice(1, None); a = tuple(a); b = tuple(b)
        s = m[a] & m[b] & (np.abs(L[a] - L[b]) > K["stepOverLevels"])
        if other is not None: s &= (other[a] == other[b]) if same else (other[a] != other[b])
        hit[a] |= s; hit[b] |= s
    return hit


def band(row, skin):
    cols = np.nonzero(row.any(0))[0]; width = int(cols.max() - cols.min() + 1); H = max(int(round(K["bandShareOfTheRowsWidth"] * width)), 3); m = np.zeros(row.shape, bool)
    for x in cols:
        t = int(np.nonzero(row[:, x])[0].min()); m[max(t - H, 0):t, x] = True
    return m & skin, width, H


def pair(work, lit, tri, tier):
    c = U.K["cut"]; cut = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]
    P = cut("%s/paint/vince_%s_cam_laugh.png" % (work, tier)); r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    skin = (abs(r - U.K["paintSkin"][0]) <= 6) & (abs(g - U.K["paintSkin"][1]) <= 6) & (abs(b - U.K["paintSkin"][2]) <= 6) & ~(tint | mag | red | green | yel | white)
    L = U.lum(cut("%s/vince_%s_cam_laugh.png" % (lit, tier)).astype(float)); Tp = cut("%s/vince_%s_cam_laugh.png" % (tri, tier)) > K["colourOver"]; cls = Tp[..., 0] * 4 + Tp[..., 1] * 2 + Tp[..., 2]
    lip = skin & (cls > 0) & (cls < 7); hit = steps(L, lip, cls); ins = steps(L, lip, cls, True); ys, xs = np.nonzero(lip); bm, width, H = band(red, skin); hb = steps(L, bm)
    hy, hx = np.nonzero(hit); na, ka = pairs(L, lip, cls, False); ni, ki = pairs(L, lip, cls, True)
    return {"theUpperLipsPx": int(lip.sum()), "theUpperLipsBoxPx": [int(xs.min()) + c[0], int(ys.min()) + c[1], int(xs.max()) + c[0] + 1, int(ys.max()) + c[1] + 1] if len(xs) else None,
            "pxThatStepAcrossATrianglesEdge": int(hit.sum()), "pxThatStepInsideOneTriangle": int(ins.sum()),
            "pairsAcrossATrianglesEdge": na, "ofThemThatStep": ka, "shareAcross": round(ka / max(na, 1), 4), "pairsInsideOneTriangle": ni, "ofThoseThatStep": ki, "shareInside": round(ki / max(ni, 1), 4), "theirBoxPx": [int(hx.min()) + c[0], int(hy.min()) + c[1], int(hx.max()) + c[0] + 1, int(hy.max()) + c[1] + 1] if len(hx) else None,
            "theBandOverTheUpperRow": {"theUpperRowsWidthPx": width, "bandTallPx": H, "bandPx": int(bm.sum()), "pxThatStepToANeighbour": int(hb.sum()), "share": round(float(hb.sum()) / max(int(bm.sum()), 1), 4)}}


def copy(png):
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = U.K["copyUpperRowBox"]; r, b = A[..., 0], A[..., 2]
    teeth = (r - b < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); row = np.zeros(teeth.shape, bool); row[y0:y1, x0:x1] = teeth[y0:y1, x0:x1]
    bm, width, H = band(row, ~teeth); hb = steps(U.lum(A), bm)
    return {"pxThatStepAcrossATrianglesEdge": 0, "theBandOverTheUpperRow": {"theUpperRowsWidthPx": width, "bandTallPx": H, "bandPx": int(bm.sum()), "pxThatStepToANeighbour": int(hb.sum()), "share": round(float(hb.sum()) / max(int(bm.sum()), 1), 4)}}


if __name__ == "__main__":
    work, lit, tri, png, outp = sys.argv[1:6]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K,
           "theCopy": copy(png), "tiers": {}}; bad = []
    for t in ("film", "rough"):
        R = pair(work, lit, tri, t); rec["tiers"][t] = R; print("flat_patch_row", t, json.dumps(R))
        if R["shareAcross"] > R["shareInside"]: bad.append("%s: %.4f of the upper lip's pairs of px across a triangle's edge step by more than %d levels (%d px) against %.4f inside one triangle" % (t, R["shareAcross"], K["stepOverLevels"], R["pxThatStepAcrossATrianglesEdge"], R["shareInside"]))
    print("flat_patch_row the copy", json.dumps(rec["theCopy"]))
    off = os.path.exists(os.path.join(lit, "noshadow.json"))
    if off: rec["theLampsShadowsInTheLitStills"] = json.load(open(os.path.join(lit, "noshadow.json"))); rec["says"] = "the lit stills were drawn with the lamps' shadows off (laugh_noshadow.sh): a print beside the row with the shadows on, and no pair is met by it"
    rec["bar"] = "shareAcross no greater than shareInside, each tier's own"; rec["met"] = (not bad) and not off; rec["notMet"] = bad; json.dump(rec, open(outp, "w"), indent=1)
    print("flat_patch_row: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)))
