"""Matched points for the two-view fit. System Python (numpy, Pillow, opencv, mediapipe), no Blender.

  python3 pipeline/heads/vince/fit_points.py <copy of F2> <copy of P2> <template_front.png> <template_front.json> <model .task> <out json>

Reads only COPIES of the sheets (never a file under references/approved). Writes one text file:
  front     the Face Landmarker's 478 points on F2's rest panel (pixels of the panel) and on the template's front drawing
  hairFront the outline of the head (hair included) on F2's rest panel, left and right edge per row
  profile   the front outline of the head on P2's left profile, one column per row (pixels of P2), and its back outline
The landmarker is MediaPipe's face_landmarker.task (float16, version 1): free, run on this machine's processor.
"""
import hashlib, json, sys
import numpy as np
from PIL import Image
import cv2
import mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision

f2, p2, tpng, tjson, model, out = sys.argv[1:7]
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=mpp.BaseOptions(model_asset_path=model), output_face_blendshapes=True, num_faces=1,
    min_face_detection_confidence=0.2, min_face_presence_confidence=0.2))


def marks(img):
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.asarray(img))))
    if not r.face_landmarks:
        raise SystemExit("no face found")
    L = [[round(p.x * img.size[0], 2), round(p.y * img.size[1], 2)] for p in r.face_landmarks[0]]
    B = {b.category_name: round(float(b.score), 3) for b in r.face_blendshapes[0]}
    return L, B


F2 = Image.open(f2).convert("RGB")
W, H = F2.size
panels = {"neutral": (0, 0, W // 2, H // 2), "open laugh": (W // 2, 0, W, H // 2), "scowl": (0, H // 2, W // 2, H), "sceptical side-eye": (W // 2, H // 2, W, H)}
rec = {"model": {"file": "face_landmarker.task", "sha256": hashlib.sha256(open(model, "rb").read()).hexdigest(),
                 "from": "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"},
       "panels": {k: list(v) for k, v in panels.items()}, "front": {}, "sheetFaces": {}}
for k, b in panels.items():
    L, B = marks(F2.crop(b))
    rec["sheetFaces"][k] = {"points": L, "finderWeights": {n: v for n, v in B.items() if v >= 0.05}}
rec["front"]["sheet"] = rec["sheetFaces"]["neutral"]["points"]
rec["front"]["template"], _ = marks(Image.open(tpng).convert("RGB"))
rec["front"]["templateView"] = json.load(open(tjson))


def outline(img, box, thr=22):
    a = np.asarray(img).astype(float)
    x0, y0, x1, y1 = box
    bg = np.median(a[y0:y1, x0:x0 + 30].reshape(-1, 3), axis=0)
    m = (np.abs(a[y0:y1, x0:x1] - bg).max(axis=2) > thr).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    rows = []
    for r in range(m.shape[0]):
        xs = np.where(m[r])[0]
        if len(xs):
            rows.append([int(r + y0), int(xs[0] + x0), int(xs[-1] + x0)])
    return rows


rec["hairFront"] = {"note": "row, left edge, right edge of the head on F2's rest panel (pixels of the panel)", "rows": outline(F2.crop(panels["neutral"]), (300, 60, 900, 460))}
rec["profile"] = {"note": "row, front edge, back edge of the head in left profile on P2 (pixels of P2)", "rows": outline(Image.open(p2).convert("RGB"), (960, 60, 1480, 640))}
json.dump(rec, open(out, "w"))
print("FIT_POINTS", len(rec["front"]["sheet"]), len(rec["front"]["template"]), len(rec["profile"]["rows"]), len(rec["hairFront"]["rows"]))
