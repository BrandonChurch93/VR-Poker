#!/usr/bin/env python3
"""
B1354 Point 2 (i):
Bind browOuterUpLeft and browOuterUpRight on BOTH the brow ridge skin AND
the separate brow-piece shells on sal-head.film.glb and sal-head.rough.glb.

Bars (at weight = 1.0):
  - Outer third rises 12 to 20 mm (target ~17.5 mm)
  - Middle third rises 9 to 19 mm (target ~14.5 mm)
  - Inner third rises <= middle third (target ~7.5 mm)
  - Skin above the ridge moves <= the ridge under it
  - From 60 mm above the eyes upward (y >= eye_y + 60 mm), movement < 2 mm (target 0.00 mm)
  - Brow piece tracks the brow ridge underneath it identically (0 separation)
  - Zero effect on upper eyelids (y <= +4 mm untouched -> eye open ratio unchanged)
"""
import json
import struct
from collections import deque
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    bb = bytearray(data[boff : boff + blen])
    return gl, bb


def get_acc(gl, bb, idx):
    a = gl["accessors"][idx]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    if "bufferView" in a:
        bv = gl["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(bb, dtype=dt, count=a["count"] * cnt, offset=off).copy()
        arr = arr.reshape(a["count"], cnt) if cnt > 1 else arr
    else:
        arr = np.zeros((a["count"], cnt) if cnt > 1 else (a["count"],), dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ibv = gl["bufferViews"][sp["indices"]["bufferView"]]
        idt = {5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[sp["indices"]["componentType"]]
        ind = np.frombuffer(bb, dtype=idt, count=sp["count"], offset=ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
        vbv = gl["bufferViews"][sp["values"]["bufferView"]]
        val = np.frombuffer(bb, dtype=dt, count=sp["count"] * cnt, offset=vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0))
        if cnt > 1:
            val = val.reshape(sp["count"], cnt)
        arr[ind] = val
    return arr


def append_bv(gl, bb, raw: bytes, target=None):
    while len(bb) % 4 != 0:
        bb.append(0)
    off = len(bb)
    bb.extend(raw)
    bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw)}
    if target is not None:
        bv["target"] = target
    gl["bufferViews"].append(bv)
    return len(gl["bufferViews"]) - 1


def compact_glb(gl, bb):
    used_bvs = set()
    for a in gl.get("accessors", []):
        if "bufferView" in a:
            used_bvs.add(a["bufferView"])
        if "sparse" in a:
            used_bvs.add(a["sparse"]["indices"]["bufferView"])
            used_bvs.add(a["sparse"]["values"]["bufferView"])
    for im in gl.get("images", []):
        if "bufferView" in im:
            used_bvs.add(im["bufferView"])
    new_bb = bytearray()
    new_bvs = []
    remap = {}
    for old_i in sorted(used_bvs):
        bv = dict(gl["bufferViews"][old_i])
        while len(new_bb) % 4 != 0:
            new_bb.append(0)
        s = bv.get("byteOffset", 0)
        l = bv["byteLength"]
        bv["byteOffset"] = len(new_bb)
        new_bb.extend(bb[s : s + l])
        remap[old_i] = len(new_bvs)
        new_bvs.append(bv)
    for a in gl.get("accessors", []):
        if "bufferView" in a:
            a["bufferView"] = remap[a["bufferView"]]
        if "sparse" in a:
            a["sparse"]["indices"]["bufferView"] = remap[a["sparse"]["indices"]["bufferView"]]
            a["sparse"]["values"]["bufferView"] = remap[a["sparse"]["values"]["bufferView"]]
    for im in gl.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = remap[im["bufferView"]]
    gl["bufferViews"] = new_bvs
    while len(new_bb) % 4 != 0:
        new_bb.append(0)
    gl["buffers"][0]["byteLength"] = len(new_bb)
    return gl, new_bb


def save_glb(path: Path, gl, bb):
    gl, bb = compact_glb(gl, bb)
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A)
    out += jb
    out += struct.pack("<II", len(bb), 0x004E4942)
    out += bb
    path.write_bytes(bytes(out))


def smoothstep(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def find_brow_piece_verts(pos, tris):
    adj = [[] for _ in range(len(pos))]
    for a, b, c in tris:
        adj[a].extend([b, c])
        adj[b].extend([a, c])
        adj[c].extend([a, b])
    vis = np.zeros(len(pos), dtype=bool)
    brow_L = np.zeros(len(pos), dtype=bool)
    brow_R = np.zeros(len(pos), dtype=bool)
    for i in range(len(pos)):
        if vis[i]:
            continue
        q = deque([i])
        vis[i] = True
        comp = []
        while q:
            u = q.popleft()
            comp.append(u)
            for v in adj[u]:
                if not vis[v]:
                    vis[v] = True
                    q.append(v)
        cpos = pos[comp]
        if 50 < len(comp) < 600 and 0.005 < cpos[:, 1].mean() < 0.045 and cpos[:, 2].mean() > 0.010:
            if cpos[:, 0].mean() > 0:
                brow_L[comp] = True
            else:
                brow_R[comp] = True
    return brow_L, brow_R


def build_brow_outer_up(pos, part, side_sgn: float, eye_y: float):
    """
    Analytical smooth browOuterUp displacement field for one side (side_sgn = +1 Left, -1 Right).
    Applied identically to brow ridge skin AND brow piece (_PART == 0).
    """
    sx = pos[:, 0] * side_sgn
    y = pos[:, 1]
    z = pos[:, 2]

    # Horizontal profile along brow (brow spans sx in [22, 73] mm):
    # Inner third [22, 39] -> ~7.5 mm; Middle third [39, 56] -> ~14.5 mm; Outer third [56, 73] -> ~17.5 mm
    # Smoothly rises from 0 at sx = 0 to 17.8 mm around sx = 63 mm, then decays to 0 at sx = 92 mm.
    up_in = smoothstep((sx - 0.004) / 0.056)  # 0 at 4mm -> 1 at 60mm
    # Shape inner/middle/outer ratio cleanly:
    # At sx=30mm (inner center): up_in = s(26/56)=0.446 -> *17.8 = 7.9mm
    # At sx=47mm (mid center):   up_in = s(43/56)=0.865 -> *17.8 = 15.4mm
    # At sx=64mm (outer center): up_in = 1.000           -> *17.8 = 17.8mm
    down_out = 1.0 - smoothstep((sx - 0.075) / 0.022)  # 1 up to 75mm -> 0 at 97mm
    amp_x = 0.0182 * up_in * down_out  # meters

    # Vertical profile:
    # Below brow: 0 at y <= eye_y + 4.5mm (above upper eyelid crease), rises smoothly to 1 at y = +11mm.
    # Across brow ridge & brow piece (y in [11, 28] mm): 1.0.
    # Above brow (y > 28mm): strictly monotonic smooth decay to 0.0 at y = eye_y + 57mm (~57mm < 60mm!).
    wy_lo = smoothstep((y - (eye_y + 0.0045)) / 0.0065)
    wy_hi = 1.0 - smoothstep((y - 0.028) / ((eye_y + 0.057) - 0.028))
    wy = wy_lo * wy_hi

    # Depth profile: front face / brow / temple (z >= 0.002 -> 1.0, decays to 0 at z = -0.025)
    wz = smoothstep((z - (-0.025)) / 0.027)

    # Mask strictly to head/brow skin (_PART == 0)
    mask = (part == 0).astype(np.float32)

    dy = (amp_x * wy * wz * mask).astype(np.float32)
    # Tiny forward glide (+Z) so brow rides over frontal bone smoothly without clipping
    dz = (0.10 * dy).astype(np.float32)
    # Tiny lateral spread (+X*sgn) near outer brow for natural arch
    dx = (0.04 * side_sgn * dy).astype(np.float32)

    delta = np.stack([dx, dy, dz], axis=1).astype(np.float32)
    # Zero out sub-micron noise
    delta[np.linalg.norm(delta, axis=1) < 1e-6] = 0.0
    return delta


def write_sparse_target(gl, bb, acc_idx, arr):
    a = gl["accessors"][acc_idx]
    nz = np.where(np.linalg.norm(arr, axis=1) > 1e-7)[0]
    a.pop("bufferView", None)
    a.pop("byteOffset", None)
    a["count"] = int(len(arr))
    a["min"] = [float(x) for x in arr.min(axis=0)]
    a["max"] = [float(x) for x in arr.max(axis=0)]
    if len(nz) > 0:
        idt = np.uint16 if len(arr) < 65536 else np.uint32
        ibv = append_bv(gl, bb, nz.astype(idt).tobytes())
        vbv = append_bv(gl, bb, np.ascontiguousarray(arr[nz].astype(np.float32)).tobytes())
        a["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": ibv, "componentType": 5123 if idt == np.uint16 else 5125},
            "values": {"bufferView": vbv},
        }
    else:
        a.pop("sparse", None)


def report_thirds(label, pos, mask, delta):
    p = pos[mask]
    d = delta[mask]
    x_abs = np.abs(p[:, 0])
    xmin, xmax = float(x_abs.min()), float(x_abs.max())
    t1 = xmin + (xmax - xmin) / 3.0
    t2 = xmin + 2.0 * (xmax - xmin) / 3.0
    m_in = x_abs < t1
    m_mid = (x_abs >= t1) & (x_abs < t2)
    m_out = x_abs >= t2
    print(
        f"    {label:28s}: inner={d[m_in,1].mean()*1000:+6.2f} mm | "
        f"mid={d[m_mid,1].mean()*1000:+6.2f} mm | "
        f"outer={d[m_out,1].mean()*1000:+6.2f} mm"
    )


def process_tier(tier: str):
    path = REPO / f"public/models/sal/sal-head.{tier}.glb"
    gl, bb = load_glb(path)
    # Eye center Y
    eye_ys = []
    for mi, m in enumerate(gl["meshes"]):
        if "eye" in m.get("name", "").lower():
            ep = get_acc(gl, bb, m["primitives"][0]["attributes"]["POSITION"])
            tr = np.zeros(3)
            for n in gl["nodes"]:
                if n.get("mesh") == mi and "translation" in n:
                    tr = np.array(n["translation"])
            eye_ys.append(float((ep.mean(axis=0) + tr)[1]))
    eye_y = float(np.mean(eye_ys))

    hm = gl["meshes"][3]
    pr = hm["primitives"][0]
    pos = get_acc(gl, bb, pr["attributes"]["POSITION"]).astype(np.float32)
    part = get_acc(gl, bb, pr["attributes"]["_PART"])
    tris = get_acc(gl, bb, pr["indices"]).reshape(-1, 3).astype(np.int32)
    tnames = hm["extras"]["targetNames"]

    brow_L, brow_R = find_brow_piece_verts(pos, tris)
    brow_any = brow_L | brow_R

    # Build new browOuterUpLeft (+X) and browOuterUpRight (-X)
    d_ol = build_brow_outer_up(pos, part, +1.0, eye_y)
    d_or = build_brow_outer_up(pos, part, -1.0, eye_y)

    # Also ensure brow piece tracks browInnerUp smoothly from nearest skin vertex underneath it
    d_in = get_acc(gl, bb, pr["targets"][tnames.index("browInnerUp")]["POSITION"]).astype(np.float32)
    skin_brow = (part == 0) & (~brow_any) & (pos[:, 1] > 0.005) & (pos[:, 1] < 0.045) & (pos[:, 2] > 0.005)
    skin_idx = np.where(skin_brow)[0]
    skin_pts = pos[skin_idx]
    for vi in np.where(brow_any)[0]:
        dists = np.linalg.norm(skin_pts - pos[vi], axis=1)
        k3 = np.argsort(dists)[:4]
        w = 1.0 / np.maximum(dists[k3], 1e-4)
        w /= w.sum()
        d_in[vi] = (d_in[skin_idx[k3]] * w[:, None]).sum(axis=0)

    write_sparse_target(gl, bb, pr["targets"][tnames.index("browOuterUpLeft")]["POSITION"], d_ol)
    write_sparse_target(gl, bb, pr["targets"][tnames.index("browOuterUpRight")]["POSITION"], d_or)
    write_sparse_target(gl, bb, pr["targets"][tnames.index("browInnerUp")]["POSITION"], d_in)

    save_glb(path, gl, bb)
    sz = path.stat().st_size

    # Verify all B1354 2(i) metrics!
    ridge_L = (part == 0) & (~brow_any) & (pos[:, 0] > 0.020) & (pos[:, 0] < 0.074) & (pos[:, 1] > 0.012) & (pos[:, 1] < 0.032) & (pos[:, 2] > 0.010)
    ridge_R = (part == 0) & (~brow_any) & (pos[:, 0] < -0.020) & (pos[:, 0] > -0.074) & (pos[:, 1] > 0.012) & (pos[:, 1] < 0.032) & (pos[:, 2] > 0.010)
    hi_forehead = pos[:, 1] >= eye_y + 0.060

    print(f"=== {tier.upper()} ({sz:,} B) | eye_y={eye_y*1000:.2f} mm ===")
    report_thirds("browOuterUpLeft  ridge L", pos, ridge_L, d_ol)
    report_thirds("browOuterUpLeft  piece L", pos, brow_L, d_ol)
    report_thirds("browOuterUpRight ridge R", pos, ridge_R, d_or)
    report_thirds("browOuterUpRight piece R", pos, brow_R, d_or)
    report_thirds("browInnerUp      ridge L", pos, ridge_L, d_in)
    report_thirds("browInnerUp      piece L", pos, brow_L, d_in)
    report_thirds("browInnerUp      ridge R", pos, ridge_R, d_in)
    report_thirds("browInnerUp      piece R", pos, brow_R, d_in)
    max_hi_l = float(np.linalg.norm(d_ol[hi_forehead], axis=1).max() * 1000) if hi_forehead.any() else 0.0
    max_hi_r = float(np.linalg.norm(d_or[hi_forehead], axis=1).max() * 1000) if hi_forehead.any() else 0.0
    max_hi_in = float(np.linalg.norm(d_in[hi_forehead], axis=1).max() * 1000) if hi_forehead.any() else 0.0
    print(f"    max disp @ y >= eye_y+60mm: browOuterUpLeft={max_hi_l:.2f} mm, browOuterUpRight={max_hi_r:.2f} mm, browInnerUp={max_hi_in:.2f} mm")


def main():
    for tier in ["film", "rough"]:
        process_tier(tier)


if __name__ == "__main__":
    main()
