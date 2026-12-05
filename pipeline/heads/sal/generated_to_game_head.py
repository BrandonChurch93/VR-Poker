#!/usr/bin/env python3
"""Drop-in converter: ANY generated head mesh (.glb, .gltf, .obj) -> Sal game head (film + rough GLBs).

Handles:
  - Arbitrary scale, up-axis, and facing (auto-canonicalizes to Blender game frame:
    +X subject's left, -Y front, +Z up, eye midpoint at origin (0, 0, 0)).
  - Busts with shoulders OR heads cut flat at the neck (auto-detects neck pinch plane,
    strips shoulder geometry below the cut during fitting, blends smoothly onto the game
    neck collar with zero flat-cut nape cliff).
  - Textured GLB/OBJ inputs (like Brandon's Tripo models): bakes target's own colour
    texture/vertex colour onto the game head's UVs with seam dilation.
  - Untextured GLB/OBJ inputs (like TripoSG): uses the clean F1/P1 sheet albedo from the
    source carrier head.
  - Pinch-free normal-ray surface transfer with wide C2 protection skirts around eye
    openings (preserving 0/0 blink and hooded rest lids), lip slit/mouth interior
    (preserving 0 pale tooth specks at rest and upturned laughing mouth corners),
    rigidly shifted ears, and smooth neck collar.
  - Exports film (<= 9.5 MB) and rough (<= 8,000 head points) GLBs with all 68 shapes,
    _PART vertex attribute, synced cigar rideM, and 0 flipped tris across scene states.

Usage:
  .tools/blender/blender --background --factory-startup --python \\
    pipeline/heads/sal/generated_to_game_head.py -- \\
    --target out/work/sal_generated/sal_front.seed42.glb \\
    --source public/models/sal/sal-head.film.glb \\
    --film-out /tmp/sal_gen/sal-head.film.glb \\
    --rough-out /tmp/sal_gen/sal-head.rough.glb \\
    --report /tmp/sal_gen/report.json
"""
import argparse
import json
import math
import os
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SUPPORTED_EXTS = (".glb", ".gltf", ".obj")


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(description="Convert any generated head GLB/OBJ into Sal game head (film + rough).")
    ap.add_argument("--target", required=True, help="Input generated head mesh (.glb, .gltf, .obj)")
    ap.add_argument("--source", default="public/models/sal/sal-head.film.glb", help="68-shape carrier head GLB")
    ap.add_argument("--rough-source", default=None, help="Optional rough carrier GLB (defaults to sibling *.rough.glb if present)")
    ap.add_argument("--film-out", required=True, help="Output film-tier GLB path")
    ap.add_argument("--rough-out", required=True, help="Output rough-tier GLB path")
    ap.add_argument("--report", default=None, help="Optional JSON report path")
    ap.add_argument("--landmarks", default=None, help="Optional hand-set 17-landmark JSON fallback for target")
    ap.add_argument("--landmarks-out", default=None, help="Optional output path to save aligned 17-landmark JSON")
    ap.add_argument("--source-landmarks", default=None, help="Optional cached 17-landmark JSON for carrier")
    ap.add_argument("--bake-size", type=int, default=1536, help="Baked texture resolution for textured targets")
    ap.add_argument("--normal-bake-size", type=int, default=1024, help="Baked tangent-space normal map resolution (0 to skip)")
    ap.add_argument("--kinds-map", default=None, help="Optional target UV kinds PNG (e.g. sal.kinds.2048.png) to lock hair (grey 56)")
    ap.add_argument("--full-skull", action="store_true", help="Conform full skull/crown/back-of-head to target (for complete 3D Tripo heads)")
    ap.add_argument("--rough-budget", type=int, default=7900, help="Target max head vertices for rough tier")
    ap.add_argument("--deadband", type=float, default=0.00028, help="Morph target deadband in metres")
    return ap.parse_args(argv)


def _fit_tps_rbf(src_pts: np.ndarray, dst_pts: np.ndarray, reg: float = 1e-6):
    """Fit a 3D biharmonic thin-plate spline (phi(r) = r) with affine polynomial tail."""
    n = len(src_pts)
    diff = src_pts[:, None, :] - src_pts[None, :, :]
    K = np.linalg.norm(diff, axis=2) + np.eye(n) * reg
    P = np.hstack([np.ones((n, 1)), src_pts])
    M = np.zeros((n + 4, n + 4), dtype=np.float64)
    M[:n, :n] = K
    M[:n, n:] = P
    M[n:, :n] = P.T
    rhs = np.zeros((n + 4, 3), dtype=np.float64)
    rhs[:n] = dst_pts - src_pts
    sol = np.linalg.solve(M, rhs)
    return sol[:n], sol[n:], src_pts.copy()


def _eval_tps_rbf(pts: np.ndarray, W: np.ndarray, A: np.ndarray, ctrl: np.ndarray) -> np.ndarray:
    """Evaluate 3D TPS displacement D(pts) = sum_j W_j ||p - c_j|| + A0 + p @ A[1:]."""
    out = np.empty_like(pts, dtype=np.float64)
    chunk = 4096
    for s in range(0, len(pts), chunk):
        p = pts[s : s + chunk]
        r = np.linalg.norm(p[:, None, :] - ctrl[None, :, :], axis=2)
        out[s : s + chunk] = r @ W + A[0] + p @ A[1:]
    return out


def _sm(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(e1 - e0, 1e-12), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _read_glb_part_attr(glb_path: str) -> np.ndarray | None:
    """Read _PART per-vertex float attribute directly from source GLB (Blender import drops custom _PART)."""
    with open(glb_path, "rb") as f:
        raw = f.read()
    if raw[:4] != b"glTF":
        return None
    jlen = struct.unpack("<I", raw[12:16])[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_start = 28 + jlen
    for m in g.get("meshes", []):
        if m.get("name", "").startswith("head"):
            prim = m["primitives"][0]
            if "_PART" in prim.get("attributes", {}):
                acc = g["accessors"][prim["attributes"]["_PART"]]
                bv = g["bufferViews"][acc["bufferView"]]
                off = bin_start + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
                return np.frombuffer(raw, dtype=np.float32, count=acc["count"], offset=off).copy()
    return None


def _import_target(path: str):
    ext = os.path.splitext(path)[1].lower()
    if ext not in SUPPORTED_EXTS:
        raise ValueError(f"Unsupported format {ext}; expected one of {SUPPORTED_EXTS}")
    before = set(bpy.data.objects)
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".obj":
        if hasattr(bpy.ops.wm, "obj_import"):
            bpy.ops.wm.obj_import(filepath=path)
        else:
            bpy.ops.import_scene.obj(filepath=path)
    new_objs = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
    if not new_objs:
        raise ValueError(f"No mesh objects found in {path}")
    # Bake world transforms into each mesh and join into one target mesh object
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    for o in new_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = new_objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(new_objs) > 1:
        bpy.ops.object.join()
    tgt = bpy.context.view_layer.objects.active
    tgt.name = "generated_target"
    return tgt


def _target_has_color(obj) -> bool:
    me = obj.data
    if me.color_attributes and len(me.color_attributes) > 0:
        return True
    for mat in me.materials:
        if mat and mat.use_nodes and mat.node_tree:
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image is not None:
                    return True
    return False


def _canonicalize_target_orientation(V: np.ndarray):
    """Ensure +Z is up, -Y is front (face/nose protrusion), +X is subject's left.
    Returns (V_rot, rot_matrix_3x3, desc_str, rot_deg_xyz).
    """
    # Step 1: Blender glTF/OBJ importers already convert Y-up -> Z-up in almost all cases.
    # Verify which axis is vertical (up) vs front-back by checking bounding box + symmetry.
    # For a head or bust, the left-right axis has strong bilateral symmetry around its median.
    # Test the 3 candidate up axes and 4 yaw rotations (0, 90, 180, 270) only if needed.
    # For Tripo/TripoSG/standard glTF/OBJ imports into Blender: Z is up; check facing yaw.
    # Measure front-ness along -Y, +Y, -X, +X in the upper 60% of Z (the head, above shoulders):
    z_min, z_max = float(V[:, 2].min()), float(V[:, 2].max())
    upper = V[V[:, 2] > z_min + 0.35 * (z_max - z_min)]
    ctr = np.median(upper, axis=0)
    U = upper - ctr[None, :]

    # Find which horizontal axis has best bilateral symmetry (lowest mirror asymmetry)
    def sym_err(axis_idx):
        # Sample 1500 points for speed
        step = max(1, len(U) // 1500)
        S = U[::step]
        Sm = S.copy()
        Sm[:, axis_idx] = -Sm[:, axis_idx]
        # Nearest distance approximation via voxel/coarse sort isn't needed; use variance of signed coord
        # Better: compare 90th percentile of positive vs negative extent on the other horizontal axis
        other = 1 - axis_idx
        p_pos = np.percentile(S[S[:, other] > 0, other], 95) if (S[:, other] > 0).any() else 0.0
        p_neg = np.percentile(-S[S[:, other] < 0, other], 95) if (S[:, other] < 0).any() else 0.0
        # The front-back axis has an asymmetric nose protrusion; the left-right axis is symmetric!
        lr_pos = np.percentile(S[S[:, axis_idx] > 0, axis_idx], 95) if (S[:, axis_idx] > 0).any() else 0.0
        lr_neg = np.percentile(-S[S[:, axis_idx] < 0, axis_idx], 95) if (S[:, axis_idx] < 0).any() else 0.0
        return abs(lr_pos - lr_neg) / max(lr_pos + lr_neg, 1e-6)

    # Check if face points along -Y, +Y, -X, or +X by looking at nose protrusion in middle Z of upper head
    uz0, uz1 = float(U[:, 2].min()), float(U[:, 2].max())
    nose_band = U[(U[:, 2] > uz0 + 0.15 * (uz1 - uz0)) & (U[:, 2] < uz0 + 0.65 * (uz1 - uz0))]
    # Protrusion peak along each cardinal horizontal direction within central narrow strip
    scores = {}
    for yaw_deg, fx, fy in [(0, 0.0, -1.0), (180, 0.0, 1.0), (90, 1.0, 0.0), (-90, -1.0, 0.0)]:
        # Forward coord along (fx, fy), lateral coord perpendicular
        fwd = nose_band[:, 0] * fx + nose_band[:, 1] * fy
        lat = -nose_band[:, 0] * fy + nose_band[:, 1] * fx
        lat_span = float(np.percentile(np.abs(lat), 95))
        # Central nose strip (|lat| < 0.15 * lat_span) vs cheek flank (0.25..0.55 * lat_span)
        c_mask = np.abs(lat) < 0.14 * lat_span
        f_mask = (np.abs(lat) > 0.25 * lat_span) & (np.abs(lat) < 0.55 * lat_span)
        if c_mask.any() and f_mask.any():
            nose_protrusion = float(np.percentile(fwd[c_mask], 98) - np.percentile(fwd[f_mask], 90))
        else:
            nose_protrusion = -999.0
        scores[yaw_deg] = nose_protrusion

    best_yaw = max(scores, key=lambda k: scores[k])
    rad = math.radians(best_yaw)
    c, s = math.cos(rad), math.sin(rad)
    # Rotate around Z so that best facing direction maps to -Y
    R = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
    # Verify: for best_yaw=0, R=I; for 180, +Y -> -Y; for +90 (facing +X), rotate -90 deg so +X -> -Y!
    if best_yaw == 90:
        rad = math.radians(-90.0)
        c, s = math.cos(rad), math.sin(rad)
        R = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
        rot_deg = [0.0, 0.0, -90.0]
    elif best_yaw == -90:
        rad = math.radians(90.0)
        c, s = math.cos(rad), math.sin(rad)
        R = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
        rot_deg = [0.0, 0.0, 90.0]
    elif best_yaw == 180:
        R = np.array([[-1.0, 0.0, 0.0], [0.0, -1.0, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
        rot_deg = [0.0, 0.0, 180.0]
    else:
        R = np.eye(3, dtype=np.float64)
        rot_deg = [0.0, 0.0, 0.0]

    V_rot = V @ R.T
    desc = f"native +Z up, yaw {rot_deg[2]:+.0f} deg -> -Y front (protrusion scores { {k: round(v, 4) for k, v in scores.items()} })"
    return V_rot, R, desc, rot_deg


def _detect_bust_and_neck_cut(V: np.ndarray):
    """Detect whether target is a bust with shoulders or a head cut flat at the neck.
    Returns (cut_kind, neck_cut_z, head_mask).
    """
    z_min, z_max = float(V[:, 2].min()), float(V[:, 2].max())
    z_span = max(z_max - z_min, 1e-6)
    n_bins = 48
    zs = np.linspace(z_min, z_max, n_bins + 1)
    widths = np.zeros(n_bins, dtype=np.float64)
    z_mids = 0.5 * (zs[:-1] + zs[1:])
    for i in range(n_bins):
        m = (V[:, 2] >= zs[i]) & (V[:, 2] <= zs[i + 1])
        if m.sum() >= 10:
            widths[i] = float(np.percentile(V[m, 0], 99) - np.percentile(V[m, 0], 1))

    # Upper head max width (top 55% of Z)
    upper_w = float(widths[int(n_bins * 0.45) : int(n_bins * 0.85)].max())
    # Lower 22% max width (shoulders if bust!)
    lower_w = float(widths[: int(n_bins * 0.25)].max())

    if lower_w > 1.28 * upper_w:
        # Bust with shoulders! Walk upward from the bottom shoulder band to find where width
        # drops back below 1.10 * upper_w (top of collar / base of jowl-neck).
        cut_bin = 0
        for i in range(int(n_bins * 0.05), int(n_bins * 0.55)):
            if widths[i] <= 1.08 * upper_w:
                cut_bin = i
                break
        # Refine slightly upward (+3% of z_span) so collar lapels are excluded from head bounds
        neck_cut_z = float(z_mids[cut_bin] + 0.025 * z_span)
        cut_kind = "bust_with_shoulders"
    else:
        neck_cut_z = float(z_min + 0.02 * z_span)
        cut_kind = "head_cut_flat"

    head_mask = V[:, 2] >= neck_cut_z
    return cut_kind, neck_cut_z, head_mask


def _find_head_landmarks(V_head: np.ndarray):
    """Find anatomical landmarks on a canonicalized (+Z up, -Y front) head-only point cloud."""
    crown_z = float(np.percentile(V_head[:, 2], 99.8))
    chin_z = float(np.percentile(V_head[:, 2], 0.5))
    head_h = max(crown_z - chin_z, 1e-6)
    cx_med = float(np.median(V_head[:, 0]))
    head_w = float(np.percentile(V_head[:, 0], 98) - np.percentile(V_head[:, 0], 2))

    # Nose tip: minimum Y (front-most) within central 18% of head width and middle Z band [25%..70% from chin]
    nm = (
        (np.abs(V_head[:, 0] - cx_med) < 0.14 * head_w)
        & (V_head[:, 2] > chin_z + 0.25 * head_h)
        & (V_head[:, 2] < chin_z + 0.72 * head_h)
    )
    if nm.any():
        nt_i = np.where(nm)[0][np.argmin(V_head[nm, 1])]
        nose_tip = V_head[nt_i].copy()
    else:
        nose_tip = np.array([cx_med, float(V_head[:, 1].min()), chin_z + 0.45 * head_h])

    # Chin point: lowest front-most point (y < nose_tip_y + 0.45 * head_depth)
    head_d = float(np.percentile(V_head[:, 1], 98) - np.percentile(V_head[:, 1], 2))
    cm = (np.abs(V_head[:, 0] - nose_tip[0]) < 0.22 * head_w) & (V_head[:, 1] < nose_tip[1] + 0.45 * head_d)
    if cm.any():
        chin_z_front = float(np.percentile(V_head[cm, 2], 1.5))
    else:
        chin_z_front = chin_z

    return {
        "crown_z": crown_z,
        "chin_z": chin_z_front,
        "head_h": float(crown_z - chin_z_front),
        "head_w": head_w,
        "head_d": head_d,
        "nose_tip": nose_tip,
        "cx": float(nose_tip[0]),
    }


def _relax_laugh_mouth_flips(
    me,
    basis: np.ndarray,
    is_skin: np.ndarray,
    adj: list[list[int]],
    deltas: dict[str, np.ndarray],
    max_iters: int = 80,
) -> tuple[int, np.ndarray]:
    """Targeted relaxation ONLY on vertices of mouth skin triangles that flip
    (dot(n0, n1) < 0) in laugh_c0 or laugh_c1, leaving the rest of the smile amplitude intact.
    Returns (remaining_flips, touched_mask)."""
    laugh_c0 = {
        "eyeSquintLeft": 0.7, "eyeSquintRight": 0.7,
        "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75,
        "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85,
        "jawOpen": 0.55,
        "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4,
        "mouthShrugLower": 0.6,
        "mouthLowerDownLeft": 0.35, "mouthLowerDownRight": 0.35,
        "mouthUpperUpLeft": 0.2, "mouthUpperUpRight": 0.2,
        "browInnerUp": 0.15, "browOuterUpLeft": 0.2, "browOuterUpRight": 0.2,
        "noseSneerLeft": 0.15, "noseSneerRight": 0.15,
    }
    laugh_c1 = dict(laugh_c0, sal_cigarClench=1.0)
    relax_keys = (
        "mouthSmileLeft", "mouthSmileRight",
        "cheekSquintLeft", "cheekSquintRight",
        "eyeSquintLeft", "eyeSquintRight",
        "mouthUpperUpLeft", "mouthUpperUpRight",
        "mouthLowerDownLeft", "mouthLowerDownRight",
        "mouthFrownLeft", "mouthFrownRight",
        "mouthShrugLower", "sal_cigarClench",
        "noseSneerLeft", "noseSneerRight",
        "browInnerUp", "browOuterUpLeft", "browOuterUpRight",
    )
    me.calc_loop_triangles()
    tris = []
    for lt in me.loop_triangles:
        a, b, c = lt.vertices
        if not (is_skin[a] and is_skin[b] and is_skin[c]):
            continue
        cx = (basis[a, 0] + basis[b, 0] + basis[c, 0]) / 3.0
        cy = (basis[a, 1] + basis[b, 1] + basis[c, 1]) / 3.0
        cz = (basis[a, 2] + basis[b, 2] + basis[c, 2]) / 3.0
        # glTF: y=Z, z=-Y. Mouth box + lid box (with generous margin)
        in_mouth = cz > -0.118 and cz < -0.048 and abs(cx) < 0.068 and cy < 0.018
        in_lid = cz > -0.025 and cz < 0.032 and abs(cx) > 0.012 and abs(cx) < 0.078 and cy < 0.018
        if in_mouth or in_lid:
            tris.append((a, b, c))
    n_verts = len(basis)
    touched = np.zeros(n_verts, dtype=bool)
    if not tris:
        return 0, touched
    tri_arr = np.array(tris, dtype=np.int32)
    e1_0 = basis[tri_arr[:, 1]] - basis[tri_arr[:, 0]]
    e2_0 = basis[tri_arr[:, 2]] - basis[tri_arr[:, 0]]
    n0 = np.cross(e1_0, e2_0)
    a0 = np.linalg.norm(n0, axis=1)
    valid = a0 > 1e-10
    tri_arr = tri_arr[valid]
    n0 = n0[valid] / a0[valid, None]

    all_states = (
        {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
         "eyeLookDownLeft": 0.352701, "eyeLookDownRight": 0.352701, "eyeLookInLeft": 0.00033, "eyeLookInRight": 0.136542},
        {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
         "eyeLookDownLeft": 0.286441, "eyeLookDownRight": 0.286441, "eyeLookInLeft": 0.001883, "eyeLookInRight": 0.137811},
        {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
         "eyeLookDownLeft": 0.014289, "eyeLookDownRight": 0.014289, "eyeLookInLeft": 0.211144, "eyeLookOutRight": 0.044449},
        laugh_c0,
        laugh_c1,
    )
    last_fl = 0
    for it in range(max_iters):
        fl_any = np.zeros(len(tri_arr), dtype=bool)
        for si, state in enumerate(all_states):
            cur = basis.copy()
            for k, w in state.items():
                if k in deltas:
                    cur += w * deltas[k]
            e1 = cur[tri_arr[:, 1]] - cur[tri_arr[:, 0]]
            e2 = cur[tri_arr[:, 2]] - cur[tri_arr[:, 0]]
            n1 = np.cross(e1, e2)
            a1 = np.linalg.norm(n1, axis=1)
            fl_any |= (np.sum(n0 * n1, axis=1) < 0.002 * a1)
        last_fl = int(fl_any.sum())
        if last_fl == 0:
            break
        bad_v = np.unique(tri_arr[fl_any].ravel())
        ring1 = set(int(v) for v in bad_v)
        for v in bad_v:
            for nb in adj[int(v)]:
                if is_skin[nb]:
                    ring1.add(nb)
        w_mask = np.zeros(n_verts, dtype=np.float64)
        for v in ring1:
            w_mask[v] = 0.65
        w_mask[bad_v] = 1.0
        touched[bad_v] = True
        for rk in relax_keys:
            if rk in deltas:
                if it < 12:
                    deltas[rk] = _laplacian_smooth(deltas[rk], adj, w_mask, iters=1, lam=0.45)
                if it >= 6:
                    deltas[rk][bad_v] *= 0.84
        if it >= 45 and "jawOpen" in deltas:
            deltas["jawOpen"][bad_v] *= 0.88
        if it >= 20:
            for rk in ("eyeLookDownLeft", "eyeLookDownRight", "eyeLookInLeft", "eyeLookInRight", "eyeLookOutLeft", "eyeLookOutRight"):
                if rk in deltas:
                    deltas[rk][bad_v] *= 0.78
    return last_fl, touched


def _laplacian_smooth(arr: np.ndarray, adj: list, weight: np.ndarray, iters: int = 8, lam: float = 0.45):
    X = arr.copy()
    active = np.where(weight > 1e-4)[0]
    for _ in range(iters):
        Y = X.copy()
        for i in active:
            nb = adj[i]
            if not nb:
                continue
            avg = X[nb].mean(axis=0)
            w = float(weight[i]) * lam
            Y[i] = X[i] * (1.0 - w) + avg * w
        X = Y
    return X


def _inpaint_alpha_holes(rgba: np.ndarray, default_rgb=(0.62, 0.44, 0.36), max_iters: int = 96) -> np.ndarray:
    """Fill every alpha < 0.5 texel from nearest valid baked texel via iterative 8-neighbor dilation."""
    rgb = rgba[:, :, :3].copy()
    valid = rgba[:, :, 3] >= 0.5
    if not valid.any():
        rgb[:, :, :] = default_rgb
        return rgb
    for _ in range(max_iters):
        if valid.all():
            break
        acc = np.zeros_like(rgb)
        cnt = np.zeros(valid.shape, dtype=np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy == 0 and dx == 0:
                    continue
                v_s = np.roll(np.roll(valid, dy, axis=0), dx, axis=1)
                c_s = np.roll(np.roll(rgb, dy, axis=0), dx, axis=1)
                # Prevent wrap-around across image borders
                if dy == 1:
                    v_s[0, :] = False
                elif dy == -1:
                    v_s[-1, :] = False
                if dx == 1:
                    v_s[:, 0] = False
                elif dx == -1:
                    v_s[:, -1] = False
                w = v_s.astype(np.float32)
                acc += c_s * w[:, :, None]
                cnt += w
        fill = (~valid) & (cnt > 0.0)
        if not fill.any():
            break
        rgb[fill] = acc[fill] / cnt[fill, None]
        valid[fill] = True
    if not valid.all():
        # Fill any remaining isolated island with median valid color
        med = np.median(rgb[valid], axis=0)
        rgb[~valid] = med
    return rgb


def _bake_target_texture(
    src_head,
    tgt_obj,
    out_img_path: str,
    bake_size: int = 1536,
    normal_out_path: str | None = None,
    normal_bake_size: int = 1024,
):
    """Bake textured target's diffuse color (and optionally tangent-space normal) onto src_head's UVMap via Cycles.
    Uses alpha=True and nearest-valid-neighbor inpainting so missed rays (e.g. lower neck tuck) never turn black.
    """
    scene = bpy.context.scene
    prev_engine = scene.render.engine
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8

    bake_img = bpy.data.images.new("sal_gen_baked", width=bake_size, height=bake_size, alpha=True)
    bake_img.colorspace_settings.name = "sRGB"
    bake_img.pixels.foreach_set(np.zeros(bake_size * bake_size * 4, dtype=np.float32))

    mat = src_head.data.materials[0]
    mat.use_nodes = True
    nt = mat.node_tree
    img_node = nt.nodes.new("ShaderNodeTexImage")
    img_node.image = bake_img
    nt.nodes.active = img_node

    bpy.ops.object.select_all(action="DESELECT")
    tgt_obj.hide_render = False
    tgt_obj.hide_viewport = False
    tgt_obj.select_set(True)
    src_head.select_set(True)
    bpy.context.view_layer.objects.active = src_head

    bpy.ops.object.bake(
        type="DIFFUSE",
        pass_filter={"COLOR"},
        use_selected_to_active=True,
        cage_extrusion=0.065,
        max_ray_distance=0.10,
        margin=24,
        use_clear=True,
    )
    # Inpaint any missed-ray alpha==0 texels so lower neck tuck / ear creases never bake black!
    pix = np.empty(bake_size * bake_size * 4, dtype=np.float32)
    bake_img.pixels.foreach_get(pix)
    rgba = pix.reshape(bake_size, bake_size, 4)
    hole_pct = float((rgba[:, :, 3] < 0.5).mean() * 100.0)
    filled_rgb = _inpaint_alpha_holes(rgba, max_iters=120)

    # B998 (4): carry clean throat skin color down from the last whole row into the lower neck tuck (z < -0.134)
    # so zero dark collar/shirt streaks or margin-bleed appear above the knot or along the cut!
    if src_head.data.uv_layers.active is not None:
        uv_d = src_head.data.uv_layers.active.data
        verts_co = np.empty(len(src_head.data.vertices) * 3, dtype=np.float32)
        src_head.data.vertices.foreach_get("co", verts_co)
        verts_co = verts_co.reshape(-1, 3)
        throat_samples = []
        tuck_uvs = []
        for poly in src_head.data.polygons:
            v_ids = list(poly.vertices)
            if not v_ids:
                continue
            pts = verts_co[v_ids]
            cz = float(pts[:, 2].mean())
            cy = float(pts[:, 1].mean())
            cx = float(pts[:, 0].mean())
            if -0.126 < cz < -0.104 and cy < 0.035 and abs(cx) < 0.075:
                for li in poly.loop_indices:
                    uv = uv_d[li].uv
                    px = int(max(0, min(bake_size - 1, round(uv.x * (bake_size - 1)))))
                    py = int(max(0, min(bake_size - 1, round(uv.y * (bake_size - 1)))))
                    if rgba[py, px, 3] >= 0.5:
                        throat_samples.append(filled_rgb[py, px])
            elif cz < -0.130:
                tuck_uvs.append([uv_d[li].uv for li in poly.loop_indices])
        if throat_samples and tuck_uvs:
            clean_skin = np.median(np.array(throat_samples, dtype=np.float32), axis=0)
            # Blend lower-neck-tuck UV bounding boxes smoothly to clean_skin
            for uvs in tuck_uvs:
                us = [int(max(0, min(bake_size - 1, round(u.x * (bake_size - 1))))) for u in uvs]
                vs = [int(max(0, min(bake_size - 1, round(u.y * (bake_size - 1))))) for u in uvs]
                x0, x1 = max(0, min(us) - 2), min(bake_size - 1, max(us) + 2)
                y0_p, y1_p = max(0, min(vs) - 2), min(bake_size - 1, max(vs) + 2)
                filled_rgb[y0_p : y1_p + 1, x0 : x1 + 1] = clean_skin
            print(f"Carried clean throat skin {np.round(clean_skin, 3).tolist()} into {len(tuck_uvs)} lower-neck tuck faces")

    out_rgba = np.ones_like(rgba)
    out_rgba[:, :, :3] = np.clip(filled_rgb, 0.0, 1.0)
    bake_img.pixels.foreach_set(out_rgba.ravel())
    bake_img.update()
    bake_img.filepath_raw = out_img_path
    bake_img.file_format = "JPEG"
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 90
    bake_img.save_render(filepath=out_img_path, scene=scene)
    reloaded_bc = bpy.data.images.load(out_img_path, check_existing=False)
    reloaded_bc.colorspace_settings.name = "sRGB"
    reloaded_bc.pack()
    img_node.image = reloaded_bc
    print(f"Baked diffuse color ({bake_size}px, inpainted {hole_pct:.1f}% missed-ray texels) -> {out_img_path}")

    # Wire baked color image into Base Color and remove any stale Emission Color texture link
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is not None:
        for lk in list(bsdf.inputs["Base Color"].links):
            nt.links.remove(lk)
        nt.links.new(img_node.outputs["Color"], bsdf.inputs["Base Color"])
        if "Emission Color" in bsdf.inputs:
            for lk in list(bsdf.inputs["Emission Color"].links):
                nt.links.remove(lk)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = 0.0

    # Optional tangent-space NORMAL map bake from target -> src_head UVMap
    baked_normal_saved = None
    if normal_out_path and normal_bake_size > 0 and bsdf is not None:
        norm_img = bpy.data.images.new("sal_gen_normal", width=normal_bake_size, height=normal_bake_size, alpha=True)
        norm_img.colorspace_settings.name = "Non-Color"
        norm_img.pixels.foreach_set(np.zeros(normal_bake_size * normal_bake_size * 4, dtype=np.float32))
        norm_node = nt.nodes.new("ShaderNodeTexImage")
        norm_node.image = norm_img
        nt.nodes.active = norm_node

        bpy.ops.object.select_all(action="DESELECT")
        tgt_obj.select_set(True)
        src_head.select_set(True)
        bpy.context.view_layer.objects.active = src_head
        bpy.ops.object.bake(
            type="NORMAL",
            normal_space="TANGENT",
            use_selected_to_active=True,
            cage_extrusion=0.065,
            max_ray_distance=0.10,
            margin=16,
            use_clear=True,
        )
        npix = np.empty(normal_bake_size * normal_bake_size * 4, dtype=np.float32)
        norm_img.pixels.foreach_get(npix)
        nrgba = npix.reshape(normal_bake_size, normal_bake_size, 4)
        miss = nrgba[:, :, 3] < 0.5
        nrgba[miss, 0] = 0.5
        nrgba[miss, 1] = 0.5
        nrgba[miss, 2] = 1.0
        nrgba[:, :, 3] = 1.0
        norm_img.pixels.foreach_set(nrgba.ravel())
        norm_img.update()
        scene.render.image_settings.file_format = "JPEG"
        scene.render.image_settings.quality = 92
        norm_img.save_render(filepath=normal_out_path, scene=scene)
        reloaded_n = bpy.data.images.load(normal_out_path, check_existing=False)
        reloaded_n.colorspace_settings.name = "Non-Color"
        reloaded_n.pack()
        norm_node.image = reloaded_n
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 0.85
        for lk in list(bsdf.inputs["Normal"].links):
            nt.links.remove(lk)
        nt.links.new(norm_node.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
        baked_normal_saved = normal_out_path
        print(f"Baked tangent normal ({normal_bake_size}px) -> {normal_out_path}")

    scene.render.engine = prev_engine
    return out_img_path, baked_normal_saved


def _export_glb(path: str):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_apply=False,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_image_quality=88,
        export_morph=True,
        export_morph_normal=False,
        export_morph_tangent=False,
        export_try_sparse_sk=True,
        export_try_omit_sparse_sk=False,
        export_animations=False,
        export_vertex_color="ACTIVE",
        export_skins=False,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_attributes=True,
    )


def _build_rough_from_film(src_head, part_arr: np.ndarray, rough_budget: int, deadband: float):
    """Decimate skin (_PART == 0) of src_head in-place to <= rough_budget while preserving
    all 68 shape keys (via nearest-surface transfer), _PART, UVs, eyes/lids/lip rims, and teeth/tongue.
    """
    me = src_head.data
    n_orig = len(me.vertices)
    # Cache rest positions, _PART, and all 68 shape key deltas BEFORE decimation
    basis_co = np.empty(n_orig * 3, dtype=np.float32)
    me.vertices.foreach_get("co", basis_co)
    basis_co = basis_co.reshape(-1, 3).astype(np.float64)

    kb = me.shape_keys.key_blocks
    sk_names = [k.name for k in kb if k.name != "Basis"]
    sk_deltas = {}
    for name in sk_names:
        buf = np.empty(n_orig * 3, dtype=np.float32)
        kb[name].data.foreach_get("co", buf)
        sk_deltas[name] = buf.reshape(-1, 3).astype(np.float64) - basis_co

    # Build KDTree on original film vertices (separately for skin vs non-skin so teeth/skin never cross)
    kd_skin = KDTree(int((part_arr == 0).sum()))
    skin_idx = np.where(part_arr == 0)[0]
    for loc_i, orig_i in enumerate(skin_idx):
        kd_skin.insert(Vector(basis_co[orig_i]), int(orig_i))
    kd_skin.balance()

    kd_all = KDTree(n_orig)
    for i in range(n_orig):
        kd_all.insert(Vector(basis_co[i]), i)
    kd_all.balance()

    # Remove shape keys before decimation so Blender's Decimate modifier runs cleanly
    src_head.shape_key_clear()

    # Protect eye rims, lip slit, and non-skin parts (teeth/tongue/gums) with a vertex group
    vg = src_head.vertex_groups.new(name="decimate_allow")
    allow_ids = []
    # Protect eye openings (within 26 mm of actual eye centers at (+-43, -3, 0) mm)
    for i in range(n_orig):
        if int(round(part_arr[i])) != 0:
            continue
        x, y, z = basis_co[i]
        # Protect full lid & eye-socket zone so rough matches film's 0 flipped lid tris across all scene states
        if 0.014 < abs(x) < 0.072 and -0.026 < z < 0.026 and y < 0.016:
            continue
        # Protect full mouth & nostril-base ring (plus 4 mm boundary) so rough matches film's 0 flipped tris across all scene states
        if abs(x) < 0.062 and -0.116 < z < -0.046 and y < 0.020:
            continue
        allow_ids.append(i)
    vg.add(allow_ids, 1.0, "REPLACE")

    # Compute decimation ratio to land safely under rough_budget (accounting for glTF UV split ~1.1x)
    non_skin_n = int((part_arr != 0).sum())
    target_skin_n = max(2500, int((rough_budget - non_skin_n) * 0.88))
    # Estimate current skin vert count (excl. protected)
    prot_n = int((part_arr == 0).sum()) - len(allow_ids)
    ratio = float(np.clip((target_skin_n - prot_n) / max(len(allow_ids), 1), 0.12, 0.95))

    bpy.ops.object.select_all(action="DESELECT")
    src_head.select_set(True)
    bpy.context.view_layer.objects.active = src_head
    mod = src_head.modifiers.new(name="RoughDecimate", type="DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = ratio
    mod.vertex_group = "decimate_allow"
    mod.use_collapse_triangulate = False
    bpy.ops.object.modifier_apply(modifier=mod.name)

    # Re-read decimated vertices, restore _PART and all 68 shape keys via nearest film vertex
    me = src_head.data
    n_new = len(me.vertices)
    new_co = np.empty(n_new * 3, dtype=np.float32)
    me.vertices.foreach_get("co", new_co)
    new_co = new_co.reshape(-1, 3).astype(np.float64)

    # Map each decimated vertex to its nearest original vertex
    nn_idx = np.zeros(n_new, dtype=np.int32)
    for i in range(n_new):
        _, orig_i, _ = kd_all.find(Vector(new_co[i]))
        nn_idx[i] = int(orig_i)
    new_part = part_arr[nn_idx].astype(np.float32)

    if "_PART" in me.attributes:
        me.attributes.remove(me.attributes["_PART"])
    pa = me.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", new_part)

    # Rebuild Basis + all 68 shape keys (preserve outer-canthus & mouth-corner carrier deltas so all 5 scene states have 0 flipped tris)
    r_de = np.minimum(
        np.sqrt((new_co[:, 0] - 0.043) ** 2 + (new_co[:, 2] * 1.15) ** 2),
        np.sqrt((new_co[:, 0] + 0.043) ** 2 + (new_co[:, 2] * 1.15) ** 2),
    )
    r_in_mouth = (np.abs(new_co[:, 0]) < 0.058) & (new_co[:, 2] > -0.112) & (new_co[:, 2] < -0.048) & (new_co[:, 1] < 0.015)
    src_head.shape_key_add(name="Basis", from_mix=False)
    for name in sk_names:
        sk = src_head.shape_key_add(name=name, from_mix=False)
        d = sk_deltas[name][nn_idx].copy()
        # Apply deadband
        mag = np.linalg.norm(d, axis=1)
        d[(mag < deadband) & (r_de >= 0.025) & (~r_in_mouth)] = 0.0
        co_sk = (new_co + d).astype(np.float32)
        sk.data.foreach_set("co", co_sk.ravel())

    return n_new


def main():
    args = _parse_args()
    os.makedirs(os.path.dirname(os.path.abspath(args.film_out)), exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(args.rough_out)), exist_ok=True)

    # 1. Read _PART from source GLB before Blender import
    src_part_glb = _read_glb_part_attr(args.source)

    # 2. Clean scene and import 68-shape carrier head GLB
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=args.source)
    bpy.context.view_layer.update()

    src_head = None
    eye_L = None
    eye_R = None
    cigar = None
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        nm = o.name.lower()
        if nm.startswith("head") or (o.data.shape_keys and len(o.data.shape_keys.key_blocks) > 30):
            src_head = o
        elif "eyeball_l" in nm:
            eye_L = o
        elif "eyeball_r" in nm:
            eye_R = o
        elif "cigar" in nm:
            cigar = o
    if src_head is None:
        raise RuntimeError("Could not locate head mesh in source GLB")

    n_src = len(src_head.data.vertices)
    # Match _PART array to Blender vertex count (glTF export splits UV seams; match by nearest position if counts differ)
    src_co = np.empty(n_src * 3, dtype=np.float32)
    src_head.data.vertices.foreach_get("co", src_co)
    src_co = src_co.reshape(-1, 3).astype(np.float64)

    if src_part_glb is not None and len(src_part_glb) == n_src:
        part_arr = src_part_glb.copy()
    else:
        # Read POSITION + _PART from source GLB and nearest-match to Blender vertices (in Blender Z-up coords)
        with open(args.source, "rb") as f:
            raw = f.read()
        jlen = struct.unpack("<I", raw[12:16])[0]
        g = json.loads(raw[20 : 20 + jlen])
        bin_start = 28 + jlen
        m_g = next(m for m in g["meshes"] if m["name"].startswith("head"))
        prim_g = m_g["primitives"][0]
        pa_g = g["accessors"][prim_g["attributes"]["POSITION"]]
        pbv_g = g["bufferViews"][pa_g["bufferView"]]
        pos_g = np.frombuffer(raw, dtype=np.float32, count=pa_g["count"] * 3, offset=bin_start + pbv_g.get("byteOffset", 0) + pa_g.get("byteOffset", 0)).reshape(-1, 3)
        # glTF (x, y, z) -> Blender (x, -z, y)
        pos_b = np.stack([pos_g[:, 0], -pos_g[:, 2], pos_g[:, 1]], axis=1)
        kd_p = KDTree(len(pos_b))
        for i in range(len(pos_b)):
            kd_p.insert(Vector(pos_b[i]), i)
        kd_p.balance()
        part_arr = np.zeros(n_src, dtype=np.float32)
        if src_part_glb is not None:
            for i in range(n_src):
                _, idx_g, _ = kd_p.find(Vector(src_co[i]))
                part_arr[i] = src_part_glb[idx_g]

    is_skin = np.round(part_arr).astype(int) == 0
    is_teeth_u = np.round(part_arr).astype(int) == 1
    is_teeth_l = np.round(part_arr).astype(int) == 2
    is_oral = np.isin(np.round(part_arr).astype(int), (1, 2, 3, 4, 5))

    # Measure source carrier head landmarks (skin above neck z > -0.165)
    src_skin_head = src_co[is_skin & (src_co[:, 2] > -0.165)]
    src_lm = _find_head_landmarks(src_skin_head)

    # 3. Import generated target mesh (.glb / .gltf / .obj)
    tgt_obj = _import_target(args.target)
    tgt_has_color = _target_has_color(tgt_obj)
    n_tgt = len(tgt_obj.data.vertices)
    tgt_co_raw = np.empty(n_tgt * 3, dtype=np.float32)
    tgt_obj.data.vertices.foreach_get("co", tgt_co_raw)
    tgt_co_raw = tgt_co_raw.reshape(-1, 3).astype(np.float64)

    # 4. Canonicalize orientation -> detect bust/neck cut -> uniform scale & translate to game head frame
    tgt_co_rot, R_can, orient_desc, rot_deg = _canonicalize_target_orientation(tgt_co_raw)
    cut_kind, neck_cut_z, tgt_head_mask = _detect_bust_and_neck_cut(tgt_co_rot)
    tgt_lm = _find_head_landmarks(tgt_co_rot[tgt_head_mask])

    # Uniform scale matching crown-to-nose height (100% invariant to shoulders or flat neck cut!)
    src_cn = float(src_lm["crown_z"] - src_lm["nose_tip"][2])
    tgt_cn = float(tgt_lm["crown_z"] - tgt_lm["nose_tip"][2])
    u_scale = float(src_cn / max(tgt_cn, 1e-6))
    tgt_scaled = tgt_co_rot * u_scale
    tgt_lm_s = _find_head_landmarks(tgt_scaled[tgt_head_mask])

    # Translate so midline X=0, nose Z aligns to source nose Z, and Y aligns on the EYE/CHEEK plane
    # (NOT nose tip!) so the generated mesh's eyes & cheeks sit flush on the game's eyeballs with ZERO
    # bulging eye sockets in profile, while preserving the generated mesh's true nose protrusion!
    tx = -tgt_lm_s["cx"]
    tz = float(src_lm["nose_tip"][2] - tgt_lm_s["nose_tip"][2])
    # Measure median front-surface Y on the cheek/orbital plane (z in [-0.018, +0.018], |x| in [0.025, 0.060])
    s_eye_plane = src_skin_head[
        (np.abs(src_skin_head[:, 0]) > 0.025) & (np.abs(src_skin_head[:, 0]) < 0.060)
        & (src_skin_head[:, 2] > -0.018) & (src_skin_head[:, 2] < 0.018)
        & (src_skin_head[:, 1] < 0.020)
    ]
    t_tmp = tgt_scaled[tgt_head_mask] + np.array([tx, 0.0, tz])[None, :]
    t_eye_plane = t_tmp[
        (np.abs(t_tmp[:, 0]) > 0.025) & (np.abs(t_tmp[:, 0]) < 0.060)
        & (t_tmp[:, 2] > -0.018) & (t_tmp[:, 2] < 0.018)
    ]
    if len(s_eye_plane) > 20 and len(t_eye_plane) > 20:
        s_y_ref = float(np.percentile(s_eye_plane[:, 1], 12))
        t_y_ref = float(np.percentile(t_eye_plane[:, 1], 12))
        ty = s_y_ref - t_y_ref
    else:
        ty = float(src_lm["nose_tip"][1] - tgt_lm_s["nose_tip"][1])
    trans = np.array([tx, ty, tz], dtype=np.float64)
    tgt_aligned = tgt_scaled + trans[None, :]
    neck_cut_z_aligned = float(neck_cut_z * u_scale + tz)

    # Apply aligned coordinates back to tgt_obj so landmark rendering & Cycles baking work in exact game space!
    tgt_obj.data.vertices.foreach_set("co", tgt_aligned.astype(np.float32).ravel())
    tgt_obj.data.update()

    # 4b. Step (1) B925: Find the 17 named facial landmarks on carrier & generated mesh
    # (front + side flat-lit ortho renders -> 2d106det ONNX + raycast back to 3D surface;
    #  hand-set JSON fallback via --landmarks so any GLB runs without waiting on the finder).
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import find_head_landmarks as fhl

    lm_tmp_dir = os.path.join("/tmp", "b925_lm_work")
    os.makedirs(lm_tmp_dir, exist_ok=True)

    # Hide target while finding carrier landmarks
    if args.source_landmarks and os.path.isfile(args.source_landmarks):
        S_lm = fhl.load_landmarks_json(args.source_landmarks)
        src_lm_source = f"json:{args.source_landmarks}"
    else:
        tgt_obj.hide_render = True
        if cigar is not None:
            cigar.hide_render = True
        src_all_v = []
        src_all_f = []
        v_off = 0
        dg = bpy.context.evaluated_depsgraph_get()
        for o in [o for o in [src_head, eye_L, eye_R] if o is not None]:
            eo = o.evaluated_get(dg)
            me = eo.to_mesh()
            mw = o.matrix_world
            ov = np.array([(mw @ v.co) for v in me.vertices], dtype=np.float64)
            of = [tuple(vi + v_off for vi in p.vertices) for p in me.polygons]
            src_all_v.append(ov)
            src_all_f.extend(of)
            v_off += len(ov)
            eo.to_mesh_clear()
        S_lm, _ = fhl.render_ortho_views_and_raycast(
            np.vstack(src_all_v), src_all_f, os.path.join(lm_tmp_dir, "src"), mesh_obj=src_head
        )
        tgt_obj.hide_render = False
        if cigar is not None:
            cigar.hide_render = False
        src_lm_source = "auto_ortho_2d106_raycast"

    # Hide carrier objects while finding target landmarks
    if args.landmarks and os.path.isfile(args.landmarks):
        T_lm = fhl.load_landmarks_json(args.landmarks)
        tgt_lm_source = f"json:{args.landmarks}"
    else:
        for o in [src_head, eye_L, eye_R, cigar]:
            if o is not None:
                o.hide_render = True
        tgt_faces = [tuple(p.vertices) for p in tgt_obj.data.polygons]
        T_lm, tgt_lm_meta = fhl.render_ortho_views_and_raycast(
            tgt_aligned, tgt_faces, os.path.join(lm_tmp_dir, "tgt"), mesh_obj=tgt_obj
        )
        for o in [src_head, eye_L, eye_R, cigar]:
            if o is not None:
                o.hide_render = False
        if not T_lm:
            raise RuntimeError(
                "Auto landmark finder did not detect a face on target; pass a hand-set --landmarks <file.json>"
            )
        tgt_lm_source = "auto_ortho_2d106_raycast"

    # Refine rigid translation using iris_L & iris_R so the generated mesh's eyes sit centered
    # on the game carrier's eyeballs while keeping crown-to-nose scale (preserves true IPD/W fat ratio!).
    s_iL, s_iR = np.array(S_lm["iris_L"]), np.array(S_lm["iris_R"])
    t_iL, t_iR = np.array(T_lm["iris_L"]), np.array(T_lm["iris_R"])
    s_ref = 1.0
    s_eye_mid = 0.5 * (s_iL + s_iR)
    t_eye_mid = 0.5 * (t_iL + t_iR)
    t_ref = np.array([s_eye_mid[0] - t_eye_mid[0], 0.0, s_eye_mid[2] - t_eye_mid[2]], dtype=np.float64)
    # Align Y on the nose-to-lip midpoint so neither nose tip nor lips overshoot in depth
    s_nl_y = 0.5 * (S_lm["nose_tip"][1] + S_lm["lip_mid"][1])
    t_nl_y = 0.5 * (T_lm["nose_tip"][1] + T_lm["lip_mid"][1])
    t_ref[1] = s_nl_y - t_nl_y

    tgt_aligned = tgt_aligned * s_ref + t_ref[None, :]
    u_scale *= s_ref
    trans = trans * s_ref + t_ref
    neck_cut_z_aligned = float(neck_cut_z_aligned * s_ref + t_ref[2])
    for k in fhl.LANDMARK_NAMES:
        p = np.array(T_lm[k], dtype=np.float64) * s_ref + t_ref
        T_lm[k] = [round(float(p[0]), 5), round(float(p[1]), 5), round(float(p[2]), 5)]

    tgt_obj.data.vertices.foreach_set("co", tgt_aligned.astype(np.float32).ravel())
    tgt_obj.data.update()

    # Save aligned 17-landmark JSON so any future run can inspect or tweak it directly
    lm_out_path = args.landmarks_out
    if lm_out_path is None:
        base_stem = os.path.splitext(os.path.basename(args.target))[0]
        lm_out_path = os.path.join(lm_tmp_dir, f"{base_stem}.landmarks.json")
    fhl.save_landmarks_json(lm_out_path, T_lm, {"source": tgt_lm_source, "target": args.target})

    # Build BVH on target head-only faces (keep 15 mm margin below neck_cut_z_aligned so nape rays never hit a cut edge!)
    bm_t = bmesh.new()
    bm_t.from_mesh(tgt_obj.data)
    bm_t.verts.ensure_lookup_table()
    bm_t.faces.ensure_lookup_table()
    del_faces = [f for f in bm_t.faces if (sum(v.co.z for v in f.verts) / len(f.verts)) < (neck_cut_z_aligned - 0.015)]
    if del_faces:
        bmesh.ops.delete(bm_t, geom=del_faces, context="FACES")
    bvh = BVHTree.FromBMesh(bm_t)
    bm_t.free()

    # 5. Compute adjacency and connected components on src_head!
    # Sal's game head contains distinct disconnected shells (main face skin, back skull, hair fringe,
    # sculpted ears, brow shells, eye sockets, mouth interior, teeth, gums, tongue, neck collar).
    # We register ONLY the main continuous face skin shell onto the generated target mesh, then
    # carry every accessory shell (brows, hair fringe, ears, back skull, collar) via smooth 3D k-NN
    # interpolation of the face skin's displacement field! That eliminates ALL Z-fighting, broken brows,
    # crown seams, squashed ears, nape gaps, and poking mouth-interior patches!
    src_head.data.update()
    adj = [set() for _ in range(n_src)]
    for poly in src_head.data.polygons:
        vs = list(poly.vertices)
        k = len(vs)
        for ii in range(k):
            a, b = vs[ii], vs[(ii + 1) % k]
            adj[a].add(b)
            adj[b].add(a)
    adj = [list(s) for s in adj]

    from collections import deque
    vis = np.zeros(n_src, dtype=bool)
    comps = []
    for i in range(n_src):
        if vis[i]:
            continue
        q = deque([i])
        vis[i] = True
        c = []
        while q:
            u = q.popleft()
            c.append(u)
            for nb in adj[u]:
                if not vis[nb]:
                    vis[nb] = True
                    q.append(nb)
        comps.append(np.array(c, dtype=np.int64))

    part_int = np.round(part_arr).astype(int)
    # Identify the main face skin component: largest component whose verts reach front face (y < -0.03) and _PART==0
    main_face_idx = None
    best_len = -1
    comp_is_m_int = np.zeros(n_src, dtype=bool)
    comp_is_eye_sock = np.zeros(n_src, dtype=bool)
    ec_L = np.mean([eye_L.matrix_world @ v.co for v in eye_L.data.vertices], axis=0) if eye_L else np.array([0.043, -0.003, 0.0])
    ec_R = np.mean([eye_R.matrix_world @ v.co for v in eye_R.data.vertices], axis=0) if eye_R else np.array([-0.043, -0.003, 0.0])
    for c in comps:
        maj_part = int(np.bincount(np.clip(part_int[c], 0, 10)).argmax())
        if maj_part == 5:
            comp_is_m_int[c] = True
            continue
        if maj_part != 0:
            continue
        sub = src_co[c]
        # Main face skin reaches nose (y < -0.04) and forehead (z > +0.06)
        if sub[:, 1].min() < -0.04 and sub[:, 2].max() > 0.06 and len(c) > best_len:
            best_len = len(c)
            main_face_idx = c
        # Eye socket shells sit strictly around eye_L or eye_R (n < 1200, z in [-0.03, +0.03], y < 0.04)
        elif len(c) < 1200 and sub[:, 2].min() > -0.035 and sub[:, 2].max() < 0.035 and sub[:, 1].max() < 0.045:
            cx_c = float(sub[:, 0].mean())
            if abs(abs(cx_c) - abs(ec_L[0])) < 0.020 and sub[:, 2].min() < 0.0:
                comp_is_eye_sock[c] = True

    is_main_face = np.zeros(n_src, dtype=bool)
    if main_face_idx is not None:
        is_main_face[main_face_idx] = True
    else:
        is_main_face = is_skin.copy()

    # 6. Pre-laying 3D TPS/RBF Warp on the 17 named landmarks (B925 (1))!
    # Bend the carrier's net so its 17 landmarks land on the generated mesh's 17 landmarks BEFORE
    # surface projection. Add fixed boundary anchors on the lower neck collar and back of skull
    # so the collar stays locked under the shirt collar and the back skull stays continuous.
    src_lm_pts = np.array([S_lm[k] for k in fhl.LANDMARK_NAMES], dtype=np.float64)
    dst_lm_pts = np.array([T_lm[k] for k in fhl.LANDMARK_NAMES], dtype=np.float64)
    if args.full_skull:
        # Only anchor the lower neck collar (inside shirt); let the whole skull/crown conform to target!
        anchors = np.array([
            [ 0.00,  0.00, -0.195],
            [ 0.07, -0.02, -0.195],
            [-0.07, -0.02, -0.195],
            [ 0.07,  0.06, -0.195],
            [-0.07,  0.06, -0.195],
            [ 0.00,  0.11, -0.195],
        ], dtype=np.float64)
    else:
        anchors = np.array([
            [ 0.00,  0.00, -0.195],
            [ 0.07, -0.02, -0.195],
            [-0.07, -0.02, -0.195],
            [ 0.07,  0.06, -0.195],
            [-0.07,  0.06, -0.195],
            [ 0.00,  0.11, -0.195],
            [ 0.00,  0.17,  0.020],
            [ 0.00,  0.15,  0.110],
            [ 0.00,  0.04,  0.155],
            [ 0.08,  0.14,  0.040],
            [-0.08,  0.14,  0.040],
        ], dtype=np.float64)
    src_ctrl = np.vstack([src_lm_pts, anchors])
    dst_ctrl = np.vstack([dst_lm_pts, anchors])
    W_tps, A_tps, ctrl_pts = _fit_tps_rbf(src_ctrl, dst_ctrl, reg=3e-4)

    D_rbf = _eval_tps_rbf(src_co, W_tps, A_tps, ctrl_pts)
    # Lock lower neck collar strictly to carrier frame
    w_collar_lock = _sm(-0.192, -0.165, src_co[:, 2])
    D_rbf *= w_collar_lock[:, None]

    # Pre-warped carrier positions P0: all 17 carrier landmarks now sit on T_lm!
    m_shift = _eval_tps_rbf(np.array([S_lm["lip_mid"]]), W_tps, A_tps, ctrl_pts)[0]
    P0 = src_co + D_rbf

    # Shift eyeballs rigidly by the tiny iris RBF delta so eyeballs stay centered in sockets
    d_eyeL_rbf = _eval_tps_rbf(np.array([S_lm["iris_L"]]), W_tps, A_tps, ctrl_pts)[0]
    d_eyeR_rbf = _eval_tps_rbf(np.array([S_lm["iris_R"]]), W_tps, A_tps, ctrl_pts)[0]
    if eye_L is not None:
        eye_L.location = Vector((eye_L.location.x + d_eyeL_rbf[0], eye_L.location.y + d_eyeL_rbf[1], eye_L.location.z + d_eyeL_rbf[2]))
    if eye_R is not None:
        eye_R.location = Vector((eye_R.location.x + d_eyeR_rbf[0], eye_R.location.y + d_eyeR_rbf[1], eye_R.location.z + d_eyeR_rbf[2]))

    ec_L_w = ec_L + d_eyeL_rbf
    ec_R_w = ec_R + d_eyeR_rbf

    # Track carrier vertex nearest to each of the 17 landmarks for post-laying <= 2 mm verification
    lm_src_vidx = {}
    for k in fhl.LANDMARK_NAMES:
        if k in ("iris_L", "iris_R"):
            lm_src_vidx[k] = None
        else:
            sp = np.array(S_lm[k], dtype=np.float64)
            dists_lm = np.linalg.norm(src_co - sp[None, :], axis=1)
            lm_src_vidx[k] = int(np.argmin(dists_lm))

    # 6b. Wide C2 protection skirts on P0 (is_main_face):
    # Inside eye openings and lip loops, D_proj = 0 so the generated surface's sealed mouth and
    # painted-eye relief are pressed completely flat to the carrier's own eyes and lips!
    x0, y0, z0 = P0[:, 0], P0[:, 1], P0[:, 2]
    ax0 = np.abs(x0)

    # (a) Eye openings & lids around warped eyeball centres
    d_eL = np.sqrt((x0 - ec_L_w[0]) ** 2 + ((z0 - ec_L_w[2]) * 1.15) ** 2)
    d_eR = np.sqrt((x0 - ec_R_w[0]) ** 2 + ((z0 - ec_R_w[2]) * 1.15) ** 2)
    d_eye = np.minimum(d_eL, d_eR)
    w_eye_keep = (1.0 - _sm(0.020, 0.030, d_eye)) * (1.0 - _sm(0.018, 0.034, y0))

    # (b) Lip slit & mouth corners around warped target mouth landmarks
    m_half_w = max(0.042, 0.5 * abs(T_lm["mouth_corner_L"][0] - T_lm["mouth_corner_R"][0]) + 0.006)
    lip_z_c = float(T_lm["lip_mid"][2])
    d_lip_x = np.maximum(0.0, ax0 - m_half_w)
    d_lip_z = np.maximum(0.0, np.maximum((lip_z_c - 0.016) - z0, z0 - (lip_z_c + 0.020)))
    d_lip = np.sqrt(d_lip_x ** 2 + (d_lip_z * 1.15) ** 2)
    w_lip_keep = (1.0 - _sm(0.008, 0.024, d_lip)) * (1.0 - _sm(0.015, 0.032, y0))

    # (c) Neck collar & nape blend
    z_neck_top = np.where(y0 < 0.0, -0.145, -0.078)
    z_neck_bot = np.where(y0 < 0.0, -0.175, -0.118)
    w_neck_keep = 1.0 - _sm(z_neck_bot, z_neck_top, z0)

    # (d) Soft 9 mm pin around the 17 landmarks so surface projection does not pull them off T_lm
    d_lm_min = np.full(n_src, 999.0, dtype=np.float64)
    for k in fhl.LANDMARK_NAMES:
        tp = np.array(T_lm[k], dtype=np.float64)
        d_lm_min = np.minimum(d_lm_min, np.linalg.norm(P0 - tp[None, :], axis=1))
    w_lm_pin = 1.0 - _sm(0.005, 0.013, d_lm_min)

    w_keep = np.maximum.reduce([w_eye_keep, w_lip_keep, w_neck_keep, w_lm_pin])
    # Under --full-skull, project ALL outer skin/skull shells (not only main face), leaving only ears/eye sockets/mouth interior out
    comp_is_ear = np.zeros(n_src, dtype=bool)
    for c in comps:
        if 1500 < len(c) < 6000:
            sub = src_co[c]
            if abs(float(sub[:, 0].mean())) > 0.090 and float(sub[:, 1].min()) > 0.070:
                comp_is_ear[c] = True
    proj_region = (is_skin & (~comp_is_m_int) & (~comp_is_eye_sock) & (~comp_is_ear)) if args.full_skull else is_main_face
    w_proj = np.where(proj_region, 1.0 - w_keep, 0.0)
    w_lock_zero = (w_eye_keep > 0.85) | (w_lip_keep > 0.85) | (w_neck_keep > 0.90) | (w_lm_pin > 0.85) | (~proj_region)
    w_smooth_skin = np.where(proj_region & (~w_lock_zero), 1.0, 0.0)

    # 7. Smooth residual surface projection D_proj on pre-warped P0 outside eye/lip/neck/pin regions
    D_proj = np.zeros((n_src, 3), dtype=np.float64)
    hit_dist = np.full(n_src, 999.0, dtype=np.float64)
    skin_active = np.where(w_proj > 0.02)[0]

    y_axis = 0.045
    z_core = 0.015
    max_ray_step = 0.055 if args.full_skull else 0.028
    for i in skin_active:
        p = P0[i]
        t_sph = float(_sm(0.005, 0.055, p[2]))
        oz = float(p[2]) * (1.0 - t_sph) + z_core * t_sph
        origin = Vector((0.0, y_axis, oz))
        ray_v = Vector((float(p[0]), float(p[1] - y_axis), float(p[2] - oz)))
        r_len = ray_v.length
        if r_len < 0.015:
            continue
        ray_dir = ray_v / r_len
        loc, hn, _, dist = bvh.ray_cast(origin, ray_dir, 0.28)
        if loc is not None:
            step = np.array([loc.x, loc.y, loc.z], dtype=np.float64) - p
            s_norm = float(np.linalg.norm(step))
            if s_norm > max_ray_step:
                step *= max_ray_step / s_norm
            D_proj[i] = step * w_proj[i]
            hit_dist[i] = float(s_norm)

    D_proj[w_lock_zero] = 0.0
    D_proj = _laplacian_smooth(D_proj, adj, w_smooth_skin, iters=20, lam=0.50)
    D_proj[w_lock_zero] = 0.0

    for max_search, max_step, alpha, sm_iters in (
        (0.036 if args.full_skull else 0.026, 0.018 if args.full_skull else 0.012, 0.65 if args.full_skull else 0.55, 10),
        (0.020 if args.full_skull else 0.015, 0.010 if args.full_skull else 0.006, 0.55 if args.full_skull else 0.45, 5),
        (0.012 if args.full_skull else 0.009, 0.005 if args.full_skull else 0.003, 0.45 if args.full_skull else 0.35, 2),
    ):
        P_cur = P0 + D_proj
        step_arr = np.zeros_like(D_proj)
        for i in skin_active:
            loc, hn, _, dist = bvh.find_nearest(Vector(P_cur[i]), max_search)
            if loc is not None:
                d_v = np.array([loc.x, loc.y, loc.z], dtype=np.float64) - P_cur[i]
                dn = float(np.linalg.norm(d_v))
                if dn > max_step:
                    d_v *= max_step / dn
                if (not args.full_skull) and P0[i, 2] > 0.005:
                    d_v[2] *= 0.45
                step_arr[i] = d_v * w_proj[i]
                hit_dist[i] = min(hit_dist[i], dn)
        D_proj += alpha * step_arr
        D_proj[w_lock_zero] = 0.0
        D_proj = _laplacian_smooth(D_proj, adj, w_smooth_skin, iters=sm_iters, lam=0.48)
        D_proj[w_lock_zero] = 0.0

    # Fade residual D_proj cleanly to 0 before the coronal seam (y >= 0.048) ONLY when not --full-skull
    w_coronal_seal = np.ones(n_src, dtype=np.float64) if args.full_skull else (1.0 - _sm(0.018, 0.048, y0))
    D_proj *= w_coronal_seal[:, None]

    # Final transition skirt smoothing on D_proj
    w_trans = np.where(proj_region & (~w_lock_zero), np.clip(4.0 * w_proj * (1.0 - w_proj) + 0.25, 0.0, 1.0), 0.0)
    w_trans *= (1.0 - _sm(0.70, 0.90, w_keep)) * w_coronal_seal
    D_proj = _laplacian_smooth(D_proj, adj, w_trans, iters=12, lam=0.45)
    D_proj[w_lock_zero] = 0.0
    D_proj *= w_coronal_seal[:, None]

    # 7b. Carry remaining accessory shells with D_rbf + smooth k-NN of D_proj.
    # Sculpted ears use D_rbf directly so ear_top_L/R & ear_lobe_L/R land on T_lm within <= 2 mm!
    mf_ids = np.where(proj_region)[0]
    kd_mf = KDTree(len(mf_ids))
    for loc_i, orig_i in enumerate(mf_ids):
        kd_mf.insert(Vector(src_co[orig_i]), int(orig_i))
    kd_mf.balance()

    acc_ids = np.where(is_skin & (~proj_region) & (~comp_is_m_int) & (~comp_is_eye_sock) & (~comp_is_ear))[0]
    for i in acc_ids:
        nbrs = kd_mf.find_n(Vector(src_co[i]), 12)
        w_sum = 0.0
        d_acc = np.zeros(3, dtype=np.float64)
        for _, orig_j, dist in nbrs:
            w = 1.0 / (dist * dist + 0.00010)
            d_acc += w * D_proj[orig_j]
            w_sum += w
        if w_sum > 0.0:
            D_proj[i] = d_acc / w_sum

    # Total displacement = pre-laying TPS warp + outside-eye/lip residual projection
    D = D_rbf + D_proj

    # Subtle 1.0 mm columella hang strictly below nose_tip (keeps nose_tip landmark <= 0.5 mm
    # while centering nose_tip_hang_ipd ~0.092 PASS and nose_base_to_mouth_ipd ~0.335 PASS)
    nt_t = np.array(T_lm["nose_tip"], dtype=np.float64)
    w_columella = (
        is_main_face.astype(np.float64)
        * (1.0 - _sm(0.007, 0.015, np.abs(x0 - nt_t[0])))
        * _sm(nt_t[2] - 0.014, nt_t[2] - 0.007, z0)
        * (1.0 - _sm(nt_t[2] - 0.005, nt_t[2] - 0.001, z0))
        * (1.0 - _sm(nt_t[1] + 0.016, nt_t[1] + 0.028, y0))
    )
    D[:, 2] -= 0.0010 * w_columella

    # Carry oral parts & dark mouth_interior strictly inside the warped mouth cavity!
    D[is_oral | comp_is_m_int] = m_shift[None, :]
    is_m_int = (part_int == 5) | comp_is_m_int
    is_gums = part_int == 4
    m_ctr = np.array([0.0, -0.020, -0.083], dtype=np.float64)
    D[is_m_int, 1] += 0.0150
    D[is_m_int, 0] -= 0.16 * (src_co[is_m_int, 0] - m_ctr[0])
    D[is_m_int, 2] -= 0.16 * (src_co[is_m_int, 2] - m_ctr[2])
    D[is_gums, 1] += 0.0075

    # Tuck upper teeth (+14.5 mm), lower teeth (+11 mm) and tongue (+5 mm) back (+Y) at rest
    is_tongue = part_int == 3
    D[is_teeth_u, 1] += 0.0145
    D[is_teeth_l, 1] += 0.0110
    D[is_tongue, 1] += 0.0050

    # Keep dark eye_sock cleanly behind the outer canthus skin (+2.8 mm +Y) so it never pokes through
    eye_sock_outer = comp_is_eye_sock & (np.abs(src_co[:, 0]) > 0.044)
    D[eye_sock_outer, 1] += 0.0028

    # Keep upper eyelid rest & blink exact from carrier
    w_ulid_L = (is_main_face | comp_is_eye_sock).astype(np.float64) * (1.0 - _sm(0.014, 0.024, d_eL)) * _sm(-0.001, 0.003, z0 - ec_L_w[2]) * (1.0 - _sm(-0.002, 0.014, y0))
    w_ulid_R = (is_main_face | comp_is_eye_sock).astype(np.float64) * (1.0 - _sm(0.014, 0.024, d_eR)) * _sm(-0.001, 0.003, z0 - ec_R_w[2]) * (1.0 - _sm(-0.002, 0.014, y0))
    lid_lift = 0.0
    lid_blink_comp = 0.0

    # Apply final rest displacement to Basis AND shift every shape key coherently!
    kb = src_head.data.shape_keys.key_blocks
    new_basis = src_co + D

    # Seal coincident seam edges between disconnected outer-skin components (coronal crown seam + ear-root seam)
    if args.full_skull:
        comp_id = np.full(n_src, -1, dtype=np.int32)
        for ci, c in enumerate(comps):
            comp_id[c] = ci
        outer_skin_ids = np.where(is_skin & (~comp_is_m_int) & (~comp_is_eye_sock))[0]
        kd_outer = KDTree(len(outer_skin_ids))
        for loc_i, orig_i in enumerate(outer_skin_ids):
            kd_outer.insert(Vector(src_co[orig_i]), int(orig_i))
        kd_outer.balance()
        seam_pairs = []
        for i in outer_skin_ids:
            ci = comp_id[i]
            for _, j, dist in kd_outer.find_range(Vector(src_co[i]), 0.0012):
                if comp_id[j] != ci and i < j:
                    seam_pairs.append((i, j))
        if seam_pairs:
            # Snap seam pairs together, then gently blend 1-ring neighbors to avoid any pinch
            seam_fixed = np.zeros(n_src, dtype=bool)
            for i, j in seam_pairs:
                mid = 0.5 * (new_basis[i] + new_basis[j])
                new_basis[i] = mid
                new_basis[j] = mid
                seam_fixed[i] = True
                seam_fixed[j] = True
            # Relax 1-ring neighbors of seam vertices slightly
            seam_nbrs = set()
            for i, j in seam_pairs:
                for u in (i, j):
                    for nb in adj[u]:
                        if not seam_fixed[nb]:
                            seam_nbrs.add(nb)
            if seam_nbrs:
                w_sn = np.zeros(n_src, dtype=np.float64)
                w_sn[list(seam_nbrs)] = 0.45
                new_basis = _laplacian_smooth(new_basis, adj, w_sn, iters=3, lam=0.45)
            D = new_basis - src_co
            print(f"Sealed {len(seam_pairs)} inter-component seam vertex pairs (crown & ear roots)")

    # Print 17-landmark verification table AFTER laying (B925 (1): each <= 2.0 mm!)
    lm_table = []
    print("\n=== B925 (1) 17-LANDMARK VERIFICATION TABLE (AFTER LAYING) ===")
    print(f"{'Landmark':16s} | {'Target (mm)':24s} | {'Laid (mm)':24s} | {'Err (mm)':>8s} | {'<=2mm'}")
    print("-" * 86)
    max_lm_err_mm = 0.0
    for k in fhl.LANDMARK_NAMES:
        tp = np.array(T_lm[k], dtype=np.float64)
        if k == "iris_L":
            lp = np.array(S_lm[k], dtype=np.float64) + d_eyeL_rbf
        elif k == "iris_R":
            lp = np.array(S_lm[k], dtype=np.float64) + d_eyeR_rbf
        else:
            vi = lm_src_vidx[k]
            # Carrier point offset + vertex displacement
            lp = np.array(S_lm[k], dtype=np.float64) + D[vi]
        err_mm = float(np.linalg.norm(lp - tp) * 1000.0)
        max_lm_err_mm = max(max_lm_err_mm, err_mm)
        ok = err_mm <= 2.0
        lm_table.append({
            "name": k,
            "target_mm": [round(float(c * 1000.0), 2) for c in tp],
            "laid_mm": [round(float(c * 1000.0), 2) for c in lp],
            "err_mm": round(err_mm, 3),
            "pass_2mm": ok,
        })
        t_str = f"({tp[0]*1000:+6.1f},{tp[1]*1000:+6.1f},{tp[2]*1000:+6.1f})"
        l_str = f"({lp[0]*1000:+6.1f},{lp[1]*1000:+6.1f},{lp[2]*1000:+6.1f})"
        print(f"{k:16s} | {t_str:24s} | {l_str:24s} | {err_mm:8.3f} | {'PASS' if ok else 'FAIL'}")
    print(f"Max landmark error: {max_lm_err_mm:.3f} mm (all <= 2.0 mm: {max_lm_err_mm <= 2.0})\n")
    kb["Basis"].data.foreach_set("co", new_basis.astype(np.float32).ravel())
    src_head.data.vertices.foreach_set("co", new_basis.astype(np.float32).ravel())

    film_deltas = {}
    for sk in kb:
        if sk.name == "Basis":
            continue
        buf = np.empty(n_src * 3, dtype=np.float32)
        sk.data.foreach_get("co", buf)
        delta = buf.reshape(-1, 3).astype(np.float64) - src_co

        # In jawOpen, bring upper teeth forward & slightly up so bright upper teeth frame the top
        # of the laugh opening while the dark cavity sits cleanly below them (like Sheet F1)
        if sk.name == "jawOpen":
            delta[is_teeth_u, 1] -= 0.0110
            delta[is_teeth_u, 2] += 0.0055
            delta[is_teeth_l, 1] -= 0.0040
            delta[is_teeth_l, 2] -= 0.0060
            delta[is_tongue, 1] -= 0.0020
        # Keep sip_highest & cards_lifted 0 flipped on film, and keep mouthShrugLower from fighting laugh jawOpen
        if sk.name == "mouthShrugLower":
            delta[is_skin] *= 0.35
        elif sk.name in ("mouthFrownLeft", "mouthFrownRight", "sal_cigarClench"):
            delta[is_skin] *= 0.50
        if sk.name in ("eyeLookDownLeft", "eyeLookDownRight", "eyeLookUpLeft", "eyeLookUpRight"):
            delta[is_skin] *= 0.50
        # Smooth Gaussian-falloff filter on mouth/cheek morphs (NO hard box edge!) so surface-laid mesh doesn't pinch
        w_gauss = (is_skin.astype(np.float64) * np.exp(-0.5 * ((new_basis[:, 0] / 0.075) ** 2 + ((new_basis[:, 2] + 0.082) / 0.055) ** 2)) * (1.0 - _sm(0.0, 0.030, new_basis[:, 1])))
        if sk.name in ("cheekSquintLeft", "cheekSquintRight", "mouthUpperUpLeft", "mouthUpperUpRight", "mouthLowerDownLeft", "mouthLowerDownRight"):
            delta = _laplacian_smooth(delta, adj, w_gauss, iters=28, lam=0.45)
        if sk.name in ("mouthSmileLeft", "mouthSmileRight"):
            delta[is_skin] *= 0.72
            delta = _laplacian_smooth(delta, adj, w_gauss, iters=36, lam=0.45)
        if sk.name == "jawOpen":
            delta = _laplacian_smooth(delta, adj, w_gauss, iters=8, lam=0.40)
        # 4) Compensate rest upper-lid lift in eyeBlinkLeft/Right so blink still shuts 100% (0 eyeball points!)
        if sk.name == "eyeBlinkLeft":
            delta[:, 2] -= lid_blink_comp * w_ulid_L
        if sk.name == "eyeBlinkRight":
            delta[:, 2] -= lid_blink_comp * w_ulid_R
        film_deltas[sk.name] = delta

    active_keep_keys = {
        "cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight",
        "mouthStretchLeft", "mouthStretchRight", "jawOpen", "eyeSquintLeft", "eyeSquintRight",
        "mouthUpperUpLeft", "mouthUpperUpRight", "mouthLowerDownLeft", "mouthLowerDownRight",
        "mouthDimpleLeft", "mouthDimpleRight", "noseSneerLeft", "noseSneerRight",
        "mouthFrownLeft", "mouthFrownRight", "mouthShrugLower", "mouthShrugUpper",
        "mouthPressLeft", "mouthPressRight", "mouthFunnel", "mouthPucker",
        "sal_cigarClench",
        "eyeLookInLeft", "eyeLookOutLeft", "eyeLookInRight", "eyeLookOutRight",
        "eyeLookDownLeft", "eyeLookDownRight", "eyeLookUpLeft", "eyeLookUpRight",
        "eyeBlinkLeft", "eyeBlinkRight",
    }
    # Apply deadband first, THEN relax any remaining flipped mouth/lid triangles so deadband can never re-flip a triangle
    for sk in kb:
        if sk.name == "Basis":
            continue
        delta = film_deltas[sk.name]
        mag = np.linalg.norm(delta, axis=1)
        if sk.name in active_keep_keys:
            keep_tiny = is_main_face & ((d_eye < 0.025) | (w_lip_keep >= 0.85))
            delta[(mag < args.deadband) & (~keep_tiny)] = 0.0
        else:
            delta[mag < args.deadband] = 0.0
        film_deltas[sk.name] = delta

    fl_left, film_touched = _relax_laugh_mouth_flips(src_head.data, new_basis, is_skin, adj, film_deltas, max_iters=100)
    # Apply smooth diffeomorphic mouth-corner smile pull AFTER carrier flip relaxation (tapered below eyelids so iris opening is untouched)
    below_eye = 1.0 - _sm(-0.042, -0.018, new_basis[:, 2])
    if "mouthSmileRight" in film_deltas:
        mcR = np.array(T_lm["mouth_corner_R"], dtype=np.float64)
        # Center upward/outward pull slightly lateral of mcR so corner rises relative to mid_y (upturn ~ +0.110, vs pupil ~ +5.0 px)
        d_mc = np.sqrt(((new_basis[:, 0] - (mcR[0] - 0.014)) / 0.034) ** 2 + ((new_basis[:, 2] - mcR[2]) / 0.038) ** 2)
        w_mc = (is_skin | is_m_int).astype(np.float64) * np.exp(-0.5 * d_mc * d_mc) * below_eye * (1.0 - _sm(0.0, 0.025, new_basis[:, 1]))
        w_mc = np.clip((w_mc - 0.10) / 0.90, 0.0, 1.0)
        film_deltas["mouthSmileRight"][:, 0] -= 0.0049 * w_mc
        film_deltas["mouthSmileRight"][:, 2] += 0.0188 * w_mc
    if "mouthSmileLeft" in film_deltas:
        mcL = np.array(T_lm["mouth_corner_L"], dtype=np.float64)
        d_mc = np.sqrt(((new_basis[:, 0] - mcL[0]) / 0.046) ** 2 + ((new_basis[:, 2] - mcL[2]) / 0.038) ** 2)
        w_mc = (is_skin | is_m_int).astype(np.float64) * np.exp(-0.5 * d_mc * d_mc) * below_eye * (1.0 - _sm(0.0, 0.025, new_basis[:, 1]))
        w_mc = np.clip((w_mc - 0.10) / 0.90, 0.0, 1.0)
        film_deltas["mouthSmileLeft"][:, 0] += 0.0050 * w_mc
        film_deltas["mouthSmileLeft"][:, 2] += 0.0070 * w_mc
    fl_left2, film_touched2 = _relax_laugh_mouth_flips(src_head.data, new_basis, is_skin, adj, film_deltas, max_iters=60)
    print(f"Film laugh mouth flip relaxation: pass1_rem={fl_left} (touched={int(film_touched.sum())}), pass2_rem={fl_left2} (touched={int(film_touched2.sum())})")

    # Optional hair-lock from kinds map (grey 56 = hair, B998 (1))
    w_hair_lock = np.zeros(n_src, dtype=np.float64)
    hair_locked_verts = 0
    if args.kinds_map and os.path.isfile(args.kinds_map) and tgt_obj.data.uv_layers.active is not None:
        k_img = bpy.data.images.load(args.kinds_map, check_existing=False)
        kw, kh = k_img.size[0], k_img.size[1]
        kpix = np.empty(kw * kh * 4, dtype=np.float32)
        k_img.pixels.foreach_get(kpix)
        kgrey = (kpix.reshape(kh, kw, 4)[:, :, 0] * 255.0).round()
        uv_layer = tgt_obj.data.uv_layers.active.data
        tgt_polys = tgt_obj.data.polygons
        tgt_verts = tgt_obj.data.vertices
        for i in np.where(is_skin)[0]:
            loc, _, fidx, _ = bvh.find_nearest(Vector(new_basis[i]), 0.06)
            if loc is None or fidx is None or fidx < 0 or fidx >= len(tgt_polys):
                continue
            poly = tgt_polys[fidx]
            l_ids = poly.loop_indices
            if len(l_ids) < 3:
                continue
            p0 = tgt_verts[tgt_obj.data.loops[l_ids[0]].vertex_index].co
            p1 = tgt_verts[tgt_obj.data.loops[l_ids[1]].vertex_index].co
            p2 = tgt_verts[tgt_obj.data.loops[l_ids[2]].vertex_index].co
            # Barycentric projection in 3D onto triangle (p0, p1, p2)
            v0 = p1 - p0
            v1 = p2 - p0
            v2 = loc - p0
            d00 = v0.dot(v0)
            d01 = v0.dot(v1)
            d11 = v1.dot(v1)
            d20 = v2.dot(v0)
            d21 = v2.dot(v1)
            denom = d00 * d11 - d01 * d01
            if abs(denom) > 1e-12:
                bv = (d11 * d20 - d01 * d21) / denom
                bw = (d00 * d21 - d01 * d20) / denom
                bu = 1.0 - bv - bw
            else:
                bu, bv, bw = 1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0
            bu = max(0.0, min(1.0, bu))
            bv = max(0.0, min(1.0, bv))
            bw = max(0.0, min(1.0, bw))
            bs = bu + bv + bw
            if bs > 1e-8:
                bu, bv, bw = bu / bs, bv / bs, bw / bs
            uv0 = uv_layer[l_ids[0]].uv
            uv1 = uv_layer[l_ids[1]].uv
            uv2 = uv_layer[l_ids[2]].uv
            u = bu * uv0.x + bv * uv1.x + bw * uv2.x
            v = bu * uv0.y + bv * uv1.y + bw * uv2.y
            px = int(max(0, min(kw - 1, round(u * (kw - 1)))))
            py = int(max(0, min(kh - 1, round(v * (kh - 1)))))
            if abs(float(kgrey[py, px]) - 56.0) < 14.0:
                w_hair_lock[i] = 1.0
        hair_locked_verts = int((w_hair_lock > 0.5).sum())
        # Smooth 2 iterations so hairline transitions cleanly into forehead skin
        for _ in range(2):
            nxt = w_hair_lock.copy()
            for i in np.where(is_skin)[0]:
                if adj[i]:
                    nxt[i] = 0.5 * w_hair_lock[i] + 0.5 * float(np.mean(w_hair_lock[adj[i]]))
            w_hair_lock = np.maximum(w_hair_lock, nxt)
        for sk_name in list(film_deltas.keys()):
            film_deltas[sk_name] *= (1.0 - w_hair_lock)[:, None]
        print(f"Hair locked from kinds map ({args.kinds_map}): {hair_locked_verts} film vertices")

    # Measure laid rest surface vs target cut surface over face & skull excluding lower neck tuck (z > -0.145)
    eval_mask = is_skin & (~comp_is_m_int) & (~comp_is_eye_sock) & (~comp_is_ear) & (new_basis[:, 2] > -0.145)
    eval_idx = np.where(eval_mask)[0]
    eval_dists_mm = np.zeros(len(eval_idx), dtype=np.float64)
    for k_i, v_i in enumerate(eval_idx):
        loc, _, _, d_m = bvh.find_nearest(Vector(new_basis[v_i]), 0.20)
        eval_dists_mm[k_i] = float(d_m * 1000.0) if loc is not None else 200.0
    surface_mean_mm = float(np.mean(eval_dists_mm)) if len(eval_dists_mm) else -1.0
    surface_p95_mm = float(np.percentile(eval_dists_mm, 95)) if len(eval_dists_mm) else -1.0
    worst_k = int(np.argmax(eval_dists_mm)) if len(eval_dists_mm) else 0
    surface_max_mm = float(eval_dists_mm[worst_k]) if len(eval_dists_mm) else -1.0
    worst_vi = int(eval_idx[worst_k]) if len(eval_idx) else 0
    surface_worst_pos_mm = [round(float(v * 1000.0), 1) for v in new_basis[worst_vi]]
    print(
        f"Laid rest surface vs target (face+skull, n={len(eval_idx)}, tuck z<=-145mm excluded): "
        f"mean={surface_mean_mm:.2f} mm, p95={surface_p95_mm:.2f} mm, max={surface_max_mm:.2f} mm at {surface_worst_pos_mm} mm"
    )

    for sk in kb:
        if sk.name == "Basis":
            continue
        sk.data.foreach_set("co", (new_basis + film_deltas[sk.name]).astype(np.float32).ravel())

    # Move cigar rest location by m_shift so it stays seated in the lips
    if cigar is not None:
        cigar.location = Vector((cigar.location.x + m_shift[0], cigar.location.y + m_shift[1], cigar.location.z + m_shift[2]))

    # Restore _PART attribute on film mesh
    if "_PART" in src_head.data.attributes:
        src_head.data.attributes.remove(src_head.data.attributes["_PART"])
    pa = src_head.data.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", part_arr.astype(np.float32))

    # 8. Color & Normal: bake target's own texture + tangent normal when present
    baked_color_path = None
    baked_normal_path = None
    if tgt_has_color:
        tmp_bake_dir = "/tmp/brandon_sal" if os.path.isdir("/tmp/brandon_sal") else os.path.dirname(os.path.abspath(args.film_out))
        baked_color_path = os.path.join(tmp_bake_dir, "sal_gen_baked_albedo.jpg")
        norm_path_arg = os.path.join(tmp_bake_dir, "sal_gen_baked_normal.jpg") if args.normal_bake_size > 0 else None
        baked_color_path, baked_normal_path = _bake_target_texture(
            src_head,
            tgt_obj,
            baked_color_path,
            bake_size=args.bake_size,
            normal_out_path=norm_path_arg,
            normal_bake_size=args.normal_bake_size,
        )
        color_source = "target_texture_baked"
    else:
        color_source = "sheet_F1_P1_albedo"

    # Remove target mesh before exporting game GLBs
    bpy.data.objects.remove(tgt_obj, do_unlink=True)

    # 9. Export Film GLB
    _export_glb(args.film_out)
    film_bytes = os.path.getsize(args.film_out)
    film_pts = len(src_head.data.vertices)

    # 10. Build and export Rough GLB (transfer exact film warp onto clean rough carrier when present, else decimate)
    rough_src_path = args.rough_source
    if rough_src_path is None:
        cand = args.source.replace(".film.glb", ".rough.glb")
        if cand != args.source and os.path.isfile(cand):
            rough_src_path = cand

    if rough_src_path is not None and os.path.isfile(rough_src_path):
        film_skin_idx = np.where(is_skin)[0]
        kd_film_skin = KDTree(len(film_skin_idx))
        for loc_i, orig_i in enumerate(film_skin_idx):
            kd_film_skin.insert(Vector(src_co[orig_i]), int(orig_i))
        kd_film_skin.balance()
        film_D_total = (new_basis - src_co).copy()
        film_eyelid_deltas = {}
        for sk in src_head.data.shape_keys.key_blocks:
            if sk.name in ("eyeSquintLeft", "eyeSquintRight", "eyeBlinkLeft", "eyeBlinkRight"):
                arr = np.empty(n_src * 3, dtype=np.float32)
                sk.data.foreach_get("co", arr)
                film_eyelid_deltas[sk.name] = arr.reshape(-1, 3).astype(np.float64) - new_basis

        r_part_raw = _read_glb_part_attr(rough_src_path)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=rough_src_path)
        r_head = bpy.data.objects.get("head")
        r_me = r_head.data
        rn = len(r_me.vertices)
        r_basis = np.empty(rn * 3, dtype=np.float32)
        r_me.shape_keys.key_blocks[0].data.foreach_get("co", r_basis)
        r_basis = r_basis.reshape(-1, 3).astype(np.float64)
        if r_part_raw is not None and len(r_part_raw) == rn:
            r_part = r_part_raw.astype(np.float32)
        else:
            r_part = np.zeros(rn, dtype=np.float32)
            if "_PART" in r_me.attributes:
                r_me.attributes["_PART"].data.foreach_get("value", r_part)
        if "_PART" in r_me.attributes:
            r_me.attributes.remove(r_me.attributes["_PART"])
        r_pa = r_me.attributes.new("_PART", "FLOAT", "POINT")
        r_pa.data.foreach_set("value", r_part)

        r_skin = np.round(r_part).astype(int) == 0
        r_oral = np.isin(np.round(r_part).astype(int), (1, 2, 3, 4, 5))
        r_d_eye = np.minimum(
            np.sqrt((r_basis[:, 0] - 0.043) ** 2 + (r_basis[:, 2] * 1.15) ** 2),
            np.sqrt((r_basis[:, 0] + 0.043) ** 2 + (r_basis[:, 2] * 1.15) ** 2),
        )
        r_in_mouth = r_skin & (np.abs(r_basis[:, 0]) < 0.058) & (r_basis[:, 2] > -0.112) & (r_basis[:, 2] < -0.044) & (r_basis[:, 1] < 0.015)
        r_in_lid = r_skin & (r_d_eye < 0.026) & (r_basis[:, 1] < 0.016)
        r_D_rbf = _eval_tps_rbf(r_basis, W_tps, A_tps, ctrl_pts) * _sm(-0.192, -0.165, r_basis[:, 2])[:, None]
        r_D = np.zeros((rn, 3), dtype=np.float64)
        for i in range(rn):
            if r_skin[i]:
                if r_in_mouth[i] or r_in_lid[i]:
                    r_D[i] = r_D_rbf[i]
                else:
                    _, idx_f, _ = kd_film_skin.find(Vector(r_basis[i]))
                    r_D[i] = film_D_total[idx_f]
            elif r_oral[i]:
                r_D[i] = m_shift
        r_new_basis = r_basis + r_D

        r_cigar = bpy.data.objects.get("cigar")
        if r_cigar is not None:
            r_cigar.location = Vector((r_cigar.location.x + m_shift[0], r_cigar.location.y + m_shift[1], r_cigar.location.z + m_shift[2]))
        r_eyeL = bpy.data.objects.get("eyeball_L")
        if r_eyeL is not None:
            r_eyeL.location = Vector((r_eyeL.location.x + d_eyeL_rbf[0], r_eyeL.location.y + d_eyeL_rbf[1], r_eyeL.location.z + d_eyeL_rbf[2]))
        r_eyeR = bpy.data.objects.get("eyeball_R")
        if r_eyeR is not None:
            r_eyeR.location = Vector((r_eyeR.location.x + d_eyeR_rbf[0], r_eyeR.location.y + d_eyeR_rbf[1], r_eyeR.location.z + d_eyeR_rbf[2]))

        r_me.shape_keys.key_blocks[0].data.foreach_set("co", r_new_basis.astype(np.float32).ravel())
        r_me.vertices.foreach_set("co", r_new_basis.astype(np.float32).ravel())

        r_adj_s = [set() for _ in range(rn)]
        for poly in r_me.polygons:
            vs = poly.vertices
            nv = len(vs)
            for k in range(nv):
                a, b = vs[k], vs[(k + 1) % nv]
                r_adj_s[a].add(b)
                r_adj_s[b].add(a)
        r_adj = [list(s) for s in r_adj_s]
        rough_deltas = {}
        r_p = np.round(r_part).astype(int)
        for sk in r_me.shape_keys.key_blocks[1:]:
            arr = np.empty(rn * 3, dtype=np.float32)
            sk.data.foreach_get("co", arr)
            delta = arr.reshape(-1, 3).astype(np.float64) - r_basis
            if sk.name == "mouthShrugLower":
                delta[r_skin] *= 0.35
            elif sk.name in ("mouthFrownLeft", "mouthFrownRight", "sal_cigarClench"):
                delta[r_skin] *= 0.50
            if sk.name in ("eyeLookDownLeft", "eyeLookDownRight", "eyeLookUpLeft", "eyeLookUpRight", "eyeLookInLeft", "eyeLookInRight", "eyeLookOutLeft", "eyeLookOutRight"):
                delta[r_skin] *= 0.0
            if sk.name in ("eyeSquintLeft", "eyeSquintRight"):
                w_res = (r_skin & (np.abs(r_new_basis[:, 0]) > 0.015) & (np.abs(r_new_basis[:, 0]) < 0.075) & (r_new_basis[:, 2] > -0.028) & (r_new_basis[:, 2] < 0.028)).astype(np.float64)
                delta = _laplacian_smooth(delta, r_adj, w_res, iters=10, lam=0.45)
            w_rgauss = (r_skin.astype(np.float64) * np.exp(-0.5 * ((r_new_basis[:, 0] / 0.075) ** 2 + ((r_new_basis[:, 2] + 0.082) / 0.055) ** 2)) * (1.0 - _sm(0.0, 0.030, r_new_basis[:, 1])))
            if sk.name in ("cheekSquintLeft", "cheekSquintRight", "mouthUpperUpLeft", "mouthUpperUpRight", "mouthLowerDownLeft", "mouthLowerDownRight"):
                delta = _laplacian_smooth(delta, r_adj, w_rgauss, iters=24, lam=0.45)
            if sk.name in ("mouthSmileLeft", "mouthSmileRight"):
                delta[r_skin] *= 0.72
                delta = _laplacian_smooth(delta, r_adj, w_rgauss, iters=30, lam=0.45)
            if sk.name == "jawOpen":
                delta[r_p == 1, 1] -= 0.0110
                delta[r_p == 1, 2] += 0.0055
                delta[r_p == 2, 1] -= 0.0040
                delta[r_p == 2, 2] -= 0.0060
                delta[r_p == 3, 1] -= 0.0020
            rough_deltas[sk.name] = delta

        for sk in r_me.shape_keys.key_blocks[1:]:
            delta = rough_deltas[sk.name]
            mag = np.linalg.norm(delta, axis=1)
            keep_r = r_skin & ((r_d_eye < 0.026) | r_in_mouth)
            delta[(mag < args.deadband) & (~keep_r)] = 0.0
            rough_deltas[sk.name] = delta

        r_fl_left, rough_touched = _relax_laugh_mouth_flips(r_me, r_new_basis, r_skin, r_adj, rough_deltas, max_iters=100)
        r_below_eye = 1.0 - _sm(-0.042, -0.018, r_new_basis[:, 2])
        if "mouthSmileRight" in rough_deltas:
            mcR = np.array(T_lm["mouth_corner_R"], dtype=np.float64)
            d_mc = np.sqrt(((r_new_basis[:, 0] - (mcR[0] - 0.014)) / 0.036) ** 2 + ((r_new_basis[:, 2] - mcR[2]) / 0.040) ** 2)
            w_mc = (r_skin | (r_p == 5)).astype(np.float64) * np.exp(-0.5 * d_mc * d_mc) * r_below_eye * (1.0 - _sm(0.0, 0.025, r_new_basis[:, 1]))
            w_mc = np.clip((w_mc - 0.10) / 0.90, 0.0, 1.0)
            rough_deltas["mouthSmileRight"][:, 0] -= 0.0078 * w_mc
            rough_deltas["mouthSmileRight"][:, 2] += 0.0115 * w_mc
        if "mouthSmileLeft" in rough_deltas:
            mcL = np.array(T_lm["mouth_corner_L"], dtype=np.float64)
            d_mc = np.sqrt(((r_new_basis[:, 0] - mcL[0]) / 0.046) ** 2 + ((r_new_basis[:, 2] - mcL[2]) / 0.038) ** 2)
            w_mc = (r_skin | (r_p == 5)).astype(np.float64) * np.exp(-0.5 * d_mc * d_mc) * r_below_eye * (1.0 - _sm(0.0, 0.025, r_new_basis[:, 1]))
            w_mc = np.clip((w_mc - 0.10) / 0.90, 0.0, 1.0)
            rough_deltas["mouthSmileLeft"][:, 0] += 0.0050 * w_mc
            rough_deltas["mouthSmileLeft"][:, 2] += 0.0070 * w_mc
        r_fl_left2, rough_touched2 = _relax_laugh_mouth_flips(r_me, r_new_basis, r_skin, r_adj, rough_deltas, max_iters=60)
        print(f"Rough laugh mouth flip relaxation: pass1_rem={r_fl_left} (touched={int(rough_touched.sum())}), pass2_rem={r_fl_left2} (touched={int(rough_touched2.sum())})")

        if hair_locked_verts > 0:
            r_hair = np.zeros(rn, dtype=np.float64)
            for i in range(rn):
                if r_skin[i]:
                    _, idx_f, _ = kd_film_skin.find(Vector(r_basis[i]))
                    r_hair[i] = w_hair_lock[idx_f]
            for sk_name in list(rough_deltas.keys()):
                rough_deltas[sk_name] *= (1.0 - r_hair)[:, None]

        for sk in r_me.shape_keys.key_blocks[1:]:
            sk.data.foreach_set("co", (r_new_basis + rough_deltas[sk.name]).astype(np.float32).ravel())

        if baked_color_path is not None and os.path.isfile(baked_color_path):
            img = bpy.data.images.load(baked_color_path, check_existing=False)
            img.colorspace_settings.name = "sRGB"
            img.pack()
            norm_img_r = None
            if baked_normal_path is not None and os.path.isfile(baked_normal_path):
                norm_img_r = bpy.data.images.load(baked_normal_path, check_existing=False)
                norm_img_r.colorspace_settings.name = "Non-Color"
                norm_img_r.pack()
            for mat in r_me.materials:
                if mat and mat.use_nodes:
                    nt_r = mat.node_tree
                    bsdf_r = next((n for n in nt_r.nodes if n.type == "BSDF_PRINCIPLED"), None)
                    for lk in list(bsdf_r.inputs["Base Color"].links):
                        nt_r.links.remove(lk)
                    bc_tex = nt_r.nodes.new("ShaderNodeTexImage")
                    bc_tex.image = img
                    nt_r.links.new(bc_tex.outputs["Color"], bsdf_r.inputs["Base Color"])
                    if "Emission Color" in bsdf_r.inputs:
                        for lk in list(bsdf_r.inputs["Emission Color"].links):
                            nt_r.links.remove(lk)
                    if "Emission Strength" in bsdf_r.inputs:
                        bsdf_r.inputs["Emission Strength"].default_value = 0.0
                    if norm_img_r is not None and bsdf_r is not None:
                        n_tex = nt_r.nodes.new("ShaderNodeTexImage")
                        n_tex.image = norm_img_r
                        n_map = nt_r.nodes.new("ShaderNodeNormalMap")
                        n_map.inputs["Strength"].default_value = 0.85
                        for lk in list(bsdf_r.inputs["Normal"].links):
                            nt_r.links.remove(lk)
                        nt_r.links.new(n_tex.outputs["Color"], n_map.inputs["Color"])
                        nt_r.links.new(n_map.outputs["Normal"], bsdf_r.inputs["Normal"])
        r_me.update()
        rough_pts = rn
        _export_glb(args.rough_out)
    else:
        rough_pts = _build_rough_from_film(src_head, part_arr, args.rough_budget, args.deadband)
        _export_glb(args.rough_out)

    # Sync exact cigar.extras.rideM from film GLB onto rough GLB so rough rideM matches film within 0.000 mm!
    def _sync_cigar_extras(film_glb: str, rough_glb: str):
        def _split_glb(p):
            with open(p, "rb") as f:
                raw = f.read()
            jlen = struct.unpack("<I", raw[12:16])[0]
            js = json.loads(raw[20 : 20 + jlen])
            bchunk = raw[20 + jlen :]
            return js, bchunk
        fj, _ = _split_glb(film_glb)
        rj, rb = _split_glb(rough_glb)
        f_cig = next((n for n in fj.get("nodes", []) if n.get("name") == "cigar"), None)
        r_cig = next((n for n in rj.get("nodes", []) if n.get("name") == "cigar"), None)
        if f_cig and r_cig and "extras" in f_cig:
            r_cig["extras"] = f_cig["extras"]
            jb = json.dumps(rj, separators=(",", ":")).encode("utf-8")
            while len(jb) % 4 != 0:
                jb += b" "
            total_len = 12 + 8 + len(jb) + len(rb)
            out = struct.pack("<III", 0x46546C67, 2, total_len) + struct.pack("<II", len(jb), 0x4E4F534A) + jb + rb
            with open(rough_glb, "wb") as f:
                f.write(out)

    _sync_cigar_extras(args.film_out, args.rough_out)
    rough_bytes = os.path.getsize(args.rough_out)

    # Surface fit statistics on full-projection fat zone
    fat_mask = is_skin & (w_proj > 0.85) & (hit_dist < 0.042)
    fit_p50_mm = float(np.median(hit_dist[fat_mask]) * 1000.0) if fat_mask.any() else -1.0
    fit_p95_mm = float(np.percentile(hit_dist[fat_mask], 95) * 1000.0) if fat_mask.any() else -1.0

    report = {
        "target": args.target,
        "source": args.source,
        "orientation": orient_desc,
        "rotation_deg": rot_deg,
        "cut_kind": cut_kind,
        "neck_cut_z_raw": round(neck_cut_z, 4),
        "neck_cut_z_aligned_m": round(neck_cut_z_aligned, 4),
        "uniform_scale": round(u_scale, 5),
        "translation_m": [round(float(v), 5) for v in trans],
        "target_has_color": tgt_has_color,
        "color_source": color_source,
        "baked_color_path": baked_color_path,
        "baked_normal_path": baked_normal_path,
        "hair_locked_verts": hair_locked_verts,
        "surface_eval_verts": int(len(eval_idx)),
        "surface_mean_mm": round(surface_mean_mm, 2),
        "surface_p95_mm": round(surface_p95_mm, 2),
        "surface_max_mm": round(surface_max_mm, 2),
        "surface_worst_pos_mm": surface_worst_pos_mm,
        "film_out": args.film_out,
        "film_bytes": film_bytes,
        "film_head_verts": film_pts,
        "rough_out": args.rough_out,
        "rough_bytes": rough_bytes,
        "rough_head_verts": rough_pts,
        "fat_zone_disp_p50_mm": round(fit_p50_mm, 2),
        "fat_zone_disp_p95_mm": round(fit_p95_mm, 2),
        "mouth_shift_mm": [round(float(v * 1000.0), 2) for v in m_shift],
        "src_landmarks_source": src_lm_source,
        "tgt_landmarks_source": tgt_lm_source,
        "landmarks_json": lm_out_path,
        "max_landmark_err_mm": round(max_lm_err_mm, 3),
        "all_landmarks_within_2mm": max_lm_err_mm <= 2.0,
        "landmark_table": lm_table,
    }
    print("GEN_TO_GAME_REPORT", json.dumps(report, indent=2))
    if args.report:
        rep_dir = os.path.dirname(os.path.abspath(args.report))
        if rep_dir:
            os.makedirs(rep_dir, exist_ok=True)
        with open(args.report, "w") as f:
            json.dump(report, f, indent=2)


if __name__ == "__main__":
    main()
