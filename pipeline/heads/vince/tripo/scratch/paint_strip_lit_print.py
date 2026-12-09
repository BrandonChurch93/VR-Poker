#!/usr/bin/env python3
"""paint_strip_lit_print.py <base pair folder> <folder with page_weights.mjs's laugh.film.json> <cam "fx,fy,fz,ax,ay,az,fov"> <the base's parts' still, png> <the base's lit still, png> <the trial's lit still, png> [<cut "x0,y0,x1,y1"> [<what the two stills are, one word or two>]]
                                                                                   (run from pipeline/heads/vince/tripo)
A print, nothing is drawn or written. The paint trial of paint_strip.py changes texels of film's skin picture alone, so
the base's points, triangles and parts' still hold for the trial's file too. Read on both lit stills (the men's skin
grade on, every switch of laugh_cut.mjs at its first value), FILM ALONE:
 1. rows -4 to +7 of the lower lip's edge over the middle six tenths of the opening's width, as lip_inner_edge_print.py
    reads them (row 0 is the first row under the opening's lowest px of the column; the row's median colour over every
    px of the row; the red's share is red less green, over red), and the strip's lit share: rows -2 and -1 less row +4
    (lead's B4872 (1): "the strip's share said beside the 0.14").
 2. the px that differ between the two lit stills, by row and by the triangle under the px.
 3. the first mouth's rule for bright red (R 150 or more, G and B 80 or less; his trace of the readers' finds, lead's
    B4935 (i)) on the cut of both stills: every piece of 15 px or more on the base, where it lies, its mean colour,
    what the parts' still names its px and which triangles of the file lie under them (the strip's: a lower fold
    line's point with a point of the lip's face; behind the lips: every point named behind the lips; the face's: the
    rest of the skin; none: tongue, gum, teeth, the hollow), and how many of its px still read bright red on the trial.
THE CUT: without the seventh word it is upper_lip_row.py's own, which every reader of the lip's rows here uses. Till
the lead's B4975 (1) that cut began at x 400 and the opening went on to the left of it (the corner at the picture's
left), so px a trial changed there fell outside that cut and outside every row; it begins at x 300 now. With the seventh word the same rule is read on that
cut instead, so those columns get rows too. With the eighth word the two stills are named by it in the print (the
tool reads any two stills of one frame the same way: the flat colour pair as well as the lit)."""
import hashlib, json, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT, upper_lip_row as U, lower_lip_row as LL
pair, dumps, CAM, paintp, basep, trialp = sys.argv[1:7]; cutw = [int(v) for v in sys.argv[7].split(",")] if len(sys.argv) > 7 else None; LAB = sys.argv[8] if len(sys.argv) > 8 else "lit"
commit = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(); dirty = subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip()
c = cutw or U.K["cut"]; x0, y0, x1, y1 = c; NAMES = ["lip's skin", "skin behind the lips", "lower row", "gum", "tongue", "upper row", "other or blend"]; TN = {-1: "none", 0: "the face's", 1: "the strip's", 2: "behind the lips"}
share = lambda v: (v[0] - v[1]) / max(v[0], 1.0); sh8 = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
def parts(P):  # lip_inner_edge_print.py's own reading of the parts' still
    r, g, b = P[..., 0], P[..., 1], P[..., 2]; tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6)
    op = red | green | mag | yel | white | tint; full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for ya, yb in zip(ys[:-1], ys[1:]):
            if yb - ya > 1 and not skin[ya + 1:yb, x].any(): full[ya + 1:yb, x] = True
    kind = np.full(r.shape, 6); kind[skin] = 0; kind[tint] = 1; kind[green] = 2; kind[mag] = 3; kind[yel] = 4; kind[red] = 5; return LL.piece(full, red), kind
def tri_under(q, nx, ny):
    """each px centre of the cut laid on the nearest triangle that holds it: the triangle's number, -1 where none"""
    Z = np.full((ny, nx), np.inf); TI = np.full((ny, nx), -1)
    for t in np.nonzero((q[:, :, 0].max(1) >= x0) & (q[:, :, 0].min(1) <= x1) & (q[:, :, 1].max(1) >= y0) & (q[:, :, 1].min(1) <= y1))[0]:
        a, b, cc = q[t]; den = (b[1] - cc[1]) * (a[0] - cc[0]) + (cc[0] - b[0]) * (a[1] - cc[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], cc[0]) - 0.5)), x0); xb = min(int(np.ceil(max(a[0], b[0], cc[0]) - 0.5)), x1 - 1); ya = max(int(np.floor(min(a[1], b[1], cc[1]) - 0.5)), y0); yb = min(int(np.ceil(max(a[1], b[1], cc[1]) - 0.5)), y1 - 1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - cc[1]) * (X - cc[0]) + (cc[0] - b[0]) * (Y - cc[1])) / den; w1 = ((cc[1] - a[1]) * (X - cc[0]) + (a[0] - cc[0]) * (Y - cc[1])) / den; w2 = 1 - w0 - w1
        z = w0 * a[2] + w1 * b[2] + w2 * cc[2]; sub = (slice(ya - y0, yb - y0 + 1), slice(xa - x0, xb - x0 + 1)); m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (z < Z[sub])
        if m.any(): Z[sub][m] = z[m]; TI[sub][m] = t
    return TI
print("paint_strip_lit_print.py at %s, %s, headMirrored false; FILM ALONE; the base's pair %s; the dumps %s; the eye %s; the parts' still %s (sha256 %s); the base's %s still %s (sha256 %s); the trial's %s still %s (sha256 %s); the cut x %d to %d, y %d to %d (%s)" % (
    commit, "zero +changes" if not dirty else "+changes", pair, dumps, CAM, paintp, sh8(paintp), LAB, basep, sh8(basep), LAB, trialp, sh8(trialp), x0, x1, y0, y1, "given by word: not the readers' own, which is x %d to %d, y %d to %d" % tuple(U.K["cut"][i] for i in (0, 2, 1, 3)) if cutw else "upper_lip_row.py's own"))
g = LT.load("%s/vince-head.film.glb" % pair); part, tri = g["part"], g["tri"]; pt = A.parts(g); spec = json.load(open("%s/laugh.film.json" % dumps)); p = A.proj(A.lay(g, spec["shapes"]), spec["world"], CAM); Tall = tri[(part[tri] == 0).all(1)]; q = p[Tall]
T = Tall[(q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]) < 0]; isl = pt["loLine"][pt["grp"][T]]; tcl = np.where(pt["sb"][T].all(1), 2, np.where(isl.any(1), 1, 0))
TI = tri_under(p[T], x1 - x0, y1 - y0); TC = np.where(TI >= 0, tcl[np.maximum(TI, 0)], -1)
rd = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(float); PA = rd(paintp).astype(int)[y0:y1, x0:x1]; op, kind = parts(PA); BW, TW = rd(basep), rd(trialp); B, Tr = BW[y0:y1, x0:x1], TW[y0:y1, x0:x1]
cols = np.nonzero(op.any(0))[0]; w = len(cols); xs = [int(x) for x in cols if cols[0] + 0.2 * (w - 1) <= x <= cols[0] + 0.8 * (w - 1)]; low = {int(x): int(np.nonzero(op[:, x])[0].max()) for x in cols}
rowpx = lambda k: (np.array(xs), np.array([low[x] + 1 + k for x in xs])); rowof = np.full(B.shape[:2], 99)
for x in cols: rowof[:, x] = np.arange(B.shape[0]) - (low[int(x)] + 1)
print("1. THE ROWS, " + LAB + ", the middle six tenths (%d columns, still x %d to %d; the opening %d columns, still x %d to %d):" % (len(xs), x0 + xs[0], x0 + xs[-1], w, x0 + cols[0], x0 + cols[-1]))
print("    row | the base: median colour, red's share | the trial: median colour, red's share | the head's skin alone (lip's skin or skin behind the lips by the parts' still): px, the base's share, the trial's | by triangle under the px"); R = {}
for k in range(-4, 8):
    xx, yy = rowpx(k); vb = np.median(B[yy, xx], 0); vt = np.median(Tr[yy, xx], 0); mine = np.isin(kind[yy, xx], [0, 1]); mb = np.median(B[yy, xx][mine], 0) if mine.any() else np.full(3, np.nan); mt = np.median(Tr[yy, xx][mine], 0) if mine.any() else np.full(3, np.nan); R[k] = (vb, vt, mb, mt); tc = TC[yy, xx]
    print("    %+3d | (%3d, %3d, %3d) %.3f | (%3d, %3d, %3d) %.3f | %3d px %.3f, %.3f | %s" % (k, *np.rint(vb), share(vb), *np.rint(vt), share(vt), mine.sum(), share(mb), share(mt), "; ".join("%s %d" % (TN[i], int((tc == i).sum())) for i in (1, 0, 2, -1) if (tc == i).any())))
for k in (-2, -1):
    print("   THE STRIP'S SHARE (" + LAB + "), row %+d less row +4: every px of the row: the base %.3f, the trial %.3f; the head's skin alone: the base %.3f, the trial %.3f" % (k, share(R[k][0]) - share(R[4][0]), share(R[k][1]) - share(R[4][1]), share(R[k][2]) - share(R[4][0]), share(R[k][3]) - share(R[4][1])))
d = np.abs(TW - BW).max(-1); dc = d[y0:y1, x0:x1]; oy, ox = np.nonzero(d)
big = dc > 8; ob = d > 8; ob[y0:y1, x0:x1] = False; oby, obx = np.nonzero(ob)
print("2. THE PX THAT DIFFER between the two " + LAB + " stills (%d by %d): %d, outside the cut (x %d-%d, y %d-%d) %d, the greatest %d; by more than 8: %d, of them outside the cut %d%s; in the cut by more than 8: on rows 0 on (the lip's face) %d, on rows -4 to -1 %d, over row -4 %d, outside the opening's columns %d; by row of the lower edge: %s; by the triangle under the px: %s; by what the parts' still names them: %s" % (
    d.shape[1], d.shape[0], len(oy), x0, x1, y0, y1, int(((oy < y0) | (oy >= y1) | (ox < x0) | (ox >= x1)).sum()), int(d.max()), int((d > 8).sum()), len(oby), (" (still x %d to %d, y %d to %d)" % (obx.min(), obx.max(), oby.min(), oby.max())) if len(oby) else "",
    int((big & (rowof >= 0) & (rowof < 99)).sum()), int((big & (rowof >= -4) & (rowof <= -1)).sum()), int((big & (rowof < -4)).sum()), int((big & (rowof == 99)).sum()), ", ".join("%+d: %d" % (k, int((big & (rowof == k)).sum())) for k in range(-40, 40) if (big & (rowof == k)).any()),
    ", ".join("%s %d" % (TN[i], int(((dc > 8) & (TC == i)).sum())) for i in (1, 0, 2, -1)), ", ".join("%s %d" % (NAMES[i], int(((dc > 8) & (kind == i)).sum())) for i in range(7) if ((dc > 8) & (kind == i)).any())))
br = lambda I: (I[..., 0] >= 150) & (I[..., 1] <= 80) & (I[..., 2] <= 80); bb, bt = br(B), br(Tr); lab, n = ndimage.label(bb, structure=np.ones((3, 3)))
print("3. BRIGHT RED by the first mouth's rule (R 150 or more, G and B 80 or less) in the cut: the base %d px, the trial %d px; of the base's: on the strip's triangles %d, behind the lips %d, the face's %d, none %d; of the trial's: %d, %d, %d, %d. The base's pieces of 15 px or more (%d of %d pieces; touching at a side or a corner):" % (
    int(bb.sum()), int(bt.sum()), *[int((bb & (TC == i)).sum()) for i in (1, 2, 0, -1)], *[int((bt & (TC == i)).sum()) for i in (1, 2, 0, -1)], int(sum((lab == i).sum() >= 15 for i in range(1, n + 1))), n))
for i in sorted(range(1, n + 1), key=lambda i: -(lab == i).sum()):
    m = lab == i
    if m.sum() < 15: continue
    ys, xs_ = np.nonzero(m); rws = rowof[m]; rws = rws[rws < 99]
    print("    %4d px, still x %d to %d, y %d to %d (rows of the lower edge %s), the base's mean colour (%.0f, %.0f, %.0f), the trial's there (%.0f, %.0f, %.0f) | triangles: %s | the parts' still: %s | still bright red on the trial: %d" % (
        m.sum(), x0 + xs_.min(), x0 + xs_.max(), y0 + ys.min(), y0 + ys.max(), ("%+d to %+d" % (rws.min(), rws.max())) if len(rws) else "outside the opening's columns", *B[m].mean(0), *Tr[m].mean(0), ", ".join("%s %d" % (TN[j], int((TC[m] == j).sum())) for j in (1, 2, 0, -1) if (TC[m] == j).any()),
        ", ".join("%s %d" % (NAMES[j], int((kind[m] == j).sum())) for j in range(7) if (kind[m] == j).any()), int((bt & m).sum())))
