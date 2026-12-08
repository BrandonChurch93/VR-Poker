"""Which lines from the front reach an eyeball, and what of the ball they reach: a map in text, per mix of shapes.

  .tools/blender/blender --background --python pipeline/heads/donnie/eye_map.py -- <head.glb> "<mix>;<mix>..." [stepMm] [eyeball_L,eyeball_R]

A mix is a preset's name from donnie.json ("open laugh"), or name=value pairs with commas ("eyeBlinkLeft=1,eyeBlinkRight=1"),
or nothing (rest). Lines run from the front, `stepMm` apart (0.75), over 27 mm each side of the ball's middle and from
14 mm above it to 16 under. A line that meets no skin before the ball's front surface is marked by where on the ball it
lands, as an angle at the ball's middle from straight ahead:

  #  the iris and its rim (under 23.5 degrees)      o  the white (to 58 degrees)
  P  the ball's side past 58 degrees, where eye.whiteShade has brought the white to its side colour [172, 124, 110]
  .  skin first                                     blank: beside the ball

Under the map: | is the ball's middle, + 20 mm to each side. Counts of each mark follow, with the square millimetres.
Only the head's skin stops a line (the file's `head` mesh); the eyeball is taken as a ball of eye.radiusMm.
"""
import json
import math
import os
import sys
import types

for _m in ("PIL", "PIL.Image", "PIL.ImageDraw", "scipy", "scipy.ndimage", "scipy.spatial"):      # Blender's python has neither; nothing here draws
    sys.modules.setdefault(_m, types.ModuleType(_m))
sys.modules["scipy"].ndimage = sys.modules["scipy.ndimage"]; sys.modules["scipy.spatial"].cKDTree = None
sys.modules["PIL"].Image = sys.modules["PIL.Image"]; sys.modules["PIL"].ImageDraw = sys.modules["PIL.ImageDraw"]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
import against_generated as ag  # noqa: E402
from mathutils import Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402

D = json.load(open(os.path.join(HERE, "donnie.json")))
R = D["eye"]["radiusMm"]


def sparse(j, b, i):
    a = j["accessors"][i]
    if "bufferView" in a and "sparse" not in a:
        return ag.acc(j, b, i).astype(float)
    out = np.zeros((a["count"], 3))
    if "sparse" in a:
        sp = a["sparse"]; n = sp["count"]
        iv = j["bufferViews"][sp["indices"]["bufferView"]]
        dt = {5125: "<u4", 5123: "<u2", 5121: "u1"}[sp["indices"]["componentType"]]
        idx = np.frombuffer(b, dt, n, iv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
        vv = j["bufferViews"][sp["values"]["bufferView"]]
        out[idx] = np.frombuffer(b, "<f4", n * 3, vv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(n, 3)
    return out


def load(f):
    """the file's meshes in the head's own frame (mm; x his left, y minus = front, z up from the eye line), each with its shapes"""
    j, b = ag.glb(f)
    step = np.array(j["nodes"][j["scenes"][0]["nodes"][0]].get("translation", [0, 0, 0]), float)
    rest = ag.meshes(f); out = {}
    for nd in j["nodes"]:
        if "mesh" not in nd:
            continue
        m = j["meshes"][nd["mesh"]]; names = (m.get("extras") or {}).get("targetNames", [])
        for k, pr in enumerate(m["primitives"]):
            key = nd["name"] + ("" if k == 0 else ".%d" % k)
            P0, T = rest[key]; P = ag.to_frame(P0 - step)
            out[key] = dict(P=P, T=T, shapes={n: ag.to_frame(P0 - step + sparse(j, b, t["POSITION"])) - P for n, t in zip(names, pr.get("targets", []))})
    return out


def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    f = a[0]; mixes = a[1].split(";") if len(a) > 1 else [""]
    step = float(a[2]) if len(a) > 2 else 0.75
    sides = a[3].split(",") if len(a) > 3 else ["eyeball_L", "eyeball_R"]
    M = load(f)
    tris = [tuple(int(i) for i in t) for k, v in M.items() if k.startswith("head") for t in v["T"] + sum(len(M[q]["P"]) for q in M if q.startswith("head") and q < k)]
    HP = np.concatenate([M[k]["P"] for k in sorted(M) if k.startswith("head")])
    eyes = {k: (M[k]["P"].min(0) + M[k]["P"].max(0)) / 2 for k in sides}
    out = {}
    for mx in mixes:
        mix = D["presets"][mx] if mx in D["presets"] else {n.split("=")[0]: float(n.split("=")[1]) for n in mx.split(",") if n}
        Q = HP.copy()
        for n, v in mix.items():
            dd = [M[k]["shapes"].get(n) for k in sorted(M) if k.startswith("head")]
            if all(d is not None for d in dd):
                Q = Q + v * np.concatenate(dd)
        bvh = BVHTree.FromPolygons([Vector(p) for p in Q], tris)
        for side in sides:
            c = eyes[side]
            print("==", mx or "rest", side, "(the picture's left is his right)")
            xs = np.arange(-27, 27.01, step); zs = np.arange(14, -16.01, -step)
            n = dict(iris=0, white=0, side=0)
            for dz in zs:
                row = ""
                for dx in xs:
                    h, _n, _fi, _d = bvh.ray_cast(Vector((c[0] + dx, c[1] - 300.0, c[2] + dz)), Vector((0, 1, 0)))
                    r2 = R * R - dx * dx - dz * dz
                    if r2 <= 0:
                        row += " "
                        continue
                    if h is None or h.y > c[1] - math.sqrt(r2):
                        ang = math.degrees(math.acos(min(1.0, math.sqrt(r2) / R)))
                        k = "iris" if ang < D["eye"]["irisDeg"] + D["eye"]["rimDeg"] else ("white" if ang < D["eye"]["whiteShade"]["toDeg"] else "side")
                        n[k] += 1
                        row += dict(iris="#", white="o", side="P")[k]
                    else:
                        row += "."
                print("%6.1f " % dz + row)
            print("       " + "".join(("|" if abs(x) < step / 2 else ("+" if abs(abs(x) - 20) < step / 2 else " ")) for x in xs))
            out[f"{mx or 'rest'} {side}"] = {k: dict(lines=v, squareMm=round(v * step * step, 2)) for k, v in n.items()}
    print("EYE_MAP", json.dumps(out))


if __name__ == "__main__":
    main()
