"""What a head file costs to draw, and whether thinning dented its skin: read from the file alone.

    python3 pipeline/heads/donnie/file_facts.py public/assets/men/donnie-head.rough.glb [more files]

For each file: bytes; draws (primitives), meshes, triangles and points, in all and by node; the shape names on each
node; the parts a node holds (`_PART` and the node's `extras.partNumbers`, when the file has them); which nodes say
they cast the shadow; the pictures. And `dents`: on the skin (the node `head`; its points of part 0 when the file
tells parts apart), at rest and in each preset of donnie.json, the triangles whose own normal stands more than
`--turned` degrees (60) from the mean normal of the triangles round its three points and that are larger than
`--over` square mm (0.5), with where the worst are. A thinned mesh can fold a triangle over in a shape; this counts them.
"""
import argparse
import io
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import against_generated as ag  # noqa: E402


def moves(j, b, i):
    a = j["accessors"][i]
    if "sparse" not in a:
        return ag.acc(j, b, i).astype(float)
    out = np.zeros((a["count"], 3)) if "bufferView" not in a else ag.acc(j, b, i).astype(float)
    sp = a["sparse"]; n = sp["count"]
    iv = j["bufferViews"][sp["indices"]["bufferView"]]
    dt = {5125: "<u4", 5123: "<u2", 5121: "u1"}[sp["indices"]["componentType"]]
    idx = np.frombuffer(b, dt, n, iv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
    vv = j["bufferViews"][sp["values"]["bufferView"]]
    out[idx] = np.frombuffer(b, "<f4", n * 3, vv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(n, 3)
    return out


def dents(P, T, turned, over):
    """P in mm (the file's axes), T triangles. Points at one place are one point."""
    key = {}
    w = np.array([key.setdefault(tuple(np.round(p, 2)), len(key)) for p in P])
    t = w[T]
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    area = np.linalg.norm(n, axis=1) / 2
    acc = np.zeros((len(key), 3))
    for k in range(3):
        np.add.at(acc, t[:, k], n)
    round_ = acc[t[:, 0]] + acc[t[:, 1]] + acc[t[:, 2]] - 3 * n          # the neighbours' normals, its own taken out
    c = (n * round_).sum(1) / np.maximum(np.linalg.norm(n, axis=1) * np.linalg.norm(round_, axis=1), 1e-12)
    faces_front = round_[:, 2] / np.maximum(np.linalg.norm(round_, axis=1), 1e-12) > 0.3
    bad = (c < np.cos(np.radians(turned))) & (area > over) & faces_front
    return bad, area


def facts(path, presets, turned, over):
    j, b = ag.glb(path)
    out = dict(file=path, bytes=os.path.getsize(path), draws=0, meshes=0, triangles=0, points=0, byNode={}, pictures=[], castsShadow=[])
    for nd in j["nodes"]:
        if (nd.get("extras") or {}).get("castShadow"):
            out["castsShadow"].append(nd["name"])
        if "mesh" not in nd:
            continue
        m = j["meshes"][nd["mesh"]]
        names = (m.get("extras") or {}).get("targetNames", [])
        out["meshes"] += 1
        row = dict(draws=len(m["primitives"]), triangles=0, points=0, shapeNames=len(names), material=[j["materials"][p["material"]]["name"] for p in m["primitives"]])
        for pr in m["primitives"]:
            row["triangles"] += j["accessors"][pr["indices"]]["count"] // 3
            row["points"] += j["accessors"][pr["attributes"]["POSITION"]]["count"]
            if "_PART" in pr["attributes"]:
                num = ag.acc(j, b, pr["attributes"]["_PART"]).ravel().astype(int)
                nm = {v: k for k, v in (nd.get("extras") or {}).get("partNumbers", {}).items()}
                T = ag.acc(j, b, pr["indices"]).reshape(-1, 3)
                row["pointsByPart"] = {nm.get(int(k), str(int(k))): int(c) for k, c in zip(*np.unique(num, return_counts=True))}
                row["trianglesByPart"] = {nm.get(int(k), str(int(k))): int(c) for k, c in zip(*np.unique(num[T[:, 0]], return_counts=True))}
        out["byNode"][nd["name"]] = row
        for k in ("draws", "triangles", "points"):
            out[k] += row[k]
        if nd["name"] == "head":
            pr = m["primitives"][0]
            P = ag.acc(j, b, pr["attributes"]["POSITION"]).astype(float) * 1000.0
            T = ag.acc(j, b, pr["indices"]).reshape(-1, 3).astype(int)
            if "_PART" in pr["attributes"]:
                num = ag.acc(j, b, pr["attributes"]["_PART"]).ravel().astype(int)
                T = T[(num[T] == 0).all(1)]
            sh = {n: moves(j, b, t["POSITION"]) * 1000.0 for n, t in zip(names, pr.get("targets", []))}
            d = {}
            rest_bad, _a = dents(P, T, turned, over)
            for name, mix in [("rest", {})] + list(presets.items()) + [("each shape by itself at 1, summed", None)]:
                if mix is None:
                    n_new, worst_shape = 0, ("", 0)
                    for n in names:
                        bad, area = dents(P + sh[n], T, turned, over)
                        k = int((bad & ~rest_bad).sum())
                        n_new += k
                        if k > worst_shape[1]:
                            worst_shape = (n, k)
                    d[name] = dict(notTurnedAtRest=n_new, mostIn=list(worst_shape))
                    continue
                Q = P + sum(v * sh[n] for n, v in mix.items() if n in sh) if mix else P
                bad, area = dents(Q, T, turned, over)
                new_ = bad & ~rest_bad
                d[name] = dict(triangles=int(bad.sum()), notTurnedAtRest=int(new_.sum()), squareMm=round(float(area[bad].sum()), 1),
                               notTurnedAtRestAtMm=[[round(float(v), 0) for v in Q[T[i]].mean(0)] + [round(float(area[i]), 1)] for i in np.where(new_)[0][:8]])
            out["dents"] = dict(rule=f"skin triangles over {over} square mm, among triangles that face the front, turned more than {turned} degrees from the triangles round them; the file's axes: x his left, y up, z forward, mm from the eye line's middle; the fourth number is the triangle's size in square mm", skinTriangles=int(len(T)), **d)
    for im in j.get("images", []):
        bv = j["bufferViews"][im["bufferView"]]
        size = None
        try:
            from PIL import Image
            size = list(Image.open(io.BytesIO(b[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).size)
        except Exception:
            pass
        out["pictures"].append(dict(name=im.get("name"), kind=im.get("mimeType"), bytes=bv["byteLength"], px=size))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--turned", type=float, default=60.0)
    ap.add_argument("--over", type=float, default=0.5)
    a = ap.parse_args()
    presets = json.load(open(os.path.join(HERE, "donnie.json")))["presets"]
    presets = {k: {n: x for n, x in v.items() if isinstance(x, (int, float))} for k, v in presets.items() if isinstance(v, dict)}
    print(json.dumps([facts(f, presets, a.turned, a.over) for f in a.files], indent=1))


if __name__ == "__main__":
    main()
