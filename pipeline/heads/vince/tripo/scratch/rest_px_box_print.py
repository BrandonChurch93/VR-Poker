#!/usr/bin/env python3
"""scratch print: the px of two pairs' stills of one face that differ by more than 8, read against the mouth's box.
   python3 -B scratch/rest_px_box_print.py <pair one> <pair two> <tier> <work folder of pair_px_print.py (one/, two/)> <face> <the page's dump of that face: page_weights.mjs --mode <face>> <cam "fx,fy,fz,ax,ay,az,fov">     (run from pipeline/heads/vince/tripo)
No still is drawn here and nothing is written: the stills are pair_px_print.py's own. The mouth's box is said two ways,
both from pair one's file alone and both set before the stills are read: (a) the box in the still of every point of the
lips' two lines (at_still.py's rule: the skin's points on the edge of the skin behind the lips) laid with the weights and at the
head's place the page's own dump of that face holds;
(b) the box in the still of the light's mouth box's eight corners (src/world/lights.ts: middle 0, -0.102, 0.010 m, half
widths 0.036, 0.012, 0.018 m, in the head's own space). Printed: the px over 8 and over 24, their box, how many stand
outside (a) and outside (b), and where the points that differ between the two files stand in the still."""
import json, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, ".")
import lip_teeth_row as LT, at_still as A
pa, pb, tier, work, face = sys.argv[1:6]; SPEC = json.load(open(sys.argv[6])); CAM = sys.argv[7]
W8 = SPEC["shapes"]; assert SPEC.get("mode") == face, "the dump is not of this face"; blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
ga = LT.load("%s/vince-head.%s.glb" % (pa, tier)); gb = LT.load("%s/vince-head.%s.glb" % (pb, tier)); pt = A.parts(ga); Qa = A.lay(ga, W8); Qb = A.lay(gb, W8); pxa = A.proj(Qa, SPEC["world"], CAM); pxb = A.proj(Qb, SPEC["world"], CAM)
L = pxa[pt["line"]]; boxA = [float(L[:, 0].min()), float(L[:, 1].min()), float(L[:, 0].max()), float(L[:, 1].max())]
mid = np.array([0, -0.102, 0.010]); hw = np.array([0.036, 0.012, 0.018]); cor = np.array([mid + hw * np.array([i, j, k]) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]); cp = A.proj(cor, SPEC["world"], CAM); boxB = [float(cp[:, 0].min()), float(cp[:, 1].min()), float(cp[:, 0].max()), float(cp[:, 1].max())]
a, b = (np.asarray(Image.open("%s/%s/vince_%s_cam_%s.png" % (work, n, tier, face)).convert("RGB")).astype(int) for n in ("one", "two")); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d > 8)
inb = lambda bx: (xs + 0.5 >= bx[0]) & (xs + 0.5 <= bx[2]) & (ys + 0.5 >= bx[1]) & (ys + 0.5 <= bx[3])
print("the dump: %s; the weights it holds: %s" % (SPEC["what"].split(":")[0], json.dumps(W8)))
print("tier %s, the face %s; one: %s blob %s; two: %s blob %s; the head's place: the dump's \"world\" (tick %s, line %s); the eye %s; px of %d by %d, y down" % (tier, face, pa, blob("%s/vince-head.%s.glb" % (pa, tier)), pb, blob("%s/vince-head.%s.glb" % (pb, tier)), SPEC.get("state", {}).get("tick"), SPEC.get("state", {}).get("lineId"), CAM, a.shape[1], a.shape[0]))
print("px over 8: %d; over 24: %d; their box xyxy %s; the greatest difference %d; px that differ at all %d" % (len(xs), int((d > 24).sum()), [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, int(d.max()), int((d > 0).sum())))
print("(a) the box of the lips' two lines' %d points in the still: x %.1f to %.1f, y %.1f to %.1f: px over 8 outside it %d (the farthest %.1f px outside)" % (pt["line"].sum(), boxA[0], boxA[2], boxA[1], boxA[3], int((~inb(boxA)).sum()), max([0.0] + [max(boxA[0] - x - 0.5, x + 0.5 - boxA[2], boxA[1] - y - 0.5, y + 0.5 - boxA[3]) for x, y in zip(xs, ys)])))
print("(b) the box of the light's mouth box's eight corners in the still: x %.1f to %.1f, y %.1f to %.1f: px over 8 outside it %d" % (boxB[0], boxB[2], boxB[1], boxB[3], int((~inb(boxB)).sum())))
n0 = len(ga["P"]); mv = [i for i in range(n0) if np.abs(Qa[i] - Qb[i]).max() > 0]
print("points that stand otherwise in the two files in this face: %s; new points: %s" % ("; ".join("%d at (%.1f, %.1f) in one, (%.1f, %.1f) in two, %.3f mm apart" % (i, pxa[i, 0], pxa[i, 1], pxb[i, 0], pxb[i, 1], np.linalg.norm(Qa[i] - Qb[i]) * 1000) for i in mv), "; ".join("%d at (%.1f, %.1f)" % (i, pxb[i, 0], pxb[i, 1]) for i in range(n0, len(gb["P"])))))
