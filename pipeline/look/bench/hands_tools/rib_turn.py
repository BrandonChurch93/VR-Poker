"""By how much the weave's ribs turn from one face of the sleeve to the next, read off hand files.

    python3 rib_turn.py FILE.glb ... [--over 34]

Each flat face of the cloth draws the ribs as straight lines. On the sleeve under the hem and short of its far end (the sheet's v from 0.21 to 1)
the rib's own line is laid on each face (the sheet's 120 ribs round and 134 along) and, for each pair of faces that
share an edge, the angle between the two lines in space is read: the tube's own turn, the gathers and any dent are
all in it. Printed for each file: the faces and edges read, the median, the 95th of 100 and the most, and how many
edges turn the rib by more than `over` degrees.

MEASURED Dec 7, 2026: the files of pass 46 (dents 4.8 mm deep, 7 round the arm, in the mesh) read 98 and 65 edges
over 34 degrees on the rough tier (most 72.9 and 63.1) and 281 and 180 on film; the files as they stood at pass 53
read 0 and 0 on the rough tier (most 30.7 and 33.1) and 56 and 56 on film, all in the ring where the sleeve gathers
in under the hem (v 0.229 to 0.285).
"""
import io
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "blender", "hands"))
from swap_cloth import meshes  # noqa: E402
from swap_sheets import read  # noqa: E402

RIBS_ROUND, RIBS_ALONG = 120.0, 134.0
ROUGH_DENIM = {"x": 736, "from_foot": 528, "size": 512}


def cloth(path):
    """The cloth's points, their place on the denim's own sheet (u, v as the build has them) and its faces."""
    j, b = read(path)
    found = meshes(j, b)
    if ".film." in os.path.basename(path):
        m = next(found[n] for n in found if "denim" in n)
        uv = m["attrs"]["TEXCOORD_0"].astype(float)
        return m["attrs"]["POSITION"].astype(float), np.stack([uv[:, 0], 1 - uv[:, 1]], 1), m["tris"]
    m = next(found[n] for n in found if n.endswith("_hand_mesh"))
    part = np.round(m["attrs"]["_PART"][:, 0])
    tris = m["tris"][(part[m["tris"]] == 1).all(axis=1)]
    im = next(i for i in j["images"] if i["name"] == "rough_sheet_colour")
    bv = j["bufferViews"][im["bufferView"]]
    w, h = Image.open(io.BytesIO(b[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).size
    uv = m["attrs"]["TEXCOORD_0"].astype(float)
    t = ROUGH_DENIM
    return (m["attrs"]["POSITION"].astype(float),
            np.stack([(uv[:, 0] * w - t["x"]) / t["size"], 1 - (uv[:, 1] * h - (h - t["from_foot"])) / t["size"]], 1), tris)


def turns(path, v_least=0.21, v_most=1.0):
    p, uv, tris = cloth(path)
    v = uv[tris][:, :, 1]
    tris = tris[(v > v_least).all(axis=1) & (v < v_most).all(axis=1)]
    e1, e2 = p[tris[:, 1]] - p[tris[:, 0]], p[tris[:, 2]] - p[tris[:, 0]]
    d1, d2 = uv[tris[:, 1]] - uv[tris[:, 0]], uv[tris[:, 2]] - uv[tris[:, 0]]
    det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]
    ok = np.abs(det) > 1e-12
    safe = np.where(ok, det, 1.0)[:, None]
    along_u = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / safe
    along_v = (-e1 * d2[:, 0:1] + e2 * d1[:, 0:1]) / safe
    rib = along_u * RIBS_ALONG - along_v * RIBS_ROUND   # the line on which 120 u + 134 v stands still
    rib /= np.maximum(np.linalg.norm(rib, axis=1), 1e-20)[:, None]
    edges = {}
    keys = [tuple(np.round(q * 1e5).astype(int)) for q in p]
    for f, tri in enumerate(tris):
        for i in range(3):
            edges.setdefault(tuple(sorted((keys[tri[i]], keys[tri[(i + 1) % 3]]))), []).append(f)
    pairs = [fs for fs in edges.values() if len(fs) == 2 and ok[fs[0]] and ok[fs[1]]]
    turn = np.array([np.degrees(np.arccos(np.clip(abs(rib[a] @ rib[b]), -1, 1))) for a, b in pairs])
    return len(tris), turn


if __name__ == "__main__":
    over = float(sys.argv[sys.argv.index("--over") + 1]) if "--over" in sys.argv else 34.0
    for path in [a for a in sys.argv[1:] if a.endswith(".glb")]:
        faces, turn = turns(path)
        print(f"{path}: {faces} faces, {len(turn)} edges; the rib turns by {np.median(turn):.1f} degrees in the middle, "
              f"{np.percentile(turn, 95):.1f} at the 95th of 100, {turn.max():.1f} at most; over {over:.0f} degrees: {(turn > over).sum()}")
