#!/usr/bin/env python3
"""pic_band.py (B5902 (5), WORDS_list_3.md pushed first): a chart of why_rows.py's own points (rows.npz); no head file is opened, nothing is laid."""
import hashlib, os, numpy as np
from PIL import Image, ImageDraw
z = np.load("/dev/shm/mi/b5902/rows.npz"); e = z["E0"]; aim = z["AIM"]; f = aim - e; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); PXMM = 20.0; PAD = 40
def proj(P, D): d = P - e; dep = d @ f; return np.stack([(d @ r) / dep * D, -(d @ u) / dep * D], -1)
D = float(((z["pts0"] - e) @ f).mean()); a0 = proj(z["pts0"], D); a1 = proj(z["pts1"], D); lo = np.minimum(a0.min(0), a1.min(0)); hi = np.maximum(a0.max(0), a1.max(0)); W = int((hi[0] - lo[0]) * PXMM) + 2 * PAD; H1 = int((hi[1] - lo[1]) * PXMM) + 2 * PAD + 30
print(f"pic_band.py: the band's middle depth from E0 {D:.1f} mm; {PXMM:.0f} px to the mm there; the band in the chart {hi[0] - lo[0]:.1f} mm wide, {hi[1] - lo[1]:.1f} mm high; panel {W} x {H1} px")
im = Image.new("RGB", (W, 2 * H1), (255, 255, 255)); dr = ImageDraw.Draw(im); COL = {"red": (214, 39, 40), "orange": (255, 152, 0), "blue": (31, 119, 180), "grey": (170, 170, 170)}
for k, (tag, key) in enumerate((("VT102f at the laugh", "0"), ("the form (band42.py's rule) at the laugh", "1"))):
    pts, s, fr, tri = z["pts" + key], z["s" + key], z["f" + key], z["tri" + key]; oy = k * H1 + 30; xy = (proj(pts, D) - lo) * PXMM + PAD; xy[:, 1] += oy; L = np.concatenate([np.linalg.norm(tri[:, i] - tri[:, (i + 1) % 3], axis=1) for i in range(3)])
    for t in tri:
        q = (proj(t, D) - lo) * PXMM + PAD; q[:, 1] += oy; dr.line([tuple(q[0]), tuple(q[1]), tuple(q[2]), tuple(q[0])], fill=(120, 120, 120), width=1)
    cls = np.where(~fr, "grey", np.where(s > 0, "red", np.where(s > -2, "orange", "blue")))
    for nm in ("grey", "red", "orange", "blue"):
        for x, y in xy[cls == nm]: dr.rectangle([x - 1, y - 1, x + 1, y + 1], fill=COL[nm])
    cnt = {nm: int((cls == nm).sum()) for nm in COL}; dr.text((PAD, k * H1 + 8), f"{tag}: red {cnt['red']} outside and no showing skin before; orange {cnt['orange']} inside under 2.0 mm, none before; blue {cnt['blue']} inside 2.0 mm or more, none before; grey {cnt['grey']} behind showing skin", fill=(0, 0, 0))
    print(f"pic_band.py: {tag}: {cnt}; the {len(tri)} triangles' {len(L)} edge lengths (mm): least {L.min():.2f}, middle {np.median(L):.2f}, greatest {L.max():.2f}; over 5 mm {int((L > 5).sum())}, over 10 mm {int((L > 10).sum())}")
out = "/dev/shm/mi/b5902_band.png"; im.save(out); print(f"pic_band.py: {out} {im.size[0]} x {im.size[1]} px, {os.path.getsize(out)} bytes, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
