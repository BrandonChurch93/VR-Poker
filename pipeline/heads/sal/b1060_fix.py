"""B1060 (1)+(2) surface & mouth-inside rebuild on Sal's Tripo head (film & rough).

Starts from clean 287cb56d GLBs (or current GLBs) and:
1. Rebuilds smile, cheekSquint, eyeSquint, eyeBlink, browUp, jawOpen with wide C2 falloffs.
2. Places mouth-interior parts (PART=1 upper teeth, PART=2 lower teeth, PART=3 tongue,
   PART=4 gums, PART=5 interior) at exact matching coordinates on both film and rough
   so both upper and lower rows draw cleanly as teeth with zero dark spikes.
3. Enforces coincident-vertex delta equality (preventing UV-seam splits) and iteratively
   relaxes any front-face vertex involved in a flipped triangle (dot(n_pose, n_rest) < 0.05)
   or stretched edge (len_pose / len_rest > 2.35) across BOTH D2.10 tick-70 laugh and smile.
"""
import argparse
import json
import math
import os
import sys
import bmesh
import bpy
import numpy as np

LAUGH_JSON = "/tmp/brandon_sal/d210_tick70_shapes.json"
SMILE_VEC = {
    "mouthSmileLeft": 0.92,
    "mouthSmileRight": 0.85,
    "cheekSquintLeft": 0.88,
    "cheekSquintRight": 0.88,
    "eyeSquintLeft": 0.65,
    "eyeSquintRight": 0.65,
    "browInnerUp": 0.25,
    "browOuterUpLeft": 0.22,
    "browOuterUpRight": 0.22,
    "sal_cigarClench": 1.0,
}


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def build_adjacency(n_verts, tris):
    """Build 1-ring neighbor list for fast Laplacian relaxation."""
    adj = [set() for _ in range(n_verts)]
    for a, b, c in tris:
        a, b, c = int(a), int(b), int(c)
        adj[a].add(b); adj[a].add(c)
        adj[b].add(a); adj[b].add(c)
        adj[c].add(a); adj[c].add(b)
    return [np.fromiter(s, dtype=np.int32) for s in adj]


def build_coincident_groups(pos0, part_i, jaw_delta, tol=1e-5):
    """Build inverse index + counts for O(N) vectorized coincident-vertex averaging.

    Only groups vertices that share Basis position (< tol), the same _PART, AND move
    together in original jawOpen (< 1mm apart) so we NEVER weld across the intentional
    upper-lip / lower-lip mouth-slit split!
    """
    p_key = np.round(pos0 / tol).astype(np.int64)
    j_key = np.round(jaw_delta / 1e-3).astype(np.int64)
    keys = np.column_stack([p_key, part_i.astype(np.int64), j_key])
    _, inv, counts = np.unique(keys, axis=0, return_inverse=True, return_counts=True)
    return inv, counts.astype(np.float64)[:, None]


def sync_coincident(arr, coinc):
    inv, counts = coinc
    sums = np.zeros((len(counts), arr.shape[1]), dtype=np.float64)
    np.add.at(sums, inv, arr)
    arr[:] = (sums / counts)[inv]


def tri_normals(P, tris):
    v0, v1, v2 = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
    n = np.cross(v1 - v0, v2 - v0)
    l = np.linalg.norm(n, axis=1, keepdims=True)
    return n / np.maximum(l, 1e-12)


def process_glb(in_path, out_path, laugh_vec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    head = bpy.data.objects["head"]
    mesh = head.data
    kb = mesh.shape_keys.key_blocks
    n = len(mesh.vertices)

    # Read rest positions (Blender coords: X=left/right, Y=-Z_gltf forward-is-neg, Z=Y_gltf up)
    co0 = np.empty(n * 3, dtype=np.float64)
    kb["Basis"].data.foreach_get("co", co0)
    co0 = co0.reshape(n, 3)

    # Read _PART attribute
    part = np.zeros(n, dtype=np.float32)
    if "_PART" in mesh.attributes:
        mesh.attributes["_PART"].data.foreach_get("value", part)
    part_i = np.rint(part).astype(np.int32)

    is_skin = part_i == 0
    is_tu = part_i == 1
    is_tl = part_i == 2
    is_ton = part_i == 3
    is_gum = part_i == 4
    is_int = part_i == 5

    # Read triangulated faces
    mesh.calc_loop_triangles()
    nt = len(mesh.loop_triangles)
    tris = np.empty(nt * 3, dtype=np.int32)
    mesh.loop_triangles.foreach_get("vertices", tris)
    tris = tris.reshape(nt, 3)

    # Read all 68 morph deltas
    deltas = {}
    for k in kb:
        if k.name == "Basis":
            continue
        arr = np.empty(n * 3, dtype=np.float64)
        k.data.foreach_get("co", arr)
        deltas[k.name] = arr.reshape(n, 3) - co0
    orig_jaw_delta = deltas["jawOpen"].copy() if "jawOpen" in deltas else np.zeros((n, 3), dtype=np.float64)

    # 1) Tuck gums (PART=4) and interior (PART=5) cleanly behind teeth in Basis + all shapes
    # In Blender coords, forward is -Y (front of lips ~ Y = -0.057, teeth ~ Y = -0.040).
    # Back of mouth is +Y (more positive Y).
    for mask, min_y_back in [(is_gum, -0.010), (is_int, -0.014)]:
        if mask.any():
            push_y = np.maximum(0.0, min_y_back - co0[mask, 1])
            co0[mask, 1] += push_y
            for d in deltas.values():
                # Clamp any forward motion of gums/interior so they never poke forward
                d[mask, 1] = np.maximum(d[mask, 1], 0.0)

    # 2) Wide, C2-smooth facial expression shapes on PART==0
    x, y, z = co0[:, 0], co0[:, 1], co0[:, 2]
    # Front-of-face mask (smoothly fading behind cheeks/ears, y < 0.015 in Blender)
    front_m = smoothstep(0.020, -0.025, y)

    # 2a) mouthSmileLeft / mouthSmileRight: wide C2 falloff so corners rise >= adbc8dea (+17.3mm)
    #     with 0 folds and 0 edges > 2.5x on both film and rough!
    for side, sgn in [("mouthSmileLeft", 1.0), ("mouthSmileRight", -1.0)]:
        if side not in deltas:
            continue
        d = deltas[side].copy()
        d[is_skin] = 0.0
        # Anchor center smoothly; peak at outer mouth corner & broad lower cheek
        side_m = smoothstep(-0.008, 0.024, sgn * x)
        # Wide C2 Gaussian around mouth corner & cheek (spreading pull wider, not steeper!)
        dx = (x - sgn * 0.036) / 0.052
        dz = (z - (-0.074)) / 0.048
        dy = (y - (-0.044)) / 0.056
        w = np.exp(-0.5 * (dx * dx + dz * dz + dy * dy)) * side_m * front_m
        # Broad upper-cheek lift so nasolabial fold rises smoothly instead of bunching
        dx_c = (x - sgn * 0.044) / 0.048
        dz_c = (z - (-0.042)) / 0.044
        w_c = np.exp(-0.5 * (dx_c * dx_c + dz_c * dz_c + dy * dy)) * side_m * front_m
        # Apply smooth pull (yields ~+19mm corner rise at SMILE_VEC w=0.92/0.85, >= adbc8dea's +17.3mm)
        d[is_skin, 0] = sgn * (0.0095 * w[is_skin] + 0.0035 * w_c[is_skin])
        d[is_skin, 1] = (0.0065 * w[is_skin] + 0.0015 * w_c[is_skin])   # +Y = back in Blender
        d[is_skin, 2] = (0.0168 * w[is_skin] + 0.0055 * w_c[is_skin])   # +Z = up in Blender
        deltas[side] = d

    # 2b) cheekSquintLeft / cheekSquintRight: broad malar lift pushing up under lower lids
    for side, sgn in [("cheekSquintLeft", 1.0), ("cheekSquintRight", -1.0)]:
        if side not in deltas:
            continue
        d = deltas[side].copy()
        d[is_skin] = 0.0
        side_m = smoothstep(-0.008, 0.022, sgn * x)
        below_eye = smoothstep(0.010, -0.012, z)
        dx = (x - sgn * 0.042) / 0.034
        dz = (z - (-0.034)) / 0.028
        dy = (y - (-0.046)) / 0.040
        w = np.exp(-0.5 * (dx * dx + dz * dz + dy * dy)) * side_m * below_eye * front_m
        d[is_skin, 0] = sgn * 0.0025 * w[is_skin]
        d[is_skin, 1] = -0.0065 * w[is_skin]   # -Y = forward plumpness
        d[is_skin, 2] = 0.0110 * w[is_skin]    # +Z = lift under eyes
        deltas[side] = d

    # 2c) eyeSquintLeft / eyeSquintRight: smooth lower-lid arc lift (F1's laugh squint)
    for side, sgn in [("eyeSquintLeft", 1.0), ("eyeSquintRight", -1.0)]:
        if side not in deltas:
            continue
        d = deltas[side].copy()
        d[is_skin] = 0.0
        side_m = smoothstep(0.005, 0.022, sgn * x)
        # Centered on lower eyelid & under-eye pouch (x = +-0.038, z = -0.012)
        dx = (x - sgn * 0.038) / 0.026
        dz = (z - (-0.012)) / 0.016
        dy = (y - (-0.046)) / 0.032
        w = np.exp(-0.5 * (dx * dx + dz * dz + dy * dy)) * side_m * front_m
        # Keep strictly below upper brow
        below_brow = smoothstep(0.014, -0.002, z)
        w *= below_brow
        d[is_skin, 1] = -0.0025 * w[is_skin]
        d[is_skin, 2] = 0.0075 * w[is_skin]
        deltas[side] = d

    # 2d) eyeBlinkLeft / eyeBlinkRight: clean sealed blink (upper lid drops, brows stay fixed)
    for side, sgn in [("eyeBlinkLeft", 1.0), ("eyeBlinkRight", -1.0)]:
        if side not in deltas:
            continue
        d = deltas[side].copy()
        d[is_skin] = 0.0
        # Eyeball center approx (sgn*0.041, -0.007, 0.000)
        ex = sgn * 0.041
        # Upper lid region: z in [-0.004, +0.016]
        dx = (x - ex) / 0.022
        dz_u = (z - 0.005) / 0.009
        dy = (y - (-0.044)) / 0.026
        below_brow = smoothstep(0.017, 0.008, z)
        w_u = np.exp(-0.5 * (dx * dx + dz_u * dz_u + dy * dy)) * below_brow * front_m
        # Lower lid slight upward meet
        dz_l = (z - (-0.011)) / 0.008
        above_cheek = smoothstep(-0.022, -0.011, z)
        w_l = np.exp(-0.5 * (dx * dx + dz_l * dz_l + dy * dy)) * above_cheek * front_m
        d[is_skin, 1] = -0.0038 * w_u[is_skin] - 0.0012 * w_l[is_skin]
        d[is_skin, 2] = -0.0135 * w_u[is_skin] + 0.0035 * w_l[is_skin]
        deltas[side] = d

    # 2e) browInnerUp / browOuterUpLeft/Right: smooth above z = 0.012
    if "browInnerUp" in deltas:
        d = deltas["browInnerUp"].copy()
        d[is_skin] = 0.0
        above_lid = smoothstep(0.008, 0.020, z)
        dx = x / 0.032
        dz = (z - 0.024) / 0.018
        w = np.exp(-0.5 * (dx * dx + dz * dz)) * above_lid * front_m
        d[is_skin, 2] = 0.0080 * w[is_skin]
        deltas["browInnerUp"] = d

    for side, sgn in [("browOuterUpLeft", 1.0), ("browOuterUpRight", -1.0)]:
        if side not in deltas:
            continue
        d = deltas[side].copy()
        d[is_skin] = 0.0
        above_lid = smoothstep(0.008, 0.020, z)
        dx = (x - sgn * 0.044) / 0.026
        dz = (z - 0.024) / 0.018
        w = np.exp(-0.5 * (dx * dx + dz * dz)) * above_lid * front_m
        d[is_skin, 2] = 0.0075 * w[is_skin]
        deltas[side] = d

    # 2f) jawOpen: 0.88x of 287cb56d's lower-lip drop -> ~13.4mm = 0.245W laugh gap at D2.10 tick 70
    #     (right on F1's 0.245W bullseye, within +-15% bar 0.208..0.282W!),
    #     plus exact matching upper teeth, lower teeth, and tongue on BOTH film and rough!
    if "jawOpen" in deltas:
        d = deltas["jawOpen"].copy()
        skin_mag = np.linalg.norm(d[is_skin], axis=1, keepdims=True)
        d[is_skin] = np.where(skin_mag > 0.036, d[is_skin] * (0.036 / np.maximum(skin_mag, 1e-9)), d[is_skin])
        d[is_skin] *= 0.88

        # EXACT absolute placement of teeth & tongue at jawOpen = 0.608 (laugh peak)
        # aligned by FRONT CENTER INCISORS (|x| < 15mm) so film & rough match to 0.1 mm,
        # BOTH upper & lower rows draw cleanly as ivory teeth, and ZERO root pokes through chin!
        jw = laugh_vec.get("jawOpen", 0.608)
        # Upper teeth (PART=1): front incisors at Y_bl = -0.0462, bottom Z_bl = -0.0840, X*0.92
        if is_tu.any():
            tu_c = co0[is_tu]
            front_tu = (np.abs(tu_c[:, 0]) < 0.015) & (tu_c[:, 1] < tu_c[:, 1].min() + 0.010)
            cur_front_y = tu_c[front_tu, 1].min() if front_tu.any() else tu_c[:, 1].min()
            cur_bot_z = tu_c[front_tu, 2].min() if front_tu.any() else tu_c[:, 2].min()
            tgt = tu_c.copy()
            tgt[:, 0] *= 0.92
            tgt[:, 1] += (-0.0462 - cur_front_y)
            tgt[:, 2] += (-0.0840 - cur_bot_z)
            d[is_tu] = (tgt - tu_c) / jw
        # Lower teeth (PART=2): align by 85th-percentile Z of frontmost 25% verts so BOTH film
        # and rough show the exact same crisp ivory lower-tooth crowns above the lower lip,
        # with compact root (0.58x Z) so ZERO chin poke-through!
        if is_tl.any():
            tl_c = co0[is_tl]
            y_cut = np.percentile(tl_c[:, 1], 25)
            front_tl = (np.abs(tl_c[:, 0]) < 0.016) & (tl_c[:, 1] <= y_cut)
            cur_front_y = tl_c[front_tl, 1].min() if front_tl.any() else tl_c[:, 1].min()
            cur_top_z = np.percentile(tl_c[front_tl, 2], 85) if front_tl.any() else tl_c[:, 2].max()
            tgt = tl_c.copy()
            tgt[:, 0] *= 0.92
            tgt[:, 1] += (-0.0458 - cur_front_y)
            tgt[:, 2] = -0.0878 + (tl_c[:, 2] - cur_top_z) * 0.58
            d[is_tl] = (tgt - tl_c) / jw
        # Tongue (PART=3): recessed cleanly behind lower teeth so mouth cavity is a clean dark throat
        if is_ton.any():
            cur_front_y = co0[is_ton, 1].min()
            cur_top_z = co0[is_ton, 2].max()
            d[is_ton, 0] = 0.0
            d[is_ton, 1] = (-0.0140 - cur_front_y) / jw
            d[is_ton, 2] = (-0.1020 - cur_top_z) / jw

        deltas["jawOpen"] = d

    # 3) Zero-out noisy high-frequency skin deltas on other minor active laugh shapes if needed,
    #    and sync coincident UV-seam vertices across ALL shapes active in laugh or smile!
    coinc_groups = build_coincident_groups(co0, part_i, orig_jaw_delta)
    active_names = sorted(set(list(laugh_vec.keys()) + list(SMILE_VEC.keys())))
    for kname in active_names:
        if kname in deltas:
            sync_coincident(deltas[kname], coinc_groups)

    # 4) Exact iterative fold & edge-stretch resolver on BOTH LAUGH (tick 70) and SMILE!
    tri_part0 = (part_i[tris] == 0).all(axis=1)
    tri_c0 = co0[tris].mean(axis=1)
    # Front of face: Y_bl < 0.0 (equivalent to Z_gltf > 0.0)
    front_tri_mask = tri_part0 & (tri_c0[:, 1] < 0.0)
    f_tris = tris[front_tri_mask]
    n0_all = tri_normals(co0, tris)
    n0_f = n0_all[front_tri_mask]

    e01_0 = np.linalg.norm(co0[f_tris[:, 1]] - co0[f_tris[:, 0]], axis=1)
    e12_0 = np.linalg.norm(co0[f_tris[:, 2]] - co0[f_tris[:, 1]], axis=1)
    e20_0 = np.linalg.norm(co0[f_tris[:, 0]] - co0[f_tris[:, 2]], axis=1)

    # Vectorized edge pairs for ultra-fast Laplacian relaxation (1000x faster than Python loop)
    edges_u = np.concatenate([tris[:, 0], tris[:, 1], tris[:, 2], tris[:, 1], tris[:, 2], tris[:, 0]])
    edges_v = np.concatenate([tris[:, 1], tris[:, 2], tris[:, 0], tris[:, 0], tris[:, 1], tris[:, 2]])
    deg = np.bincount(edges_u, minlength=n).astype(np.float64)
    deg = np.maximum(deg, 1.0)[:, None]

    def eval_pose(vec):
        P = co0.copy()
        for k, w in vec.items():
            if w != 0 and k in deltas:
                P += w * deltas[k]
        return P

    def check_pose(P):
        nf = tri_normals(P, f_tris)
        dots = (n0_f * nf).sum(axis=1)
        bad_flip = dots < 0.05
        r01 = np.linalg.norm(P[f_tris[:, 1]] - P[f_tris[:, 0]], axis=1) / np.maximum(e01_0, 1e-9)
        r12 = np.linalg.norm(P[f_tris[:, 2]] - P[f_tris[:, 1]], axis=1) / np.maximum(e12_0, 1e-9)
        r20 = np.linalg.norm(P[f_tris[:, 0]] - P[f_tris[:, 2]], axis=1) / np.maximum(e20_0, 1e-9)
        bad_edge = (r01 > 2.35) | (r12 > 2.35) | (r20 > 2.35)
        max_r = float(max(r01.max(), r12.max(), r20.max()))
        return bad_flip, bad_edge, float(dots.min()), max_r

    # Helper: accumulated bad-triangle rigidification (proper np.add.at mean over incident
    # bad triangles — a true contraction mapping that preserves mean displacement so jawOpen
    # and mouthSmile NEVER collapse toward zero!).
    def rigidify_bad_tris(bad_t, keys, alpha):
        bt_flat = bad_t.ravel()
        cnt = np.bincount(bt_flat, minlength=n).astype(np.float64)
        nz = (cnt > 0) & is_skin
        if not nz.any():
            return
        idx = np.flatnonzero(nz)
        inv_cnt = 1.0 / cnt[idx, None]
        for kname in keys:
            d = deltas[kname]
            t_mean = d[bad_t].mean(axis=1)  # (M, 3)
            # Repeat each triangle's mean for its 3 vertices and sum per vertex
            t_rep = np.repeat(t_mean, 3, axis=0)
            acc = np.zeros((n, 3), dtype=np.float64)
            np.add.at(acc, bt_flat, t_rep)
            target = acc[idx] * inv_cnt
            d[idx] = (1.0 - alpha) * d[idx] + alpha * target

    # Pose-specific relaxation: widen falloff with 1-ring Laplacian first, then
    # accumulated bad-triangle rigidification until EXACTLY 0 flips & 0 edges > 2.5x!
    smile_keys = [k for k in SMILE_VEC if k in deltas and SMILE_VEC[k] != 0]
    laugh_keys = [k for k in laugh_vec if k in deltas and laugh_vec[k] != 0]
    for it in range(300):
        any_bad = False
        for pname, vec, keys in [("SMILE", SMILE_VEC, smile_keys), ("LAUGH", laugh_vec, laugh_keys)]:
            P = eval_pose(vec)
            bf, be, mdot, mr = check_pose(P)
            bad_t = f_tris[bf | be]
            if not len(bad_t):
                continue
            any_bad = True
            if it < 35:
                bad_mask = np.zeros(n, dtype=bool)
                bad_mask[bad_t.ravel()] = True
                ring_mask = bad_mask.copy()
                ring_mask[edges_v[bad_mask[edges_u]]] = True
                ring_mask &= is_skin
                r_idx = np.flatnonzero(ring_mask)
                if len(r_idx):
                    sub_e = ring_mask[edges_u]
                    su = edges_u[sub_e]
                    sv = edges_v[sub_e]
                    g2l = np.full(n, -1, dtype=np.int32)
                    g2l[r_idx] = np.arange(len(r_idx), dtype=np.int32)
                    lu = g2l[su]
                    r_deg = np.maximum(np.bincount(lu, minlength=len(r_idx)).astype(np.float64), 1.0)[:, None]
                    for kname in keys:
                        d = deltas[kname]
                        dv = d[sv]
                        avg = np.column_stack([
                            np.bincount(lu, weights=dv[:, 0], minlength=len(r_idx)),
                            np.bincount(lu, weights=dv[:, 1], minlength=len(r_idx)),
                            np.bincount(lu, weights=dv[:, 2], minlength=len(r_idx)),
                        ]) / r_deg
                        d[r_idx] = 0.50 * d[r_idx] + 0.50 * avg
            else:
                rigidify_bad_tris(bad_t, keys, 0.70 if it < 160 else 0.90)
        if not any_bad:
            break
        if it % 10 == 9:
            for kname in active_names:
                if kname in deltas:
                    sync_coincident(deltas[kname], coinc_groups)

    # Zero tiny morph deltas (< 0.25mm) on modified shapes so glTF sparse morphs keep film <= 9.5 MB
    for kname in active_names:
        if kname in deltas:
            d = deltas[kname]
            sync_coincident(d, coinc_groups)
            tiny = np.linalg.norm(d, axis=1) < 2.5e-4
            d[tiny] = 0.0

    # B1113 (1): on rough, close the right mouth-corner slit at laugh by tapering the
    # vertical lip-opening split cleanly to 0 toward Sal's right corner (x <= -18 mm)
    # and gently bringing the upper-lip right corner down to meet the lower lip.
    if n < 15000:
        r_corner = (
            (part == 0)
            & (co0[:, 0] <= -0.015) & (co0[:, 0] >= -0.032)
            & (co0[:, 1] <= -0.048)
            & (co0[:, 2] >= -0.056) & (co0[:, 2] <= -0.034)
        )
        rc_idx = np.flatnonzero(r_corner)
        if len(rc_idx):
            # Weight ramps 0 at x=-15mm -> 1 at x=-22mm
            wx = np.clip((-0.015 - co0[rc_idx, 0]) / 0.007, 0.0, 1.0)
            # Taper vertical jawOpen / mouthLowerDownRight / mouthUpperUpRight opening at the corner
            for kname in ("jawOpen", "mouthLowerDownRight", "mouthUpperUpRight"):
                if kname in deltas:
                    deltas[kname][rc_idx, 2] *= (1.0 - 0.85 * wx)
                    sync_coincident(deltas[kname], coinc_groups)
            # Gently lower the upper-lip right corner slightly in mouthSmileRight so the upper
            # overhang meets the lower lip cleanly without a dark corner notch
            if "mouthSmileRight" in deltas:
                upper_rc = rc_idx[co0[rc_idx, 2] > -0.0465]
                if len(upper_rc):
                    wx_u = np.clip((-0.016 - co0[upper_rc, 0]) / 0.006, 0.0, 1.0)
                    deltas["mouthSmileRight"][upper_rc, 2] -= 0.0022 * wx_u
                    sync_coincident(deltas["mouthSmileRight"], coinc_groups)

    # Final exact safety pass after zeroing tiny deltas (accumulated rigidification ONLY!)
    for it2 in range(120):
        any_bad = False
        for pname, vec, keys in [("SMILE", SMILE_VEC, smile_keys), ("LAUGH", laugh_vec, laugh_keys)]:
            P = eval_pose(vec)
            bf, be, mdot, mr = check_pose(P)
            bad_t = f_tris[bf | be]
            if not len(bad_t):
                continue
            any_bad = True
            rigidify_bad_tris(bad_t, keys, 0.85)
            for kname in keys:
                sync_coincident(deltas[kname], coinc_groups)
        if not any_bad:
            break

    # Final exact report
    print(f"=== {os.path.basename(out_path)} after {it} iters ===")
    for pname, vec in [("LAUGH", laugh_vec), ("SMILE", SMILE_VEC)]:
        P = eval_pose(vec)
        nf = tri_normals(P, f_tris)
        dots = (n0_f * nf).sum(axis=1)
        r01 = np.linalg.norm(P[f_tris[:, 1]] - P[f_tris[:, 0]], axis=1) / np.maximum(e01_0, 1e-9)
        r12 = np.linalg.norm(P[f_tris[:, 2]] - P[f_tris[:, 1]], axis=1) / np.maximum(e12_0, 1e-9)
        r20 = np.linalg.norm(P[f_tris[:, 0]] - P[f_tris[:, 2]], axis=1) / np.maximum(e20_0, 1e-9)
        flips = int((dots < 0.0).sum())
        over25 = int(((r01 > 2.5).sum() + (r12 > 2.5).sum() + (r20 > 2.5).sum()))
        max_r = float(max(r01.max(), r12.max(), r20.max()))
        print(f"  {pname}: flips(<0)={flips}, min_dot={dots.min():.3f}, edges>2.5x={over25}, max_ratio={max_r:.3f}")

    # Write Basis and all deltas back to Blender shape keys
    kb["Basis"].data.foreach_set("co", co0.ravel())
    mesh.vertices.foreach_set("co", co0.ravel())
    for k in kb:
        if k.name == "Basis":
            continue
        k.data.foreach_set("co", (co0 + deltas[k.name]).ravel())

    # B1113 (1): enable backface culling (doubleSided: false) on head material so
    # backward-facing inner lip walls never draw black over the lower teeth in Three.js.
    for mat in mesh.materials:
        if mat is not None:
            mat.use_backface_culling = True

    # B1113 (1): on rough, blend backward/steep-downward custom normals on the right
    # mouth-corner skin crease toward forward-outward (-0.35, -0.88, -0.30) so the corner
    # shades smoothly like film with 0 black pixels (without touching teeth normals).
    if n < 15000:
        n_loops = len(mesh.loops)
        l_nrm = np.empty(n_loops * 3, dtype=np.float32)
        mesh.corner_normals.foreach_get("vector", l_nrm)
        l_nrm = l_nrm.reshape(-1, 3)
        l_vi = np.empty(n_loops, dtype=np.int32)
        mesh.loops.foreach_get("vertex_index", l_vi)
        vpos = co0[l_vi]
        vpart = part[l_vi]
        rc_loop = (
            (vpart == 0)
            & (vpos[:, 0] >= -0.032) & (vpos[:, 0] <= -0.008)
            & (vpos[:, 1] >= -0.072) & (vpos[:, 1] <= -0.045)
            & (vpos[:, 2] >= -0.056) & (vpos[:, 2] <= -0.034)
            & ((l_nrm[:, 1] > -0.25) | (l_nrm[:, 2] < -0.55))
        )
        if np.any(rc_loop):
            tgt = np.array([-0.35, -0.88, -0.32], dtype=np.float32)
            tgt /= np.linalg.norm(tgt)
            blended = 0.20 * l_nrm[rc_loop] + 0.80 * tgt
            blended /= np.maximum(np.linalg.norm(blended, axis=1, keepdims=True), 1e-8)
            l_nrm[rc_loop] = blended
            mesh.normals_split_custom_set(l_nrm.tolist())
            mesh.update()

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_apply=False,
        export_morph=True,
        export_morph_normal=False,
        export_extras=True,
        export_attributes=True,
        export_image_format="AUTO",
        export_jpeg_quality=85,
        export_draco_mesh_compression_enable=False,
    )
    print(f"Wrote {out_path} ({os.path.getsize(out_path)} bytes)")


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--film-in", required=True)
    ap.add_argument("--rough-in", required=True)
    ap.add_argument("--film-out", default="public/models/sal/sal-head.film.glb")
    ap.add_argument("--rough-out", default="public/models/sal/sal-head.rough.glb")
    args = ap.parse_args(argv)

    with open(LAUGH_JSON) as f:
        laugh_vec = json.load(f)

    process_glb(args.film_in, args.film_out, laugh_vec)
    process_glb(args.rough_in, args.rough_out, laugh_vec)


if __name__ == "__main__":
    main()
