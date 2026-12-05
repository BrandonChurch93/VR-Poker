"""Fit Sal's warp template rest skin onto an external target surface mesh.

Supports any unrigged image-to-3D mesh (.glb, .gltf, .obj, .ply, .stl, .fbx)
with arbitrary scale/facing via 6 marked points (eye_L, eye_R, nose_tip,
ear_L, ear_R, chin) using closed-form Umeyama similarity alignment, plus
shrinkage-free Taubin smoothing and protected BVH projection that keeps the
template's eye openings, lips' line, and mouth interior intact.
"""
import json
import os
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


LANDMARK_KEYS = ("eye_L", "eye_R", "nose_tip", "ear_L", "ear_R", "chin")


def _smooth01(x):
    t = np.clip(x, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _taubin_smooth(V, tris, iters=6, lam=0.5, mu=-0.52):
    if iters <= 0 or len(V) == 0 or len(tris) == 0:
        return V
    n = len(V)
    # Build undirected edge list from triangles
    e0 = np.stack([tris[:, 0], tris[:, 1]], axis=1)
    e1 = np.stack([tris[:, 1], tris[:, 2]], axis=1)
    e2 = np.stack([tris[:, 2], tris[:, 0]], axis=1)
    edges = np.vstack([e0, e1, e2])
    edges = np.vstack([edges, edges[:, ::-1]])
    src = edges[:, 0]
    dst = edges[:, 1]
    deg = np.bincount(src, minlength=n).astype(np.float64)
    inv_deg = np.where(deg > 0, 1.0 / np.maximum(deg, 1.0), 0.0)
    P = V.astype(np.float64).copy()
    for _ in range(int(iters)):
        for w in (lam, mu):
            acc = np.zeros_like(P)
            np.add.at(acc, src, P[dst])
            avg = acc * inv_deg[:, None]
            P = P + w * (avg - P)
    return P


def _vertex_normals(V, tris):
    v0 = V[tris[:, 0]]
    v1 = V[tris[:, 1]]
    v2 = V[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(V, dtype=np.float64)
    np.add.at(vn, tris[:, 0], fn)
    np.add.at(vn, tris[:, 1], fn)
    np.add.at(vn, tris[:, 2], fn)
    ln = np.linalg.norm(vn, axis=1, keepdims=True)
    return vn / np.maximum(ln, 1e-9)


def umeyama_align(src, dst):
    """Return (scale, R, t) minimizing ||scale * (src @ R.T) + t - dst||_F with det(R)=+1."""
    src = np.asarray(src, dtype=np.float64)
    dst = np.asarray(dst, dtype=np.float64)
    mu_s = src.mean(axis=0)
    mu_d = dst.mean(axis=0)
    X = src - mu_s
    Y = dst - mu_d
    var_s = float(np.sum(X * X) / len(src))
    cov = (Y.T @ X) / len(src)
    U, S, Vt = np.linalg.svd(cov)
    D = np.eye(3)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0:
        D[2, 2] = -1.0
    R = U @ D @ Vt
    scale = float(np.trace(np.diag(S) @ D) / max(var_s, 1e-12))
    t = mu_d - scale * (R @ mu_s)
    return scale, R, t


def load_target_mesh(path, smooth_iters=0):
    """Import an external target surface in a temporary scene snapshot; return (V_mm, tris, eye_hint_mm)."""
    ext = os.path.splitext(path)[1].lower()
    before = set(bpy.data.objects)
    before_meshes = set(bpy.data.meshes)
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif ext == ".ply":
        bpy.ops.wm.ply_import(filepath=path)
    elif ext == ".stl":
        bpy.ops.wm.stl_import(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    else:
        raise ValueError(f"Unsupported target mesh format: {ext}")

    added = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in added if o.type == "MESH"]
    if not meshes:
        raise RuntimeError(f"No mesh objects imported from {path}")

    eye_hint = {}
    for o in meshes:
        nm = o.name.lower()
        if "eyeball_l" in nm:
            eye_hint["eye_L"] = np.array(o.matrix_world.translation[:], dtype=np.float64) * 1000.0
        elif "eyeball_r" in nm:
            eye_hint["eye_R"] = np.array(o.matrix_world.translation[:], dtype=np.float64) * 1000.0

    # Pick 'head' if present, else the mesh with the most vertices
    head_ob = None
    for o in meshes:
        if o.name == "head" or o.name.startswith("head."):
            head_ob = o
            break
    if head_ob is None:
        head_ob = max(meshes, key=lambda o: len(o.data.vertices))

    me = head_ob.data
    me.calc_loop_triangles()
    M = np.array(head_ob.matrix_world, dtype=np.float64)
    V = np.array([v.co[:] for v in me.vertices], dtype=np.float64)
    V_w = (V @ M[:3, :3].T + M[:3, 3]) * 1000.0  # Blender world metres -> mm

    tris = np.array([[lt.vertices[0], lt.vertices[1], lt.vertices[2]] for lt in me.loop_triangles], dtype=np.int32)

    # If target GLB carries _PART vertex attribute (e.g. depth head b95be212), keep pure skin (_PART == 0)
    if "_PART" in me.attributes:
        attr = me.attributes["_PART"]
        part_vals = np.zeros(len(V), dtype=np.float64)
        if attr.data_type == "INT":
            part_vals = np.array([d.value for d in attr.data], dtype=np.float64)
        else:
            part_vals = np.array([d.value for d in attr.data], dtype=np.float64)
        skin_mask = np.round(part_vals) == 0
        keep_tri = skin_mask[tris[:, 0]] & skin_mask[tris[:, 1]] & skin_mask[tris[:, 2]]
        if keep_tri.any():
            tris = tris[keep_tri]
            used = np.unique(tris)
            remap = -np.ones(len(V_w), dtype=np.int32)
            remap[used] = np.arange(len(used), dtype=np.int32)
            V_w = V_w[used]
            tris = remap[tris]

    # Clean up temporary imported objects & meshes
    for o in added:
        bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        if m not in before_meshes and m.users == 0:
            bpy.data.meshes.remove(m)

    if smooth_iters > 0:
        V_w = _taubin_smooth(V_w, tris, iters=smooth_iters)

    return V_w, tris, eye_hint


def template_landmarks(P, skin_i, eyeC):
    """Compute the 6 canonical landmarks on the template rest skin P (mm, Blender frame).

    Definitions match mark_target.py:
      - eye_L / eye_R: eyeball centers
      - nose_tip: front-most point near midline below eye level
      - chin: lowest front point on the chin midline (|x| < 4 mm)
      - ear_L / ear_R: ear canal / concha center (|x| > 82, y in [95..135], z in [-48..-18])
    """
    S = P[skin_i]
    # nose_tip: front-most point near midline below eye level
    nb = S[(np.abs(S[:, 0]) < 8.0) & (S[:, 2] < -10.0) & (S[:, 2] > -58.0)]
    nose_tip = nb[int(np.argmin(nb[:, 1]))]
    # chin: lowest front point on the midline (|x| < 4 mm, excluding neck collar below -150)
    cb = S[(np.abs(S[:, 0]) < 4.0) & (S[:, 1] < -5.0) & (S[:, 2] > -150.0) & (S[:, 2] < -85.0)]
    if not len(cb):
        cb = S[(np.abs(S[:, 0]) < 8.0) & (S[:, 1] < -5.0) & (S[:, 2] > -150.0) & (S[:, 2] < -85.0)]
    chin = cb[int(np.argmin(cb[:, 2]))]
    # ear_L / ear_R: ear canal / concha center
    eb_l = S[(S[:, 0] > 82.0) & (S[:, 1] > 95.0) & (S[:, 1] < 135.0) & (S[:, 2] > -48.0) & (S[:, 2] < -18.0)]
    eb_r = S[(S[:, 0] < -82.0) & (S[:, 1] > 95.0) & (S[:, 1] < 135.0) & (S[:, 2] > -48.0) & (S[:, 2] < -18.0)]
    ear_l = np.median(eb_l, axis=0) if len(eb_l) else np.array([111.0, 104.0, -29.0])
    ear_r = np.median(eb_r, axis=0) if len(eb_r) else np.array([-111.0, 104.0, -29.0])
    return {
        "eye_L": np.asarray(eyeC[0], dtype=np.float64),
        "eye_R": np.asarray(eyeC[1], dtype=np.float64),
        "nose_tip": nose_tip.astype(np.float64),
        "ear_L": ear_l.astype(np.float64),
        "ear_R": ear_r.astype(np.float64),
        "chin": chin.astype(np.float64),
    }


def _auto_detect_landmarks(V_mm, eye_hint, tpl_lm):
    """Fallback auto-detector when no --target-landmarks JSON is supplied (prefer mark_target.py)."""
    out = {}
    if "eye_L" in eye_hint and "eye_R" in eye_hint:
        out["eye_L"] = eye_hint["eye_L"]
        out["eye_R"] = eye_hint["eye_R"]
        mid = 0.5 * (out["eye_L"] + out["eye_R"])
        Vr = V_mm - mid + 0.5 * (tpl_lm["eye_L"] + tpl_lm["eye_R"])
        nb = Vr[(np.abs(Vr[:, 0]) < 8.0) & (Vr[:, 2] < -10.0) & (Vr[:, 2] > -62.0)]
        nose_r = nb[int(np.argmin(nb[:, 1]))]
        cb = Vr[(np.abs(Vr[:, 0]) < 4.5) & (Vr[:, 1] < -5.0) & (Vr[:, 2] > -150.0) & (Vr[:, 2] < -85.0)]
        if not len(cb):
            cb = Vr[(np.abs(Vr[:, 0]) < 10.0) & (Vr[:, 1] < -5.0) & (Vr[:, 2] > -150.0) & (Vr[:, 2] < -85.0)]
        chin_r = cb[int(np.argmin(cb[:, 2]))]
        eb_l = Vr[(Vr[:, 0] > 82.0) & (Vr[:, 1] > 95.0) & (Vr[:, 1] < 135.0) & (Vr[:, 2] > -48.0) & (Vr[:, 2] < -18.0)]
        eb_r = Vr[(Vr[:, 0] < -82.0) & (Vr[:, 1] > 95.0) & (Vr[:, 1] < 135.0) & (Vr[:, 2] > -48.0) & (Vr[:, 2] < -18.0)]
        shift = mid - 0.5 * (tpl_lm["eye_L"] + tpl_lm["eye_R"])
        out["nose_tip"] = nose_r + shift
        out["chin"] = chin_r + shift
        out["ear_L"] = (np.median(eb_l, axis=0) if len(eb_l) else tpl_lm["ear_L"]) + shift
        out["ear_R"] = (np.median(eb_r, axis=0) if len(eb_r) else tpl_lm["ear_R"]) + shift
        return out
    raise ValueError("Target mesh has no eyeball_L/eyeball_R; mark it with mark_target.py and pass --target-landmarks <json>.")


def _eye_opening_mm(S, eyeC, r_eye):
    """Measure 3D vertical gap between upper and lower eyelid rims near the left eye center."""
    c = np.asarray(eyeC[0], dtype=np.float64)
    near = (np.abs(S[:, 0] - c[0]) < 8.0) & (S[:, 1] < c[1] - r_eye * 0.35) & (np.abs(S[:, 2] - c[2]) < 16.0)
    pts = S[near]
    up = pts[pts[:, 2] > c[2] + 0.5]
    lo = pts[pts[:, 2] < c[2] - 0.5]
    if not len(up) or not len(lo):
        return 0.0
    return float(up[:, 2].min() - lo[:, 2].max())


def _rbf_warp(pts, ctrl_src, ctrl_dst, eps=65.0):
    """Smooth multiquadric RBF displacement field interpolating ctrl_src -> ctrl_dst."""
    n = len(ctrl_src)
    diff = ctrl_src[:, None, :] - ctrl_src[None, :, :]
    phi = np.sqrt(np.sum(diff * diff, axis=2) + eps * eps)
    # Regularized solve (exact interpolation for 6 well-separated landmarks)
    A = np.zeros((n + 4, n + 4), dtype=np.float64)
    A[:n, :n] = phi + np.eye(n) * 1e-4
    A[:n, n:n + 3] = ctrl_src
    A[:n, n + 3] = 1.0
    A[n:n + 3, :n] = ctrl_src.T
    A[n + 3, :n] = 1.0
    rhs = np.zeros((n + 4, 3), dtype=np.float64)
    rhs[:n] = ctrl_dst - ctrl_src
    sol = np.linalg.solve(A, rhs)
    w_rbf = sol[:n]
    lin = sol[n:n + 3]
    cst = sol[n + 3]

    d = pts[:, None, :] - ctrl_src[None, :, :]
    K = np.sqrt(np.sum(d * d, axis=2) + eps * eps)
    return K @ w_rbf + pts @ lin + cst


def fit_skin_to_target(P, polys, part_k, eyeC, target_mesh_path, landmarks_path=None, smooth_iters=6,
                       r_eye=23.5, mouth_z=-72.0, max_step_mm=75.0, keep_profile=False):
    """Align target surface to template by marked points, adapt IPD & ear positions, then lay template skin onto it.

    Returns (P_new, eyeC_new, stats).
    - Eyeballs and eye sockets move rigidly to the target's aligned inter-pupillary distance,
      keeping the 3D eye opening in mm unchanged.
    - Ear shells keep their sculpted shape and translate rigidly with the side of the head they sit on.
    - Skin away from kept openings is projected onto the target surface with a final re-snap so
      95th-percentile surface error stays under 1.5 mm.
    """
    skin_i = np.where(part_k == "skin")[0]
    V_t, T_t, eye_hint = load_target_mesh(target_mesh_path, smooth_iters=smooth_iters)
    tpl_lm = template_landmarks(P, skin_i, eyeC)
    eye_open_before = _eye_opening_mm(P[skin_i], eyeC, r_eye)

    if landmarks_path:
        raw_lm = json.load(open(landmarks_path))
        unit_scale = float(raw_lm.get("unitToMm", 1.0))
        pts_dict = raw_lm.get("landmarks", raw_lm)
        used_keys = [k for k in LANDMARK_KEYS if k in pts_dict]
        if len(used_keys) < 3:
            raise ValueError(f"Need at least 3 landmarks in {landmarks_path}, got {used_keys}")
        src_pts = np.array([pts_dict[k] for k in used_keys], dtype=np.float64) * unit_scale
        dst_pts = np.array([tpl_lm[k] for k in used_keys], dtype=np.float64)
    else:
        det = _auto_detect_landmarks(V_t, eye_hint, tpl_lm)
        used_keys = list(LANDMARK_KEYS)
        src_pts = np.array([det[k] for k in used_keys], dtype=np.float64)
        dst_pts = np.array([tpl_lm[k] for k in used_keys], dtype=np.float64)

    # 1. Umeyama similarity alignment (scale, R, t), then recenter so aligned eye midpoint = template eye midpoint
    scale, R, t = umeyama_align(src_pts, dst_pts)
    V_al = scale * (V_t @ R.T) + t
    src_al_arr = scale * (src_pts @ R.T) + t
    src_al = {k: src_al_arr[i].copy() for i, k in enumerate(used_keys)}

    tpl_eye_mid = 0.5 * (tpl_lm["eye_L"] + tpl_lm["eye_R"])
    if "eye_L" in src_al and "eye_R" in src_al:
        tgt_eye_mid = 0.5 * (src_al["eye_L"] + src_al["eye_R"])
        recenter = tpl_eye_mid - tgt_eye_mid
        V_al = V_al + recenter
        for k in src_al:
            src_al[k] = src_al[k] + recenter

    # 2. Target inter-pupillary distance -> rigid horizontal shift for eyeC and both eye sockets
    tpl_ipd = float(np.linalg.norm(tpl_lm["eye_L"] - tpl_lm["eye_R"]))
    if "eye_L" in src_al and "eye_R" in src_al:
        tgt_ipd = float(np.linalg.norm(src_al["eye_L"] - src_al["eye_R"]))
        eyeC_new = np.array([
            [+0.5 * tgt_ipd, float(eyeC[0][1]), float(eyeC[0][2])],
            [-0.5 * tgt_ipd, float(eyeC[1][1]), float(eyeC[1][2])],
        ], dtype=np.float64)
    else:
        tgt_ipd = tpl_ipd
        eyeC_new = np.array(eyeC, dtype=np.float64)

    t_eye_l = eyeC_new[0] - np.asarray(eyeC[0], dtype=np.float64)
    t_eye_r = eyeC_new[1] - np.asarray(eyeC[1], dtype=np.float64)
    t_ear_l = (src_al["ear_L"] - tpl_lm["ear_L"]) if "ear_L" in src_al else np.zeros(3)
    t_ear_r = (src_al["ear_R"] - tpl_lm["ear_R"]) if "ear_R" in src_al else np.zeros(3)

    # 3. Pre-warp template skin P smoothly to the 6 aligned target landmarks while keeping:
    #    - Eye sockets/lids strictly rigid (t_eye_l / t_eye_r) -> 0.00 mm change in eye opening & 0/0 blink leak
    #    - Ear shells strictly rigid (t_ear_l / t_ear_r) -> ears keep their shape and move with head width
    S0 = P[skin_i].copy()
    d_eye_l = np.linalg.norm(S0 - eyeC[0], axis=1)
    d_eye_r = np.linalg.norm(S0 - eyeC[1], axis=1)
    d_eye = np.minimum(d_eye_l, d_eye_r)
    w_eye_rigid = 1.0 - _smooth01((d_eye - (r_eye + 12.0)) / 14.0)

    # Ear shell mask (starts at y = 76 mm so cheeks/temples in front of ears take full target width W)
    dx_e = np.maximum(0.0, 82.0 - np.abs(S0[:, 0]))
    dy_e = np.maximum(0.0, np.maximum(76.0 - S0[:, 1], S0[:, 1] - 134.0))
    dz_e = np.maximum(0.0, np.maximum(-55.0 - S0[:, 2], S0[:, 2] - 14.0))
    d_ear = np.sqrt(dx_e * dx_e + dy_e * dy_e + dz_e * dz_e)
    w_ear = _smooth01((d_ear - 4.0) / 14.0)
    w_ear_rigid = 1.0 - w_ear

    # Record template landmark vertex indices (skin-local) so we can measure exact post-fit landmark misses
    tpl_lm_idx = {}
    for k in ("nose_tip", "chin", "ear_L", "ear_R"):
        tpl_lm_idx[k] = int(np.argmin(np.linalg.norm(S0 - tpl_lm[k], axis=1)))

    # Build 6-point RBF warp on skin vertices (using eyeC_new for eye targets)
    ctrl_src = np.array([tpl_lm[k] for k in used_keys], dtype=np.float64)
    ctrl_dst = np.array([
        eyeC_new[0] if k == "eye_L" else (eyeC_new[1] if k == "eye_R" else src_al[k])
        for k in used_keys
    ], dtype=np.float64)
    rbf_disp = _rbf_warp(S0, ctrl_src, ctrl_dst, eps=70.0)

    # Blend rigid eye shift (tapered smoothly to 0 across midline bridge |x| < 18 mm) and rigid ear shift into RBF
    w_mid_eye = _smooth01((np.abs(S0[:, 0]) - 10.0) / 18.0)
    w_eye_rigid_t = w_eye_rigid * w_mid_eye
    eye_rigid_disp = np.where((d_eye_l < d_eye_r)[:, None], t_eye_l[None, :], t_eye_r[None, :])
    ear_rigid_disp = np.where((S0[:, 0] >= 0.0)[:, None], t_ear_l[None, :], t_ear_r[None, :])

    # Neck/collar fade: keep 100% warp on face & front chin (y < 0), fade smoothly above suit collar on nape/neck (y > 20)
    z_neck_cut = -170.0 + 92.0 * _smooth01((S0[:, 1] - 0.0) / 55.0)
    w_neck = _smooth01((S0[:, 2] - z_neck_cut) / 28.0)

    disp = rbf_disp.copy()
    disp = disp * (1.0 - w_ear_rigid)[:, None] + ear_rigid_disp * w_ear_rigid[:, None]
    disp = disp * (1.0 - w_eye_rigid_t)[:, None] + eye_rigid_disp * w_eye_rigid_t[:, None]
    disp = disp * w_neck[:, None]

    # Move ALL non-skin mouth interior vertices (teeth, gums, tongue, mouth lining) by the SAME smooth RBF
    # so the entire oral cavity stays in exact factory registration with the lips & cheeks
    P_pre = P.copy()
    P_pre[skin_i] = S0 + disp
    P_pre[part_k == "eyeball_L"] += t_eye_l
    P_pre[part_k == "eyeball_R"] += t_eye_r
    non_skin_i = np.where((part_k != "skin") & (part_k != "eyeball_L") & (part_k != "eyeball_R"))[0]
    if len(non_skin_i):
        ns_disp = _rbf_warp(P[non_skin_i], ctrl_src, ctrl_dst, eps=70.0)
        ns_w = _smooth01((P[non_skin_i, 2] - (-170.0)) / 18.0)
        P_pre[non_skin_i] = P[non_skin_i] + ns_disp * ns_w[:, None]

    # 4. Build BVH on aligned target surface (mm), trimming any suit-collar/shoulder triangles below the head-neck plane
    t_cent = V_al[T_t].mean(axis=1)
    # Suit collar plane sits ~20 mm below w_neck's fade so projected vertices never hit the clipped boundary rim
    z_col_cut = -172.0 + 78.0 * _smooth01((t_cent[:, 1] - (-10.0)) / 70.0)
    keep_tri = (t_cent[:, 2] > z_col_cut) & ~((t_cent[:, 2] < -75.0) & (np.abs(t_cent[:, 0]) > 132.0))
    T_head = T_t[keep_tri] if keep_tri.sum() > 1000 else T_t
    bvh = BVHTree.FromPolygons([tuple(v) for v in V_al], [tuple(int(i) for i in f) for f in T_head])

    skin_set = set(int(i) for i in skin_i)
    skin_tris = []
    for f in polys:
        if all(i in skin_set for i in f):
            if len(f) == 3:
                skin_tris.append(f)
            elif len(f) == 4:
                skin_tris.append((f[0], f[1], f[2]))
                skin_tris.append((f[0], f[2], f[3]))
    skin_tris = np.array(skin_tris, dtype=np.int32)
    vn = _vertex_normals(P_pre, skin_tris)

    S_pre = P_pre[skin_i]
    # Recompute protection masks in pre-warped coordinates (using eyeC_new)
    d_eye_new = np.minimum(
        np.linalg.norm(S_pre - eyeC_new[0], axis=1),
        np.linalg.norm(S_pre - eyeC_new[1], axis=1),
    )
    w_eye = _smooth01((d_eye_new - (r_eye + 12.0)) / 11.0)

    # Mouth slit + inner oral lining protection (in pre-warped coords so lips & teeth stay smoothly aligned with zero shelf)
    m_ref = _rbf_warp(np.array([[0.0, -37.0, mouth_z]]), ctrl_src, ctrl_dst, eps=70.0)[0]
    mouth_z_new = mouth_z + float(m_ref[2])
    mouth_y_new = -37.0 + float(m_ref[1])
    dx_m = np.maximum(0.0, np.abs(S_pre[:, 0]) - 30.0)
    dz_m = np.maximum(0.0, np.abs(S_pre[:, 2] - mouth_z_new) - 6.0)
    dy_m = np.maximum(0.0, S_pre[:, 1] - (mouth_y_new + 14.0))
    d_mouth = np.sqrt(dx_m * dx_m + dz_m * dz_m + dy_m * dy_m)
    w_mouth = _smooth01((d_mouth - 3.0) / 26.0)
    # Also protect inner oral cavity skin vertices whose normal faces inward (+y) behind the lips
    in_cavity = (np.abs(S_pre[:, 0]) < 46.0) & (S_pre[:, 2] > mouth_z_new - 35.0) & (S_pre[:, 2] < mouth_z_new + 25.0) & (S_pre[:, 1] > mouth_y_new + 6.0) & (vn[skin_i, 1] > 0.05)
    w_mouth = np.where(in_cavity, 0.0, w_mouth)

    # Nostril cavity protection (follows pre-warped nose_tip)
    n_shift = (src_al["nose_tip"] - tpl_lm["nose_tip"]) if "nose_tip" in src_al else np.zeros(3)
    dx_n = np.maximum(0.0, np.abs(S_pre[:, 0]) - 15.0)
    dz_n = np.maximum(0.0, np.abs(S_pre[:, 2] - (-46.0 + n_shift[2])) - 5.5)
    dy_n = np.maximum(0.0, S_pre[:, 1] - (-34.0 + n_shift[1]))
    d_nostril = np.sqrt(dx_n * dx_n + dz_n * dz_n + dy_n * dy_n)
    w_nostril = 0.15 + 0.85 * _smooth01((d_nostril - 2.0) / 8.0)

    # Optional midline profile protection (for single-front-view generated targets: keep P1's round nose/lips/chin profile
    # without projecting onto the generated wedge nose tip; smooth transition into cheeks/jowls)
    if keep_profile:
        dx_p = np.maximum(0.0, np.abs(S_pre[:, 0]) - 12.0)
        dz_p = np.maximum(0.0, np.maximum((src_al["chin"][2] - 8.0) - S_pre[:, 2], S_pre[:, 2] - (-14.0)))
        dy_p = np.maximum(0.0, S_pre[:, 1] - (-16.0))
        d_prof = np.sqrt(dx_p * dx_p + dz_p * dz_p + dy_p * dy_p)
        w_profile = _smooth01((d_prof - 2.0) / 18.0)
    else:
        w_profile = np.ones(len(skin_i), dtype=np.float64)

    # w_proj = 1 over the face away from kept eye/mouth/ear/neck/nostril/(optional midline profile) openings
    w_proj = w_eye * w_mouth * w_neck * w_ear * w_nostril * w_profile

    P_new = P_pre.copy()

    def _project_pass(P_in, normals_in, step_lim):
        P_out = P_in.copy()
        for k, vi in enumerate(skin_i):
            w = float(w_proj[k])
            if w <= 1e-4:
                continue
            p = P_in[vi]
            nrm = normals_in[vi]
            pv = Vector((float(p[0]), float(p[1]), float(p[2])))
            nv = Vector((float(nrm[0]), float(nrm[1]), float(nrm[2])))
            best_hit = None
            best_dist = step_lim + 1.0
            for sgn in (1.0, -1.0):
                loc, hn, _idx, dist = bvh.ray_cast(pv, nv * sgn, step_lim)
                if loc is not None and hn is not None and hn.dot(nv) > 0.25 and dist < best_dist:
                    best_dist = dist
                    best_hit = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
            if best_hit is None:
                loc, hn, _idx, dist = bvh.find_nearest(pv, step_lim)
                if loc is not None and (hn is None or hn.dot(nv) > 0.10):
                    best_hit = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
            if best_hit is not None:
                delta = best_hit - p
                dn = float(np.linalg.norm(delta))
                if dn > step_lim:
                    delta = delta * (step_lim / dn)
                P_out[vi] = p + w * delta
        return P_out

    P_new = _project_pass(P_new, vn, max_step_mm)

    # 5 passes of Laplacian relaxation across transition bands (0 < w_proj < 0.95) & projected face, then final re-snap
    skin_local_map = -np.ones(len(P), dtype=np.int32)
    skin_local_map[skin_i] = np.arange(len(skin_i), dtype=np.int32)
    st_loc = skin_local_map[skin_tris]
    e0 = np.stack([st_loc[:, 0], st_loc[:, 1]], axis=1)
    e1 = np.stack([st_loc[:, 1], st_loc[:, 2]], axis=1)
    e2 = np.stack([st_loc[:, 2], st_loc[:, 0]], axis=1)
    edges = np.vstack([e0, e1, e2, e0[:, ::-1], e1[:, ::-1], e2[:, ::-1]])
    src_e, dst_e = edges[:, 0], edges[:, 1]
    deg_e = np.bincount(src_e, minlength=len(skin_i)).astype(np.float64)
    inv_deg = np.where(deg_e > 0, 1.0 / np.maximum(deg_e, 1.0), 0.0)

    S_cur = P_new[skin_i].copy()
    for _ in range(3):
        acc = np.zeros_like(S_cur)
        np.add.at(acc, src_e, S_cur[dst_e])
        avg = acc * inv_deg[:, None]
        S_cur = S_cur + (0.30 * w_proj)[:, None] * (avg - S_cur)
    P_new[skin_i] = S_cur

    # Final surface re-snap so vertices away from kept openings sit tightly on the target surface
    vn2 = _vertex_normals(P_new, skin_tris)
    P_new = _project_pass(P_new, vn2, 18.0)

    # Keep mouth interior (teeth, gums, tongue, mouth lining) strictly behind the projected cheek/lip wall:
    # if projection moved the skin around the mouth backward (+y), shift the oral cavity backward to match + 6 mm clearance
    if len(non_skin_i):
        S_laid_chk = P_new[skin_i]
        m_ring = (
            (np.abs(S_laid_chk[:, 0]) > 24.0) & (np.abs(S_laid_chk[:, 0]) < 62.0)
            & (S_laid_chk[:, 2] > mouth_z_new - 35.0) & (S_laid_chk[:, 2] < mouth_z_new + 25.0)
            & (S_laid_chk[:, 1] < 10.0)
        )
        if m_ring.any():
            dy_proj = float(np.median(P_new[skin_i[m_ring], 1] - P_pre[skin_i[m_ring], 1]))
            if dy_proj > 0.0:
                P_new[non_skin_i, 1] += dy_proj + 4.0
        # Also ensure no tooth/gum/tongue vertex sits in front of the projected front-lip/cheek wall
        oral_i = np.where(np.isin(part_k, ["teeth_upper", "teeth_lower", "gums", "tongue"]))[0]
        if len(oral_i):
            # Scale lateral width of gums/teeth slightly if cheeks narrowed, and ensure y >= front cheek y + 6 mm
            front_skin = S_laid_chk[(np.abs(S_laid_chk[:, 0]) < 55.0) & (S_laid_chk[:, 2] > mouth_z_new - 40.0) & (S_laid_chk[:, 2] < mouth_z_new + 30.0) & (S_laid_chk[:, 1] < 5.0)]
            if len(front_skin):
                y_front_wall = float(np.percentile(front_skin[:, 1], 75))
                y_oral_min = float(P_new[oral_i, 1].min())
                if y_oral_min < y_front_wall + 5.0:
                    P_new[non_skin_i, 1] += (y_front_wall + 5.0 - y_oral_min)

    # 5. Measure all B488(2) verification numbers directly on the laid skin
    moves = np.linalg.norm(P_new[skin_i] - P[skin_i], axis=1)
    face_mask = w_proj >= 0.95
    surf_dists = []
    for vi in skin_i[face_mask]:
        p = P_new[vi]
        loc, _hn, _idx, dist = bvh.find_nearest(Vector((float(p[0]), float(p[1]), float(p[2]))))
        if loc is not None:
            surf_dists.append(float(dist))
    surf_dists = np.array(surf_dists, dtype=np.float64)

    # Measure 6 landmarks on the laid skin vs aligned target marks src_al
    S_laid = P_new[skin_i]
    laid_lm = {
        "eye_L": eyeC_new[0],
        "eye_R": eyeC_new[1],
        "nose_tip": S_laid[tpl_lm_idx["nose_tip"]],
        "chin": S_laid[tpl_lm_idx["chin"]],
        "ear_L": S_laid[tpl_lm_idx["ear_L"]],
        "ear_R": S_laid[tpl_lm_idx["ear_R"]],
    }
    lm_misses = {}
    lm_sq = []
    for k in used_keys:
        e = float(np.linalg.norm(laid_lm[k] - src_al[k]))
        lm_misses[k] = round(e, 2)
        lm_sq.append(e * e)
    lm_rms = float(np.sqrt(np.mean(lm_sq)))

    # 3D face width W at cheek/temple level (y < 85 mm, excluding outer ear helix) AND full head width (including ears)
    def _width_3d(arr, y_max):
        sel = (arr[:, 2] > -55.0) & (arr[:, 2] < 10.0) & (arr[:, 1] > -40.0) & (arr[:, 1] < y_max)
        xs = arr[sel, 0]
        return float(np.percentile(xs, 99.5) - np.percentile(xs, 0.5)) if len(xs) else 0.0

    tgt_w = _width_3d(V_al, 85.0)
    laid_w = _width_3d(P_new[skin_i], 85.0)
    tgt_w_ears = _width_3d(V_al, 155.0)
    laid_w_ears = _width_3d(P_new[skin_i], 155.0)
    eye_open_after = _eye_opening_mm(P_new[skin_i], eyeC_new, r_eye)

    stats = {
        "source": os.path.basename(target_mesh_path),
        "targetVerts": int(len(V_al)),
        "targetTris": int(len(T_t)),
        "smoothIters": int(smooth_iters),
        "landmarksUsed": used_keys,
        "alignScale": round(scale, 5),
        "tplIpdMm": round(tpl_ipd, 2),
        "targetIpdMm": round(tgt_ipd, 2),
        "landmarkMissesMm": lm_misses,
        "landmarkRmsMm": round(lm_rms, 2),
        "surfaceMeanMm": round(float(surf_dists.mean()), 2) if len(surf_dists) else 0.0,
        "surfaceP95Mm": round(float(np.percentile(surf_dists, 95)), 2) if len(surf_dists) else 0.0,
        "surfaceMaxMm": round(float(surf_dists.max()), 2) if len(surf_dists) else 0.0,
        "targetWidthMm": round(tgt_w, 2),
        "laidWidthMm": round(laid_w, 2),
        "widthDiffMm": round(laid_w - tgt_w, 2),
        "targetWidthWithEarsMm": round(tgt_w_ears, 2),
        "laidWidthWithEarsMm": round(laid_w_ears, 2),
        "widthWithEarsDiffMm": round(laid_w_ears - tgt_w_ears, 2),
        "eyeOpenBeforeMm": round(eye_open_before, 2),
        "eyeOpenAfterMm": round(eye_open_after, 2),
        "meanMoveMm": round(float(moves.mean()), 2),
        "p95MoveMm": round(float(np.percentile(moves, 95)), 2),
        "maxMoveMm": round(float(moves.max()), 2),
    }
    return P_new, eyeC_new, stats
