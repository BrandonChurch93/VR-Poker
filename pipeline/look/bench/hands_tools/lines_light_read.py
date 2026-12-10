# the copies' own grain, place by place: by tiles of the skin a 14th of the hand's width, sorted by what the hand holds there. A read, never committed.
import numpy as np
from PIL import Image
from scipy import ndimage
AP = "/tmp/wp/leftcuff/ap/"
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def mad(v): return 1.4826 * np.median(np.abs(v - np.median(v)))
def hand(name, pic, box, w, cut=None):
    a = np.asarray(Image.open(AP + pic).convert("RGB").crop(box)).astype(float); L = lin(a); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; ai = a.astype(int)
    skin = (ai[..., 0] > ai[..., 2] + 25) & (ai[..., 0] > ai[..., 1] + 10) & (ai[..., 1] > ai[..., 2])
    if cut: skin = skin & cut(*np.mgrid[0:skin.shape[0], 0:skin.shape[1]][::-1])
    skin = ndimage.binary_opening(skin, iterations=2); lab, k = ndimage.label(skin); skin = lab == 1 + int(np.argmax(ndimage.sum(skin, lab, range(1, k + 1))))
    s25 = max(5, int(round(w / 25)) | 1); s60 = max(3, int(round(w / 60)) | 1); inner = ndimage.binary_erosion(skin, iterations=s25 // 2 + 2)
    ref = ndimage.median_filter(Y, size=s25); dark = inner & (Y < 0.93 * ref); lab, k = ndimage.label(dark, np.ones((3, 3))); lines = np.zeros_like(dark)
    for i, o in enumerate(ndimage.find_objects(lab)):
        if max(o[0].stop - o[0].start, o[1].stop - o[1].start) >= 0.05 * w: lines[o] |= lab[o] == i + 1
    edge = ndimage.distance_transform_edt(skin); far = ndimage.distance_transform_edt(~lines) if lines.any() else np.full(Y.shape, 1e9)
    res = Y / ndimage.median_filter(Y, size=s60) - 1; t = max(12, int(round(w / 14))); rows = []
    for ty in range(0, Y.shape[0] - t + 1, t):
        for tx in range(0, Y.shape[1] - t + 1, t):
            sl = (slice(ty, ty + t), slice(tx, tx + t))
            if inner[sl].mean() < 0.98: continue
            rows.append((Y[sl].mean(), mad(res[sl].ravel()), far[sl].min() / w, edge[sl].min() / w, lines[sl].any()))
    r = np.array(rows, float); top = r[:, 0].max(); g = r[:, 1]
    print(f"{name} (hand's width {w} px, tile {t} px): {len(r)} tiles all skin; grain, middle {np.median(g):.4f}, a 10th under {np.percentile(g, 10):.4f}, a 10th over {np.percentile(g, 90):.4f}; lines found {int(ndimage.label(lines, np.ones((3, 3)))[1])}")
    def row(lbl, m):
        if m.sum() >= 3: return f"{lbl}: {int(m.sum())} tiles, {np.median(g[m]):.4f} ({np.percentile(g[m], 25):.4f} to {np.percentile(g[m], 75):.4f})"
        return f"{lbl}: {int(m.sum())} tiles"
    hasl = r[:, 4] > 0; near = ~hasl & (r[:, 2] <= 1 / 12); away = ~hasl & (r[:, 2] > 1 / 12)
    print("   by the lines: " + "; ".join((row("a line in the tile", hasl), row("within a 12th of the hand's width of a line", near), row("farther", away))))
    print("   by the edge: " + "; ".join((row("within a 10th of the hand's width of the skin's edge", r[:, 3] <= 0.10), row("farther in", r[:, 3] > 0.10))))
    print("   by the light: " + "; ".join(row(f"{lo:.1f} to {hi:.1f} of the brightest tile", (r[:, 0] >= lo * top) & (r[:, 0] < hi * top)) for lo, hi in ((0, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01))))
    c = np.corrcoef(r[:, 0], g)[0, 1]; print(f"   the grain against the tile's light, likeness {c:+.2f}; largest bin's middle over the least's, see the row; tiles under 0.010: {int((g < 0.010).sum())}, inside 0.010 to 0.030: {int(((g >= 0.010) & (g <= 0.030)).sum())}, over 0.030: {int((g > 0.030).sum())}")
    return r
R = {}
R["h3palm"] = hand("copy of H3, the open palm, fingers and palm", "H3.png", (100, 400, 660, 990), 360)
R["h3fing"] = hand("copy of H3, the open palm, the fingers alone (over the webs)", "H3.png", (100, 400, 660, 990), 360, cut=lambda x, y: (y < 262) & (x < 400))
R["h3low"] = hand("copy of H3, the open palm, the palm alone (under the webs)", "H3.png", (100, 400, 660, 990), 360, cut=lambda x, y: y >= 262)
R["h4back"] = hand("copy of H4, the first hand, its back and fingers", "H4.png", (150, 500, 850, 940), 360, cut=lambda x, y: x < 560)
R["h4four"] = hand("copy of H4, the fourth hand", "H4.png", (1740, 380, 2100, 900), 330)
R["h5right"] = hand("copy of H5, the right hand on the bills, its back", "H5.png", (1450, 1130, 2060, 1460), 400)
print("== tiles with no line in them and farther in than a 10th of the hand's width from the skin's edge, by the light (the grain; the grain times the tile's light over the brightest tile's)")
for k, nm in (("h3palm", "H3 the open palm"), ("h4back", "H4 the first hand"), ("h4four", "H4 the fourth hand"), ("h5right", "H5 the right hand")):
    r = R[k]; m0 = (r[:, 4] == 0) & (r[:, 3] > 0.10); top = r[:, 0].max(); out = []
    for lo, hi in ((0, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)):
        m = m0 & (r[:, 0] >= lo * top) & (r[:, 0] < hi * top)
        out.append(f"{lo:.1f} to {hi:.1f}: {int(m.sum())} tiles" + (f", {np.median(r[m, 1]):.4f}; {np.median(r[m, 1] * r[m, 0] / top):.4f}" if m.sum() >= 3 else ""))
    c = np.corrcoef(r[m0, 0], r[m0, 1])[0, 1] if m0.sum() > 5 else float("nan"); print(f"   {nm}: {int(m0.sum())} tiles; " + "; ".join(out) + f"; likeness {c:+.2f}")
print("== the lines against the light: where the copies' line tiles lie by the light, and the grain near a line against farther off INSIDE the same bin of light (no line in the tile; farther in than a 10th from the edge)")
for k, nm in (("h3palm", "H3 the open palm"), ("h4back", "H4 the first hand"), ("h4four", "H4 the fourth hand"), ("h5right", "H5 the right hand")):
    r = R[k]; top = r[:, 0].max(); hasl = r[:, 4] > 0; inn = r[:, 3] > 0.10; out = []; out2 = []
    for lo, hi in ((0, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)):
        b = (r[:, 0] >= lo * top) & (r[:, 0] < hi * top); near = b & ~hasl & inn & (r[:, 2] <= 1 / 12); away = b & ~hasl & inn & (r[:, 2] > 1 / 12)
        out.append(f"{lo:.1f} to {hi:.1f}: {int((b & hasl).sum())} of {int(b.sum())}")
        out2.append(f"{lo:.1f} to {hi:.1f}: near {int(near.sum())} tiles" + (f" {np.median(r[near, 1]):.4f}" if near.sum() >= 3 else "") + f", farther {int(away.sum())} tiles" + (f" {np.median(r[away, 1]):.4f}" if away.sum() >= 3 else "") + (f", near over farther {np.median(r[near, 1]) / np.median(r[away, 1]):.2f}" if near.sum() >= 3 and away.sum() >= 3 else ""))
    print(f"   {nm}: tiles holding a line, by the light: " + "; ".join(out) + f"; of all {int(hasl.sum())} line tiles, {int((hasl & (r[:, 0] >= 0.8 * top)).sum())} in the brightest bin and {int((hasl & (r[:, 0] >= 0.6 * top)).sum())} at 0.6 or over")
    print(f"      the grain: " + "; ".join(out2))
    # the line tiles' own light against their neighbours': a line tile's light over the middle light of all tiles
    print(f"      a line tile's light over the brightest tile's, middle {np.median(r[hasl, 0]) / top:.2f}; a tile with no line, {np.median(r[~hasl, 0]) / top:.2f}")
