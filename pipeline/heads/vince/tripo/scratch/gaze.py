import sys, numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
from PIL import Image
model = sys.argv[1]
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path=model), num_faces=1))
def luma_iris(img, a, b, top, bot):
    # the dark iris along the line of the two corners, by pixels: columns between the corners whose darkest part is under a threshold
    return None
for p in sys.argv[2:]:
    im = Image.open(p).convert('RGB'); w, h = im.size
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.asarray(im))))
    if not r.face_landmarks: print(p, 'no face'); continue
    lm = np.array([[q.x * w, q.y * h] for q in r.face_landmarks[0]])
    print(p.split('/')[-1])
    for side, (inner, outer, ic, ring, up, lo) in {'his right': (133, 33, 468, [469, 470, 471, 472], 159, 145), 'his left': (362, 263, 473, [474, 475, 476, 477], 386, 374)}.items():
        a, b, c = lm[inner], lm[outer], lm[ic]; d = b - a; t = float(((c - a) @ d) / (d @ d)); wd = float(np.linalg.norm(d)); rr = lm[ring]
        iw = float(max(np.linalg.norm(rr[0] - rr[2]), np.linalg.norm(rr[1] - rr[3])))
        print('  %s: iris middle along the opening %.3f; iris width over opening width %.3f; opening %.1f px wide, %.1f px high; inner corner %s outer %s iris %s' % (side, t, iw / wd, wd, float(np.linalg.norm(lm[up] - lm[lo])), a.round(1).tolist(), b.round(1).tolist(), c.round(1).tolist()))

def by_pixels(p, corners):
    im = np.asarray(Image.open(p).convert('RGB')).astype(float); L = im @ np.array([0.2126, 0.7152, 0.0722])
    out = {}
    for side, (a, b, hgt) in corners.items():
        d = b - a; wd = np.linalg.norm(d); u = d / wd; n = np.array([-u[1], u[0]])
        ts = np.arange(-0.1, 1.1, 1.0 / (wd * 2)); ss = np.arange(-0.6 * hgt, 0.6 * hgt, 0.5)
        pts = a[None, None] + ts[:, None, None] * d[None, None] + ss[None, :, None] * n[None, None]
        v = L[np.clip(pts[:, :, 1].round().astype(int), 0, L.shape[0] - 1), np.clip(pts[:, :, 0].round().astype(int), 0, L.shape[1] - 1)]
        dark = v < 70                                   # the iris and pupil
        cnt = dark.sum(1) * 0.5                         # px of dark down each column
        col = cnt >= 0.25 * hgt
        idx = np.where(col)[0]
        if not len(idx): out[side] = None; continue
        runs = np.split(idx, np.where(np.diff(idx) > 1)[0] + 1); best = max(runs, key=len)
        t0, t1 = ts[best[0]], ts[best[-1]]
        white = (v > 150).sum(1) * 0.5 >= 0.15 * hgt
        wl = int(white[:best[0]].sum()) * 0.5; wr = int(white[best[-1] + 1:].sum()) * 0.5
        out[side] = {'irisMiddleAlongOpening': round(float((t0 + t1) / 2), 3), 'irisWidthOverOpening': round(float(t1 - t0), 3), 'whitePxInnerSide': wl, 'whitePxOuterSide': wr}
    return out
import json
for p in sys.argv[2:]:
    im = Image.open(p).convert('RGB'); w, h = im.size
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.asarray(im))))
    lm = np.array([[q.x * w, q.y * h] for q in r.face_landmarks[0]])
    c = {'his right': (lm[133], lm[33], float(np.linalg.norm(lm[159] - lm[145]))), 'his left': (lm[362], lm[263], float(np.linalg.norm(lm[386] - lm[374])))}
    print(p.split('/')[-1], 'by pixels', json.dumps(by_pixels(p, c)))
