"""The colour of the iris's ring (the iris outside the pupil), read by one rule on the sheet's tile, on the render
beside it, and in the head file itself (B557).

    python3 pipeline/heads/donnie/iris_ring.py --pair <rest_front pair> [--pair ...] --glb <head.glb> [--glb ...]

In a pair made by compose_pack.py (two halves 600 x 680, 2 pixels a millimetre, the eye line on row 250, the pupils
92.16 mm apart): for each eye of each half the pupil's middle is the middle of the pixels darker than `PUPIL_UNDER`
within 14 pixels of where the frame puts it. The ring is every pixel between `RING` pixels of that middle (the pupil
ends at 9.6 pixels and the iris at 17.0 by donnie.json's eye angles on a 23.5 mm ball) lying within 40 degrees of
level on either side, so the part of the iris under the upper lid and its shadow is not read; pixels lighter than the
ring's median by more than 50 (the lamp's point of light) are left out. Mean sRGB, 0 to 255, and the pupil's own mean
(pixels within 6 pixels of the middle) for comparison.

In a head file (the eyeballs carry no picture; their colour is COLOR_0 on their points): the eyeball's points lying
between the pupil's angle + 0.5 degree and the iris's angle + 0.5 degree from straight ahead (the rows of points of
the iris: four in the film file, two in the rough one, which has none between); their COLOR_0 (linear in the file)
turned to sRGB; mean over the points, and the pupil's points (inside the pupil's angle - 1 degree) likewise. No light
is in that number.
"""
import argparse
import json
import math
import os
import struct

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, "donnie.json")))
PX = 2.0; MID = 300; EYE_ROW = 250; HALF = 600; GAP = 12
PUPIL_UNDER = 60; RING = (11.5, 15.5); WEDGE_DEG = 40.0


def ring_in_half(a):
    out = {}
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    light = a.mean(2)
    for name, sgn in (("pictureLeft", -1), ("pictureRight", 1)):
        gx = MID + sgn * 92.16          # half the pupils' distance, 46.08 mm, at 2 pixels a millimetre
        near = (np.hypot(xx - gx, yy - EYE_ROW) < 14) & (light < PUPIL_UNDER)
        if near.sum() < 20:
            near = (np.hypot(xx - gx, yy - EYE_ROW) < 14) & (light < np.percentile(light[np.hypot(xx - gx, yy - EYE_ROW) < 14], 25))
        cx, cy = float(xx[near].mean()), float(yy[near].mean())
        r = np.hypot(xx - cx, yy - cy)
        ang = np.degrees(np.arctan2(np.abs(yy - cy), np.abs(xx - cx)))
        ring = (r >= RING[0]) & (r <= RING[1]) & (ang <= WEDGE_DEG)
        keep = ring & (light <= np.median(light[ring]) + 50)
        pupil = r <= 6
        out[name] = dict(middle=[round(cx, 1), round(cy, 1)], pixels=int(keep.sum()), leftOutAsLight=int(ring.sum() - keep.sum()),
                         ringMeanSRGB=[round(float(v), 1) for v in a[keep].mean(0)], pupilMeanSRGB=[round(float(v), 1) for v in a[pupil].mean(0)])
    both = np.mean([out[k]["ringMeanSRGB"] for k in out], 0)
    out["bothEyesRingMeanSRGB"] = [round(float(v), 1) for v in both]
    out["bothEyesPupilMeanSRGB"] = [round(float(v), 1) for v in np.mean([out[k]["pupilMeanSRGB"] for k in ("pictureLeft", "pictureRight")], 0)]
    return out


def of_pair(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float)
    s, r = ring_in_half(a[:, :HALF]), ring_in_half(a[:, HALF + GAP:2 * HALF + GAP])
    dif = [round(r["bothEyesRingMeanSRGB"][k] - s["bothEyesRingMeanSRGB"][k], 1) for k in range(3)]
    return dict(sheet=s, render=r, renderLessSheet=dif, eachChannelWithin15=bool(max(abs(v) for v in dif) <= 15))


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255.0


def of_glb(path):
    raw = open(path, "rb").read()
    n = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20:20 + n]); bin_ = raw[20 + n + 8:]

    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]
        w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        dt, sz, norm = {5126: ("<f4", 4, 1.0), 5123: ("<u2", 2, 65535.0), 5121: ("u1", 1, 255.0)}[a["componentType"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0); stride = v.get("byteStride", sz * w)
        rows = np.frombuffer(bin_, np.uint8, stride * (a["count"] - 1) + sz * w, off)
        got = np.array([rows[k * stride:k * stride + sz * w].view(dt) for k in range(a["count"])], float)
        return got / norm if a.get("normalized") or a["componentType"] != 5126 else got
    e = D["eye"]; out = {}
    for nd in j["nodes"]:
        if not str(nd.get("name", "")).startswith("eyeball") or "mesh" not in nd:
            continue
        pr = j["meshes"][nd["mesh"]]["primitives"][0]
        P = acc(pr["attributes"]["POSITION"]); C = to_srgb(acc(pr["attributes"]["COLOR_0"])[:, :3])
        v = P - (P.max(0) + P.min(0)) / 2
        deg = np.degrees(np.arccos(np.clip(v[:, 2] / np.linalg.norm(v, axis=1), -1, 1)))     # the head looks along +z in the file
        ring = (deg >= e["pupilDeg"] + 0.5) & (deg <= e["irisDeg"] + 0.5); pupil = deg <= e["pupilDeg"] - 1
        out[nd["name"]] = dict(ringRowsDegrees=sorted(set(float(x) for x in np.round(deg[ring], 1))), ringPoints=int(ring.sum()), ringMeanSRGB=[round(float(x), 1) for x in C[ring].mean(0)],
                               pupilPoints=int(pupil.sum()), pupilMeanSRGB=[round(float(x), 1) for x in C[pupil].mean(0)],
                               hasAPicture="TEXCOORD_0" in pr["attributes"] and "baseColorTexture" in j["materials"][pr["material"]].get("pbrMetallicRoughness", {}))
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", action="append", default=[]); ap.add_argument("--glb", action="append", default=[]); ap.add_argument("--out")
    a = ap.parse_args()
    res = dict(rule=__doc__.split("\n\n", 2)[2].strip(), pairs={os.path.basename(p): of_pair(p) for p in a.pair}, files={os.path.basename(g): of_glb(g) for g in a.glb})
    if a.out:
        json.dump(res, open(a.out, "w"), indent=1)
    print(json.dumps(dict(pairs=res["pairs"], files=res["files"])))
