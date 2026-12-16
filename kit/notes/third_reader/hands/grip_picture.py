# python3 kit/notes/third_reader/hands/grip_picture.py IN.json OUT.png
# Draws grip_picture.ts's numbers: the right hand's skin as circles (red where it is in the thing) and the thing's
# own shape, seen from the hand's side (z, y) and from above the back of the hand (x, z). A drawing of the measure.
import json, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Polygon
from scipy.spatial import ConvexHull

rows = json.load(open(sys.argv[1]))
def rot(q, v):
    x, y, z, w = q
    u = np.array([x, y, z]); v = np.array(v, float)
    t = 2 * np.cross(u, v)
    return v + w * t + np.cross(u, t)
def outline(row, box=None):
    hx, hy, hz = box[1] if box else row["half"]
    ox, oy, oz = box[0] if box else (0, 0, 0)
    if row["body"] in ("box", "plate"):
        pts = [[ox + sx * hx, oy + sy * hy, oz + sz * hz] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    elif row["body"] == "lying":  # a round lying along its own x
        pts = [[sx * hx, hy * np.cos(a), hz * np.sin(a)] for a in np.linspace(0, 2 * np.pi, 48) for sx in (-1, 1)]
    else:
        pts = [[hx * np.cos(a), sy * hy, hz * np.sin(a)] for a in np.linspace(0, 2 * np.pi, 48) for sy in (-1, 1)]
    p, q = row["thing"]["p"], row["thing"]["q"]
    return np.array([rot(q, v) + np.array(p) for v in pts])
views = [("from the hand's side: along the fingers (z) and off the palm (y), mm", 2, 1), ("from over the back of the hand: across (x) and along the fingers (z), mm", 0, 2)]
fig, axes = plt.subplots(len(views), len(rows), figsize=(4.6 * len(rows), 4.6 * len(views)), dpi=110)
for c, row in enumerate(rows):
    shapes = [outline(row, box) * 1000 for box in row["boxes"]] if row.get("boxes") else [outline(row) * 1000]
    for r, (title, a, b) in enumerate(views):
        ax = axes[r][c]
        for pts in shapes:
            hull = ConvexHull(pts[:, [a, b]])
            ax.add_patch(Polygon(pts[hull.vertices][:, [a, b]], closed=True, facecolor="#e2b53e", edgecolor="#5a4300", alpha=0.85, zorder=3))
        for s in row["skin"]:
            at = np.array(s["at"]) * 1000
            inside = s["deep"] > 0
            ax.add_patch(Circle((at[a], at[b]), s["skin"] * 1000, facecolor="#d9534f" if inside else "#c9b8a6", edgecolor="#7a1f1c" if inside else "#6b5d50", alpha=0.55 if inside else 0.35, linewidth=0.6, zorder=4 if inside else 2))
        every = np.vstack(shapes)
        lo, hi = (-130, 20) if a == 2 else (-75, 75)
        half = max(hi - lo, max(hi, every[:, a].max() + 5) - min(lo, every[:, a].min() - 5)) / 2
        mid = (max(hi, every[:, a].max() + 5) + min(lo, every[:, a].min() - 5)) / 2
        lo2, hi2 = (-95, 35) if b == 1 else (-130, 20)
        half = max(half, (max(hi2, every[:, b].max() + 5) - min(lo2, every[:, b].min() - 5)) / 2)
        mid2 = (max(hi2, every[:, b].max() + 5) + min(lo2, every[:, b].min() - 5)) / 2
        ax.set_aspect("equal"); ax.set_xlim(mid - half, mid + half); ax.set_ylim(mid2 - half, mid2 + half)
        ax.grid(True, linewidth=0.3, alpha=0.5); ax.tick_params(labelsize=7)
        if r == 0:
            ax.set_title("%s, %s\n%s\nskin in the thing, thumb first, mm:\n%s" % (row["kind"], row["when"], ("grip \"%s\"" % row["core"]) if row["core"] else "no core grip (generic %s)" % row["name"], ", ".join("%.2f" % d for d in row["deepestMm"])) + ("\n(the thing: the model's own outline, %d boxes)" % len(row["boxes"]) if row.get("boxes") else ""), fontsize=8.5)
        ax.set_xlabel(title, fontsize=7)
import textwrap
head = textwrap.fill("The right hand's skin (circles; red: inside the thing) and the thing " + ("as the model's own outline" if any(r.get("boxes") for r in rows) else "at the table's own size") + ". A drawing by script of the hands' own measure; not a still of the game. Headset: UNKNOWN.", 48 * len(rows))
fig.suptitle(head, fontsize=9)
fig.tight_layout(rect=(0, 0, 1, 0.97 if "\n" not in head else 0.95), h_pad=2.5)
fig.savefig(sys.argv[2])
