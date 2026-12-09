"""edge_seat.py <glb> <dir of one holes.mjs run with dumps> <tier> <left|right> <the run's --aim2head x,y,z> [face ...]

The lower lid's edge AS THE SEAT'S CAMERA SEES IT at 6x (lead's B1468 (5), B1493 (4): "a small stepped notch" in the
lower lid's edge). As white_px.py: the head's points as the page held them (the dump) and the eyeball as its sphere are
drawn again through the picture's camera; in each px column of the slit the ball's lowest px is where the lower lid's
edge crosses the ball. Printed for each face: that row every STEP columns, how far the edge stands off the ball there
(mm), and the STEP: the largest change of the row between columns SPAN px apart, with its column as a share of the
slit's width from picture-left. Nothing here is a bar's reader.
"""
import base64, json, os, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.environ.get("TRIPO_DIR") or os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import fold_px as fp, mouth_read as mr
SPAN = 6; STEP = 12
glb, run, tier, side = sys.argv[1:5]; AIM = np.array([float(v) for v in sys.argv[5].split(',')]); want = sys.argv[6:]; g = mr.load(glb); h = g["head"]; T = h["T"]
nd = [n for n in g["json"]["nodes"] if n.get("name") == ("eyeball_L" if side == "left" else "eyeball_R")][0]; c0 = np.array(nd["translation"], float)
Rb = float(json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["eyeballRadiusM"])
rows = json.load(open(os.path.join(run, "%s.seat3x.rows.json" % tier)))
th = np.linspace(0, np.pi, 49)[:, None]; ph = np.linspace(0, 2 * np.pi, 97)[None, :-1]
U = np.stack([np.sin(th) * np.cos(ph), np.cos(th) * np.ones_like(ph), np.sin(th) * np.sin(ph)], 2).reshape(-1, 3); ST = []
for i in range(48):
    for j in range(96):
        a = i * 96 + j; b = i * 96 + (j + 1) % 96; ST += [(a, b, a + 96), (b, b + 96, a + 96)]
ST = np.array(ST); out = {}
for r in rows:
    f = r["face"]; dp = os.path.join(run, "%s.%s.%s.dump.json" % (tier, f, r["place"]))
    if not r["place"].endswith("6x") or not os.path.exists(dp) or (want and f not in want):
        continue
    d = json.load(open(dp)); hd = [m for m in d["head"] if m["name"] == "head"][0]
    Pw = np.frombuffer(base64.b64decode(hd["points"]), "<f4").reshape(-1, 3).astype(float); M = np.array(hd["matrixWorld"], float).reshape(4, 4).T
    cw = (M @ np.r_[c0, 1.0])[:3]; cam = dict(r); cam["aimM"] = list((M @ np.r_[AIM, 1.0])[:3])
    near = np.linalg.norm(Pw - cw, axis=1) < 0.07; Ts = np.where(near[T].all(1))[0]
    tb = fp.draw(np.vstack([Pw, cw + Rb * U]), np.vstack([T[Ts], ST + len(Pw)]), cam); ball = tb >= len(Ts)
    eye_ = np.array(cam["placeM"], float); f_ = np.array(cam["aimM"], float) - eye_; f_ /= np.linalg.norm(f_); r_ = np.cross(f_, [0, 1, 0]); r_ /= np.linalg.norm(r_); u_ = np.cross(r_, f_); s_ = 480 / np.tan(np.radians(cam["fovDeg"]) / 2)
    sx = np.where(ball.any(0))[0]; low = np.array([int(np.where(ball[:, x])[0].max()) for x in sx]); top = np.array([int(np.where(ball[:, x])[0].min()) for x in sx]); off = np.full(len(sx), np.nan)
    for i, x in enumerate(sx):
        yb = low[i]
        if yb + 1 < 960 and 0 <= tb[yb + 1, x] < len(Ts):
            dr = f_ + ((x + 0.5 - 480) / s_) * r_ - ((yb + 1.5 - 480) / s_) * u_; a_, b_, c_ = Pw[T[Ts[tb[yb + 1, x]]]]; n_ = np.cross(b_ - a_, c_ - a_); off[i] = float(np.linalg.norm(eye_ + ((a_ - eye_) @ n_) / (dr @ n_) * dr - cw) - Rb) * 1e3
    cont = np.diff(sx) == 1; dl = np.abs(low[SPAN:] - low[:-SPAN]).astype(float); ok = np.array([cont[i:i + SPAN].all() for i in range(len(dl))]); dl[~ok] = 0
    # the step: the row's change over SPAN columns less what a straight line through the 2 * SPAN columns round it gives
    bend = np.zeros(len(sx))
    for i in range(SPAN, len(sx) - SPAN):
        bend[i] = abs(low[i - SPAN] - 2 * low[i] + low[i + SPAN])
    i = int(np.argmax(dl)); j = int(np.argmax(bend)); mmpx = float(np.linalg.norm(cw - eye_)) / s_ * 1e3
    out[f] = {"slitColumns": len(sx), "mmAPx": round(mmpx, 3), "rowOfTheEdgeEvery%dColumns" % STEP: [int(v) for v in low[::STEP]], "rowOfTheUpperEdge": [int(v) for v in top[::STEP]], "offTheBallMm": [None if not np.isfinite(v) else round(float(v), 1) for v in off[::STEP]],
              "largestChangeOver%dColumnsPx" % SPAN: int(dl[i]), "atShareOfTheWidth": round(float(i + SPAN / 2) / len(sx), 3),
              "largestBendOver%dColumnsEitherSidePx" % SPAN: int(bend[j]), "bendAtShareOfTheWidth": round(float(j) / len(sx), 3)}
print(json.dumps({"glb": os.path.basename(glb), "tier": tier, "eye": side, "faces": out}))
