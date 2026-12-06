"""white_px.py <glb> <dir of one holes.mjs run with dumps> <tier> <left|right> <the run's --aim2head x,y,z> [mask out]

Lead's B1429 (6), B1442 (3): the white either side of the iris at 6x, by KIND OF SURFACE on the build. For each face of the
run (its `eye6x` picture and dump): the head's own points as the page held them (the dump; a face without a dump is passed over) and the eyeball as its sphere
(the file's own node's place and radius under the head's matrix) are drawn again through the picture's camera; a px is
the BALL's where the sphere is in front of every triangle of the head. Of the ball's px the DISC is the dark ones in the
lit picture (largest value of red, green, blue under DARK of 1), the largest such patch with the point of light inside
it filled; the WHITE is the rest. Printed for each face: the slit's px (all of the ball's), the disc's, the white's px
picture-left and picture-right of the disc (left of its leftmost column, right of its rightmost), the white's px over
and under the disc, each side's white as a share of the slit's px and of the slit's width, and the white's middle colour.
And the LOWER LID'S EDGE against the ball (B1442 (3) (b)): in each column of the slit, the head's px directly under the
ball's lowest px is the lid's edge as the camera sees it; its place on its own triangle is taken along the px's ray, and
its distance from the ball's middle less the ball's radius is how far the edge stands OFF the ball there (mm; under 0 it
is inside the ball). Printed: the middle and the most of that over the slit's columns and over the disc's columns alone.
Nothing here is a bar's reader: the lead's bars (0.15 or more a side; 0 px of gap) are read on these lines.
"""
import base64, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import fold_px as fp, mouth_read as mr
DARK = 0.25
glb, run, tier, side = sys.argv[1:5]; AIM = np.array([float(v) for v in sys.argv[5].split(',')]); g = mr.load(glb); h = g["head"]; T = h["T"]; part = h["part"]
nd = [n for n in g["json"]["nodes"] if n.get("name") == ("eyeball_L" if side == "left" else "eyeball_R")][0]; c0 = np.array(nd["translation"], float)
Rb = float(json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["eyeballRadiusM"])
rows = json.load(open(os.path.join(run, "%s.seat3x.rows.json" % tier))); aim_h = None
# the sphere: 48 rings of 96
th = np.linspace(0, np.pi, 49)[:, None]; ph = np.linspace(0, 2 * np.pi, 97)[None, :-1]
U = np.stack([np.sin(th) * np.cos(ph), np.cos(th) * np.ones_like(ph), np.sin(th) * np.sin(ph)], 2).reshape(-1, 3); ST = []
for i in range(48):
    for j in range(96):
        a = i * 96 + j; b = i * 96 + (j + 1) % 96; ST += [(a, b, a + 96), (b, b + 96, a + 96)]
ST = np.array(ST); out = {}; sheets = []
for r in rows:
    if not r["place"].endswith("6x") or not os.path.exists(os.path.join(run, "%s.%s.%s.dump.json" % (tier, r["face"], r["place"]))):
        continue
    f = r["face"]; d = json.load(open(os.path.join(run, "%s.%s.%s.dump.json" % (tier, f, r["place"])))); hd = [m for m in d["head"] if m["name"] == "head"][0]
    Pw = np.frombuffer(base64.b64decode(hd["points"]), "<f4").reshape(-1, 3).astype(float); M = np.array(hd["matrixWorld"], float).reshape(4, 4).T
    cw = (M @ np.r_[c0, 1.0])[:3]; cam = dict(r); cam["aimM"] = list((M @ np.r_[AIM, 1.0])[:3])      # the place's aim follows the head (holes.mjs --aim2follows 1)
    near = np.linalg.norm(Pw - cw, axis=1) < 0.07; Ts = np.where(near[T].all(1))[0]
    P2 = np.vstack([Pw, cw + Rb * U]); T2 = np.vstack([T[Ts], ST + len(Pw)])
    tb = fp.draw(P2, T2, cam); ball = tb >= len(Ts)
    A = np.asarray(Image.open(os.path.join(run, "%s.%s.%s.lit.png" % (tier, f, r["place"]))).convert("RGB"), float) / 255; mx = A.max(2)
    dk = ball & (mx < DARK); lab, n = ndimage.label(dk)
    if not n:
        out[f] = {"slitPx": int(ball.sum()), "discPx": 0}; continue
    big = 1 + int(np.argmax(ndimage.sum(dk, lab, range(1, n + 1)))); disc = ndimage.binary_fill_holes(lab == big) & ball; wh = ball & ~disc
    ys, xs = np.where(disc); wy, wx = np.where(wh); sx = np.where(ball.any(0))[0]; tot = int(ball.sum()); wd = int(sx.max() - sx.min() + 1)
    L = wx < xs.min(); R = wx > xs.max(); mid = (wx >= xs.min()) & (wx <= xs.max()); cy = ys.mean()
    out[f] = {"slitPx": tot, "discPx": int(disc.sum()), "whitePxPictureLeftAndRightOfTheDisc": [int(L.sum()), int(R.sum())], "whitePxOverAndUnderTheDisc": [int((mid & (wy < cy)).sum()), int((mid & (wy > cy)).sum())],
              "whiteShareOfTheSlitsPx": [round(float(L.sum()) / tot, 3), round(float(R.sum()) / tot, 3)], "slitWidthPx": wd, "discWidthPx": int(xs.max() - xs.min() + 1),
              "whiteShareOfTheSlitsWidth": [round(float(xs.min() - sx.min()) / wd, 3), round(float(sx.max() - xs.max()) / wd, 3)], "discShareOfTheSlitsWidth": round(float(xs.max() - xs.min() + 1) / wd, 3),
              "slitHeightAtTheDiscsMiddlePx": int(ball[:, int(round(xs.mean()))].sum()), "discHeightThere": int(disc[:, int(round(xs.mean()))].sum()),
              "whitesMiddleColour": [[int(v) for v in np.median((A * 255)[wh & (np.arange(A.shape[1])[None, :] < xs.min())], 0)] if L.any() else None, [int(v) for v in np.median((A * 255)[wh & (np.arange(A.shape[1])[None, :] > xs.max())], 0)] if R.any() else None]}
    eye_ = np.array(cam["placeM"], float); f_ = np.array(cam["aimM"], float) - eye_; f_ /= np.linalg.norm(f_); r_ = np.cross(f_, [0, 1, 0]); r_ /= np.linalg.norm(r_); u_ = np.cross(r_, f_); s_ = 480 / np.tan(np.radians(cam["fovDeg"]) / 2)
    off = {}
    for x in sx:
        yb = int(np.where(ball[:, x])[0].max())
        if yb + 1 >= 960 or not (0 <= tb[yb + 1, x] < len(Ts)):
            continue
        dr = f_ + ((x + 0.5 - 480) / s_) * r_ - ((yb + 1.5 - 480) / s_) * u_; a_, b_, c_ = Pw[T[Ts[tb[yb + 1, x]]]]; n_ = np.cross(b_ - a_, c_ - a_); t_ = ((a_ - eye_) @ n_) / (dr @ n_)
        off[int(x)] = float(np.linalg.norm(eye_ + t_ * dr - cw) - Rb) * 1e3
    ov = np.array(list(off.values())); od = np.array([v for k, v in off.items() if xs.min() <= k <= xs.max()])
    out[f]["lowerLidsEdgeStandsOffTheBallMm"] = {"columns": len(ov), "middle": round(float(np.median(ov)), 2), "most": round(float(ov.max()), 2), "least": round(float(ov.min()), 2), "underTheDiscMiddle": round(float(np.median(od)), 2) if len(od) else None, "underTheDiscMost": round(float(od.max()), 2) if len(od) else None}
    by, bx = np.where(ball); x0 = max(int(bx.min()) - 40, 0); x1 = min(int(bx.max()) + 40, 960); y0 = max(int(by.min()) - 40, 0); y1 = min(int(by.max()) + 40, 960)
    o = (A * 255).astype(np.uint8).copy(); o[wh] = (0, 255, 0); o[disc] = (255, 0, 0); sheets.append(np.concatenate([(A * 255).astype(np.uint8)[y0:y1, x0:x1], o[y0:y1, x0:x1]], 0))
print(json.dumps({"glb": os.path.basename(glb), "tier": tier, "eye": side, "faces": out}, indent=1))
if len(sys.argv) > 6 and sheets:
    hh = max(s.shape[0] for s in sheets); cv = np.zeros((hh, sum(s.shape[1] + 8 for s in sheets), 3), np.uint8); x = 0
    for s in sheets:
        cv[:s.shape[0], x:x + s.shape[1]] = s; x += s.shape[1] + 8
    Image.fromarray(cv).save(sys.argv[6])
