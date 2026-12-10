# the hand's own shape, flat and open, fingers up: each finger's length and width over the palm's width. A read, never committed.
import sys, json, struct, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
def runs(row):
    d = np.diff(np.concatenate(([0], row.astype(np.int8), [0]))); return list(zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]))
def measure(mask, name, save=None):
    lab, k = ndimage.label(mask); sizes = ndimage.sum(mask, lab, range(1, k + 1)); mask = lab == (1 + int(np.argmax(sizes))); mask = ndimage.binary_fill_holes(mask)
    ys = np.nonzero(mask.any(1))[0]; top = ys[0]
    # walk down from the top: the row where four finger runs (each wider than 3 % of the mask's width) have merged into fewer
    W = mask.any(0).sum(); rows = {y: [r for r in runs(mask[y]) if r[1] - r[0] > 0.02 * W] for y in ys}
    four = [y for y in ys if len(rows[y]) >= 4]
    y4 = four[-1]  # the last row with four or more runs: just over the lowest web among the four (or the thumb's run counted)
    # follow each finger: columns of the four leftmost/rightmost? find the four fingers as the runs at the row 15 % of W above the first web
    webs = []; fingers = None
    # the first row (from the top) at which there are exactly 4 runs whose tops lie above: take the row with 4 runs nearest to the top third
    cand = [y for y in ys if len(rows[y]) == 4]
    # fingers = the 4 runs at the middle candidate row
    ymid = cand[len(cand) // 2]; fingers = rows[ymid]
    out = []
    for (a, b) in fingers:
        c = (a + b) // 2; col = mask[:, a:b].any(1); tipy = np.nonzero(col)[0][0]
        # the finger's foot: go down from ymid while the run holding column c stays narrower than 1.6 times its width at ymid
        w0 = b - a; y = ymid; foot = None; lo, hi = a, b
        while y < ys[-1]:
            y += 1; rr = [r for r in rows[y] if r[0] <= c < r[1]]
            if not rr: break
            if rr[0][1] - rr[0][0] > 1.6 * w0: foot = y; break
            lo, hi = rr[0]; c = (lo + hi) // 2
        out.append({"tip": int(tipy), "foot": int(foot), "x": int((a + b) // 2), "len": int(foot - tipy), "wmid": int(np.median([r[1] - r[0] for y2 in range(tipy + (foot - tipy) // 3, tipy + 2 * (foot - tipy) // 3) for r in rows[y2] if r[0] <= (a + b) // 2 < r[1]]))})
    lowest = max(f["foot"] for f in out); yp = lowest + int(0.04 * W)
    # the palm's width: the run under the four fingers at that row (the thumb's run left out if it is apart)
    x0 = min(f["x"] for f in out); x1 = max(f["x"] for f in out); rr = [r for r in rows[yp] if r[0] <= (x0 + x1) // 2 < r[1]][0]; pw = rr[1] - rr[0]
    # the same run cut at the fingers' own span plus the outer fingers' half widths (so a thumb joined to it is left out)
    span = (x1 - x0) + (out[0]["wmid"] + out[-1]["wmid"]) / 2
    print(f"{name}: four fingers at x {[f['x'] for f in out]}; the row's run under them {pw} px; the fingers' own span {span:.0f} px")
    for i, f in enumerate(out): print(f"   finger {i + 1} (from the picture's left): length over the span {f['len'] / span:.3f}, width at its middle over the span {f['wmid'] / span:.3f}, length over width {f['len'] / f['wmid']:.2f}; tip's row {f['tip']}, foot's row {f['foot']}")
    tips = [f["tip"] for f in out]; print(f"   the tips' drop under the longest, over the span: {[round((t - min(tips)) / span, 3) for t in tips]}; the feet's drop under the highest foot: {[round((f['foot'] - min(g['foot'] for g in out)) / span, 3) for f in out]}")
    if save: Image.fromarray((mask * 255).astype(np.uint8)).save(save)
if sys.argv[1] == "h3":
    a = np.asarray(Image.open("/tmp/wp/fan/h3_hand.png").convert("RGB")).astype(int); skin = (a[..., 0] > a[..., 2] + 25) & (a[..., 0] > a[..., 1] + 10) & (a[..., 1] > a[..., 2])
    skin[430:, :] = False  # under the wrist: the cuff
    measure(ndimage.binary_opening(skin, iterations=2), "copy of H3, the open palm", "h3_mask.png")
else:
    CT = {5126: ("f", 4), 5123: ("H", 2), 5125: ("I", 4), 5121: ("B", 1)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
    b = open(sys.argv[2], "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; t, sz = CT[a["componentType"]]; c = NC[a["type"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", sz * c)
        assert st == sz * c; return np.frombuffer(bin_, dtype=np.dtype(t), count=a["count"] * c, offset=o).reshape(a["count"], c)
    for m in j["meshes"]:
        for pr in m["primitives"]:
            if j["materials"][pr["material"]]["name"] != "hand_clay": continue
            P = acc(pr["attributes"]["POSITION"]).astype(float); I = acc(pr["indices"]).reshape(-1, 3); print(m["name"], "points", len(P), "x", P[:, 0].min().round(4), P[:, 0].max().round(4), "y", P[:, 1].min().round(4), P[:, 1].max().round(4), "z", P[:, 2].min().round(4), P[:, 2].max().round(4))
            s = 4000.0; ax, az = int(sys.argv[3]), int(sys.argv[4]); X = (P[:, ax] - P[:, ax].min()) * s + 5; Z = (P[:, az] - P[:, az].min()) * s + 5; im = Image.new("L", (int(X.max()) + 6, int(Z.max()) + 6), 0); d = ImageDraw.Draw(im)
            for t in I: d.polygon([(X[t[0]], Z[t[0]]), (X[t[1]], Z[t[1]]), (X[t[2]], Z[t[2]])], fill=255)
            mask = np.asarray(im) > 0
            if len(sys.argv) > 5 and sys.argv[5] == "flip": mask = mask[::-1]
            im2 = Image.fromarray((mask * 255).astype(np.uint8)); im2.save("ours_mask.png"); print("mask", mask.shape)
            if len(sys.argv) > 6: mask = mask.copy(); mask[int(sys.argv[6]):, :] = False
            measure(mask, "ours, the film file's skin as the file holds it", "ours_mask2.png")
# the thumb's width along its own length, over the fingers' span: by the widest disc that fits at each place of its middle line. A read.
import numpy as np
from PIL import Image
from scipy import ndimage
def thumb(name, maskfile, span, region, far_from):
    m = np.asarray(Image.open(maskfile)) > 0; dt = ndimage.distance_transform_edt(m); T = np.zeros_like(m); x0, y0, x1, y1 = region; T[y0:y1, x0:x1] = True
    ridge = (dt >= ndimage.maximum_filter(dt, size=5) - 1e-6) & m & T & (dt > 0.03 * span); ys, xs = np.nonzero(ridge); d = np.hypot(xs - far_from[0], ys - far_from[1]); i = int(np.argmax(d)); tip = np.array([xs[i], ys[i]], float)
    # the tip's end: the ridge's end plus the disc there
    out = []
    for back in (0.10, 0.15, 0.20, 0.25, 0.30):
        want = back * span - dt[int(tip[1]), int(tip[0])]; dd = np.hypot(xs - tip[0], ys - tip[1]); k = int(np.argmin(np.abs(dd - want))); out.append((back, 2 * dt[ys[k], xs[k]] / span))
    end = far_from; L = (np.hypot(tip[0] - end[0], tip[1] - end[1]) + dt[int(tip[1]), int(tip[0])]) / span
    print(f"{name}: the thumb's last ridge place {tip.astype(int)}, the disc there {2 * dt[int(tip[1]), int(tip[0])] / span:.3f} of the span; width over the span at " + "; ".join(f"{b:.2f} of the span back from its end: {w:.3f}" for b, w in out))
# H3: crop of 560 by 590, span 330 px, the thumb at the right, under row 230; ours: mask of 533 by 848, span 384 px, the thumb at the left
thumb("copy of H3", "h3_mask.png", 330, (330, 230, 560, 480), (200, 400))
thumb("ours, as the file holds it", "ours_mask.png", 384, (0, 250, 150, 600), (330, 500))
import numpy as np
from PIL import Image
for name, f, span, foot, flip in (("copy of H3", "h3_mask.png", 330, 259, False), ("ours, the file", "ours_mask.png", 384, 256, True)):
    m = np.asarray(Image.open(f)) > 0
    if flip: m = m[:, ::-1]
    out = []
    for k in (0.2, 0.4, 0.6, 0.8, 1.0):
        r = int(round(foot + k * span))
        if r >= m.shape[0]: out.append(f"{k}: past the mask"); continue
        xs = np.nonzero(m[r])[0]
        if not len(xs): out.append(f"{k}: none"); continue
        # runs
        cuts = np.nonzero(np.diff(xs) > 1)[0]; runs = np.split(xs, cuts + 1); w = max(len(q) for q in runs); out.append(f"{k}: widest run {w / span:.3f}, runs {len(runs)}, all {len(xs) / span:.3f}")
    rows = np.nonzero(m.any(1))[0]; print(name, "; under the highest foot by the span times ->", "; ".join(out), "; the mask's last row under the foot:", round((rows.max() - foot) / span, 3))
