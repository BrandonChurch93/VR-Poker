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


def build_coincident_groups(pos0, tol=1e-5):
    """Build inverse index + counts for O(N) vectorized coincident-vertex averaging."""
    keys = np.round(pos0 / tol).astype(np.int64)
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

    # 2a) mouthSmileLeft / mouthSmileRight: wide falloff so corners sweep up/out/back with 0 folds
    for side, sgn in [("mouthSmileLeft", 1.0), ("mouthSmileRight", -1.0)]:
        if side not in deltas:
            continue
        d = deltas[side].copy()
        d[is_skin] = 0.0
        # Anchor center of lips gently; peak at outer mouth corner (x = +-0.032, z = -0.076)
        side_m = smoothstep(-0.005, 0.030, sgn * x)
        # Wide Gaussian around mouth corner & lower cheek
        dx = (x - sgn * 0.036) / 0.038
        dz = (z - (-0.074)) / 0.034
        dy = (y - (-0.046)) / 0.042
        w = np.exp(-0.5 * (dx * dx + dz * dz + dy * dy)) * side_m * front_m
        # Broad upper-cheek lift so nasolabial fold rises smoothly instead of bunching into a crease
        dx_c = (x - sgn * 0.044) / 0.036
        dz_c = (z - (-0.045)) / 0.032
        w_c = np.exp(-0.5 * (dx_c * dx_c + dz_c * dz_c + dy * dy)) * side_m * front_m
        # Apply smooth pull
        d[is_skin, 0] = sgn * (0.0105 * w[is_skin] + 0.0040 * w_c[is_skin])
        d[is_skin, 1] = (0.0090 * w[is_skin] + 0.0020 * w_c[is_skin])   # +Y = back in Blender
        d[is_skin, 2] = (0.0145 * w[is_skin] + 0.0055 * w_c[is_skin])   # +Z = up in Blender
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

    # 2f) jawOpen: KEEP 287cb56d's topological upper/lower-lip split on skin,
    #     pre-smooth noisy ICT transfer spikes along connected mesh edges (never crosses the open mouth seam!),
    #     plus exact matching teeth/tongue placement on BOTH film and rough!
    if "jawOpen" in deltas:
        d = deltas["jawOpen"].copy()
        skin_mag = np.linalg.norm(d[is_skin], axis=1, keepdims=True)
        d[is_skin] = np.where(skin_mag > 0.036, d[is_skin] * (0.036 / np.maximum(skin_mag, 1e-9)), d[is_skin])
        # Build skin-only edges for topological pre-smoothing of jawOpen
        e_u = np.concatenate([tris[:, 0], tris[:, 1], tris[:, 2], tris[:, 1], tris[:, 2], tris[:, 0]])
        e_v = np.concatenate([tris[:, 1], tris[:, 2], tris[:, 0], tris[:, 0], tris[:, 1], tris[:, 2]])
        skin_e = is_skin[e_u] & is_skin[e_v]
        su_j, sv_j = e_u[skin_e], e_v[skin_e]
        s_deg = np.maximum(np.bincount(su_j, minlength=n).astype(np.float64), 1.0)[:, None]
        for _ in range(8):
            avg_j = np.column_stack([
                np.bincount(su_j, weights=d[sv_j, 0], minlength=n),
                np.bincount(su_j, weights=d[sv_j, 1], minlength=n),
                np.bincount(su_j, weights=d[sv_j, 2], minlength=n),
            ]) / s_deg
            d[is_skin] = 0.50 * d[is_skin] + 0.50 * avg_j[is_skin]

        # EXACT absolute placement of teeth & tongue at jawOpen = 0.608 (laugh peak)
        # so film and rough match to 0.1 mm and BOTH upper & lower rows draw cleanly as teeth!
        jw = laugh_vec.get("jawOpen", 0.608)
        # Upper teeth (PART=1): frontmost Y_bl = -0.0445 (Z_gltf = +44.5mm), bottom Z_bl = -0.0835
        if is_tu.any():
            cur_front_y = co0[is_tu, 1].min()
            cur_bot_z = co0[is_tu, 2].min()
            d[is_tu, 0] = 0.0
            d[is_tu, 1] = (-0.0445 - cur_front_y) / jw
            d[is_tu, 2] = (-0.0835 - cur_bot_z) / jw
        # Lower teeth (PART=2): frontmost Y_bl = -0.0415 (Z_gltf = +41.5mm), top Z_bl = -0.0910
        if is_tl.any():
            cur_front_y = co0[is_tl, 1].min()
            cur_top_z = co0[is_tl, 2].max()
            d[is_tl, 0] = 0.0
            d[is_tl, 1] = (-0.0415 - cur_front_y) / jw
            d[is_tl, 2] = (-0.0910 - cur_top_z) / jw
        # Tongue (PART=3): frontmost Y_bl = -0.0280 (Z_gltf = +28.0mm, 13.5mm behind lower teeth), top Z_bl = -0.0900
        if is_ton.any():
            cur_front_y = co0[is_ton, 1].min()
            cur_top_z = co0[is_ton, 2].max()
            d[is_ton, 0] = 0.0
            d[is_ton, 1] = (-0.0280 - cur_front_y) / jw
            d[is_ton, 2] = (-0.0900 - cur_top_z) / jw

        deltas["jawOpen"] = d

    # 3) Zero-out noisy high-frequency skin deltas on other minor active laugh shapes if needed,
    #    and sync coincident UV-seam vertices across ALL shapes active in laugh or smile!
    coinc_groups = build_coincident_groups(co0)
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

    # Iteratively smooth & gently damp remaining sliver vertices so flips=0 and edges>2.5x=0
    for it in range(120):
        bad_mask = np.zeros(n, dtype=bool)
        for pname, vec in [("LAUGH", laugh_vec), ("SMILE", SMILE_VEC)]:
            P = eval_pose(vec)
            bf, be, mdot, mr = check_pose(P)
            bad_t = f_tris[bf | be]
            if len(bad_t):
                bad_mask[bad_t.ravel()] = True
        if not bad_mask.any():
            break
        b_idx = np.flatnonzero(bad_mask & is_skin)
        if it < 55:
            ring_mask = bad_mask.copy()
            ring_mask[edges_v[bad_mask[edges_u]]] = True
            ring_mask &= is_skin
            sub_e = ring_mask[edges_u]
            su = edges_u[sub_e]
            sv = edges_v[sub_e]
            r_idx = np.flatnonzero(ring_mask)
            g2l = np.full(n, -1, dtype=np.int32)
            g2l[r_idx] = np.arange(len(r_idx), dtype=np.int32)
            lu = g2l[su]
            r_deg = np.maximum(np.bincount(lu, minlength=len(r_idx)).astype(np.float64), 1.0)[:, None]
            for kname in active_names:
                if kname not in deltas:
                    continue
                d = deltas[kname]
                dv = d[sv]
                avg = np.column_stack([
                    np.bincount(lu, weights=dv[:, 0], minlength=len(r_idx)),
                    np.bincount(lu, weights=dv[:, 1], minlength=len(r_idx)),
                    np.bincount(lu, weights=dv[:, 2], minlength=len(r_idx)),
                ]) / r_deg
                d[r_idx] = 0.45 * d[r_idx] + 0.55 * avg
        else:
            for kname in active_names:
                if kname in deltas:
                    deltas[kname][b_idx] *= 0.65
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

    # Final exact safety pass after zeroing tiny deltas
    for it2 in range(40):
        bad_mask = np.zeros(n, dtype=bool)
        for pname, vec in [("LAUGH", laugh_vec), ("SMILE", SMILE_VEC)]:
            P = eval_pose(vec)
            bf, be, mdot, mr = check_pose(P)
            bad_t = f_tris[bf | be]
            if len(bad_t):
                bad_mask[bad_t.ravel()] = True
        if not bad_mask.any():
            break
        b_idx = np.flatnonzero(bad_mask & is_skin)
        for kname in active_names:
            if kname in deltas:
                deltas[kname][b_idx] *= 0.60
                sync_coincident(deltas[kname], coinc_groups)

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
    for k in kb:
        if k.name == "Basis":
            continue
        k.data.foreach_set("co", (co0 + deltas[k.name]).ravel())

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
