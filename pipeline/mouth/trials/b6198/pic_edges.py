#!/usr/bin/env python3
"""pic_edges.py (B6198): A DIAGRAM AT REST BY SUM of the rows and edges of the test's zone on Sal's film head (blob b0697561), read from the file.
10 px a mm, drawn at size, no filter. Left: from above (x across, z forward at the TOP; the first run's label said the bottom, which the sum does not bear out). Right: from the side (z forward to the right, y up).
Nothing posed, nothing of the room drawn; not how anything reads from the seat."""
import json, struct, hashlib, numpy as np
from PIL import Image, ImageDraw, ImageFont
fb = open("/dev/shm/mi/b6198/sal.film.glb", "rb").read(); assert hashlib.sha256(fb).hexdigest().startswith("a461f884fc73ff3e"); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC3": 3}
def acc(i):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; return np.frombuffer(b, CT[a["componentType"]], a["count"] * NC[a["type"]], bv.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(a["count"], NC[a["type"]])
m = next(m for m in J["meshes"] if "jawOpen" in m.get("extras", {}).get("targetNames", [])); p = m["primitives"][0]; P = acc(p["attributes"]["POSITION"]).astype(float) * 1000; T = acc(p["indices"]).astype(int).reshape(-1, 3); part = np.rint(acc(p["attributes"]["_PART"])[:, 0]).astype(int)
zone = (np.abs(P[:, 0]) < 36) & (P[:, 1] > -98) & (P[:, 1] < -81.5) & (P[:, 2] > 25); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = E[zone[E[:, 0]] & zone[E[:, 1]]]; E = np.unique(np.sort(E, axis=1), axis=0)
S = 10; z0, z1 = 24.0, float(P[zone, 2].max()) + 2; AW = int(74 * S); AH = int((z1 - z0) * S); BW = int((z1 - z0) * S); BH = int(19 * S); TOP = 70; GAP = 30; W = AW + GAP + BW + 16; H = TOP + max(AH, BH) + 64
im = Image.new("RGB", (W, H), (255, 255, 255)); d = ImageDraw.Draw(im)
try: f = ImageFont.load_default(size=13); fbig = ImageFont.load_default(size=15)
except TypeError: f = fbig = ImageFont.load_default()
COL = {0: (150, 150, 150), 2: (205, 190, 120), 3: (225, 140, 170), 4: (230, 120, 20), 5: (120, 20, 30)}; OVER = [(25687, 25694), (25699, 25706)]
A = lambda q: (8 + (q[0] + 37) * S, TOP + (z1 - q[2]) * S)          # from above: x across, forward at the top
B = lambda q: (8 + AW + GAP + (q[2] - z0) * S, TOP + (-80.5 - q[1]) * S)  # from the side: forward to the right, up
d.text((8, 4), "DIAGRAM AT REST BY SUM, read from the file: Sal's film head (blob b0697561), the rows and edges of the test's zone. 10 px a mm, drawn at size, no filter.", fill=(0, 0, 0), font=fbig)
d.text((8, 24), "Nothing is posed; not a draw of the room; not how anything reads from the seat.", fill=(0, 0, 0), font=fbig)
d.text((8, 46), "from above: x across, the face's front at the top", fill=(0, 0, 0), font=f); d.text((8 + AW + GAP, 46), "from the side: front to the right, up", fill=(0, 0, 0), font=f)
for V, x0, w, h in ((A, 8, AW, AH), (B, 8 + AW + GAP, BW, BH)):
    d.rectangle((x0, TOP, x0 + w, TOP + h), outline=(190, 190, 190))
    for a, c in E:
        if part[a] == 4 and part[c] == 4: d.line(V(P[a]) + V(P[c]), fill=(245, 190, 130), width=1)
    for r in np.where(zone)[0]:
        x, y = V(P[r]); k = 3 if part[r] == 4 else 1; d.ellipse((x - k, y - k, x + k, y + k), fill=COL.get(int(part[r]), (0, 0, 0)))
    for a, c in OVER: d.line(V(P[a]) + V(P[c]), fill=(220, 0, 0), width=3)
for (a, c), (dx, dy) in zip(OVER, ((-150, 30), (22, 30))):
    x, y = A((P[a] + P[c]) / 2); d.text((x + dx, y + dy), f"{a} to {c}", fill=(220, 0, 0), font=f)
d.line((8 + 6, TOP + AH - 10, 8 + 6 + 10 * S, TOP + AH - 10), fill=(0, 0, 0), width=2); d.text((8 + 6 + 10 * S + 6, TOP + AH - 18), "10 mm", fill=(0, 0, 0), font=f)
y = TOP + max(AH, BH) + 10; x = 8
for k, t in ((0, "skin (part 0)"), (2, "lower teeth (2)"), (3, "tongue (3)"), (4, "gums (4), their edges drawn pale"), (5, "the hollow (5)")):
    d.ellipse((x, y + 2, x + 8, y + 10), fill=COL[k]); d.text((x + 14, y - 2), t, fill=(0, 0, 0), font=f); x += 14 + int(d.textlength(t, font=f)) + 20
d.line((8, y + 30, 40, y + 30), fill=(220, 0, 0), width=3); d.text((48, y + 22), "the two edges whose rows' jawOpen steps differ by over 3.0 mm (3.178 and 3.195 mm)", fill=(0, 0, 0), font=f)
out = "/dev/shm/mi/b6198_edges_diagram_at_rest_by_sum.png"; im.save(out); bb = open(out, "rb").read(); L = [float(np.linalg.norm(P[a] - P[c])) for a, c in OVER]; g = (part[E[:, 0]] == 4) & (part[E[:, 1]] == 4); LG = np.linalg.norm(P[E[g][:, 0]] - P[E[g][:, 1]], axis=1)
print(f"pic_edges.py: {out}: {W}x{H}, {len(bb):,} B, sha256 {hashlib.sha256(bb).hexdigest()}")
print(f"   by sum: the two edges' lengths at rest: {L[0]:.2f} and {L[1]:.2f} mm; the zone's 28 gums edges at rest: least {LG.min():.2f}, middle {np.median(LG):.2f}, greatest {LG.max():.2f} mm; over 10 mm: {int((LG > 10).sum())}; the steps' difference over the length: {3.178 / L[0]:.3f} and {3.195 / L[1]:.3f} mm a mm")
print("pic_edges.py: a diagram by sum; nothing posed, nothing of the room drawn")
