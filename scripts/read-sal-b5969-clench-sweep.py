#!/usr/bin/env python3
"""B5969 (2): Read-only sal_cigarClench sweep (1.0, 0.75, 0.5, 0.25, 0) on 657d3674f.
Prints B4149 crest fall/dip and Bar 3 seen piercing triangles at F1.03 f124 laugh
plus B4149 crest fall/dip at D2.10 f9 smile. Rough before film. Writes no head file.
"""
import json
import struct
import numpy as np

WEIGHTS = [1.0, 0.75, 0.5, 0.25, 0.0]

F103_F124 = {
    "eyeLookInLeft": 0.0855, "eyeLookUpLeft": 0.2454,
    "eyeLookInRight": 0.0819, "eyeLookUpRight": 0.2454,
    "jawOpen": 0.2957,
    "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78,
    "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4,
    "mouthShrugLower": 0.6,
    "mouthLowerDownLeft": 0.0788, "mouthLowerDownRight": 0.0788,
    "mouthUpperUpLeft": 0.1183, "mouthUpperUpRight": 0.1183,
    "browInnerUp": 0.12, "browOuterUpLeft": 0.52, "browOuterUpRight": 0.11,
    "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6,
    "noseSneerLeft": 0.14, "noseSneerRight": 0.14,
    "sal_cigarClench": 1.0, "sal_laughUpperLip": 0.9949,
}

D210_F9 = {
    "eyeLookInLeft": 0.08377131855595858,
    "eyeLookUpLeft": 0.2642327689534275,
    "eyeSquintLeft": 0.425,
    "eyeLookInRight": 0.08115574434325558,
    "eyeLookUpRight": 0.2642327689534275,
    "eyeSquintRight": 0.35,
    "jawOpen": 0.39631372549019606,
    "mouthSmileLeft": 0.6274509803921569,
    "mouthSmileRight": 0.5647058823529412,
    "mouthShrugLower": 0.05,
    "mouthLowerDownLeft": 0.03137254901960784,
    "mouthLowerDownRight": 0.03137254901960784,
    "mouthUpperUpLeft": 0.23137254901960785,
    "mouthUpperUpRight": 0.16470588235294117,
    "browInnerUp": 1.0,
    "browOuterUpLeft": 1.0,
    "browOuterUpRight": 0.76,
    "cheekSquintLeft": 1.0,
    "cheekSquintRight": 1.0,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "sal_cigarClench": 1.0,
    "sal_laughUpperLip": 1.0,
}

EYE_SEAT = np.array([0.0, -0.02, 0.9], dtype=np.float64)
EYE_FRONT = np.array([0.0, -0.08, 10.0], dtype=np.float64)
BASE_LAUGH_BAR = {
    "rough": {"seat": 20, "front": 15, "fall": 1.46, "dip": 1.79},
    "film":  {"seat": 116, "front": 121, "fall": 1.83, "dip": 1.83},
}


def load_glb(path: str):
    raw = open(path, "rb").read()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    gltf = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    blen = struct.unpack_from("<I", raw, 20 + jlen)[0]
    blob = raw[20 + jlen + 8 : 20 + jlen + 8 + blen]

    def read_acc(idx: int):
        acc = gltf["accessors"][idx]
        cnt = acc["count"]
        c = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
        out = np.zeros((cnt, c) if c > 1 else cnt, dtype=dt)
        if "bufferView" in acc:
            bv = gltf["bufferViews"][acc["bufferView"]]
            arr = np.frombuffer(blob, dtype=dt, count=cnt * c, offset=bv.get("byteOffset", 0) + acc.get("byteOffset", 0))
            out[:] = arr.reshape(cnt, c) if c > 1 else arr
        if "sparse" in acc:
            sp = acc["sparse"]
            ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
            idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
            ia = np.frombuffer(blob, dtype=idt, count=sp["count"], offset=ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
            vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
            va = np.frombuffer(blob, dtype=dt, count=sp["count"] * c, offset=vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(sp["count"], c)
            out[ia] = va
        return out

    hm = next(m for m in gltf["meshes"] if m.get("extras", {}).get("targetNames"))
    prim = hm["primitives"][0]
    hpos0 = read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    hidx = read_acc(prim["indices"]).astype(np.int64).reshape(-1, 3)
    hpart = read_acc(prim["attributes"]["_PART"])
    tnames = hm["extras"]["targetNames"]
    targets = {nm: read_acc(prim["targets"][i]["POSITION"]).astype(np.float64) for i, nm in enumerate(tnames)}

    cnode = next(n for n in gltf["nodes"] if "cigar" in (n.get("name") or "").lower())
    ctrans = np.array(cnode.get("translation", [0, 0, 0]), dtype=np.float64)
    ride_m = (cnode.get("extras") or {}).get("rideM") or {}
    cmids = []
    if "mesh" in cnode:
        cmids.append(cnode["mesh"])
    for ci in cnode.get("children", []):
        if "mesh" in gltf["nodes"][ci]:
            cmids.append(gltf["nodes"][ci]["mesh"])
    cpts = np.vstack([read_acc(p["attributes"]["POSITION"]).astype(np.float64) for mi in cmids for p in gltf["meshes"][mi]["primitives"]])
    mean = cpts.mean(axis=0)
    cov = (cpts - mean).T @ (cpts - mean)
    axis = np.array([0.78, -0.12, 0.61], dtype=np.float64)
    for _ in range(30):
        axis = cov @ axis
        axis /= np.linalg.norm(axis)
    if axis[2] < 0:
        axis = -axis
    rel = cpts - mean
    s = rel @ axis
    perp = rel - np.outer(s, axis)
    r_med = float(np.median(np.linalg.norm(perp, axis=1)))
    s_min, s_max = float(s.min()), float(s.max())
    near_local = mean + s_min * axis
    cigar_len = s_max - s_min
    return {
        "hpos0": hpos0, "hidx": hidx, "hpart": hpart, "targets": targets,
        "ctrans": ctrans, "ride_m": ride_m, "axis": axis, "r_med": r_med,
        "near_local": near_local, "cigar_len": cigar_len,
    }


def pose(head, weights):
    p = head["hpos0"].copy()
    ct = head["ctrans"].copy()
    for k, w in weights.items():
        if w and k in head["targets"]:
            p += w * head["targets"][k]
        if w and k in head["ride_m"]:
            ct += w * np.array(head["ride_m"][k], dtype=np.float64)
    return p, head["near_local"] + ct


def b4149_crest(head, p):
    jo = head["targets"]["jawOpen"]
    ll = (head["hpart"] == 0) & (jo[:, 1] < -0.011) & (p[:, 2] > 0.032) & (p[:, 1] > -0.110) & (p[:, 1] < -0.075)
    pts = p[ll] * 1000.0
    crest = {}
    for xc in (+2, +18, +22, +26, +30, +34):
        sel = pts[(pts[:, 0] >= xc - 2.5) & (pts[:, 0] <= xc + 2.5)]
        crest[xc] = float(sel[:, 1].max())
    floor_min = min(crest[x] for x in (+18, +22, +26, +30, +34))
    return crest[+2] - crest[+22], crest[+2] - floor_min


def count_piercing(head, p, orig, eye):
    tris = head["hidx"]
    skin_mask = (head["hpart"][tris[:, 0]] == 0) & (head["hpart"][tris[:, 1]] == 0) & (head["hpart"][tris[:, 2]] == 0)
    tris = tris[skin_mask]
    v0, v1, v2 = p[tris[:, 0]], p[tris[:, 1]], p[tris[:, 2]]
    c = (v0 + v1 + v2) / 3.0
    r = c - orig
    ax = head["axis"]
    s = r @ ax
    m = (s >= 0.0) & (s <= head["cigar_len"])
    v0, v1, v2, c, s = v0[m], v1[m], v2[m], c[m], s[m]
    ap = orig + np.outer(s, ax)
    perp = c - ap
    r_lim = head["r_med"] - 1e-4
    m2 = np.linalg.norm(perp, axis=1) < r_lim
    v0, v1, v2, c, ap, perp = v0[m2], v1[m2], v2[m2], c[m2], ap[m2], perp[m2]
    m3 = np.einsum("ij,ij->i", perp, eye - ap) > 0.0
    v0, v1, v2, c = v0[m3], v1[m3], v2[m3], c[m3]
    n = np.cross(v1 - v0, v2 - v0)
    m4 = np.einsum("ij,ij->i", n, eye - c) > 0.0
    return int(m4.sum())


for tier in ("rough", "film"):
    h = load_glb(f"public/assets/men/sal-head.{tier}.glb")
    bar = BASE_LAUGH_BAR[tier]
    print(f"=== {tier.upper()} (B4149 bar: fall<={bar['fall']}mm dip<={bar['dip']}mm; pierce bar: seat<={bar['seat']} front<={bar['front']}) ===")
    for w in WEIGHTS:
        wf = dict(F103_F124, sal_cigarClench=w)
        p, orig = pose(h, wf)
        fall, dip = b4149_crest(h, p)
        ps = count_piercing(h, p, orig, EYE_SEAT)
        pf = count_piercing(h, p, orig, EYE_FRONT)

        ws = dict(D210_F9, sal_cigarClench=w)
        psmile, _ = pose(h, ws)
        sfall, sdip = b4149_crest(h, psmile)
        print(
            f"  w={w:4.2f} | f124 fall={fall:6.2f}mm dip={dip:6.2f}mm "
            f"| pierce seat={ps:3d} (<= {bar['seat']:3d}) front={pf:3d} (<= {bar['front']:3d}) "
            f"| smile fall={sfall:6.2f}mm dip={sdip:6.2f}mm"
        )
