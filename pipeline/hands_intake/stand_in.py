#!/usr/bin/env python3
"""A stand-in for a file that has not come: the built film hand's clay written out as ONE UNRIGGED mesh, in another
scale, with other axes, in another place, as its bones stand in the file or with its four fingers spread.
  python3 pipeline/hands_intake/stand_in.py --pose bind|spread --out /tmp/x.glb [--side left] [--fat-mm 0.5 --tris 60000]
--fat-mm and --tris make ANOTHER hand of it, as a file that comes will be: every point pushed out along its normal,
and the triangles taken down, so that no point of it is a point of the built hand's any more.
"""
import argparse, copy, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import Glb, write_glb
from rig import Rig, rot, blend, apply, dense, mesh_of

SPREAD = [30.0, 10.0, -10.0, -30.0]  # as the spread stills of B1033 (3a)
SCALE = 7.3
TURN = rot([1, 2, 3], np.radians(7.0)) @ np.array([[1.0, 0, 0], [0, 0, -1.0], [0, 1.0, 0]])  # z up, then 7 degrees about a skew line
PLACE = np.array([0.4, -1.2, 2.0])

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--pose", default="bind")
    ap.add_argument("--side", default="left")
    ap.add_argument("--out", required=True)
    ap.add_argument("--ref", default=None)
    ap.add_argument("--fat-mm", type=float, default=0.0)
    ap.add_argument("--tris", type=int, default=0)
    a = ap.parse_args()
    ref = a.ref or f"public/models/hands/{a.side}-hand.film.glb"
    g = Glb(ref)
    rig = Rig(g)
    m = mesh_of(g, f"{a.side}_hand_clay_mesh")
    p, n = m["P"], m["N"]
    if a.pose == "spread":
        mats = blend(m["J"], m["W"], rig.skin(rig.spread(SPREAD, 1.0 if a.side == "left" else -1.0)))
        p, n = apply(mats, p, n)
    uv, f = m["UV"], m["F"]
    if a.fat_mm:
        p = p + n * a.fat_mm / 1000.0
    if a.tris:
        from intake import simplify, compact
        f = simplify(p, uv, f, a.tris)
        f, p, n, uv = compact(f, p, n, uv)
    p = SCALE * p @ TURN.T + PLACE
    n = n @ TURN.T
    mat = copy.deepcopy(g.json["materials"][m["material"]])
    texs, imgs, blobs = [], [], {}

    def walk(o):
        if isinstance(o, dict):
            if "index" in o and isinstance(o["index"], int):
                t = g.json["textures"][o["index"]]
                im = g.json["images"][t["source"]]
                blobs[len(imgs)] = g.view(im["bufferView"])
                imgs.append({"name": im.get("name"), "mimeType": im["mimeType"], "_blob": len(imgs)})
                texs.append({"source": len(imgs) - 1, "sampler": 0})
                o["index"] = len(texs) - 1
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(mat)
    arrays = {"p": (p.astype(np.float32), 34962), "n": (n.astype(np.float32), 34962), "uv": (uv.astype(np.float32), 34962), "i": (f.astype(np.uint32).reshape(-1), 34963)}
    gltf = {"asset": {"version": "2.0", "generator": "hands_intake stand_in"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "stand_in", "mesh": 0}],
            "meshes": [{"name": "stand_in", "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
            "accessors": [{"type": "VEC3", "_data": "p", "_minmax": True}, {"type": "VEC3", "_data": "n"}, {"type": "VEC2", "_data": "uv"}, {"type": "SCALAR", "_data": "i"}],
            "materials": [mat], "textures": texs, "images": imgs, "samplers": [g.json["samplers"][0]] if g.json.get("samplers") else [{}],
            "extensionsUsed": g.json.get("extensionsUsed", [])}
    size = write_glb(a.out, gltf, arrays, blobs)
    print(f"stand-in: {a.pose} pose of {ref}: {len(p)} points, {len(f)} triangles, {a.fat_mm} mm fatter, scale {SCALE}, turned, placed at {PLACE.tolist()}; {size} bytes -> {a.out}")
