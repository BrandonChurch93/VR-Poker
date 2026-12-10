#!/usr/bin/env python3
"""pic_places.py (B5918): A CHART BY SUM of rest places already written by sal_band2.py (/dev/shm/mi/b5918/places.npz). Front on (across, up), mm about each rim's middle,
5 px a mm, drawn at size, no filter. Not a draw of the room; nothing posed; not how anything reads from the seat."""
import hashlib, numpy as np
from PIL import Image, ImageDraw, ImageFont
Z = np.load("/dev/shm/mi/b5918/places.npz"); S = 5; PW, PH, TOP, BOT = 600, 440, 74, 60; W, Hh = PW * 3, TOP + PH + BOT; im = Image.new("RGB", (W, Hh), (255, 255, 255)); d = ImageDraw.Draw(im)
try: f = ImageFont.load_default(size=13); fb = ImageFont.load_default(size=15)
except TypeError: f = fb = ImageFont.load_default()
UP, LO, BAND, CAR, INK = (40, 90, 200), (225, 130, 20), (200, 20, 30), (150, 150, 150), (0, 0, 0)
def xy(k, p, c): return (k * PW + PW / 2 + (p[0] - c[0]) * S, TOP + PH / 2 - (p[1] - c[1]) * S)
def dot(k, p, c, col, r=3, ring=False, sq=False):
    x, y = xy(k, p, c); box = (x - r, y - r, x + r, y + r)
    if sq: d.rectangle(box, outline=col, width=2)
    elif ring: d.ellipse(box, outline=col, width=2)
    else: d.ellipse(box, fill=col)
def cross(k, p, c, label, dx=9, dy=-16):  # second run: each label given its own offset (on the first run the two labels of the rough fell on one another)
    x, y = xy(k, p, c); d.line((x - 7, y - 7, x + 7, y + 7), fill=INK, width=2); d.line((x - 7, y + 7, x + 7, y - 7), fill=INK, width=2); d.text((x + dx, y + dy), label, fill=INK, font=f)
d.text((8, 4), "CHART BY SUM of rest places read from files (sal_band2.py). Front on: across and up, mm about each rim's middle; 5 px a mm; drawn at size, no filter.", fill=INK, font=fb)
d.text((8, 24), "Nothing is posed; not a draw of the room; not how anything reads from the seat. Rows that lie behind one another fall on one another here.", fill=INK, font=fb)
vb = Z["v_band"]; vr = Z["v_rim"]; onrim = np.array([(np.linalg.norm(vr - p, axis=1) < 1e-6).any() for p in vb]); lipof = np.array([str(Z["v_riml"][np.argmin(np.linalg.norm(vr - p, axis=1))]) for p in vb])
for k, (key, title) in enumerate((("v", "VT102f (Vince, carried): rim rows and the band's 47 rows"), ("r", "Sal's rough (tip bfa3d3fa): rim rows; the two points"), ("f", "Sal's film (tip bfa3d3fa): rim rows; rows 26178, 26208"))):
    c = Z[f"{key}_c"]; d.rectangle((k * PW, TOP, (k + 1) * PW - 1, TOP + PH - 1), outline=(190, 190, 190)); d.text((k * PW + 8, TOP - 22), title, fill=INK, font=fb)
    x0, y0 = xy(k, c, c); d.line((k * PW + 4, y0, (k + 1) * PW - 4, y0), fill=(225, 225, 225)); d.line((x0, TOP + 4, x0, TOP + PH - 4), fill=(225, 225, 225)); d.line((k * PW + 12, TOP + PH - 14, k * PW + 12 + 10 * S, TOP + PH - 14), fill=INK, width=2); d.text((k * PW + 12 + 10 * S + 6, TOP + PH - 22), "10 mm", fill=INK, font=f)
    if key != "v":
        for p in Z[f"{key}_car"]: dot(k, p, c, CAR, 2)
    for p, l in zip(Z[f"{key}_rim"], Z[f"{key}_riml"]): dot(k, p, c, UP if str(l) == "upper" else LO, 3)
    if key == "v":
        for p, r in zip(vb, onrim): dot(k, p, c, BAND, 6, ring=bool(r), sq=not r)
    if key == "r":
        for p, lab, dx in zip(Z["r_two"], ("6479", "6481"), (-44, 12)): cross(k, p, c, lab, dx, -26)
    if key == "f":
        for p, lab, dx, dy in zip(Z["f_two"], ("26178", "26208"), (12, -20), (8, 12)): cross(k, p, c, lab, dx, dy)
y = TOP + PH + 8; x = 8
for col, kind, text in ((UP, "dot", "rim row over a head row that mouthRollUpper steps more (upper lip)"), (LO, "dot", "rim row over a head row that mouthRollLower steps more (lower lip)"), (BAND, "ring", "row of the found fault's band that is a rim row (VT102f)"), (BAND, "sq", "row of the band that is not a rim row (VT102f)")):
    if kind == "dot": d.ellipse((x, y + 2, x + 8, y + 10), fill=col)
    elif kind == "ring": d.ellipse((x - 1, y, x + 11, y + 12), outline=col, width=2)
    else: d.rectangle((x - 1, y, x + 11, y + 12), outline=col, width=2)
    d.text((x + 16, y - 2), text, fill=INK, font=f); x += 16 + int(d.textlength(text, font=f)) + 22
y += 24; d.ellipse((8, y + 3, 13, y + 8), fill=CAR); d.text((24, y - 2), "grey: the band's 47 places carried to Sal's by the rim's middle and half width alone, NOT row for row (the pieces are not one mesh: 2,369 / 2,366 / 583 points). Black crosses: the rows named in each title.", fill=INK, font=f)
out = "/dev/shm/mi/b5918_places_chart_by_sum.png"; im.save(out); b = open(out, "rb").read()
u = (vb - Z["v_c"]) / float(Z["v_w"]); print(f"pic_places.py: {out}: {W}x{Hh}, {len(b):,} B, sha256 {hashlib.sha256(b).hexdigest()}")
print(f"   by sum from places.npz: the band's 47 rows on VT102f: rim rows {int(onrim.sum())} (nearest rim row's lip: lower {int((onrim & (lipof == 'lower')).sum())}, upper {int((onrim & (lipof == 'upper')).sum())}); rows that are not rim rows {int((~onrim).sum())}")
print(f"   the band's lower-lip rim rows: across {u[onrim & (lipof == 'lower'), 0].min():+.3f}..{u[onrim & (lipof == 'lower'), 0].max():+.3f} of the rim's half width, up {u[onrim & (lipof == 'lower'), 1].min():+.3f}..{u[onrim & (lipof == 'lower'), 1].max():+.3f}; its upper-lip rim rows (across, up): {np.round(u[onrim & (lipof == 'upper')][:, :2], 3).tolist()}; its rows that are not rim rows: across {u[~onrim, 0].min():+.3f}..{u[~onrim, 0].max():+.3f}, up {u[~onrim, 1].min():+.3f}..{u[~onrim, 1].max():+.3f}, forward {u[~onrim, 2].min():+.3f}..{u[~onrim, 2].max():+.3f}")
ru = (Z["v_rim"] - Z["v_c"]) / float(Z["v_w"]); lw = np.array([str(x) for x in Z["v_riml"]]) == "lower"; print(f"   VT102f's rim rows: lower lip {int(lw.sum())}, across {ru[lw, 0].min():+.3f}..{ru[lw, 0].max():+.3f}; upper lip {int((~lw).sum())}, across {ru[~lw, 0].min():+.3f}..{ru[~lw, 0].max():+.3f}; upper-lip rim rows with |across| under 0.10: {int((np.abs(ru[~lw, 0]) < 0.10).sum())}, of them rows of the band: {int(sum(1 for p in Z['v_rim'][~lw][np.abs(ru[~lw, 0]) < 0.10] if (np.linalg.norm(vb - p, axis=1) < 1e-6).any()))}")
print("pic_places.py: a chart by sum; nothing posed, nothing of the room drawn")
