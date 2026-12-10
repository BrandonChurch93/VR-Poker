# cardpx.py <still a .png> <still b .png (the card said away)> <card>: how many px of the picture show the card
# (the two stills differ by more than 8 of 255 in a colour), in the whole picture and inside the card's own
# outline as the camera sees it (from the card's drawn matrix in <still a>.hand.json).
import sys, json
import numpy as np
from PIL import Image, ImageDraw
fa, fb, c = sys.argv[1:4]
A = np.array(Image.open(fa).convert("RGB"), dtype=np.int16); B = np.array(Image.open(fb).convert("RGB"), dtype=np.int16)
H, W = A.shape[:2]; j = json.load(open(fa + ".hand.json"))
P = np.array(j["cam"]["proj"]).reshape(4, 4).T; V = np.array(j["cam"]["inv"]).reshape(4, 4).T; M = np.array(j["cards"][c]["m"]).reshape(4, 4).T
pts = []; ws = []
for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
    q = P @ (V @ (M @ np.array([x * 0.0635 / 2, 0, z * 0.089 / 2, 1.0]))); pts.append(((q[0] / q[3] + 1) / 2 * W, (1 - q[1] / q[3]) / 2 * H)); ws.append(q[3])
im = Image.new("1", (W, H), 0); ImageDraw.Draw(im).polygon(pts, fill=1); card = np.array(im, dtype=bool)
d = np.abs(A - B).max(axis=2); shows = d > 8
print(f"CARDPX tick {j['tick']} {c}, drawn at ({M[0,3]*1000:.1f}, {M[1,3]*1000:.2f}, {M[2,3]*1000:.1f}) mm, {W}x{H}: the card's outline from the camera {int(card.sum())} px (corners at {'; '.join(f'{x:.0f},{y:.0f}' for x, y in pts)}; all four before the camera: {all(w > 0 for w in ws)}); px of the whole picture that differ with the card away: {int(shows.sum())} (largest difference {int(d.max())} of 255); of them inside the outline {int((shows & card).sum())}")
