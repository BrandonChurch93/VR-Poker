#!/usr/bin/env python3
"""
B5963: Sal cigar seat on branch scratch/sal-head-cigar-seat (off ae31794f1).
  --mode node-only : Step 2 — +Z move alone on node "cigar" (+17.0 mm film, +17.8 mm rough).
  --mode full      : Step 3 — +Z move + sal_cigarClench remake (0 new verts/tris,
                     0 seen skin tris piercing shaft at rest, >= 5mm x 10mm lip over & under shaft,
                     hpos0 & non-clench targets byte-for-byte as ae31794f1, neighbour step <= base).
"""

import argparse
import json
import os
import struct
import subprocess
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_REV = "ae31794f1"
PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}
LIMITS = {"film": 9_500_000, "rough": 3_397_200}
DZ_BY_TIER = {"film": 0.0170, "rough": 0.0178}

W_REST = {
    "eyeLookInLeft": 0.08552324861299636,
    "eyeLookUpLeft": 0.24541049838408602,
    "eyeLookInRight": 0.08185234886926906,
    "eyeLookUpRight": 0.24541049838408602,
    "mouthFrownLeft": 0.4,
    "mouthFrownRight": 0.4,
    "mouthShrugLower": 0.6,
    "browInnerUp": 0.12,
    "browOuterUpLeft": 0.52,
    "browOuterUpRight": 0.11,
    "cheekSquintLeft": 0.6,
    "cheekSquintRight": 0.6,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "sal_cigarClench": 1.0,
}

W_SMILE = {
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

W_LAUGH = {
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

W_AA = {"viseme_aa": 1.0, "sal_cigarClench": 1.0}
W_JAW = {"jawOpen": 1.0, "sal_cigarClench": 1.0}
EYE_SEAT = np.array([0.0, -0.02, 0.90])
EYE_FRONT = np.array([0.0, -0.08, 10.0])


def parse_glb(raw: bytes):
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bstart = 20 + jlen
    blen = struct.unpack_from("<I", raw, bstart)[0]
    return g, raw[bstart + 8 : bstart + 8 + blen]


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


def read_acc(g: dict, b: bytes, ai: int) -> np.ndarray:
    a = g["accessors"][ai]
    cnt = a["count"]
    k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        arr = np.frombuffer(b, dtype=dt, count=cnt * k, offset=bv.get("byteOffset", 0) + a.get("byteOffset", 0)).copy()
        if k > 1:
            arr = arr.reshape(cnt, k)
    else:
        arr = np.zeros((cnt, k), dtype=dt) if k > 1 else np.zeros(cnt, dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idx = np.frombuffer(b, dtype=idt, count=sp["count"], offset=ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        val = np.frombuffer(b, dtype=dt, count=sp["count"] * k, offset=vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0))
        if k > 1:
            val = val.reshape(sp["count"], k)
        arr[idx] = val
    return arr


def sum_weights(g, b, hp, tn, weights):
    n = g["accessors"][hp["attributes"]["POSITION"]]["count"]
    out = np.zeros((n, 3), dtype=np.float64)
    for k, w in weights.items():
        if w == 0 or k not in tn:
            continue
        out += w * read_acc(g, b, hp["targets"][tn.index(k)]["POSITION"]).astype(np.float64)
    return out


def cigar_geom(g, b):
    cnode = [n for n in g["nodes"] if n.get("name", "") == "cigar"][0]
    ctrans = np.array(cnode.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
    ride_m = cnode.get("extras", {}).get("rideM", {})
    cmids = ([cnode["mesh"]] if "mesh" in cnode else []) + [
        g["nodes"][ci]["mesh"] for ci in cnode.get("children", []) if "mesh" in g["nodes"][ci]
    ]
    cpts = np.vstack([read_acc(g, b, p["attributes"]["POSITION"]).astype(np.float64) for mi in cmids for p in g["meshes"][mi]["primitives"]])
    mean = cpts.mean(axis=0)
    _, _, vt = np.linalg.svd(cpts - mean, full_matrices=False)
    axis = vt[0]
    if axis[2] < 0:
        axis = -axis
    s = (cpts - mean) @ axis
    r = np.linalg.norm((cpts - mean) - np.outer(s, axis), axis=1)
    s_min, s_max = float(s.min()), float(s.max())
    return cnode, ctrans, ride_m, axis, float(np.median(r)), s_max - s_min, mean + s_min * axis


def remake_clench(tier: str, g, b, hp, tn, hpos0, part, tris, dz_m: float):
    n = len(hpos0)
    _, ctrans0, ride_m, axis, r_med, cigar_len, near_local = cigar_geom(g, b)
    ctrans_new = ctrans0 + np.array([0.0, 0.0, dz_m])

    def pose_orig(w):
        ct = ctrans_new.copy()
        for nm, val in w.items():
            if nm in ride_m and val != 0:
                ct += val * np.array(ride_m[nm], dtype=np.float64)
        return near_local + ct

    d_clench = read_acc(g, b, hp["targets"][tn.index("sal_cigarClench")]["POSITION"]).astype(np.float64)
    t_rest_base = sum_weights(g, b, hp, tn, W_REST)
    t_smile_base = sum_weights(g, b, hp, tn, W_SMILE)
    t_laugh_base = sum_weights(g, b, hp, tn, W_LAUGH)
    t_aa_base = sum_weights(g, b, hp, tn, W_AA)
    t_jaw_base = sum_weights(g, b, hp, tn, W_JAW)

    # Allowed vertices: skin in lip/mouth-corner zone (x in [0, 44]mm, y in [-100, -64]mm, z >= 25mm)
    # Keep far cheek untouched so pixels stay inside close box + cigar outline.
    allowed = (
        (part == 0)
        & (hpos0[:, 0] >= 0.002)
        & (hpos0[:, 0] <= 0.044)
        & (hpos0[:, 1] >= -0.100)
        & (hpos0[:, 1] <= -0.064)
        & (hpos0[:, 2] >= 0.025)
    )
    if tier == "rough":
        for pv in PROTECTED_ROUGH:
            if pv < n:
                allowed[pv] = False

    # Adjacency & lower-lip/cigar zone edges for Bar 4 neighbour-step check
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
    skin_tris = []
    for a, b_i, c in tris:
        if part[a] == 0 and part[b_i] == 0 and part[c] == 0:
            skin_tris.append((int(a), int(b_i), int(c)))
            for u, v in ((int(a), int(b_i)), (int(b_i), int(c)), (int(c), int(a))):
                adj[u].append(v)
                adj[v].append(u)
                if in_zone[u] and in_zone[v]:
                    z_edges.add((min(u, v), max(u, v)))
    adj = [sorted(set(nb)) for nb in adj]
    z_edges = sorted(z_edges)
    skin_tris = np.array(skin_tris, dtype=np.int64)

    def measure_max_step(travel):
        u_a = np.array([e[0] for e in z_edges], dtype=np.int64)
        v_a = np.array([e[1] for e in z_edges], dtype=np.int64)
        diff = (travel[u_a] - travel[v_a]) * 1000.0
        return float(np.linalg.norm(diff, axis=1).max()), float(np.abs(diff[:, 1]).max())

    base_sm_3d, base_sm_y = measure_max_step(t_smile_base)
    base_lp_3d, base_lp_y = measure_max_step(t_laugh_base)

    # Perpendicular directions around cigar axis
    up = np.array([0.0, 1.0, 0.0])
    e_up = up - np.dot(up, axis) * axis
    e_up /= np.linalg.norm(e_up)
    e_front = np.array([0.0, 0.0, 1.0])
    e_front = e_front - np.dot(e_front, axis) * axis
    e_front /= np.linalg.norm(e_front)

    orig_rest = pose_orig(W_REST)
    orig_laugh = pose_orig(W_LAUGH)
    orig_smile = pose_orig(W_SMILE)
    orig_aa = pose_orig(W_AA)
    orig_jaw = pose_orig(W_JAW)

    # Clear eye-facing exterior of cigar shaft cleanly:
    # - Upper lip (y0 >= -80.0 mm): wrap smoothly OVER (+e_up) the shaft
    # - Lower lip (y0 < -80.0 mm): wrap smoothly UNDER (-e_up) the shaft
    # - Outer corner/cheek skin piercing the eye-facing half (x0 > 34 mm): push behind/around shaft (-e_front / radially)
    #   so it doesn't protrude in front of the cigar band or trigger laugh-flap!
    add_delta = np.zeros((n, 3), dtype=np.float64)
    r_target = r_med + 0.0012  # 1.2 mm clearance outside r_med so triangle centroids also clear

    for it in range(110):
        # 1) Push piercing allowed vertices & piercing triangle vertices at rest (highest priority -> 0 seen tris!)
        P_r = hpos0 + t_rest_base + add_delta
        # Also check eye-facing piercing triangles at rest
        v0, v1, v2 = P_r[skin_tris[:, 0]], P_r[skin_tris[:, 1]], P_r[skin_tris[:, 2]]
        tc = (v0 + v1 + v2) / 3.0
        ts = (tc - orig_rest) @ axis
        tax = orig_rest + np.outer(ts, axis)
        tperp = tc - tax
        tr = np.linalg.norm(tperp, axis=1)
        eye_vis_t = (
            (ts >= 0.0)
            & (ts <= cigar_len)
            & (tr < r_target)
            & (
                (np.sum(tperp * (EYE_SEAT[None, :] - tax), axis=1) > -0.001)
                | (np.sum(tperp * (EYE_FRONT[None, :] - tax), axis=1) > -0.001)
            )
        )
        tri_verts_need = np.zeros(n, dtype=bool)
        if np.any(eye_vis_t):
            tri_verts_need[skin_tris[eye_vis_t].ravel()] = True

        # Direct vertex check at rest (and gentle check at laugh/smile so they don't regress)
        for P_base, orig, weight in (
            (hpos0 + t_rest_base, orig_rest, 0.70),
            (hpos0 + t_laugh_base, orig_laugh, 0.25),
            (hpos0 + t_smile_base, orig_smile, 0.20),
        ):
            P = P_base + add_delta
            s = (P - orig) @ axis
            ax_pt = orig + np.outer(s, axis)
            perp = P - ax_pt
            r = np.linalg.norm(perp, axis=1)
            eye_face = (np.sum(perp * (EYE_SEAT[None, :] - ax_pt), axis=1) > -0.002) | (
                np.sum(perp * (EYE_FRONT[None, :] - ax_pt), axis=1) > -0.002
            )
            need = allowed & (s >= 0.0) & (s <= cigar_len) & (r < r_target) & (eye_face | (tri_verts_need if orig is orig_rest else False))
            if not np.any(need):
                continue
            idx = np.where(need)[0]
            for vi in idx:
                # Direction: upper lip goes OVER (+e_up), lower lip goes UNDER (-e_up);
                # keep slight -e_front bias on outer corner so no skin flap sits in front of cigar band!
                if hpos0[vi, 1] >= -0.080:
                    u = 0.92 * e_up - 0.15 * e_front
                else:
                    u = -0.92 * e_up - 0.15 * e_front
                u /= np.linalg.norm(u)
                # Compute exact push needed along u to reach r_target
                need_mm = r_target - r[vi]
                if need_mm > 0:
                    add_delta[vi] += weight * need_mm * u

        # 1b) Clear any chord triangles straddling upper/lower lip slit whose centroid dips into eye-facing half
        if it >= 30 and np.any(eye_vis_t):
            for ti in np.where(eye_vis_t)[0]:
                a, b_i, c = skin_tris[ti]
                n_v = np.cross(P_r[b_i] - P_r[a], P_r[c] - P_r[a])
                c_pt = tc[ti]
                if np.dot(n_v, EYE_SEAT - c_pt) <= 0 and np.dot(n_v, EYE_FRONT - c_pt) <= 0:
                    continue
                # Push all 3 vertices of a remaining chord triangle in the SAME direction
                # (either tucking behind near end along -axis if s < 24mm, or moving the whole
                # triangle centroid radially outward along tperp / ±e_up)
                d_rad = tperp[ti]
                d_norm = float(np.linalg.norm(d_rad))
                if d_norm > 1e-5:
                    u_c = d_rad / d_norm
                else:
                    u_c = e_up if float(np.dot(c_pt - orig_rest, e_up)) >= 0 else -e_up
                for vi in (a, b_i, c):
                    if not allowed[vi]:
                        continue
                    if ts[ti] < 0.024:
                        add_delta[vi] += -(min(0.006, float(ts[ti]) + 0.002)) * axis
                    else:
                        add_delta[vi] += 0.0020 * u_c

        # 2) Gentle smoothing (first 30 iterations only, so final passes hit 0 seen tris cleanly)
        if it < 30:
            nxt = add_delta.copy()
            for vi in np.where(allowed)[0]:
                nbs = adj[vi]
                if not nbs:
                    continue
                nxt[vi] = 0.78 * add_delta[vi] + 0.22 * add_delta[nbs].mean(axis=0)
            add_delta = nxt

        # 3) Enforce Bar 4 neighbour-step cap at smile and laugh
        for _ in range(10):
            changed = False
            for t_b, lim3d, limy in (
                (t_smile_base, base_sm_3d - 0.02, base_sm_y - 0.02),
                (t_laugh_base, base_lp_3d - 0.02, base_lp_y - 0.02),
            ):
                t_c = t_b + add_delta
                for u, v in z_edges:
                    diff = (t_c[u] - t_c[v]) * 1000.0
                    if float(np.linalg.norm(diff)) > lim3d or float(abs(diff[1])) > limy:
                        changed = True
                        if allowed[u] and not allowed[v]:
                            add_delta[u] *= 0.85
                        elif allowed[v] and not allowed[u]:
                            add_delta[v] *= 0.85
                        elif allowed[u] and allowed[v]:
                            add_delta[u] *= 0.90
                            add_delta[v] *= 0.90
            if not changed:
                break

    # Final polish: clear any last 2-3 chord triangles at rest to 0 seen tris while respecting Bar 4 step cap
    for _ in range(60):
        P_r = hpos0 + t_rest_base + add_delta
        v0, v1, v2 = P_r[skin_tris[:, 0]], P_r[skin_tris[:, 1]], P_r[skin_tris[:, 2]]
        tc = (v0 + v1 + v2) / 3.0
        ts = (tc - orig_rest) @ axis
        tax = orig_rest + np.outer(ts, axis)
        tperp = tc - tax
        tr = np.linalg.norm(tperp, axis=1)
        hit_any = False
        for ti in np.where((ts >= 0.0) & (ts <= cigar_len) & (tr < r_med + 0.0005))[0]:
            a, b_i, c = skin_tris[ti]
            c_pt = tc[ti]
            ap = tax[ti]
            if np.dot(tperp[ti], EYE_SEAT - ap) <= 0 and np.dot(tperp[ti], EYE_FRONT - ap) <= 0:
                continue
            n_v = np.cross(P_r[b_i] - P_r[a], P_r[c] - P_r[a])
            if np.dot(n_v, EYE_SEAT - c_pt) <= 0 and np.dot(n_v, EYE_FRONT - c_pt) <= 0:
                continue
            hit_any = True
            step_v = -(min(0.004, float(ts[ti]) + 0.0015)) * axis
            for vi in (a, b_i, c):
                if allowed[vi]:
                    add_delta[vi] += step_v
                    # Also carry immediate allowed neighbours slightly so z_edges stay under step cap
                    for nb in adj[vi]:
                        if allowed[nb]:
                            add_delta[nb] += 0.35 * step_v
        if not hit_any:
            break
        for _ in range(25):
            ch = False
            for t_b, lim3d, limy in (
                (t_smile_base, base_sm_3d - 0.02, base_sm_y - 0.02),
                (t_laugh_base, base_lp_3d - 0.02, base_lp_y - 0.02),
            ):
                t_c = t_b + add_delta
                for u, v in z_edges:
                    diff = (t_c[u] - t_c[v]) * 1000.0
                    if float(np.linalg.norm(diff)) > lim3d or float(abs(diff[1])) > limy:
                        ch = True
                        if allowed[u] and not allowed[v]:
                            add_delta[u] *= 0.90
                        elif allowed[v] and not allowed[u]:
                            add_delta[v] *= 0.90
                        elif allowed[u] and allowed[v]:
                            add_delta[u] *= 0.94
                            add_delta[v] *= 0.94
            if not ch:
                break

    add_delta[~allowed] = 0.0
    add_delta[np.linalg.norm(add_delta, axis=1) < 1e-5] = 0.0
    sm_3d, sm_y = measure_max_step(t_smile_base + add_delta)
    lp_3d, lp_y = measure_max_step(t_laugh_base + add_delta)
    print(
        f"[{tier}] full: moved={(np.linalg.norm(add_delta,axis=1)>0).sum()}, "
        f"max_add={np.linalg.norm(add_delta,axis=1).max()*1000:.2f}mm | "
        f"smile={sm_3d:.2f}/{base_sm_3d:.2f} Y={sm_y:.2f}/{base_sm_y:.2f} | "
        f"laugh={lp_3d:.2f}/{base_lp_3d:.2f} Y={lp_y:.2f}/{base_lp_y:.2f}"
    )
    return (d_clench + add_delta).astype(np.float32)


def build_tier(tier: str, rel_path: str, mode: str):
    raw = subprocess.check_output(["git", "-C", REPO, "cat-file", "blob", f"{BASE_REV}:{rel_path}"])
    g, b = parse_glb(raw)
    g2 = json.loads(json.dumps(g))
    bvs = [b[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]] for bv in g2["bufferViews"]]

    # Step 2: +Z move on cigar node translation
    cnode2 = [n for n in g2["nodes"] if n.get("name", "") == "cigar"][0]
    t0 = list(cnode2.get("translation", [0.0, 0.0, 0.0]))
    dz_m = DZ_BY_TIER[tier]
    cnode2["translation"] = [t0[0], t0[1], t0[2] + dz_m]

    if mode == "full":
        hm = [m for m in g["meshes"] if "head" in m.get("name", "").lower()][0]
        hp = hm["primitives"][0]
        tn = hm["extras"]["targetNames"]
        hpos0 = read_acc(g, b, hp["attributes"]["POSITION"]).astype(np.float64)
        part = read_acc(g, b, hp["attributes"]["_PART"])
        tris = read_acc(g, b, hp["indices"]).reshape(-1, 3)
        clench_ti = tn.index("sal_cigarClench")
        new_clench = remake_clench(tier, g, b, hp, tn, hpos0, part, tris, dz_m)

        hm2 = [m for m in g2["meshes"] if "head" in m.get("name", "").lower()][0]
        hp2 = hm2["primitives"][0]
        acc_u = g2["accessors"][hp2["targets"][clench_ti]["POSITION"]]
        idx_dt = np.uint16 if len(hpos0) < 65536 else np.uint32
        idx_ct = 5123 if len(hpos0) < 65536 else 5125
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
    assert len(glb_out) <= LIMITS[tier], f"{tier} exceeds limit: {len(glb_out)} > {LIMITS[tier]}"
    out_path = os.path.join(REPO, rel_path)
    with open(out_path, "wb") as f:
        f.write(glb_out)
    print(f"[{tier}] ({mode}) dz=+{dz_m*1000:.1f}mm, bytes={len(glb_out)} (limit={LIMITS[tier]}) -> {out_path}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["node-only", "full"], required=True)
    args = ap.parse_args()
    build_tier("rough", "public/assets/men/sal-head.rough.glb", args.mode)
    build_tier("film", "public/assets/men/sal-head.film.glb", args.mode)


if __name__ == "__main__":
    main()
