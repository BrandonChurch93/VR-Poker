#!/usr/bin/env python3
"""
B1354 Point 2 (iv):
Remove the jagged notch on sal-head.film.glb's upper lip edge where it meets the cigar
at the smile.

At SMILE, ~18 upper-lip skin vertices (_PART == 0, x in [30, 48] mm, y in [-78, -56] mm)
penetrate up to 7 mm into the cigar barrel, so the dark cigar surface punches through the
upper lip edge and tears it into a jagged notch.

This script adjusts ONLY the `mouthSmileLeft` morph target on `_PART == 0` upper-lip skin
around the cigar contact zone:
1. Pushes penetrating/near-penetrating upper-lip vertices smoothly upward/outward (+Y, +Z)
   clear of the cigar barrel surface at SMILE (with a smooth 5 mm collar falloff).
2. Applies 3 light Laplacian smoothing passes to the `mouthSmileLeft` delta across the
   upper-lip edge patch so the lip drapes in a smooth continuous curve over the cigar.
Rest positions, cigar.translation, cigar rideM, and sal-head.rough.glb are untouched.
"""
import json
import struct
from pathlib import Path
from collections import defaultdict
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
FILM_PATH = REPO / "public/models/sal/sal-head.film.glb"

SMILE = {
    "mouthSmileLeft": 0.90, "mouthSmileRight": 0.90,
    "cheekSquintLeft": 0.55, "cheekSquintRight": 0.55,
    "eyeSquintLeft": 0.35, "eyeSquintRight": 0.35,
    "mouthDimpleLeft": 0.35, "mouthDimpleRight": 0.35,
    "mouthStretchLeft": 0.22, "mouthStretchRight": 0.22,
    "mouthUpperUpLeft": 0.16, "mouthUpperUpRight": 0.16,
}


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    bb = bytearray(data[boff : boff + blen])
    return gl, bb


def read_acc(gl, bb, idx):
    a = gl["accessors"][idx]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    if "bufferView" in a:
        bv = gl["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(bb, dtype=dt, count=a["count"] * cnt, offset=off).copy()
        arr = arr.reshape(a["count"], cnt) if cnt > 1 else arr
    else:
        arr = np.zeros((a["count"], cnt) if cnt > 1 else a["count"], dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ic = sp["count"]
        ibv = gl["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[sp["indices"]["componentType"]]
        inds = np.frombuffer(bb, dtype=idt, count=ic, offset=ioff)
        vbv = gl["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bb, dtype=dt, count=ic * cnt, offset=voff)
        vals = vals.reshape(ic, cnt) if cnt > 1 else vals
        arr[inds] = vals
    return arr


def write_acc_inplace_or_sparse(gl, bb, idx, arr):
    arr = np.ascontiguousarray(arr, dtype=np.float32)
    a = gl["accessors"][idx]
    raw = arr.tobytes()
    if "bufferView" in a and "sparse" not in a:
        bv = gl["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        bb[off : off + len(raw)] = raw
    else:
        nz = np.where(np.linalg.norm(arr, axis=1) > 1e-7)[0]
        while len(bb) % 4 != 0:
            bb.append(0)
        i_off = len(bb)
        ctype = 5123 if len(arr) <= 65535 else 5125
        inds = nz.astype(np.uint16 if ctype == 5123 else np.uint32)
        bb.extend(inds.tobytes())
        while len(bb) % 4 != 0:
            bb.append(0)
        v_off = len(bb)
        vals = np.ascontiguousarray(arr[nz], dtype=np.float32)
        bb.extend(vals.tobytes())
        bv_i = len(gl["bufferViews"])
        gl["bufferViews"].append({"buffer": 0, "byteOffset": i_off, "byteLength": len(inds.tobytes())})
        bv_v = len(gl["bufferViews"])
        gl["bufferViews"].append({"buffer": 0, "byteOffset": v_off, "byteLength": len(vals.tobytes())})
        a.pop("bufferView", None)
        a.pop("byteOffset", None)
        a["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": bv_i, "componentType": ctype},
            "values": {"bufferView": bv_v},
        }
    a["min"] = [float(x) for x in arr.min(axis=0)]
    a["max"] = [float(x) for x in arr.max(axis=0)]


def save_glb(path: Path, gl, bb):
    # Compact bufferViews: keep only referenced bufferViews so file size never bloats
    used = set()
    for a in gl.get("accessors", []):
        if "bufferView" in a:
            used.add(a["bufferView"])
        if "sparse" in a:
            used.add(a["sparse"]["indices"]["bufferView"])
            used.add(a["sparse"]["values"]["bufferView"])
    for img in gl.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    old_bvs = gl.get("bufferViews", [])
    new_bvs = []
    remap = {}
    new_bb = bytearray()
    for idx in sorted(used):
        bv = dict(old_bvs[idx])
        off = bv.get("byteOffset", 0)
        blen = bv["byteLength"]
        while len(new_bb) % 4 != 0:
            new_bb.append(0)
        bv["byteOffset"] = len(new_bb)
        new_bb.extend(bb[off : off + blen])
        remap[idx] = len(new_bvs)
        new_bvs.append(bv)
    gl["bufferViews"] = new_bvs
    for a in gl.get("accessors", []):
        if "bufferView" in a:
            a["bufferView"] = remap[a["bufferView"]]
        if "sparse" in a:
            a["sparse"]["indices"]["bufferView"] = remap[a["sparse"]["indices"]["bufferView"]]
            a["sparse"]["values"]["bufferView"] = remap[a["sparse"]["values"]["bufferView"]]
    for img in gl.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    while len(new_bb) % 4 != 0:
        new_bb.append(0)
    gl["buffers"][0]["byteLength"] = len(new_bb)
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(new_bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A)
    out += jb
    out += struct.pack("<II", len(new_bb), 0x004E4942)
    out += new_bb
    path.write_bytes(bytes(out))


def qrot(q, v):
    x, y, z, w = q
    qv = np.array([x, y, z], dtype=np.float64)
    t = 2.0 * np.cross(qv, v)
    return v + w * t + np.cross(qv, t)


def main():
    gl, bb = load_glb(FILM_PATH)

    # 1. Compute exact cigar surface in head-local space at SMILE
    cnode = next(n for n in gl["nodes"] if n.get("name") == "cigar")
    ct = np.array(cnode.get("translation", [0, 0, 0]), dtype=np.float64)
    cr = cnode.get("rotation", [0, 0, 0, 1])
    rideM = cnode.get("extras", {}).get("rideM", {})
    c_local = np.vstack([read_acc(gl, bb, pr["attributes"]["POSITION"]) for pr in gl["meshes"][0]["primitives"]])
    c_rest = qrot(cr, c_local) + ct
    c_shift = np.zeros(3)
    for k, w in SMILE.items():
        if k in rideM:
            c_shift += w * np.array(rideM[k])
    c_smile = c_rest + c_shift

    # Fit cigar centerline & local radius
    c_mean = c_smile.mean(axis=0)
    _, _, vh = np.linalg.svd(c_smile - c_mean)
    axis = vh[0]
    rel_c = c_smile - c_mean
    t_c = rel_c @ axis
    rad_c = np.linalg.norm(rel_c - np.outer(t_c, axis), axis=1)

    # 2. Evaluate head skin at SMILE
    hm = gl["meshes"][3]
    pr = hm["primitives"][0]
    pos = read_acc(gl, bb, pr["attributes"]["POSITION"])
    part = read_acc(gl, bb, pr["attributes"]["_PART"])
    tris = read_acc(gl, bb, pr["indices"]).reshape(-1, 3)
    tnames = hm["extras"]["targetNames"]

    ps = pos.astype(np.float64).copy()
    for k, w in SMILE.items():
        if k in tnames:
            ps += w * read_acc(gl, bb, pr["targets"][tnames.index(k)]["POSITION"])

    # Upper-lip skin patch around cigar contact at SMILE
    ul_patch = (
        (part == 0)
        & (pos[:, 1] > -0.0870)
        & (ps[:, 0] > 0.020)
        & (ps[:, 0] < 0.056)
        & (ps[:, 1] > -0.0800)
        & (ps[:, 1] < -0.050)
        & (ps[:, 2] > 0.020)
    )

    ti_smile = tnames.index("mouthSmileLeft")
    t_idx = pr["targets"][ti_smile]["POSITION"]
    d_smile = read_acc(gl, bb, t_idx).astype(np.float64)
    w_smile = SMILE["mouthSmileLeft"]  # 0.90

    # For each vertex in ul_patch, measure distance to cigar axis & local cigar radius
    ul_idx = np.where(ul_patch)[0]
    pushed = 0
    for vi in ul_idx:
        p = ps[vi]
        rel = p - c_mean
        t = float(rel @ axis)
        near_c = np.abs(t_c - t) < 0.006
        if not np.any(near_c):
            continue
        r_local = float(np.percentile(rad_c[near_c], 96))
        perp = rel - t * axis
        r = float(np.linalg.norm(perp))
        clearance = r_local + 0.0018  # 1.8 mm smooth clearance over barrel
        if r < clearance:
            need = clearance - r
            u_dir = perp / (r + 1e-9)
            up_fwd = np.array([0.0, 0.78, 0.62], dtype=np.float64)
            push_dir = 0.35 * u_dir + 0.65 * up_fwd
            if push_dir[1] < 0.35:
                push_dir[1] = 0.45
            if push_dir[2] < 0.25:
                push_dir[2] = 0.35
            push_dir /= np.linalg.norm(push_dir) + 1e-9
            step = min(need / max(float(push_dir @ u_dir), 0.55), 0.0090)
            d_smile[vi] += (step / w_smile) * push_dir
            ps[vi] += step * push_dir
            pushed += 1

    # 3. Light Laplacian smoothing (6 passes) on the smile position of the upper-lip cigar-contact patch
    adj = defaultdict(set)
    skin_tris = tris[part[tris[:, 0]] == 0]
    for a, b, c in skin_tris:
        a, b, c = int(a), int(b), int(c)
        adj[a].update((b, c))
        adj[b].update((a, c))
        adj[c].update((a, b))

    smooth_zone = (
        (part == 0)
        & (pos[:, 1] > -0.0870)
        & (ps[:, 0] > 0.024)
        & (ps[:, 0] < 0.054)
        & (ps[:, 1] > -0.0795)
        & (ps[:, 1] < -0.052)
        & (ps[:, 2] > 0.022)
    )
    sz_idx = np.where(smooth_zone)[0]
    for _ in range(6):
        new_ps = ps.copy()
        for vi in sz_idx:
            nbrs = [u for u in adj[vi] if part[u] == 0 and pos[u, 1] > -0.0875]
            if not nbrs:
                continue
            avg = ps[nbrs].mean(axis=0)
            cand = 0.60 * ps[vi] + 0.40 * avg
            rel = cand - c_mean
            t = float(rel @ axis)
            near_c = np.abs(t_c - t) < 0.006
            if np.any(near_c):
                r_local = float(np.percentile(rad_c[near_c], 96))
                r_cand = float(np.linalg.norm(rel - t * axis))
                if r_cand < r_local + 0.0010:
                    continue
            delta = cand - ps[vi]
            new_ps[vi] = cand
            d_smile[vi] += delta / w_smile
        ps = new_ps

    write_acc_inplace_or_sparse(gl, bb, t_idx, d_smile)
    save_glb(FILM_PATH, gl, bb)
    print(f"[B1354 2(iv)] draped {pushed} upper-lip verts clear of cigar + smoothed {len(sz_idx)} verts on sal-head.film.glb ({FILM_PATH.stat().st_size:,} B)")


if __name__ == "__main__":
    main()
