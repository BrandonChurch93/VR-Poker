"""The same 478 places of the face found on two heads, each lifted onto its own surface.

  python3 pipeline/heads/vince/tripo/landmarks.py <face_landmarker.task> <head.glb> <its front still through the proof camera> <out.json> [debug.jpg]

System Python (numpy, Pillow, mediapipe), no Blender. The finder is MediaPipe's face_landmarker.task (float16, version 1,
free, on this machine's processor), the one the old head's fit used. Each found pixel is lifted to the nearest place of
the head's surface that the proof camera sees through that pixel (the camera of tripo.json proof, front view).
The places are in the head's own frame (glTF: x his left, y up, z to the front; the root's step is not in them).
"""
import hashlib, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw
import mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision

MODEL, GLB, STILL, OUT = sys.argv[1:5]
DEBUG = sys.argv[5] if len(sys.argv) > 5 else None
HERE = os.path.dirname(os.path.abspath(__file__))
PRF = json.load(open(os.path.join(HERE, "tripo.json")))["proof"]


def read_glb(path):
    b = open(path, "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + jl]); bin_ = b[20 + jl + 8:]
    CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}

    def acc(i):
        a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(bin_, CT[a["componentType"]], a["count"] * NC[a["type"]], o).reshape(a["count"], NC[a["type"]])
    out = []
    for node in j["nodes"]:
        if "mesh" not in node or node.get("name") == "toothpick":
            continue
        t = np.array(node.get("translation", [0, 0, 0]), dtype=float)
        for p in j["meshes"][node["mesh"]]["primitives"]:
            out.append((acc(p["attributes"]["POSITION"]).astype(float) + (t if node.get("name") != "head" else 0), acc(p["indices"]).reshape(-1, 3).astype(np.int64)))
    return out


def seen_places(prims, size, n=26):
    """the nearest place of the surface seen through each pixel: every triangle laid as a grid of places, the nearest kept."""
    S = size; c, h, d = PRF["views"]["front"]
    f = PRF["lensMm"] / PRF["sensorMm"] * S[1]; dist = h * PRF["lensMm"] / PRF["sensorMm"]
    cam = np.array([c[0], c[2], -c[1] + dist])                     # Blender (x, y, z) is glTF (x, z, -y); the camera looks along -z of glTF
    g = [(i / n, j_ / n) for i in range(n + 1) for j_ in range(n + 1 - i)]
    best = np.full(S[0] * S[1], np.inf); place = np.zeros((S[0] * S[1], 3))
    for P, T in prims:
        a, b_, c_ = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
        for u, v in g:
            Q = a * (1 - u - v) + b_ * u + c_ * v
            dep = cam[2] - Q[:, 2]
            col = np.round(S[0] / 2 + (Q[:, 0] - cam[0]) * f / dep).astype(int); row = np.round(S[1] / 2 - (Q[:, 1] - cam[1]) * f / dep).astype(int)
            ok = (col >= 0) & (col < S[0]) & (row >= 0) & (row < S[1])
            k = row[ok] * S[0] + col[ok]; dd = dep[ok]; Qk = Q[ok]
            o = np.argsort(dd)[::-1]                               # the nearest written last
            k, dd, Qk = k[o], dd[o], Qk[o]
            m = dd < best[k]
            best[k[m]] = dd[m]; place[k[m]] = Qk[m]
    return best.reshape(S[1], S[0]), place.reshape(S[1], S[0], 3)


img = Image.open(STILL).convert("RGB")
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=mpp.BaseOptions(model_asset_path=MODEL), output_face_blendshapes=True, num_faces=1,
    min_face_detection_confidence=0.2, min_face_presence_confidence=0.2))
r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.asarray(img))))
if not r.face_landmarks:
    raise SystemExit("no face found")
L = np.array([[p.x * img.size[0], p.y * img.size[1]] for p in r.face_landmarks[0]])
depth, place = seen_places(read_glb(GLB), img.size)
out = []; hit = []
for x, y in L:
    # Of the pixel and its eight neighbours, the place nearest the camera. MEASURED at 5978d3eb: with the nearest pixel
    # alone, 100 of 430 pairs of places lay up to 313 mm apart in depth, because a pixel no grid place of the front
    # surface fell into kept a place of the back of the head.
    c0, r0 = int(np.floor(x)), int(np.floor(y)); bestd, bp = np.inf, None
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            rr, cc = r0 + dr, c0 + dc
            if 0 <= rr < img.size[1] and 0 <= cc < img.size[0] and depth[rr, cc] < bestd:
                bestd, bp = depth[rr, cc], place[rr, cc]
    hit.append(bp is not None); out.append([round(float(v), 5) for v in bp] if bp is not None else None)
json.dump({"model": {"file": "face_landmarker.task", "sha256": hashlib.sha256(open(MODEL, "rb").read()).hexdigest()},
           "head": {"file": os.path.basename(GLB), "sha256": hashlib.sha256(open(GLB, "rb").read()).hexdigest()},
           "pixels": [[round(float(a), 2), round(float(b), 2)] for a, b in L], "placesM": out, "onTheSurface": int(sum(hit)),
           "finderWeights": {b.category_name: round(float(b.score), 3) for b in r.face_blendshapes[0] if b.score >= 0.05}}, open(OUT, "w"))
print("found", len(L), "lifted", sum(hit))
if DEBUG:
    d = ImageDraw.Draw(img)
    for (x, y), h_ in zip(L, hit):
        d.ellipse([x - 1.6, y - 1.6, x + 1.6, y + 1.6], fill=(0, 255, 0) if h_ else (255, 0, 0))
    img.save(DEBUG, quality=90)
