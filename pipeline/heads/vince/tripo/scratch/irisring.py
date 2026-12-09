# irisring.py <pair, sheet tile left, render right>: the iris by radius: mean sRGB of the disc inside 0.45 of the iris's
# half width (where a pupil would sit) and of the ring from 0.6 to 0.9 of it, both eyes, lit points (any channel over 110) left out
import sys, json, subprocess, numpy as np
from PIL import Image
R = '/home/user/workspace/VR-Poker'
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
out = {}
for name, x0 in (('sheet', 0), ('this', 1200)):
    j = json.loads(subprocess.run(['python3', R + '/pipeline/heads/vince/eye_measure.py', sys.argv[1], str(x0), '0', str(x0 + 1200), '896'], capture_output=True, text=True, cwd=R).stdout)
    A = im[:, x0:x0 + 1200]; yy, xx = np.mgrid[0:896, 0:1200]; rows = []
    for e in j['eyes']:
        b = e['px']['iris']; o = e['px']['opening']; cx, cy, rad = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[2] - b[0]) / 2
        r = np.hypot(xx - cx, yy - cy) / rad; inside = (yy > o[1] + 1) & (yy < o[3] - 1) & (A.max(2) < 110)
        d = inside & (r < 0.45); g = inside & (r >= 0.6) & (r <= 0.9)
        rows.append({"pupilDisc": [round(float(A[:, :, k][d].mean()), 1) for k in range(3)], "ring": [round(float(A[:, :, k][g].mean()), 1) for k in range(3)], "ringPixels": int(g.sum()), "irisHalfWidePx": round(rad, 1)})
    out[name] = {"eyes": rows, "ringMean": [round(float(np.mean([e["ring"][k] for e in rows])), 1) for k in range(3)], "pupilDiscMean": [round(float(np.mean([e["pupilDisc"][k] for e in rows])), 1) for k in range(3)]}
out["ringThisLessSheet"] = [round(out["this"]["ringMean"][k] - out["sheet"]["ringMean"][k], 1) for k in range(3)]
print(json.dumps(out))
