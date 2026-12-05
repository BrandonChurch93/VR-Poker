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
    """Compute the 6 canonical landmarks on the template rest skin P (mm, Blender frame)."""
    S = P[skin_i]
    # nose_tip: front-most point near midline below eye level
    nb = S[(np.abs(S[:, 0]) < 15.0) & (S[:, 2] < -10.0) & (S[:, 2] > -58.0)]
    nose_tip = nb[int(np.argmin(nb[:, 1]))]
    # chin: lowest front point near midline (excluding neck collar)
    cb = S[(np.abs(S[:, 0]) < 18.0) & (S[:, 1] < -5.0) & (S[:, 2] > -145.0) & (S[:, 2] < -85.0)]
    chin = cb[int(np.argmin(cb[:, 2]))]
    # ear_L / ear_R: outer-most ear region around eye-to-nose height and back of face
    eb_l = S[(S[:, 0] > 75.0) & (S[:, 1] > 45.0) & (S[:, 1] < 135.0) & (S[:, 2] > -55.0) & (S[:, 2] < 10.0)]
    eb_r = S[(S[:, 0] < -75.0) & (S[:, 1] > 45.0) & (S[:, 1] < 135.0) & (S[:, 2] > -55.0) & (S[:, 2] < 10.0)]
    ear_l = np.median(eb_l, axis=0) if len(eb_l) else np.array([108.0, 90.0, -20.0])
    ear_r = np.median(eb_r, axis=0) if len(eb_r) else np.array([-108.0, 90.0, -20.0])
    return {
        "eye_L": np.asarray(eyeC[0], dtype=np.float64),
        "eye_R": np.asarray(eyeC[1], dtype=np.float64),
        "nose_tip": nose_tip.astype(np.float64),
        "ear_L": ear_l.astype(np.float64),
        "ear_R": ear_r.astype(np.float64),
        "chin": chin.astype(np.float64),
    }


def _auto_detect_landmarks(V_mm, eye_hint, tpl_lm):
    """Auto-detect the 6 landmarks on a Blender-frame target mesh when no JSON is supplied."""
    out = {}
    if "eye_L" in eye_hint and "eye_R" in eye_hint:
        out["eye_L"] = eye_hint["eye_L"]
        out["eye_R"] = eye_hint["eye_R"]
        mid = 0.5 * (out["eye_L"] + out["eye_R"])
        # Shift into template-like coordinates to locate nose_tip, ear_L, ear_R, chin robustly
        Vr = V_mm - mid + 0.5 * (tpl_lm["eye_L"] + tpl_lm["eye_R"])
        nb = Vr[(np.abs(Vr[:, 0]) < 18.0) & (Vr[:, 2] < -10.0) & (Vr[:, 2] > -62.0)]
        nose_r = nb[int(np.argmin(nb[:, 1]))]
        cb = Vr[(np.abs(Vr[:, 0]) < 20.0) & (Vr[:, 1] < -5.0) & (Vr[:, 2] > -145.0) & (Vr[:, 2] < -85.0)]
        chin_r = cb[int(np.argmin(cb[:, 2]))]
        eb_l = Vr[(Vr[:, 0] > 75.0) & (Vr[:, 1] > 45.0) & (Vr[:, 1] < 135.0) & (Vr[:, 2] > -55.0) & (Vr[:, 2] < 10.0)]
        eb_r = Vr[(Vr[:, 0] < -75.0) & (Vr[:, 1] > 45.0) & (Vr[:, 1] < 135.0) & (Vr[:, 2] > -55.0) & (Vr[:, 2] < 10.0)]
        shift = mid - 0.5 * (tpl_lm["eye_L"] + tpl_lm["eye_R"])
        out["nose_tip"] = nose_r + shift
        out["chin"] = chin_r + shift
        out["ear_L"] = (np.median(eb_l, axis=0) if len(eb_l) else tpl_lm["ear_L"]) + shift
        out["ear_R"] = (np.median(eb_r, axis=0) if len(eb_r) else tpl_lm["ear_R"]) + shift
        return out
    raise ValueError("Target mesh has no eyeball_L/eyeball_R; pass --target-landmarks <json> with eye_L, eye_R, nose_tip, ear_L, ear_R, chin.")


def fit_skin_to_target(P, polys, part_k, eyeC, target_mesh_path, landmarks_path=None, smooth_iters=6,
                       r_eye=23.5, mouth_z=-72.0, max_step_mm=34.0):
    """Align target surface to template by marked points, then lay template skin onto it.

    Protects eye openings, lips' line, and mouth interior so eyelids, blink closure,
    lips, teeth, and all 68 morph offsets stay cleanly aligned.
    """
    skin_i = np.where(part_k == "skin")[0]
    V_t, T_t, eye_hint = load_target_mesh(target_mesh_path, smooth_iters=smooth_iters)
    tpl_lm = template_landmarks(P, skin_i, eyeC)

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

    scale, R, t = umeyama_align(src_pts, dst_pts)
    V_al = scale * (V_t @ R.T) + t
    src_al = scale * (src_pts @ R.T) + t
    lm_rms = float(np.sqrt(np.mean(np.sum((src_al - dst_pts) ** 2, axis=1))))

    # Build BVH on aligned target surface (mm)
    bvh = BVHTree.FromPolygons([tuple(v) for v in V_al], [tuple(int(i) for i in f) for f in T_t])

    # Build triangles of template skin for vertex normals & tangential relaxation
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
    vn = _vertex_normals(P, skin_tris)

    # Smooth protection weight w_proj in [0, 1] for each skin vertex
    S = P[skin_i]
    # 1. Eye openings protection: 0 inside R_EYE + 6 mm, ramps to 1 at R_EYE + 17 mm
    d_eye_l = np.linalg.norm(S - eyeC[0], axis=1)
    d_eye_r = np.linalg.norm(S - eyeC[1], axis=1)
    d_eye = np.minimum(d_eye_l, d_eye_r)
    w_eye = _smooth01((d_eye - (r_eye + 6.0)) / 11.0)

    # 2. Lips' line / mouth slit protection: 0 near mouth slit, ramps to 1 outside
    # Ellipsoidal distance around mouth slit centered at (0, -37, mouth_z)
    dx_m = np.maximum(0.0, np.abs(S[:, 0]) - 36.0)
    dz_m = np.maximum(0.0, np.abs(S[:, 2] - mouth_z) - 9.0)
    dy_m = np.maximum(0.0, S[:, 1] - (-20.0))
    d_mouth = np.sqrt(dx_m * dx_m + dz_m * dz_m + dy_m * dy_m)
    w_mouth = _smooth01((d_mouth - 4.0) / 16.0)

    # 3. Bottom neck collar fade (keep clean neck rim below z = -152 mm)
    w_neck = _smooth01((S[:, 2] - (-165.0)) / 18.0)

    # 4. Ear shell protection: keep template's clean ear geometry (0 inside ear box, smooth 15 mm ramp outside)
    dx_e = np.maximum(0.0, 82.0 - np.abs(S[:, 0]))
    dy_e = np.maximum(0.0, np.maximum(52.0 - S[:, 1], S[:, 1] - 132.0))
    dz_e = np.maximum(0.0, np.maximum(-55.0 - S[:, 2], S[:, 2] - 14.0))
    d_ear = np.sqrt(dx_e * dx_e + dy_e * dy_e + dz_e * dz_e)
    w_ear = _smooth01((d_ear - 4.0) / 16.0)

    # 5. Nostril cavity protection: avoid snapping inner nostril roof/rim across concave cavities
    dx_n = np.maximum(0.0, np.abs(S[:, 0]) - 15.0)
    dz_n = np.maximum(0.0, np.abs(S[:, 2] - (-46.0)) - 5.5)
    dy_n = np.maximum(0.0, S[:, 1] - (-34.0))
    d_nostril = np.sqrt(dx_n * dx_n + dz_n * dz_n + dy_n * dy_n)
    w_nostril = 0.15 + 0.85 * _smooth01((d_nostril - 2.0) / 8.0)

    w_proj = w_eye * w_mouth * w_neck * w_ear * w_nostril

    P_new = P.copy()
    moves = np.zeros(len(skin_i), dtype=np.float64)

    for k, vi in enumerate(skin_i):
        w = float(w_proj[k])
        if w <= 1e-4:
            continue
        p = P[vi]
        nrm = vn[vi]
        pv = Vector((float(p[0]), float(p[1]), float(p[2])))
        nv = Vector((float(nrm[0]), float(nrm[1]), float(nrm[2])))
        # Raycast along +normal and -normal, rejecting back-facing interior walls (dot(hit_n, nrm) <= 0.25)
        best_hit = None
        best_dist = max_step_mm + 1.0
        for sgn in (1.0, -1.0):
            loc, hn, _idx, dist = bvh.ray_cast(pv, nv * sgn, max_step_mm)
            if loc is not None and hn is not None and hn.dot(nv) > 0.25 and dist < best_dist:
                best_dist = dist
                best_hit = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
        if best_hit is None:
            loc, hn, _idx, dist = bvh.find_nearest(pv, max_step_mm)
            if loc is not None and (hn is None or hn.dot(nv) > 0.15):
                best_hit = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
        if best_hit is not None:
            delta = best_hit - p
            dn = float(np.linalg.norm(delta))
            if dn > max_step_mm:
                delta = delta * (max_step_mm / dn)
            P_new[vi] = p + w * delta
            moves[k] = float(np.linalg.norm(P_new[vi] - p))

    # 2 passes of light tangential Laplacian smoothing on projected skin + re-snap to target
    # so template quads glide smoothly over target without kinks at transition boundaries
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
        S_cur = S_cur + (0.35 * w_proj)[:, None] * (avg - S_cur)
    P_new[skin_i] = S_cur

    stats = {
        "source": os.path.basename(target_mesh_path),
        "targetVerts": int(len(V_al)),
        "targetTris": int(len(T_t)),
        "smoothIters": int(smooth_iters),
        "landmarksUsed": used_keys,
        "alignScale": round(scale, 5),
        "landmarkRmsMm": round(lm_rms, 2),
        "meanMoveMm": round(float(moves.mean()), 2),
        "p95MoveMm": round(float(np.percentile(moves, 95)), 2),
        "maxMoveMm": round(float(moves.max()), 2),
    }
    return P_new, stats
