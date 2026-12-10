#!/usr/bin/env python3
"""
B5953: Second scratch trial of Sal's cigar lip rim over ae31794f1.
  (a) mouthSmileLeft and every morph target other than sal_cigarClench are
      byte-for-byte identical to ae31794f1 (no smile crest compensation).
  (b) No opposite-sign wrap split and no steep clench-boundary drop; largest
      edge-joined neighbour travel step in the lower-lip/cigar zone <= ae31794f1.
  (c) Moves points strictly inside the lip zone only (_PART == 0, |x| <= 36 mm,
      y in [-98, -67] mm, z >= 25 mm); 0 cheek points changed.
  (d) 0 new points, 0 new triangles, cigar unmoved, raw rest hpos0 unmoved,
      _PART 1..5 unmoved, 7 protected rough vertices unmoved.
"""

import json
import os
import struct
import subprocess
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_REV = "ae31794f1"
PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}
ROUGH_MAX_BYTES = 3_397_200
FILM_MAX_BYTES = 9_500_000

W_LAUGH_B5925 = {
    "eyeLookDownLeft": 0.038,
    "eyeLookInLeft": 0.034,
    "eyeLookDownRight": 0.038,
    "eyeLookOutRight": 0.032,
    "jawOpen": 0.3,
    "mouthSmileLeft": 0.78,
    "mouthSmileRight": 0.78,
    "mouthFrownLeft": 0.4,
    "mouthFrownRight": 0.4,
    "mouthShrugLower": 0.6,
    "mouthLowerDownLeft": 0.08,
    "mouthLowerDownRight": 0.08,
    "mouthUpperUpLeft": 0.12,
    "mouthUpperUpRight": 0.12,
    "browInnerUp": 0.12,
    "browOuterUpLeft": 0.52,
    "browOuterUpRight": 0.11,
    "cheekSquintLeft": 0.6,
    "cheekSquintRight": 0.6,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "sal_cigarClench": 1.0,
    "sal_laughUpperLip": 0.9949375,
    "sal_laughLowerRow": 1.0,
}

W_SMILE_LIVE = {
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

W_LAUGH_LIVE = {
    "eyeLookInLeft": 0.08552324861299636,
    "eyeLookUpLeft": 0.24541049838408602,
    "eyeLookInRight": 0.08185234886926906,
    "eyeLookUpRight": 0.24541049838408602,
    "jawOpen": 0.2168178571428572,
    "mouthSmileLeft": 0.78,
    "mouthSmileRight": 0.78,
    "mouthFrownLeft": 0.4,
    "mouthFrownRight": 0.4,
    "mouthShrugLower": 0.6,
    "mouthLowerDownLeft": 0.2168178571428572,
    "mouthLowerDownRight": 0.24638392857142863,
    "mouthUpperUpLeft": 0.49276785714285726,
    "mouthUpperUpRight": 0.49276785714285726,
    "browInnerUp": 0.12,
    "browOuterUpLeft": 0.52,
    "browOuterUpRight": 0.11,
    "cheekSquintLeft": 0.6,
    "cheekSquintRight": 0.6,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "sal_cigarClench": 1.0,
    "sal_laughUpperLip": 0.9949375,
}


def parse_glb(raw: bytes):
    magic, ver, _ = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67 and ver == 2
    jlen, jtype = struct.unpack_from("<II", raw, 12)
    assert jtype == 0x4E4F534A
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bstart = 20 + jlen
    blen, btype = struct.unpack_from("<II", raw, bstart)
    assert btype == 0x004E4942
    bin_bytes = raw[bstart + 8 : bstart + 8 + blen]
    return g, bin_bytes


def pack_glb(g: dict, bin_bytes: bytes) -> bytes:
    bpad = (4 - (len(bin_bytes) % 4)) % 4
    bin_padded = bin_bytes + (b"\x00" * bpad)
    g["buffers"][0]["byteLength"] = len(bin_padded)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    jpad = (4 - (len(jbytes) % 4)) % 4
    jbytes += b" " * jpad
    total = 12 + 8 + len(jbytes) + 8 + len(bin_padded)
    return (
        struct.pack("<III", 0x46546C67, 2, total)
        + struct.pack("<II", len(jbytes), 0x4E4F534A)
        + jbytes
        + struct.pack("<II", len(bin_padded), 0x004E4942)
        + bin_padded
    )


def read_accessor(g: dict, b: bytes, ai: int) -> np.ndarray:
    a = g["accessors"][ai]
    cnt = a["count"]
    k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(b, dtype=dt, count=cnt * k, offset=off).copy()
        if k > 1:
            arr = arr.reshape(cnt, k)
    else:
        arr = np.zeros((cnt, k), dtype=dt) if k > 1 else np.zeros(cnt, dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idx = np.frombuffer(b, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        val = np.frombuffer(b, dtype=dt, count=sp["count"] * k, offset=voff)
        if k > 1:
            val = val.reshape(sp["count"], k)
        arr[idx] = val
    return arr


def cigar_frame(g: dict, b: bytes):
    cnode = [n for n in g["nodes"] if n.get("name", "") == "cigar"][0]
    cmids = []
    if "mesh" in cnode:
        cmids.append(cnode["mesh"])
    for ci in cnode.get("children", []):
        if "mesh" in g["nodes"][ci]:
            cmids.append(g["nodes"][ci]["mesh"])
    pts = []
    for mi in cmids:
        for p in g["meshes"][mi]["primitives"]:
            pts.append(read_accessor(g, b, p["attributes"]["POSITION"]).astype(np.float64))
    cpts = np.vstack(pts)
    mean = cpts.mean(axis=0)
    _, _, vt = np.linalg.svd(cpts - mean, full_matrices=False)
    axis = vt[0]
    if axis[2] < 0:
        axis = -axis
    s = (cpts - mean) @ axis
    r = np.linalg.norm((cpts - mean) - np.outer(s, axis), axis=1)
    s_min, s_max = float(s.min()), float(s.max())
    n_bins = int(np.ceil((s_max - s_min) * 1000.0)) + 1
    gmed = float(np.median(r))
    r_bins = np.zeros(n_bins, dtype=np.float64)
    for bi in range(n_bins):
        sc = s_min + bi * 0.001
        near = r[np.abs(s - sc) < 0.003]
        r_bins[bi] = float(np.median(near)) if len(near) else gmed
    ctrans0 = np.array(cnode.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
    ride_m = cnode.get("extras", {}).get("rideM", {})
    return mean, axis, s_min, s_max, r_bins, ctrans0, ride_m


def cigar_origin(mean, axis, s_min, ctrans0, ride_m, weights):
    ct = ctrans0.copy()
    for nm, w in weights.items():
        if nm in ride_m and w != 0:
            ct += w * np.array(ride_m[nm], dtype=np.float64)
    return mean + ct + s_min * axis


def radius_at_s(s_m: np.ndarray, r_bins: np.ndarray) -> np.ndarray:
    bi = np.clip(np.round(s_m * 1000.0).astype(np.int64), 0, len(r_bins) - 1)
    return r_bins[bi]


def sum_weights(g, b, hp, tn, weights, exclude=None):
    n = g["accessors"][hp["attributes"]["POSITION"]]["count"]
    out = np.zeros((n, 3), dtype=np.float64)
    for k, w in weights.items():
        if k == exclude or w == 0 or k not in tn:
            continue
        out += w * read_accessor(g, b, hp["targets"][tn.index(k)]["POSITION"]).astype(np.float64)
    return out


def compute_lip_only_rim(tier: str, g, b, hp, tn, hpos0, part, tris):
    n = len(hpos0)
    d_clench = read_accessor(g, b, hp["targets"][tn.index("sal_cigarClench")]["POSITION"]).astype(np.float64)
    d_laugh_b5925_other = sum_weights(g, b, hp, tn, W_LAUGH_B5925, exclude="sal_cigarClench")
    t_smile_base = sum_weights(g, b, hp, tn, W_SMILE_LIVE)
    t_laugh_base = sum_weights(g, b, hp, tn, W_LAUGH_LIVE)

    mean, axis, s_min, s_max, r_bins, ctrans0, ride_m = cigar_frame(g, b)
    cigar_len = s_max - s_min
    orig_rc = cigar_origin(mean, axis, s_min, ctrans0, ride_m, {"sal_cigarClench": 1.0})
    orig_lp = cigar_origin(mean, axis, s_min, ctrans0, ride_m, W_LAUGH_B5925)

    # B5953 (3)(c): strictly lip zone only, 0 cheek points changed
    allowed = (
        (part == 0)
        & (np.abs(hpos0[:, 0]) <= 0.036)
        & (hpos0[:, 1] >= -0.098)
        & (hpos0[:, 1] <= -0.067)
        & (hpos0[:, 2] >= 0.025)
    )
    if tier == "rough":
        for pv in PROTECTED_ROUGH:
            if pv < n:
                allowed[pv] = False

    # Build skin adjacency and lower-lip/cigar zone edges (same as B5953 (3)(b) test)
    in_zone = (
        (part == 0)
        & (hpos0[:, 0] >= 0.012)
        & (hpos0[:, 0] <= 0.046)
        & (hpos0[:, 1] >= -0.100)
        & (hpos0[:, 1] <= -0.076)
        & (hpos0[:, 2] >= 0.025)
    )
    adj = [[] for _ in range(n)]
    z_edges = set()
    for a, b_i, c in tris:
        if part[a] == 0 and part[b_i] == 0 and part[c] == 0:
            for u, v in ((int(a), int(b_i)), (int(b_i), int(c)), (int(c), int(a))):
                adj[u].append(v)
                adj[v].append(u)
                if in_zone[u] and in_zone[v]:
                    z_edges.add((min(u, v), max(u, v)))
    adj = [sorted(set(nb)) for nb in adj]
    z_edges = sorted(z_edges)

    # Base max neighbour steps (B5953 (3)(b) bars)
    def measure_max_step(travel):
        u_arr = np.array([e[0] for e in z_edges], dtype=np.int64)
        v_arr = np.array([e[1] for e in z_edges], dtype=np.int64)
        diff = (travel[u_arr] - travel[v_arr]) * 1000.0
        d3 = np.linalg.norm(diff, axis=1)
        dy = np.abs(diff[:, 1])
        return float(d3.max()), float(dy.max())

    base_sm_3d, base_sm_y = measure_max_step(t_smile_base)
    base_lp_3d, base_lp_y = measure_max_step(t_laugh_base)

    # Consistent radial outward direction perpendicular to cigar axis
    # Use world-up component projected perp to axis, smoothly signed by rest y relative to mouth slit
    up = np.array([0.0, 1.0, 0.0])
    e_up = up - np.dot(up, axis) * axis
    e_up /= np.linalg.norm(e_up)
    e_front = np.array([0.0, 0.0, 1.0])
    e_front = e_front - np.dot(e_front, axis) * axis
    e_front /= np.linalg.norm(e_front)

    p_rc0 = hpos0 + d_clench - orig_rc
    p_lp0 = hpos0 + d_clench + d_laugh_b5925_other - orig_lp

    # Smooth radial clearance for allowed lip vertices only
    margin = 0.0005  # 0.5 mm radial clearance outside cigar median surface
    add_delta = np.zeros((n, 3), dtype=np.float64)

    for it in range(40):
        # 1) Push any allowed lip vertex inside the cigar radially outward (gentle, no abrupt flip)
        for P0 in (p_rc0, p_lp0):
            P = P0 + add_delta
            s = P @ axis
            ins = allowed & (s >= 0.0) & (s <= cigar_len)
            rad = P - np.outer(s, axis)
            r = np.linalg.norm(rad, axis=1)
            R = radius_at_s(s, r_bins) + margin
            need = ins & (r < R)
            if np.any(need):
                idx = np.where(need)[0]
                # Prefer actual radial direction when r > 1.5mm; smooth fallback along +/- e_up + 0.35*e_front
                u = np.zeros((len(idx), 3), dtype=np.float64)
                for k, vi in enumerate(idx):
                    if r[vi] > 0.0015:
                        uv = rad[vi] / r[vi]
                    else:
                        sgn = 1.0 if hpos0[vi, 1] >= -0.080 else -1.0
                        uv = sgn * e_up + 0.35 * e_front
                        uv /= np.linalg.norm(uv)
                    # Prevent lower-lip vertices (y0 < -80.5mm) from being pushed UP into laugh-flap box
                    if hpos0[vi, 1] < -0.0805 and uv[1] > 0.0:
                        uv = -e_up + 0.45 * e_front
                        uv /= np.linalg.norm(uv)
                    u[k] = uv
                push = (R[idx] - r[idx])[:, None] * u
                add_delta[idx] += 0.65 * push

        # 2) Gentle Laplacian smoothing of add_delta on allowed verts (with boundary=0 outside lip zone)
        if it < 30:
            nxt = add_delta.copy()
            for vi in np.where(allowed)[0]:
                nbs = adj[vi]
                if not nbs:
                    continue
                avg = add_delta[nbs].mean(axis=0)
                nxt[vi] = 0.70 * add_delta[vi] + 0.30 * avg
            add_delta = nxt

        # 3) Enforce B5953 (3)(b) edge travel-step cap at both smile and laugh_peak
        for _ in range(8):
            changed = False
            for t_base, lim3d, limy in (
                (t_smile_base, base_sm_3d - 0.02, base_sm_y - 0.02),
                (t_laugh_base, base_lp_3d - 0.02, base_lp_y - 0.02),
            ):
                t_cur = t_base + add_delta
                for u, v in z_edges:
                    diff = (t_cur[u] - t_cur[v]) * 1000.0
                    d3 = float(np.linalg.norm(diff))
                    dy = float(abs(diff[1]))
                    if d3 > lim3d or dy > limy:
                        changed = True
                        if allowed[u] and not allowed[v]:
                            add_delta[u] *= 0.80
                        elif allowed[v] and not allowed[u]:
                            add_delta[v] *= 0.80
                        elif allowed[u] and allowed[v]:
                            # Blend toward the base step along the edge
                            add_delta[u] *= 0.88
                            add_delta[v] *= 0.88
            if not changed:
                break

    # Final exact B5953 (3)(b) projection pass until every edge in zone is <= base max
    for _ in range(80):
        changed = False
        for t_base, lim3d, limy in (
            (t_smile_base, base_sm_3d - 0.02, base_sm_y - 0.02),
            (t_laugh_base, base_lp_3d - 0.02, base_lp_y - 0.02),
        ):
            t_cur = t_base + add_delta
            for u, v in z_edges:
                diff = (t_cur[u] - t_cur[v]) * 1000.0
                d3 = float(np.linalg.norm(diff))
                dy = float(abs(diff[1]))
                if d3 > lim3d or dy > limy:
                    changed = True
                    if allowed[u] and not allowed[v]:
                        add_delta[u] *= 0.75
                    elif allowed[v] and not allowed[u]:
                        add_delta[v] *= 0.75
                    elif allowed[u] and allowed[v]:
                        add_delta[u] *= 0.85
                        add_delta[v] *= 0.85
        if not changed:
            break

    # Final safety pass: zero out non-allowed and sub-0.01mm noise
    add_delta[~allowed] = 0.0
    mag = np.linalg.norm(add_delta, axis=1)
    add_delta[mag < 1e-5] = 0.0

    # Verify step bars
    sm_3d, sm_y = measure_max_step(t_smile_base + add_delta)
    lp_3d, lp_y = measure_max_step(t_laugh_base + add_delta)
    print(
        f"[{tier}] moved_lip={(np.linalg.norm(add_delta,axis=1)>0).sum()}, "
        f"max_add={np.linalg.norm(add_delta,axis=1).max()*1000:.2f}mm | "
        f"smile step 3D={sm_3d:.2f}/{base_sm_3d:.2f} Y={sm_y:.2f}/{base_sm_y:.2f} | "
        f"laugh step 3D={lp_3d:.2f}/{base_lp_3d:.2f} Y={lp_y:.2f}/{base_lp_y:.2f}"
    )
    return add_delta.astype(np.float32)


def rebuild_tier(tier: str, rel_path: str):
    raw = subprocess.check_output(["git", "-C", REPO, "cat-file", "blob", f"{BASE_REV}:{rel_path}"])
    orig_bytes = len(raw)
    g, b = parse_glb(raw)
    hm = [m for m in g["meshes"] if "head" in m.get("name", "").lower()][0]
    hp = hm["primitives"][0]
    tn = hm["extras"]["targetNames"]

    hpos0 = read_accessor(g, b, hp["attributes"]["POSITION"]).astype(np.float64)
    part = read_accessor(g, b, hp["attributes"]["_PART"])
    tris = read_accessor(g, b, hp["indices"]).reshape(-1, 3)

    clench_ti = tn.index("sal_cigarClench")
    d_clench = read_accessor(g, b, hp["targets"][clench_ti]["POSITION"]).astype(np.float64)
    add_delta = compute_lip_only_rim(tier, g, b, hp, tn, hpos0, part, tris)
    new_clench = (d_clench + add_delta.astype(np.float64)).astype(np.float32)

    # Rebuild GLB updating ONLY sal_cigarClench (every other target byte-for-byte untouched)
    g2 = json.loads(json.dumps(g))
    bvs = [
        b[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
        for bv in g2["bufferViews"]
    ]
    hm2 = [m for m in g2["meshes"] if "head" in m.get("name", "").lower()][0]
    hp2 = hm2["primitives"][0]
    idx_dt = np.uint16 if len(hpos0) < 65536 else np.uint32
    idx_ct = 5123 if len(hpos0) < 65536 else 5125

    acc_u = g2["accessors"][hp2["targets"][clench_ti]["POSITION"]]
    if "sparse" in acc_u:
        nz = np.where(np.abs(new_clench).max(axis=1) > 0.0)[0]
        sp = acc_u["sparse"]
        sp["count"] = int(len(nz))
        sp["indices"]["componentType"] = idx_ct
        sp["indices"]["byteOffset"] = 0
        sp["values"]["byteOffset"] = 0
        bvs[sp["indices"]["bufferView"]] = nz.astype(idx_dt).tobytes()
        bvs[sp["values"]["bufferView"]] = new_clench[nz].astype(np.float32).tobytes()
    else:
        bvs[acc_u["bufferView"]] = new_clench.astype(np.float32).tobytes()
    acc_u["min"] = new_clench.min(axis=0).astype(float).tolist()
    acc_u["max"] = new_clench.max(axis=0).astype(float).tolist()

    out_bin = bytearray()
    for i, bv_data in enumerate(bvs):
        pad = (4 - (len(out_bin) % 4)) % 4
        if pad:
            out_bin.extend(b"\x00" * pad)
        g2["bufferViews"][i]["byteOffset"] = len(out_bin)
        g2["bufferViews"][i]["byteLength"] = len(bv_data)
        out_bin.extend(bv_data)
    glb_out = pack_glb(g2, bytes(out_bin))
    limit = ROUGH_MAX_BYTES if tier == "rough" else FILM_MAX_BYTES
    print(f"[{tier}] bytes={len(glb_out)} (base={orig_bytes}, delta={len(glb_out)-orig_bytes:+d}, limit={limit})")
    assert len(glb_out) <= limit, f"{tier} exceeds limit: {len(glb_out)} > {limit}"
    out_path = os.path.join(REPO, rel_path)
    with open(out_path, "wb") as f:
        f.write(glb_out)
    print(f"[{tier}] wrote {out_path}")


def main():
    rebuild_tier("film", "public/assets/men/sal-head.film.glb")
    rebuild_tier("rough", "public/assets/men/sal-head.rough.glb")


if __name__ == "__main__":
    main()
