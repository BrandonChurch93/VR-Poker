#!/usr/bin/env python3
"""THE BUILT HAND'S SIZE AGAINST THE GAME'S CARD, FROM THE FILES (ruling B541, 3).

  python3 pipeline/look/bench/hands_tools/size_build.py [--side left] [--tier film] [--json <file>]

The same three lengths size_measure.py reads off a picture, here read off the built hand's own file in mm and set
over the sides of the game's card (src/scenes/table/kinds.ts, read as text), so no lens and no pose is in them:
  - the thumb's tip to its end joint: the clay bound to the thumb's last two bones, its furthest reach beyond the
    end joint (thumb-phalanx-distal) along the bone;
  - the thumb's breadth: across the bone, halfway along that last part (the wider of the two ways across);
  - the knuckle row: the clay of the four fingers within 4 mm of the knuckle joints' line, across the hand.
"""
import argparse, json, re, struct, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[4]


def q2m(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def load(p):
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]
        comp = {5126: ("<f4", 4), 5121: ("u1", 1), 5123: ("<u2", 2), 5125: ("<u4", 4)}[a["componentType"]]
        w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}[a["type"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", comp[1] * w)
        out = np.zeros((a["count"], w), dtype=comp[0])
        for k in range(a["count"]): out[k] = np.frombuffer(bin_, dtype=comp[0], count=w, offset=off + k * st)
        return out
    return j, acc


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--side", default="left"); ap.add_argument("--tier", default="film"); ap.add_argument("--json", default=""); ap.add_argument("--dir", default="public/models/hands", help="where the hand files are; a trial build can stand outside the repo")
    a = ap.parse_args()
    kinds = (ROOT / "src/scenes/table/kinds.ts").read_text()
    m = re.search(r'card: k\("table\.thing\.cards", "box", \[([\d.]+), ([\d.]+), ([\d.]+)\]', kinds)
    if not m: sys.exit("size_build: src/scenes/table/kinds.ts no longer gives the card's size as three numbers")
    short, long_ = float(m.group(1)) * 1000, float(m.group(3)) * 1000
    path = (ROOT / a.dir) / f"{a.side}-hand.{a.tier}.glb"
    j, acc = load(path)
    par = {}
    for i, nd in enumerate(j["nodes"]):
        for c in nd.get("children", []): par[c] = i
    def world(i):
        nd = j["nodes"][i]; M = np.eye(4); M[:3, :3] = q2m(nd.get("rotation", [0, 0, 0, 1])) * np.array(nd.get("scale", [1, 1, 1])); M[:3, 3] = nd.get("translation", [0, 0, 0])
        return (world(par[i]) @ M) if i in par else M
    names = {nd.get("name"): i for i, nd in enumerate(j["nodes"]) if nd.get("name")}
    P = {n: world(i)[:3, 3] for n, i in names.items()}
    sk = j["skins"][0]["joints"]
    # the skin: the mesh that carries the clay (film: <side>_hand_clay; rough: <side>_hand, all parts)
    node = next((nd for nd in j["nodes"] if nd.get("name") == f"{a.side}_hand_clay"), None) or next(nd for nd in j["nodes"] if nd.get("name") == f"{a.side}_hand")
    pos, main = [], []
    for pr in j["meshes"][node["mesh"]]["primitives"]:
        p_ = acc(pr["attributes"]["POSITION"]).astype(float); J = acc(pr["attributes"]["JOINTS_0"]); W = acc(pr["attributes"]["WEIGHTS_0"])
        pos.append(p_); main.append(np.array([sk[J[k][np.argmax(W[k])]] for k in range(len(p_))]))
    pos = np.concatenate(pos); main = np.concatenate(main)
    d, t = names["thumb-phalanx-distal"], names["thumb-tip"]
    v = pos[(main == d) | (main == t)]
    ax = P["thumb-tip"] - P["thumb-phalanx-distal"]; L = np.linalg.norm(ax); ax /= L
    al = (v - P["thumb-phalanx-distal"]) @ ax
    reach = float(al.max())
    mid = v[np.abs(al - reach * 0.5) < 0.003]; rel = mid - P["thumb-phalanx-distal"]; perp = rel - np.outer(rel @ ax, ax)
    w_, vec = np.linalg.eigh(np.cov(perp.T))
    across = sorted([float((perp @ vec[:, k]).max() - (perp @ vec[:, k]).min()) for k in (1, 2)])
    fingers = ("index", "middle", "ring", "pinky")
    kn = [P[f"{f}-finger-phalanx-proximal"] for f in fingers]
    thumb = {names[n] for n in names if n.startswith("thumb")}
    z0 = float(np.mean([k[2] for k in kn]))
    band = pos[(np.abs(pos[:, 2] - z0) < 0.004) & ~np.isin(main, list(thumb))]
    # the thumb's base bone carries palm too; keep to the fingers' side of the hand by the four knuckles' own reach
    lo, hi = min(k[0] for k in kn) - 0.02, max(k[0] for k in kn) + 0.02
    band = band[(band[:, 0] > lo) & (band[:, 0] < hi)]
    row = float(band[:, 0].max() - band[:, 0].min())
    res = {
        "file": str(path.relative_to(ROOT)) if path.is_relative_to(ROOT) else str(path), "cardMm": {"short": short, "long": long_, "longOverShort": long_ / short},
        "thumb": {"endBoneMm": float(L * 1000), "tipToEndJointMm": reach * 1000, "tipToEndJointOverLong": reach * 1000 / long_,
                  "breadthMm": across[1] * 1000, "thicknessMm": across[0] * 1000, "breadthOverShort": across[1] * 1000 / short},
        "knuckles": {"jointsIndexToLittleMm": float(np.linalg.norm(kn[0] - kn[3]) * 1000), "rowMm": row * 1000, "rowOverShort": row * 1000 / short},
    }
    print(json.dumps(res, indent=1))
    if a.json: open(a.json, "w").write(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
