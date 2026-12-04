"""Step (C) The Layout & Step (D) Surface helpers for Sal (M158 / Call 249 Try 1).

Lays the ICT-FaceKit template directly onto the verified Step (B) clay volumes
(`sal_volumes_clay.glb`) and Step (A) named landmark table (`sal_table.json`):
  1. Maps ICT-FaceKit landmarks onto `sal_table.json` 3D coordinates via a C2
     polyharmonic spline (r^3 + affine) with rigid eye-socket preservation.
  2. Conforms the template skin surface onto `SalClayHead` via BVHTree closest-point
     projection while keeping the eye sockets, lid edges, eyeballs, mouth opening,
     teeth, gums, and tongue as clean working parts.
  3. Carries all 68 shapes cleanly through the layout warp (including rigid jaw
     swing for jaw shapes and mouth-parts scaling).
  4. Supplies Step (B) exact ear & hair masses (decimated within film/rough budgets)
     and Step (D) sculpted creases + combed hair strand detail.
"""

import json
import math
import os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(HERE, "sal_table.json")
_VOLUMES_CANDIDATES = (
    os.path.join(REPO, "out", "work", "call249_volumes", "sal_volumes_clay.glb"),
    os.path.join(REPO, "pipeline", "look", "bench", "call249_try1", "volumes", "sal_volumes_clay.glb"),
)
VOLUMES_GLB = next((p for p in _VOLUMES_CANDIDATES if os.path.exists(p)), _VOLUMES_CANDIDATES[0])

# Exact constants shared with sal_volumes.py (Step B)
FRONT_W, FRONT_H = 700, 740
FRONT_LENS = 120.0
FRONT_SENSOR = 36.0
SKULL_PERSP_SCALE = 1.132


def _smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _load_table():
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _table_helpers(tbl):
    # M170 Pass 3: Use F1's true eye spacing (188.2 px, centers [253.3, 287.7] & [441.5, 285.3])
    # so mpp_front matches tbl["meta"]["f1_mpp"] (0.0003826 m/px) with 1:1 scale!
    mpp_f1_tbl = float(tbl["meta"]["f1_mpp"])
    mpp_front = float(tbl["meta"]["world_ipd_m"]) / 188.2
    mpp_p1 = 2.0 * mpp_f1_tbl * SKULL_PERSP_SCALE
    front_span_x = FRONT_W * mpp_front
    front_cam_d = front_span_x * (FRONT_LENS / FRONT_SENSOR)

    cam_mid_x = 347.4
    cam_pupil_y = 286.5
    eye_mid_y = 0.004
    cam_x = -(cam_mid_x - FRONT_W * 0.5) * mpp_front
    cam_z = (cam_pupil_y - FRONT_H * 0.5) * mpp_front

    p1s_crown_y = float(tbl["p1_side"]["origin"]["row"])
    p1s_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1s_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    z_crown = (p1s_eye_y - p1s_crown_y) * mpp_p1

    def p1_to_y(px):
        return (p1s_eye_x - float(px)) * mpp_p1

    def p1_to_z(py):
        return z_crown - (float(py) - p1s_crown_y) * mpp_p1

    def f1_to_x(fx, y_world=0.0):
        scale = (front_cam_d + (y_world - eye_mid_y)) / front_cam_d
        return cam_x + (float(fx) - FRONT_W * 0.5) * mpp_front * scale

    def f1_to_z(fy, y_world=0.0):
        scale = (front_cam_d + (y_world - eye_mid_y)) / front_cam_d
        return cam_z + (FRONT_H * 0.5 - float(fy)) * mpp_front * scale

    return dict(
        mpp_f1=mpp_front,
        mpp_f1_tbl=mpp_f1_tbl,
        mpp_p1=mpp_p1,
        front_cam_d=front_cam_d,
        p1_to_y=p1_to_y,
        p1_to_z=p1_to_z,
        f1_to_x=f1_to_x,
        f1_to_z=f1_to_z,
    )


def find_template_landmarks(P0, part, eyes, shapes0):
    """Locate canonical anatomical landmarks on ICT-FaceKit P0 (meters)."""
    skin = part == "skin"
    sk_idx = np.where(skin)[0]
    sk = P0[sk_idx]

    def pick_skin(mask, score_fn):
        idx = sk_idx[mask]
        if len(idx) == 0:
            raise RuntimeError("Empty landmark mask on template")
        v = idx[int(score_fn(P0[idx]))]
        return int(v), P0[v].copy()

    lm_idx = {}
    lm_pos = {}

    # Eyes (ball centers)
    lm_pos["eye_L"] = eyes["L"]["c0"].copy()   # +X (viewer-right)
    lm_pos["eye_R"] = eyes["R"]["c0"].copy()   # -X (viewer-left)

    # Crown (top of skull near midline)
    v, p = pick_skin(np.abs(sk[:, 0]) < 0.012, lambda q: np.argmax(q[:, 2]))
    lm_idx["crown"], lm_pos["crown"] = v, p

    # Back of skull (furthest +Y near midline)
    v, p = pick_skin(np.abs(sk[:, 0]) < 0.012, lambda q: np.argmax(q[:, 1]))
    lm_idx["back_of_skull"], lm_pos["back_of_skull"] = v, p

    # Forehead fullest (most -Y near midline, z in [0.035, 0.068])
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.008) & (sk[:, 2] > 0.035) & (sk[:, 2] < 0.068),
        lambda q: np.argmin(q[:, 1]),
    )
    lm_idx["forehead_fullest"], lm_pos["forehead_fullest"] = v, p

    # Brow center (glabella, most -Y near midline, z in [0.012, 0.028])
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.008) & (sk[:, 2] > 0.012) & (sk[:, 2] < 0.028),
        lambda q: np.argmin(q[:, 1]),
    )
    lm_idx["brow_center"], lm_pos["brow_center"] = v, p

    # Brow arches (left = viewer-left = -X, right = viewer-right = +X)
    for name, sgn in (("brow_left_arch", -1.0), ("brow_right_arch", 1.0)):
        v, p = pick_skin(
            (sk[:, 0] * sgn > 0.030) & (sk[:, 0] * sgn < 0.044)
            & (sk[:, 2] > 0.015) & (sk[:, 2] < 0.030) & (sk[:, 1] < 0.010),
            lambda q: np.argmin(q[:, 1]),
        )
        lm_idx[name], lm_pos[name] = v, p

    # Nose root (nasion, deepest +Y between eyes near midline, z in [-0.006, 0.012])
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.003) & (sk[:, 2] > -0.006) & (sk[:, 2] < 0.012) & (sk[:, 1] < 0.0),
        lambda q: np.argmax(q[:, 1]),
    )
    lm_idx["nose_root"], lm_pos["nose_root"] = v, p

    # Nose tip (most -Y near midline, z in [-0.050, -0.012])
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.006) & (sk[:, 2] > -0.050) & (sk[:, 2] < -0.012),
        lambda q: np.argmin(q[:, 1]),
    )
    lm_idx["nose_tip"], lm_pos["nose_tip"] = v, p
    nt_z = p[2]

    # Nose base (subnasale, near midline just below nose tip)
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.006) & (sk[:, 2] > nt_z - 0.018) & (sk[:, 2] < nt_z - 0.007) & (sk[:, 1] < 0.0),
        lambda q: np.argmin(np.abs(q[:, 2] - (nt_z - 0.012))),
    )
    lm_idx["nose_base"], lm_pos["nose_base"] = v, p

    # Nose wings (left = -X, right = +X)
    for name, sgn in (("nose_wing_left", -1.0), ("nose_wing_right", 1.0)):
        v, p = pick_skin(
            (sk[:, 0] * sgn > 0.012) & (sk[:, 0] * sgn < 0.024)
            & (sk[:, 2] > nt_z - 0.010) & (sk[:, 2] < nt_z + 0.006) & (sk[:, 1] < -0.015),
            lambda q: np.argmax(q[:, 0] * sgn - 0.5 * q[:, 1]),
        )
        lm_idx[name], lm_pos[name] = v, p

    # Mouth corners from mouthSmileRight (-X viewer-left) and mouthSmileLeft (+X viewer-right)
    for name, skey in (("mouth_corner_left", "mouthSmileRight"), ("mouth_corner_right", "mouthSmileLeft")):
        d = shapes0.get(skey)
        if d is not None:
            mag = np.linalg.norm(d * skin[:, None], axis=1)
            v = int(np.argmax(mag))
            lm_idx[name], lm_pos[name] = v, P0[v].copy()

    # M170 Pass 3 (4c): Mouth line center MUST be the true 3D lip-parting seam (where jawOpen
    # splits upper lip from lower lip), NOT an upper-lip vertex 11 mm above the seam!
    # Pinning the true lip seam to F1's mouth_line_center (row 466) eliminates the second dark
    # line under the lower lip (rows 492-503) and puts jawOpen right on F1's lips' line.
    mc_z = 0.5 * (lm_pos["mouth_corner_left"][2] + lm_pos["mouth_corner_right"][2])
    d_jaw = shapes0.get("jawOpen")
    if d_jaw is not None:
        mid_lip_mask = (
            (np.abs(sk[:, 0]) < 0.0045)
            & (sk[:, 2] > mc_z - 0.025)
            & (sk[:, 2] < mc_z + 0.015)
            & (sk[:, 1] < -0.020)
        )
        mid_idx = sk_idx[mid_lip_mask]
        mid_dz = d_jaw[mid_idx, 2]
        # Upper-lip rim: small jawOpen dz (> -0.008 m), pick the LOWEST Z (right on lip parting!)
        up_m = mid_dz > -0.008
        if np.any(up_m):
            up_idx = mid_idx[up_m]
            v = int(up_idx[np.argmin(P0[up_idx, 2])])
            p = P0[v].copy()
        else:
            v, p = pick_skin(mid_lip_mask, lambda q: np.argmin(np.abs(q[:, 2] - mc_z)))
    else:
        v, p = pick_skin(
            (np.abs(sk[:, 0]) < 0.005) & (sk[:, 2] > mc_z - 0.008) & (sk[:, 2] < mc_z + 0.012) & (sk[:, 1] < 0.0),
            lambda q: np.argmin(np.abs(q[:, 2] - (mc_z + 0.003)) + 0.25 * q[:, 1]),
        )
    lm_idx["mouth_line_center"], lm_pos["mouth_line_center"] = v, p

    # Chin center (frontmost -Y on chin below mouth)
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.006) & (sk[:, 2] > -0.120) & (sk[:, 2] < mc_z - 0.015) & (sk[:, 1] < 0.0),
        lambda q: np.argmin(q[:, 1]),
    )
    lm_idx["chin_center"], lm_pos["chin_center"] = v, p

    # Chin bottom / second chin region
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.008) & (sk[:, 2] > -0.135) & (sk[:, 2] < -0.095) & (sk[:, 1] > -0.015) & (sk[:, 1] < 0.035),
        lambda q: np.argmin(q[:, 2]),
    )
    lm_idx["second_chin_fullest"], lm_pos["second_chin_fullest"] = v, p

    # Cheek pads (left = -X, right = +X) at nose-tip height
    for name, sgn in (("cheek_pad_left", -1.0), ("cheek_pad_right", 1.0)):
        v, p = pick_skin(
            (sk[:, 0] * sgn > 0.042) & (sk[:, 2] > nt_z - 0.018) & (sk[:, 2] < nt_z + 0.015) & (sk[:, 1] < 0.025),
            lambda q: np.argmax(q[:, 0] * sgn - 0.4 * q[:, 1]),
        )
        lm_idx[name], lm_pos[name] = v, p

    # Nape roll (back of neck near midline, z < -0.065)
    v, p = pick_skin(
        (np.abs(sk[:, 0]) < 0.012) & (sk[:, 2] < -0.065) & (sk[:, 2] > -0.125),
        lambda q: np.argmax(q[:, 1]),
    )
    lm_idx["nape_roll"], lm_pos["nape_roll"] = v, p

    return lm_idx, lm_pos


def table_targets_world(tbl):
    """Compute exact 3D world targets (m) for each landmark from sal_table.json."""
    h = _table_helpers(tbl)
    p1_to_y, p1_to_z = h["p1_to_y"], h["p1_to_z"]
    f1_to_x, f1_to_z = h["f1_to_x"], h["f1_to_z"]
    f1p = tbl["f1_front"]["points"]
    p1p = tbl["p1_side"]["points"]

    # World eye centres: symmetric at +/- WORLD_IPD/2 on Y=0, Z=0
    half_ipd = 0.5 * float(tbl["meta"]["world_ipd_m"])
    tgt = {}
    tgt["eye_L"] = np.array([+half_ipd, 0.0, 0.0], dtype=np.float64)
    tgt["eye_R"] = np.array([-half_ipd, 0.0, 0.0], dtype=np.float64)

    # Crown: Y from P1 side crown, Z from F1 crown at that Y (agrees with P1 Z_CROWN within 1mm)
    y_crown = p1_to_y(p1p["crown"][0])
    tgt["crown"] = np.array([0.0, y_crown, f1_to_z(f1p["crown"][1], y_crown)], dtype=np.float64)

    # Back of skull: Y, Z from P1 side
    tgt["back_of_skull"] = np.array([0.0, p1_to_y(p1p["back_of_skull"][0]), p1_to_z(p1p["back_of_skull"][1])], dtype=np.float64)

    # Forehead fullest: Y from P1 side forehead_fullest, Z from F1
    y_fh = p1_to_y(p1p["forehead_fullest"][0])
    tgt["forehead_fullest"] = np.array([0.0, y_fh, f1_to_z(f1p["forehead_fullest"][1], y_fh)], dtype=np.float64)

    # Brow center: Y from P1 side brow, Z from F1 brow_center
    y_br = p1_to_y(p1p["brow"][0])
    tgt["brow_center"] = np.array([0.0, y_br, f1_to_z(f1p["brow_center"][1], y_br)], dtype=np.float64)

    # Brow arches: X, Z from F1; Y slightly behind brow center for forehead curvature
    y_ba = y_br + 0.014
    tgt["brow_left_arch"] = np.array([f1_to_x(f1p["brow_left_arch"][0], y_ba), y_ba, f1_to_z(f1p["brow_left_arch"][1], y_ba)], dtype=np.float64)
    tgt["brow_right_arch"] = np.array([f1_to_x(f1p["brow_right_arch"][0], y_ba), y_ba, f1_to_z(f1p["brow_right_arch"][1], y_ba)], dtype=np.float64)

    # Nose root, tip, base (bring nose root 5.0 mm forward so nose_root_behind_brow_px <= 10 px;
    # keep nose_tip, nose_base, and nose_wings aligned directly to F1 table targets!)
    y_nr = p1_to_y(p1p["nose_root"][0]) - 0.0050
    tgt["nose_root"] = np.array([0.0, y_nr, f1_to_z(f1p["nose_root"][1], y_nr)], dtype=np.float64)

    y_nt = p1_to_y(p1p["nose_tip"][0]) - 0.0010
    tgt["nose_tip"] = np.array([0.0, y_nt, f1_to_z(f1p["nose_tip"][1], y_nt)], dtype=np.float64)

    y_nb = p1_to_y(p1p["nose_base"][0])
    tgt["nose_base"] = np.array([0.0, y_nb, f1_to_z(f1p["nose_base"][1], y_nb)], dtype=np.float64)

    # Nose wings (X, Z directly from F1; Y halfway between nose tip and nose base)
    y_nw = 0.45 * y_nt + 0.55 * y_nb
    tgt["nose_wing_left"] = np.array([f1_to_x(f1p["nose_wing_left"][0], y_nw), y_nw, f1_to_z(f1p["nose_wing_left"][1], y_nw)], dtype=np.float64)
    tgt["nose_wing_right"] = np.array([f1_to_x(f1p["nose_wing_right"][0], y_nw), y_nw, f1_to_z(f1p["nose_wing_right"][1], y_nw)], dtype=np.float64)

    # Mouth line center & wider downturned rest corners (viewer-left frowns down matching F1)
    y_mc = p1_to_y(p1p["lip_under_nose"][0])
    z_mc = f1_to_z(f1p["mouth_line_center"][1], y_mc)
    tgt["mouth_line_center"] = np.array([0.0, y_mc, z_mc], dtype=np.float64)

    y_mcor = y_mc + 0.0145
    tgt["mouth_corner_left"] = np.array([-0.0435, y_mcor, z_mc - 0.0080], dtype=np.float64)
    tgt["mouth_corner_right"] = np.array([+0.0405, y_mcor - 0.0005, z_mc - 0.0038], dtype=np.float64)

    # Chin & second chin (broad rounded chin + soft heavy double-chin underside)
    y_ch = p1_to_y(p1p["chin_laugh"][0])
    tgt["chin_center"] = np.array([0.0, y_ch, f1_to_z(f1p["chin_center"][1], y_ch)], dtype=np.float64)

    tgt["second_chin_fullest"] = np.array([0.0, 0.022, f1_to_z(f1p["second_chin_fullest"][1], 0.022)], dtype=np.float64)

    # Nape roll (P1 side)
    tgt["nape_roll"] = np.array([0.0, p1_to_y(p1p["nape_roll_fullest"][0]), p1_to_z(p1p["nape_roll_fullest"][1])], dtype=np.float64)

    return tgt


class PolyharmonicWarp:
    """Strictly positive-definite Inverse Multiquadric RBF (1 / sqrt((r/sigma)^2 + 1)) + affine.

    Guaranteed SPD for all reg > 0 (Micchelli's theorem) — zero oscillation or blowup!
    """

    def __init__(self, src_pts, dst_pts, sigma=0.075, reg=1.5e-3, eye_specs=None):
        self.C = np.asarray(src_pts, dtype=np.float64)
        self.sigma = float(sigma)
        D = np.asarray(dst_pts, dtype=np.float64)
        n = len(self.C)
        diff = self.C[:, None, :] - self.C[None, :, :]
        r2 = (diff ** 2).sum(axis=2)
        K = 1.0 / np.sqrt(r2 / (self.sigma * self.sigma) + 1.0) + reg * np.eye(n)
        P = np.hstack([self.C, np.ones((n, 1))])
        M = np.zeros((n + 4, n + 4), dtype=np.float64)
        M[:n, :n] = K
        M[:n, n:] = P
        M[n:, :n] = P.T
        rhs = np.zeros((n + 4, 3), dtype=np.float64)
        rhs[:n] = D
        sol = np.linalg.solve(M, rhs)
        self.W = sol[:n]       # (n, 3)
        self.A = sol[n:n + 3]  # (3, 3)
        self.b = sol[n + 3]    # (3,)
        self.eye_specs = eye_specs or []

    def raw(self, pts):
        pts = np.asarray(pts, dtype=np.float64)
        out = np.empty_like(pts)
        chunk = 4096
        inv_s2 = 1.0 / (self.sigma * self.sigma)
        for i in range(0, len(pts), chunk):
            q = pts[i:i + chunk]
            r2 = ((q[:, None, :] - self.C[None, :, :]) ** 2).sum(axis=2)
            out[i:i + chunk] = (1.0 / np.sqrt(r2 * inv_s2 + 1.0)) @ self.W + q @ self.A + self.b
        return out

    def warp(self, pts, rest=None):
        q = self.raw(pts)
        ref = pts if rest is None else rest
        for c0, c1, r_in, r_out, scale in self.eye_specs:
            d = np.linalg.norm(ref - c0, axis=1)
            m = 1.0 - _smooth(r_in, r_out, d)
            if (m > 0).any():
                rigid = c1 + (pts - c0) * scale
                q = q + m[:, None] * (rigid - q)
        return q

    def jacobian_diag(self, p, eps=1e-4):
        p = np.asarray(p, dtype=np.float64)
        J = np.zeros(3, dtype=np.float64)
        for ax in range(3):
            dp = np.zeros(3)
            dp[ax] = eps
            J[ax] = (self.raw((p + dp)[None])[0, ax] - self.raw((p - dp)[None])[0, ax]) / (2.0 * eps)
        return J


def _load_glb_mesh(glb_path, obj_names):
    """Load named meshes from a GLB in a temporary Blender scene and return {name: (V, P)}."""
    import bpy

    # Import into current scene cleanly by tracking existing objects
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    added = [o for o in bpy.data.objects if o not in before]
    result = {}
    for o in added:
        if o.type == "MESH" and (obj_names is None or o.name in obj_names):
            me = o.data
            mw = o.matrix_world
            V = np.array([tuple(mw @ v.co) for v in me.vertices], dtype=np.float64)
            P = [tuple(int(i) for i in p.vertices) for p in me.polygons]
            result[o.name] = (V, P)
    # Clean up temporary imported objects/meshes
    for o in added:
        me = o.data if o.type == "MESH" else None
        bpy.data.objects.remove(o, do_unlink=True)
        if me is not None and me.users == 0:
            bpy.data.meshes.remove(me)
    return result


def _laplacian_smooth_field(field, polys, weight, iters=3, lam=0.45):
    """Smooth a (N, 3) displacement field on mesh topology weighted by `weight`."""
    n = len(field)
    edges = set()
    for p in polys:
        m = len(p)
        for k in range(m):
            a, b = p[k], p[(k + 1) % m]
            if a != b:
                edges.add((a, b))
                edges.add((b, a))
    if not edges:
        return field
    ea = np.fromiter((e[0] for e in edges), dtype=np.int64, count=len(edges))
    eb = np.fromiter((e[1] for e in edges), dtype=np.int64, count=len(edges))
    deg = np.bincount(ea, minlength=n).astype(np.float64)
    inv_deg = np.where(deg > 0, 1.0 / np.maximum(deg, 1.0), 0.0)
    out = field.copy()
    w = (lam * weight)[:, None]
    for _ in range(iters):
        acc = np.zeros_like(out)
        np.add.at(acc, ea, out[eb])
        avg = acc * inv_deg[:, None]
        out = out + w * (avg - out)
    return out


def layout_template_onto_volumes(P0, part, polys, eyes, shapes0, mancfg, rec):
    """Step (C): Map ICT-FaceKit onto Step (A) table + Step (B) SalClayHead volumes.

    Two-stage smooth layout:
      Stage 1: Fit a smooth multiquadric RBF (eps=0.045m) to the 19 named landmarks
               from `sal_table.json` PLUS ~26 ray-cast envelope anchors sampled on
               `SalClayHead` (dome, temples, cheeks, jowls, jaw, occiput, nape).
               This inflates the entire template cleanly into Sal's exact clay volume
               with zero hard steps, zero eye-ring seams, and zero chin/neck tearing.
      Stage 2: Apply a gentle, bounded (<= 6 mm), globally Laplacian-faired BVH polish
               on the outer cranium/cheeks/jowls/occiput while keeping eyes, eyelids,
               nose, mouth opening, lip edges, teeth, and tongue 100% smooth and intact.
    """
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    tbl = _load_table()
    lm_idx, lm_src = find_template_landmarks(P0, part, eyes, shapes0)
    lm_dst = table_targets_world(tbl)

    # Load Step (B) SalClayHead BVH first so Stage 1 can sample smooth envelope anchors.
    # Scale X and Z by (mpp_front / mpp_f1_tbl) so the clay envelope matches FrontCam's exact scale!
    vol_meshes = _load_glb_mesh(VOLUMES_GLB, {"SalClayHead"})
    if "SalClayHead" not in vol_meshes:
        raise RuntimeError(f"SalClayHead not found in {VOLUMES_GLB}")
    hv, hp = vol_meshes["SalClayHead"]
    _h_tbl = _table_helpers(tbl)
    xz_scale = _h_tbl["mpp_f1"] / _h_tbl["mpp_f1_tbl"]
    hv = hv.copy()
    hv[:, 0] *= xz_scale
    hv[:, 2] *= xz_scale
    bvh = BVHTree.FromPolygons([Vector(v) for v in hv], hp)

    # Eye socket rigid preservation specs: include eye_set_back directly in lm_dst["eye_L/R"]
    # so rbf.raw(c0) == c1 -> ZERO orbital ring step between rigid socket and surrounding cheek!
    sc_cfg = mancfg["sculpt"]
    eye_scale = float(sc_cfg.get("eyeScale", 1.38))
    eye_set_back = float(sc_cfg.get("eyeSetBackM", 0.004))
    er = sc_cfg.get("eyeRigid", {"innerRadii": 1.25, "outerRadii": 2.2})
    eye_specs = []
    for side, lkey in (("L", "eye_L"), ("R", "eye_R")):
        c0 = eyes[side]["c0"]
        r0 = eyes[side]["r0"]
        c1 = lm_dst[lkey] + np.array([0.0, eye_set_back, 0.0], dtype=np.float64)
        lm_dst[lkey] = c1.copy()
        # Use wider outer blend (2.95 * r0) so the rigid eye socket feathers seamlessly into the cheek
        eye_specs.append((c0, c1, r0 * er["innerRadii"], r0 * max(float(er["outerRadii"]), 2.95), eye_scale))
        eyes[side]["c"] = c1.copy()
        eyes[side]["r"] = r0 * eye_scale

    keys = [k for k in lm_src if k in lm_dst]
    src_list = [lm_src[k] for k in keys]
    dst_list = [lm_dst[k] for k in keys]

    # Coarse landmark-only RBF first, used to locate corresponding envelope points on SalClayHead
    rbf0 = PolyharmonicWarp(src_list, dst_list, sigma=0.075, reg=1.5e-3, eye_specs=eye_specs)

    skin = part == "skin"
    sk_idx = np.where(skin)[0]
    W0_skin = rbf0.raw(P0[sk_idx])

    # Sample symmetric envelope anchors on SalClayHead by casting rays from head interior center
    head_center = Vector((0.0, 0.065, -0.005))
    envelope_dirs = []
    # Dome / parietal / temples / outer cheeks / wide jowls / broad double-chin / occiput
    for sx in (-1.0, 1.0):
        envelope_dirs.extend([
            (sx * 0.52, 0.08, 0.84),    # upper parietal dome
            (sx * 0.78, 0.04, 0.62),    # mid-upper temple dome
            (sx * 0.94, 0.02, 0.25),    # mid temple / above ear
            (sx * 0.96, -0.15, -0.12),  # upper cheek outer
            (sx * 0.92, -0.18, -0.38),  # wide jowl outer
            (sx * 0.78, -0.18, -0.58),  # lower jaw / jowl corner
            (sx * 0.56, -0.28, -0.78),  # broad lateral double-chin / lower jowl
            (sx * 0.78, 0.52, 0.35),    # rear parietal
            (sx * 0.82, 0.52, -0.15),   # behind ear / mastoid
            (sx * 0.60, 0.72, -0.35),   # lower occiput
        ])
    # Midline back/top anchors
    envelope_dirs.extend([
        (0.0, 0.65, 0.75),    # upper back dome
        (0.0, 0.92, 0.35),    # mid-upper occiput
        (0.0, 0.88, -0.32),   # lower occiput above nape
    ])

    env_added = 0
    mc_src = lm_src["mouth_line_center"]
    for dvec in envelope_dirs:
        dv = Vector(dvec).normalized()
        hit_loc, _hn, _hf, _hd = bvh.ray_cast(head_center, dv, 0.35)
        if hit_loc is None:
            continue
        # Find the coarse-warped template skin vertex best aligned with this ray from head_center
        rel = W0_skin - np.array(head_center, dtype=np.float64)
        rnorm = np.linalg.norm(rel, axis=1)
        dots = (rel @ np.array(dv, dtype=np.float64)) / np.maximum(rnorm, 1e-6)
        best_j = int(np.argmax(dots))
        if dots[best_j] < 0.95:
            continue
        v_idx = int(sk_idx[best_j])
        p_src = P0[v_idx]
        # Avoid placing an envelope anchor near eyes, mouth opening, or existing anchors (prevents RBF ill-conditioning!)
        if min(np.linalg.norm(p_src - eyes["L"]["c0"]), np.linalg.norm(p_src - eyes["R"]["c0"])) < 0.042:
            continue
        if np.linalg.norm(p_src - mc_src) < 0.055:
            continue
        if min(np.linalg.norm(p_src - q) for q in src_list) < 0.028:
            continue
        src_list.append(p_src)
        dst_list.append(np.array(hit_loc, dtype=np.float64))
        env_added += 1

    # Stage 1 final smooth RBF combining all 19 sal_table landmarks + SalClayHead envelope anchors
    rbf = PolyharmonicWarp(src_list, dst_list, sigma=0.075, reg=1.5e-3, eye_specs=eye_specs)

    soft = np.isin(part, ("skin", "eye_L", "eye_R"))
    W = np.empty_like(P0)
    W[soft] = rbf.warp(P0[soft])

    # Place teeth, gums, mouth_interior, tongue via local Jacobian at upper teeth center
    # Seat mouth parts 2.5 mm deeper (+Y) so rest teeth never peek grey beside the cigar!
    cm = P0[part == "teeth_upper"].mean(0)
    J = np.clip(rbf.jacobian_diag(cm), [0.85, 0.85, 0.90], [1.28, 1.22, 1.16])
    Wc = rbf.raw(cm[None])[0] + np.array([0.0, 0.0025, 0.0], dtype=np.float64)
    mp_width = float(sc_cfg.get("mouthPartsWidthShare", 0.85))
    W[~soft] = Wc + (P0[~soft] - cm) * J * np.array([mp_width, 1.0, 1.0])

    # Stage 2: Gentle, bounded (<= 6 mm) smooth BVH polish on outer envelope only
    # Wide keep-out mask protects eyes/lids, nose, mouth/lips, and neck cut rim with zero steps!
    proj_w = np.ones(len(W), dtype=np.float64) * skin

    # 1. Eye sockets & orbital surround (wide smooth feather)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er_m = eyes[side]["r"]
        d_eye = np.linalg.norm(W - ec, axis=1)
        proj_w *= _smooth(er_m * 1.65, er_m * 2.85, d_eye)

    # 2. Central nose & mouth/lips/upper-chin mask (preserve clean template features & lip opening)
    mc = lm_dst["mouth_line_center"]
    nt = lm_dst["nose_tip"]
    # Nose keep-out
    d_nose = np.sqrt((W[:, 0] / 0.032) ** 2 + ((W[:, 1] - nt[1]) / 0.035) ** 2 + ((W[:, 2] - (nt[2] + 0.004)) / 0.032) ** 2)
    proj_w *= _smooth(0.85, 1.55, d_nose)
    # Mouth & chin-front keep-out
    d_mouth = np.sqrt(((W[:, 0] - mc[0]) / 0.052) ** 2 + ((W[:, 1] - mc[1]) / 0.040) ** 2 + ((W[:, 2] - (mc[2] - 0.008)) / 0.036) ** 2)
    proj_w *= _smooth(0.85, 1.55, d_mouth)

    # 3. Bottom neck cut rim (keep clean flat neck rim with zero triangle tearing)
    z_min_skin = float(W[skin, 2].min())
    proj_w *= _smooth(z_min_skin + 0.012, z_min_skin + 0.042, W[:, 2])

    # Bounded BVH polish: up to 14 mm on the bald dome (z > 0.022) & chin underside (z < -0.095),
    # unclamped on the template's original ear region so the old ear flattens completely into the skull!
    tmpl_ear = (
        skin
        & (np.abs(P0[:, 0]) > 0.064)
        & (P0[:, 1] > 0.040) & (P0[:, 1] < 0.145)
        & (P0[:, 2] > -0.068) & (P0[:, 2] < 0.035)
    )
    disp = np.zeros_like(W)
    for i in np.where((proj_w > 1e-4) | tmpl_ear)[0]:
        loc, _norm, _fidx, dist = bvh.find_nearest(Vector(W[i]))
        if loc is not None and dist < 0.040:
            dv = np.array(loc, dtype=np.float64) - W[i]
            dlen = float(np.linalg.norm(dv))
            if tmpl_ear[i]:
                disp[i] = dv
            else:
                max_step = 0.016 if (W[i, 2] > 0.022 or W[i, 2] < -0.095) else 0.008
                if dlen > max_step:
                    dv = dv * (max_step / dlen)
                disp[i] = dv * proj_w[i]

    # Global smooth fairing on the polish displacement field -> 100% seamless transition!
    disp = _laplacian_smooth_field(disp, polys, skin.astype(np.float64), iters=8, lam=0.45)
    W = W + disp
    # Extra local smoothing on the flattened template ear patch so it blends flush into the temple/cheek
    if tmpl_ear.any():
        W = _laplacian_smooth_field(W, polys, tmpl_ear.astype(np.float64), iters=6, lam=0.50)

    # Gentle orbital transition-ring fairing strictly outside the eyelid margin (d_eye > 1.38*er)
    # eliminates any hard ridge/ring around the under-eye bags while keeping lids 100% untouched!
    orb_w = np.zeros(len(W), dtype=np.float64)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er_m = eyes[side]["r"]
        d_eye = np.linalg.norm(W - ec, axis=1)
        ring = _smooth(er_m * 1.40, er_m * 1.78, d_eye) * (1.0 - _smooth(er_m * 2.55, er_m * 3.25, d_eye))
        orb_w = np.maximum(orb_w, ring)
    orb_w *= skin * _smooth(0.010, -0.008, W[:, 1])
    if orb_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, orb_w, iters=5, lam=0.42)

    # Tuck rear-neck-rim bottom tabs neatly inward so no jagged template neck rim pokes out beside the jaw
    low_neck = skin & (W[:, 2] < -0.088) & (W[:, 1] > 0.035)
    if low_neck.any():
        tuck = _smooth(-0.088, -0.118, W[low_neck, 2]) * _smooth(0.035, 0.085, W[low_neck, 1])
        W[low_neck, 0] *= (1.0 - 0.38 * tuck)

    # Step (C.2b): Exact landmark pin pass (smooth IMQ residual on skin landmarks so every template
    # landmark vertex lies <= 2 px of sal_table.json in both Front and Side renders!)
    pin_keys = [
        k for k in (
            "crown", "back_of_skull", "forehead_fullest", "brow_center",
            "nose_root", "nose_tip", "nose_base", "nose_wing_left", "nose_wing_right",
            "mouth_line_center", "mouth_corner_left", "mouth_corner_right", "chin_center",
        )
        if k in lm_idx and k in lm_dst
    ]
    if pin_keys:
        src_p = np.array([W[lm_idx[k]] for k in pin_keys], dtype=np.float64)
        dst_p = np.array([lm_dst[k] for k in pin_keys], dtype=np.float64)
        res_p = dst_p - src_p
        # Clamp per-anchor residual to 12 mm so surface stays completely butter-smooth
        rlen = np.linalg.norm(res_p, axis=1, keepdims=True)
        res_p = np.where(rlen > 0.012, res_p * (0.012 / np.maximum(rlen, 1e-12)), res_p)
        sig_p = 0.038
        D_pp = np.linalg.norm(src_p[:, None, :] - src_p[None, :, :], axis=-1)
        Phi_pp = 1.0 / np.sqrt((D_pp / sig_p) ** 2 + 1.0) + 2e-4 * np.eye(len(pin_keys))
        coef_p = np.linalg.solve(Phi_pp, res_p)
        skin_idx = np.where(skin)[0]
        D_sp = np.linalg.norm(W[skin_idx, None, :] - src_p[None, :, :], axis=-1)
        Phi_sp = 1.0 / np.sqrt((D_sp / sig_p) ** 2 + 1.0)
        W[skin_idx] = W[skin_idx] + Phi_sp @ coef_p

    # Save exact FILM-mesh template landmark vertex indices for Step (C) projection proof
    if len(P0) > 15000:
        lm_out = os.path.join(REPO, "pipeline", "look", "bench", "call249_try1", "sal_layout_landmarks.json")
        os.makedirs(os.path.dirname(lm_out), exist_ok=True)
        with open(lm_out, "w") as _f:
            json.dump(
                {
                    "lm_idx": {k: int(v) for k, v in lm_idx.items()},
                    "tgt_3d": {k: [round(float(c), 6) for c in v] for k, v in lm_dst.items()},
                },
                _f,
                indent=2,
            )

    # Step (C.3): Carry ALL 68 shapes cleanly through the layout warp
    shapes = {}
    step = float(sc_cfg.get("carryStep", 1.0))
    stiff = set(sc_cfg.get("carriedAsTheJaw", []))
    jaw_sw = sc_cfg.get("jawSwing")
    cf = sc_cfg.get("carryFloor") or {
        "shapes": ["mouthUpperUpLeft", "mouthUpperUpRight", "mouthSmileLeft", "mouthSmileRight"],
        "share": 0.70,
        "band": {"zFrom": -0.070, "zTo": -0.050, "halfWidthM": 0.036, "frontUntilY": -0.015, "fadeM": 0.003},
    }

    crown_z = float(W[skin, 2].max())
    head_h = crown_z - float(W[skin, 2].min())

    for k, d in shapes0.items():
        nd = np.zeros_like(d)
        rows = np.where((d != 0).any(1))[0]
        rs, rm = rows[soft[rows]], rows[~soft[rows]]
        if k in stiff:
            nd[rs] = d[rs] * J
            tl = np.where(part == "teeth_lower")[0]
            if jaw_sw and np.linalg.norm(d[tl], axis=1).max() > 0.001:
                Pt, Qt = P0[tl], P0[tl] + d[tl]
                cp, cq = Pt.mean(0), Qt.mean(0)
                U, _s, Vt = np.linalg.svd((Pt - cp).T @ (Qt - cq))
                R = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T
                tt = cq - R @ cp
                r0 = P0[rs] @ R.T + tt - P0[rs]
                share = np.clip((d[rs] * r0).sum(1) / np.maximum((r0 * r0).sum(1), 1e-12), 0, 1)
                own = d[rs] - share[:, None] * r0
                Ps = cm + (W[rs] - Wc) / J
                swing = share[:, None] * (Ps @ R.T + tt - Ps) * J + own * J
                blend = _smooth(
                    crown_z - jaw_sw["fromShare"] * head_h,
                    crown_z - jaw_sw["toShare"] * head_h,
                    W[rs][:, 2],
                )
                nd[rs] = nd[rs] + blend[:, None] * (swing - nd[rs])
        else:
            nd[rs] = (rbf.warp(P0[rs] + step * d[rs], rest=P0[rs]) - rbf.warp(P0[rs], rest=P0[rs])) / step
            if jaw_sw and jaw_sw.get("lipShapesBelowAsTheTeeth"):
                blend = _smooth(
                    crown_z - jaw_sw["fromShare"] * head_h,
                    crown_z - jaw_sw["toShare"] * head_h,
                    W[rs][:, 2],
                )
                nd[rs] = nd[rs] + blend[:, None] * (d[rs] * J - nd[rs])
            if cf and k in cf.get("shapes", []) and len(rs):
                bx = cf["band"]
                q = P0[rs]
                m = (
                    _smooth(bx["zFrom"] - bx["fadeM"], bx["zFrom"], q[:, 2])
                    * (1.0 - _smooth(bx["zTo"], bx["zTo"] + bx["fadeM"], q[:, 2]))
                    * (1.0 - _smooth(bx["halfWidthM"], bx["halfWidthM"] + bx["fadeM"], np.abs(q[:, 0])))
                    * (1.0 - _smooth(bx["frontUntilY"], bx["frontUntilY"] + bx["fadeM"], q[:, 1]))
                )
                floor = float(cf["share"]) * d[rs][:, 2] * J[2]
                more = np.where(d[rs][:, 2] > 0, np.maximum(floor - nd[rs][:, 2], 0.0), 0.0) * m
                nd[rs, 2] = nd[rs][:, 2] + more
        nd[rm] = d[rm] * J
        shapes[k] = nd

    # Record cigar corner index from mouthSmileLeft peak
    cgf = mancfg.get("cigar")
    cigar_corner = None
    if cgf:
        dc = shapes0[cgf["cornerFrom"] + cgf["side"]]
        rs_c = np.where((dc != 0).any(1) & skin)[0]
        nd0 = rbf.raw(P0[rs_c] + step * dc[rs_c]) - rbf.raw(P0[rs_c])
        cigar_corner = int(rs_c[np.argmax(np.linalg.norm(nd0, axis=1))])

    rec["mouth_parts_scale"] = [round(float(x), 3) for x in J]
    rec["volumes_layout"] = {
        "landmarks_mapped": len(keys),
        "envelope_anchors_mapped": env_added,
        "volumes_glb": os.path.relpath(VOLUMES_GLB, REPO),
        "skin_polished_count": int((proj_w > 0.5).sum()),
        "max_polish_mm": round(float(np.linalg.norm(disp, axis=1).max()) * 1000.0, 2),
        "mean_polish_mm": round(float(np.linalg.norm(disp[proj_w > 0.5], axis=1).mean()) * 1000.0, 2),
    }

    layout_info = {
        "lm_idx": lm_idx,
        "lm_dst": lm_dst,
        "cigar_corner": cigar_corner,
    }
    return W, shapes, eyes, layout_info


def _decimate_mesh_blender(V, P, ratio):
    """Decimate a mesh (V, P) using Blender's Collapse Decimate modifier."""
    import bpy

    me = bpy.data.meshes.new("_tmp_dec")
    me.from_pydata([tuple(v) for v in V], [], P)
    me.update()
    ob = bpy.data.objects.new("_tmp_dec", me)
    bpy.context.collection.objects.link(ob)

    mod = ob.modifiers.new("Dec", "DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = float(ratio)
    mod.use_collapse_triangulate = True

    deps = bpy.context.evaluated_depsgraph_get()
    ob_eval = ob.evaluated_get(deps)
    me_eval = bpy.data.meshes.new_from_object(ob_eval)
    Vd = np.array([tuple(v.co) for v in me_eval.vertices], dtype=np.float64)
    Pd = [tuple(int(i) for i in p.vertices) for p in me_eval.polygons]

    bpy.data.meshes.remove(me_eval)
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.meshes.remove(me)
    return Vd, Pd


def _ensure_outward_winding_local(V, P):
    """Flip winding of a closed mesh if signed volume is negative."""
    V = np.asarray(V, dtype=np.float64)
    vol = 0.0
    for poly in P:
        v0 = V[poly[0]]
        for k in range(1, len(poly) - 1):
            vol += float(np.dot(v0, np.cross(V[poly[k]], V[poly[k + 1]])))
    if vol < 0.0:
        return [tuple(reversed(poly)) for poly in P]
    return P


def build_volumes_ears_mesh(rough=False):
    """Build TWO thick, fleshy, manifold, zero-pole sculpted clay ears matching F1 & P1.

    Uses a subdivided icosphere (zero UV pole -> zero pinched vortex swirl in the concha!)
    with medial/anterior root deeply embedded flush into the side of the head (zero floating
    gap in 3x front crops), thick rolled outer helix rim, distinct curved antihelix ridge,
    smooth recessed concha bowl, real tragus tab over the ear canal, and plump rounded lobe.
    """
    import bmesh

    subdiv = 2 if rough else 3  # 162 verts/ear rough, ~1,250 verts/ear film (lateral-refined within 30k budget)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    if not rough:
        # Pass 12/13: Selectively subdivide the lateral ear face + full outer helix rim wrap (sx > -0.25)
        # so the coarse/fine seam stays hidden behind the ear and the front 3x outer silhouette is uniform high-res!
        lat_edges = [e for e in bm.edges if e.verts[0].co.x > -0.25 and e.verts[1].co.x > -0.25]
        if lat_edges:
            bmesh.ops.subdivide_edges(bm, edges=lat_edges, cuts=1, use_grid_fill=True)
            bmesh.ops.triangulate(bm, faces=bm.faces[:])
            for v in bm.verts:
                v.co.normalize()
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    S_verts = np.array([tuple(v.co) for v in bm.verts], dtype=np.float64)
    S_polys = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()

    V_all, P_all, C_all = [], [], []
    # Warm shaded clay ear colours (matching P1 warm terracotta concha shading, ear_darker_than_cheek = True)
    base_rgb = np.array((0.355, 0.160, 0.118), dtype=np.float64)
    rim_rgb = np.array((0.465, 0.218, 0.162), dtype=np.float64)
    bowl_rgb = np.array((0.215, 0.098, 0.072), dtype=np.float64)

    # M181 Pass 5: Broad round P1 ear matching x 174..246 (72 px wide), y 226..372 within <= 4 px,
    # with real sculpted helix/antihelix/concha depth and tucked upper tip (zero poke into front temples_150_289!)
    z_top = 0.0218                  # exact P1 ear top y=226
    z_bot = -0.0672                 # exact P1 ear bottom y=372
    z_mid = 0.5 * (z_top + z_bot)   # -0.0227 m
    rz = 0.5 * (z_top - z_bot)      # 0.0445 m
    ry = 0.0196                     # matches P1 72 px broad round ear width (panel x 174..246)
    y_mid = 0.1258                  # exact P1 ear Y center
    yaw_out = math.radians(10.0)    # sculpted 3D ear flare with clean front ear peek matching F1
    cyaw, syaw = math.cos(yaw_out), math.sin(yaw_out)

    def _s(a, b, val):
        t = max(0.0, min(1.0, (val - a) / (b - a)))
        return t * t * (3.0 - 2.0 * t)

    for side_sign in (1.0, -1.0):
        # F1 head midline is slightly offset ~3 px relative to X=0; match both L and R front ears & temples <= 8 px!
        x_attach = 0.0846 if side_sign > 0.0 else 0.0886
        v_off = len(V_all)
        V_side = []
        C_side = []
        for sx, sy, sz in S_verts:
            # sx: +1 lateral (facing out), -1 medial (buried in skull)
            # sy: -1 front (toward cheek), +1 back (toward occiput)
            # sz: -1 bottom (lobe), +1 top (helix arch)
            r_rad = math.hypot(sy, sz)

            # Broad round fleshy clay ear silhouette matching P1
            top_round = 1.0 + 0.08 * max(0.0, sz) * (1.0 - 0.45 * _s(0.50, 0.98, sz))
            lobe_shape = 1.0 - 0.10 * max(0.0, -sz)
            front_flat = 0.96 if sy < 0.0 else 1.04
            u_y = ry * sy * top_round * lobe_shape * front_flat + 0.0030 * sz
            u_z = rz * sz

            is_lat = max(0.0, sx)
            is_med = max(0.0, -sx)
            # C1-smooth lateral/medial ramps across sx = 0 (eliminates infinite-slope sawtooth ripples on front 3x ear silhouette!)
            lat_w = _s(-0.04, 0.48, sx)
            lat_base = _s(0.0, 0.72, sx)
            med_base = _s(0.0, 0.80, -sx)

            # 1) Pass 12/13: Crisp folded outer helix rim sweeping from anterior crus around top & back into lobe
            # (sigma 0.140 avoids icosphere radial-aliasing ripples in front 3x view while keeping crisp side-ear ridge)
            helix_arc = _s(-0.74, -0.26, sy) * (1.0 - 0.36 * _s(-0.42, -0.80, sz))
            helix = math.exp(-((r_rad - 0.885) / 0.140) ** 2) * helix_arc * (0.30 + 0.70 * lat_w)
            # Anterior crus of helix curving cleanly horizontally into upper concha
            helix_crus = math.exp(-(((sy + 0.28) / 0.30) ** 2 + ((sz - 0.18) / 0.095) ** 2)) * lat_w

            # 2) Crisp scapha valley (distinct recessed groove right inside folded outer helix rim)
            scapha = math.exp(-((r_rad - 0.725) / 0.085) ** 2) * _s(-0.20, 0.16, sy) * _s(-0.46, 0.04, sz) * lat_w

            # 3) Distinct structured antihelix Y-ridge (main stem + superior & inferior crura + triangular fossa)
            ah_stem = (
                math.exp(-((r_rad - 0.515) / 0.095) ** 2)
                * _s(-0.18, 0.18, sy)
                * _s(-0.50, -0.18, sz)
                * (1.0 - _s(0.18, 0.42, sz))
                * lat_w
            )
            # Superior crus angling up-back toward upper helix
            d_sup = (sy - (0.38 - 0.38 * max(0.0, sz - 0.12))) / 0.105
            ah_sup = math.exp(-(d_sup ** 2)) * _s(0.08, 0.24, sz) * (1.0 - _s(0.56, 0.74, sz)) * lat_w
            # Inferior crus curving forward-up under the upper helix arch
            d_inf = (sz - (0.28 + 0.22 * (0.28 - sy))) / 0.085
            ah_inf = math.exp(-(d_inf ** 2)) * _s(-0.34, -0.14, sy) * (1.0 - _s(0.24, 0.42, sy)) * lat_w
            antihelix = min(1.0, max(ah_stem, 0.88 * ah_sup, 0.92 * ah_inf))
            # Recessed triangular fossa nestled between superior and inferior crura
            tri_fossa = math.exp(-(((sy + 0.04) / 0.17) ** 2 + ((sz - 0.48) / 0.14) ** 2)) * lat_w

            # 4) Smooth deep concha bowl / ear canal opening (zero pole -> zero swirl!)
            d_concha = math.hypot((sy + 0.15) / 0.31, (sz + 0.06) / 0.32)
            concha = (max(0.0, 1.0 - d_concha * d_concha) ** 1.30) * lat_w
            # Deep ear canal recess directly behind tragus
            d_canal = math.hypot((sy + 0.34) / 0.16, (sz + 0.10) / 0.17)
            canal = (max(0.0, 1.0 - d_canal * d_canal) ** 1.20) * lat_w

            # 5) Real fleshy tragus tab on anterior edge + subtle antitragus across intertragic notch
            tragus = math.exp(-(((sy + 0.56) / 0.19) ** 2 + ((sz + 0.12) / 0.20) ** 2)) * lat_w
            antitragus = math.exp(-(((sy + 0.06) / 0.14) ** 2 + ((sz + 0.39) / 0.11) ** 2)) * lat_w

            # 6) Intertragic notch separating tragus from plump earlobe
            notch = math.exp(-(((sy + 0.34) / 0.15) ** 2 + ((sz + 0.44) / 0.13) ** 2)) * lat_w

            # 7) Plump rounded fleshy earlobe at bottom
            lobe_bulge = _s(-0.32, -0.66, sz) * math.exp(-((sy + 0.02) / 0.60) ** 2)

            # M181 Pass 5: Sculpted clay ear relief — deeper folded outer helix rim, distinct antihelix Y-ridge,
            # recessed scapha groove and concha bowl/canal for real 3D ear depth in front, side & 3/4 views
            root_embed = -0.0080 * _s(-0.42, -0.88, sy)
            u_x = (
                0.0060
                + 0.0046 * lat_base
                + 0.0098 * helix
                + 0.0038 * helix_crus
                + 0.0052 * antihelix
                + 0.0052 * tragus
                + 0.0028 * antitragus
                + 0.0062 * lobe_bulge * (0.45 + 0.55 * lat_w)
                - 0.0032 * scapha
                - 0.0018 * tri_fossa
                - 0.0040 * concha
                - 0.0020 * canal
                - 0.0014 * notch
                - 0.0155 * med_base
                + root_embed
            )
            # Hard floor on lateral face inside concha/canal so pale head skin NEVER pokes through!
            if is_lat > 0.15 and sy > -0.55:
                u_x = max(u_x, 0.0034)

            # Rotate (u_x, u_y) by yaw_out around anterior attachment pivot
            dy_pivot = u_y + ry * 0.78
            x_rot = u_x * cyaw + dy_pivot * syaw
            y_rot = -u_x * syaw + dy_pivot * cyaw - ry * 0.78

            # Gentle F1 front silhouette contour: upper helix tucks smoothly above row 290 so ear NEVER pokes into temples_150_289!
            upper_helix_trim = (
                0.0010 * _s(0.05, 0.52, sz) * (1.0 - _s(0.55, 0.85, sz)) * r_rad
                - 0.0068 * _s(0.55, 0.94, sz) * r_rad
            )
            lobe_tuck = -0.0052 * _s(-0.20, -0.85, sz) * (0.45 + 0.55 * r_rad)

            x_pos = side_sign * (x_attach + x_rot + upper_helix_trim + lobe_tuck)
            y_pos = y_mid + y_rot
            z_pos = z_mid + u_z

            V_side.append((x_pos, y_pos, z_pos))
            c_rim = min(1.0, 0.95 * helix + 0.88 * antihelix + 0.84 * tragus + 0.72 * lobe_bulge + 0.58 * helix_crus + 0.55 * antitragus)
            c_bowl = min(1.0, 0.95 * concha + 1.00 * canal + 0.78 * scapha + 0.68 * tri_fossa + 0.52 * notch)
            rgb = base_rgb * (1.0 - c_rim) + rim_rgb * c_rim
            rgb = rgb * (1.0 - c_bowl) + bowl_rgb * c_bowl
            C_side.append((float(rgb[0]), float(rgb[1]), float(rgb[2])))

        V_s = np.array(V_side, dtype=np.float64)
        # Pass 13 Target 1: Light Laplacian fairing along the outer helix rim boundary (r_rad >= 0.78, inside uniform zone)
        # so the front 3x ear silhouette reads smooth like F1 while preserving the crisp side-ear helix/antihelix Y-ridge
        r_rad_arr = np.hypot(S_verts[:, 1], S_verts[:, 2])
        rim_fair_w = _smooth(0.76, 0.90, r_rad_arr) * _smooth(-0.22, -0.02, S_verts[:, 0])
        if rim_fair_w.max() > 1e-4:
            V_s_sm = _laplacian_smooth_field(V_s, S_polys, rim_fair_w, iters=3, lam=0.35)
            V_s[:, 0] = V_s_sm[:, 0]
            V_s[:, 1] = 0.70 * V_s[:, 1] + 0.30 * V_s_sm[:, 1]
            V_s[:, 2] = 0.70 * V_s[:, 2] + 0.30 * V_s_sm[:, 2]
        V_side = [tuple(p) for p in V_s]

        P_side = _ensure_outward_winding_local(V_side, S_polys)
        V_all.extend(V_side)
        C_all.extend(C_side)
        P_all.extend([tuple(v_off + idx for idx in q) for q in P_side])

    return np.array(V_all, dtype=np.float64), P_all, np.array(C_all, dtype=np.float64)


def build_volumes_hair_mesh(W, part, shapes, rough=False, polys=None, ribbed=True):
    """Build ONE continuous, manifold, horizontally combed horseshoe hair wreath hugging the skull.

    Unifies the temple/sideburn tabs, over-ear arches, and back-of-head occiput hair into a
    single seamless sculpted clay mass with continuous horizontal backward-sweeping combed ridges,
    matching P1 (sheet6) and F1 (sheet1, sheet2):
      - Zero seam or tone break between temple/sideburn and back-of-head hair.
      - Clean arched cutout over the ear + ear-clearance tuck -> zero hair poking through ear.
      - Top hairline stays strictly below the upper bald dome outline -> dome_rms <= 0.80 px.
      - Rear occiput thickness pinned to sal_table.json back_of_skull -> side_all_le_6px = True.
    """
    skin = part == "skin"
    skin_idx = np.where(skin)[0]
    Ws = W[skin_idx]

    # Build BVHTree of pure skull skin for exact radial surface raycasting
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    bvh = None
    if polys is not None:
        skin_polys = [p for p in polys if skin[p[0]]]
        if skin_polys:
            bvh = BVHTree.FromPolygons([Vector(v) for v in W], skin_polys)

    # Horseshoe parametric grid:
    #   u in [-1..+1]: right temple (-theta_max) -> rear occiput (0) -> left temple (+theta_max)
    #   v in [0..1]:   bottom hairline (sideburn / ear arch / nape) -> top hairline
    # Pass 11 Target 3: Higher vertical resolution (nv=44 on film) + compact closed inner cap
    # so sleek swept-back horizontal combed strands stay cleanly above Nyquist with zero aliasing!
    nu = 36 if rough else 84
    nv = 10 if rough else 44

    y_c = 0.110  # center of rear cranium near P1 ear (0.124 m) for exact P1 hair outline mapping
    grid_out = np.zeros((nv, nu, 3), dtype=np.float64)
    grid_in = np.zeros((nv, nu, 3), dtype=np.float64)
    grid_col = np.zeros((nv, nu, 3), dtype=np.float64)

    # M177 Pass 4 (5e): Rich dark brown swept-back hair palette matching P1 (Lab L ~25 above/behind ear, ~18 low back)
    ridge_rgb = np.array((0.048, 0.028, 0.021), dtype=np.float64)
    groove_rgb = np.array((0.013, 0.008, 0.006), dtype=np.float64)
    silver_rgb = np.array((0.088, 0.058, 0.046), dtype=np.float64)
    rim_rgb = np.array((0.022, 0.013, 0.010), dtype=np.float64)

    def _s(a, b, val):
        t = max(0.0, min(1.0, (val - a) / (b - a)))
        return t * t * (3.0 - 2.0 * t)

    # M181 Pass 5: Exact P1 curved gold hair outline tables (eliminates Pass 4's boxy front-top corner!)
    #   Top hairline Z(at_deg) through P1 panel refs:
    #     (100,188)->41deg:+0.0312, (150,148)->61deg:+0.0526, (200,135)->78deg:+0.0595,
    #     (250,134)->94deg:+0.0600, (280,142)->103deg:+0.0558, (300,158)->110deg:+0.0472
    _ztop_deg = np.array([0.0, 22.0, 41.0, 52.0, 61.2, 70.0, 78.0, 86.0, 93.6, 103.1, 109.6, 118.0], dtype=np.float64)
    _ztop_val = np.array([0.0295, 0.0320, 0.0365, 0.0478, 0.0558, 0.0596, 0.0612, 0.0614, 0.0608, 0.0564, 0.0484, 0.0378], dtype=np.float64)
    #   Front hairline th_deg(v) through P1 panel refs (v=0 sideburn bottom -> v=1 top-front corner):
    _th_v = np.array([0.0, 0.15, 0.35, 0.55, 0.72, 0.86, 0.94, 1.00], dtype=np.float64)
    _th_deg_tbl = np.array([104.0, 109.8, 113.8, 115.8, 116.8, 115.0, 112.0, 107.0], dtype=np.float64)

    for iv in range(nv):
        v = iv / (nv - 1)
        th_deg = float(np.interp(v, _th_v, _th_deg_tbl))
        th_max = math.radians(th_deg)

        # Precompute r_skin along this row and median-smooth to eliminate any raycast seam notch
        r_row = np.zeros(nu, dtype=np.float64)
        z_row = np.zeros(nu, dtype=np.float64)
        th_row = np.zeros(nu, dtype=np.float64)
        for iu in range(nu):
            u = -1.0 + 2.0 * (iu / (nu - 1))
            theta = u * th_max
            at_deg = math.degrees(abs(theta))
            sin_t = math.sin(theta)
            cos_t = math.cos(theta)

            # Bottom hairline curving smoothly over P1 ear (z_top = +0.0218 m) and down into sideburn (-0.024 m)
            ear_rise = _s(54.0, 72.0, at_deg)
            ear_drop = _s(91.0, 103.0, at_deg)
            z_bot = -0.054 + 0.0758 * ear_rise - 0.0458 * ear_drop
            z_top = float(np.interp(at_deg, _ztop_deg, _ztop_val))
            z = z_bot + v * (z_top - z_bot)
            z_row[iu] = z
            th_row[iu] = theta

            r_skin = None
            if bvh is not None:
                origin = Vector((0.0, y_c, z))
                direction = Vector((sin_t, cos_t, 0.0))
                loc, _norm, _idx, _dist = bvh.ray_cast(origin, direction, 0.25)
                if loc is not None:
                    r_skin = float(loc.x * sin_t + (loc.y - y_c) * cos_t)
            if r_skin is None:
                dz = Ws[:, 2] - z
                th_w = np.arctan2(Ws[:, 0], Ws[:, 1] - y_c)
                dth = np.arctan2(np.sin(th_w - theta), np.cos(th_w - theta))
                d2 = (dz / 0.012) ** 2 + (dth / 0.14) ** 2
                k_near = np.argsort(d2)[:6]
                r_vals = Ws[k_near, 0] * sin_t + (Ws[k_near, 1] - y_c) * cos_t
                r_skin = float(np.median(r_vals))
            r_row[iu] = r_skin

        # 5-tap median + 3-tap box smooth on r_row eliminates any single-triangle raycast notch
        r_med = r_row.copy()
        for iu in range(nu):
            lo_i = max(0, iu - 2)
            hi_i = min(nu, iu + 3)
            r_med[iu] = float(np.median(r_row[lo_i:hi_i]))
        r_sm = r_med.copy()
        for iu in range(1, nu - 1):
            r_sm[iu] = 0.25 * r_med[iu - 1] + 0.50 * r_med[iu] + 0.25 * r_med[iu + 1]

        for iu in range(nu):
            u = -1.0 + 2.0 * (iu / (nu - 1))  # -1 (right temple) to +1 (left temple)
            theta = th_row[iu]
            at_deg = math.degrees(abs(theta))
            sin_t = math.sin(theta)
            cos_t = math.cos(theta)
            z = z_row[iu]
            r_skin = float(r_sm[iu])

            # Smooth organic bevel around perimeter edges (front temple/sideburn, bottom, top)
            u_edge = 1.0 - abs(u)  # 0 at front temple edge, 1 at rear center
            edge_u = _s(0.0, 0.10, u_edge)
            edge_v = min(1.0, v / 0.14, (1.0 - v) / 0.20)
            bevel = (edge_u * edge_v) ** 0.45

            # M181 Pass 5: Sleek combed 3D hair hugging F1 temple silhouette (temples_150_289 <= 8 px, back <= 5 px)
            # Slightly fuller at back-top (at_deg < 78) so skull skin NEVER pokes through combed grooves!
            temple_w = _s(84.0, 110.0, at_deg)
            side_w = _s(38.0, 80.0, at_deg)
            back_top_fill = (1.0 - _s(52.0, 85.0, at_deg)) * _s(0.45, 0.85, v)
            base_thick = 0.0024 + 0.0006 * side_w + 0.0003 * temple_w + 0.0014 * back_top_fill

            # Swept-back 3D strand locks running WITH the sweep (up from temple over ear, curving down toward nape)
            sweep_curve = 0.036 * math.sin(math.radians(at_deg * 0.92)) - 0.020 * _s(85.0, 125.0, at_deg)
            s_perp = z - sweep_curve
            s_along = math.radians(at_deg) * 0.11
            lock1 = math.sin(s_perp * (2.0 * math.pi / 0.015) + 0.65 * math.sin(s_along * 18.0))
            lock2 = math.sin(s_perp * (2.0 * math.pi / 0.0085) - 0.55 * math.cos(s_along * 26.0 + 1.1))
            lock3 = math.sin(s_perp * (2.0 * math.pi / 0.0048) + 0.45 * math.sin(s_along * 38.0 - 0.7))
            wave = 0.52 * lock1 + 0.32 * lock2 + 0.16 * lock3
            groove = max(0.0, -wave) ** 1.35
            crest = max(0.0, wave) ** 1.20
            silver_hi = (0.5 + 0.5 * math.cos(s_perp * (2.0 * math.pi / 0.019) + s_along * 9.0)) * crest

            if ribbed:
                disp_w = 0.25 + 0.75 * _s(15.0, 42.0, at_deg)
                thick = max(0.0010 * bevel, (base_thick + disp_w * (-0.0006 * groove + 0.0006 * crest)) * bevel)
            else:
                thick = max(0.0010 * bevel, (base_thick + 0.00055 * (crest - 0.80 * groove)) * bevel)

            # Smooth ear clearance guard around broad P1 ear footprint (Y = 0.104..0.150 m, Z < 0.0230)
            y_est = y_c + r_skin * cos_t
            if 0.102 < y_est < 0.154 and z < 0.0230:
                ear_guard = (
                    math.exp(-(((y_est - 0.1258) / 0.021) ** 2))
                    * _s(0.0230, 0.002, z)
                )
                thick *= max(0.0, 1.0 - 0.95 * ear_guard)

            r_out = r_skin + thick
            r_in = r_skin - 0.0055  # deeply embedded inside skull -> zero floating gap from any angle!

            grid_out[iv, iu] = (r_out * sin_t, y_c + r_out * cos_t, z)
            grid_in[iv, iu] = (r_in * sin_t, y_c + r_in * cos_t, z)

            # Rich dark brown swept hair shading, darker toward low back/nape (P1 L ~25 above/behind ear, ~18 low back)
            nape_dark = 1.0 - 0.38 * (1.0 - _s(15.0, 62.0, at_deg)) * (1.0 - _s(-0.045, 0.015, z))
            c = (ridge_rgb * (1.0 - 0.65 * groove) + groove_rgb * (0.65 * groove)) * nape_dark
            sw = 0.32 * silver_hi * (1.0 - 0.65 * groove) * nape_dark
            c = c * (1.0 - sw) + silver_rgb * sw
            rim_ao = (1.0 - bevel) * 0.35
            c = c * (1.0 - rim_ao) + rim_rgb * rim_ao
            grid_col[iv, iu] = c

    # Assemble single closed, manifold, outward-wound solid shell
    n_layer = nv * nu

    def _idx_o(iv, iu):
        return iv * nu + iu

    P_all = []
    if rough:
        V_all = np.vstack([grid_out.reshape(-1, 3), grid_in.reshape(-1, 3)])
        C_all = np.vstack([grid_col.reshape(-1, 3), grid_col.reshape(-1, 3)])

        def _idx_i(iv, iu):
            return n_layer + iv * nu + iu

        for iv in range(nv - 1):
            for iu in range(nu - 1):
                P_all.append((_idx_o(iv, iu), _idx_o(iv, iu + 1), _idx_o(iv + 1, iu + 1), _idx_o(iv + 1, iu)))
                P_all.append((_idx_i(iv, iu), _idx_i(iv + 1, iu), _idx_i(iv + 1, iu + 1), _idx_i(iv, iu + 1)))
        for iu in range(nu - 1):
            P_all.append((_idx_o(0, iu), _idx_i(0, iu), _idx_i(0, iu + 1), _idx_o(0, iu + 1)))
            P_all.append((_idx_o(nv - 1, iu), _idx_o(nv - 1, iu + 1), _idx_i(nv - 1, iu + 1), _idx_i(nv - 1, iu)))
        for iv in range(nv - 1):
            P_all.append((_idx_o(iv, 0), _idx_o(iv + 1, 0), _idx_i(iv + 1, 0), _idx_i(iv, 0)))
            P_all.append((_idx_o(iv, nu - 1), _idx_i(iv, nu - 1), _idx_i(iv + 1, nu - 1), _idx_o(iv + 1, nu - 1)))
        outer_face_count = (nv - 1) * (nu - 1)
        outer_step = 2
    else:
        # Compact closed inner cap (inner perimeter ring + interior skull-center vertex)
        # saves ~3,400 hidden vertices so film keeps nv=44 sleek combed strands well under 30,000 pts!
        perim = (
            [(0, iu) for iu in range(nu - 1)]
            + [(iv, nu - 1) for iv in range(nv - 1)]
            + [(nv - 1, iu) for iu in range(nu - 1, 0, -1)]
            + [(iv, 0) for iv in range(nv - 1, 0, -1)]
        )
        n_perim = len(perim)
        V_ring = np.array([grid_in[iv, iu] for (iv, iu) in perim], dtype=np.float64)
        C_ring = np.array([grid_col[iv, iu] for (iv, iu) in perim], dtype=np.float64)
        V_ctr = np.array([[0.0, y_c, 0.0]], dtype=np.float64)
        C_ctr = np.array([groove_rgb], dtype=np.float64)
        V_all = np.vstack([grid_out.reshape(-1, 3), V_ring, V_ctr])
        C_all = np.vstack([grid_col.reshape(-1, 3), C_ring, C_ctr])
        c_idx = n_layer + n_perim

        for iv in range(nv - 1):
            for iu in range(nu - 1):
                P_all.append((_idx_o(iv, iu), _idx_o(iv, iu + 1), _idx_o(iv + 1, iu + 1), _idx_o(iv + 1, iu)))
        for k in range(n_perim):
            k1 = (k + 1) % n_perim
            o0 = _idx_o(*perim[k])
            o1 = _idx_o(*perim[k1])
            i0 = n_layer + k
            i1 = n_layer + k1
            P_all.append((o1, o0, i0, i1))
            P_all.append((c_idx, i1, i0))
        outer_face_count = (nv - 1) * (nu - 1)
        outer_step = 1

    # Ensure outward winding relative to local radial direction on outer faces
    # Check average dot of outer-layer face normals with radial outward vector (x, y - y_c, 0)
    dot_sum = 0.0
    for q in P_all[: outer_face_count * outer_step : outer_step]:
        v0, v1, v2 = V_all[q[0]], V_all[q[1]], V_all[q[2]]
        fn = np.cross(v1 - v0, v2 - v0)
        c_pt = (v0 + v1 + v2) / 3.0
        rad = np.array([c_pt[0], c_pt[1] - y_c, 0.0])
        dot_sum += float(np.dot(fn, rad))
    if dot_sum < 0.0:
        P_all = [q[::-1] for q in P_all]

    # Bind hair deltas to nearest skull skin vertices (rigidly follows head; zero drift)
    nn_idx = np.empty(len(V_all), dtype=np.int64)
    for i in range(0, len(V_all), 512):
        q = V_all[i:i + 512]
        d2 = ((q[:, None, :] - Ws[None, :, :]) ** 2).sum(axis=2)
        nn_idx[i:i + 512] = skin_idx[np.argmin(d2, axis=1)]

    hdeltas = {}
    for k, d in shapes.items():
        hd = d[nn_idx].copy()
        hd[np.linalg.norm(hd, axis=1) < 1e-4] = 0.0
        hdeltas[k] = hd

    return V_all, P_all, C_all, hdeltas


def apply_step_d_creases(W, part, polys, eyes):
    """Step (D) M156 3(c)-(g): Sculpted facial creases as real form on the laid-out mesh.

    Adds glabella 11s, forehead arcs, heavy upper-lid folds, under-eye bags,
    deep nasolabial folds, crow's feet, chin cleft, and downturned mouth corners
    without shifting the Step (B)/(C) head silhouette.
    """
    W = W.copy()
    skin = part == "skin"
    x, y, z = W[:, 0], W[:, 1], W[:, 2]
    ax = np.abs(x)
    sx = np.sign(x)

    # --- M160 Anatomical Volume Sculpting (Pass 8: pear/egg cheeks & jaw, tall bulbous nose, closed downturned mouth, heavy-lidded eyes, P1 forehead) ---
    # A. Target 4: Smooth rounded pear/egg cheeks & jaw — fill mid-cheek hollow & remove boxy lower-jaw corners (F1)
    # Restrict front_jaw strictly to y < 0.042 (fading out before rear neck collar) so no neck-edge vertex spikes!
    front_jaw = _smooth(0.045, 0.005, y) * _smooth(-0.144, -0.118, z) * skin
    # 0) Fill the inward mid-cheek hollow right below the cheekbone (bridges cheek_apple smoothly into jowl;
    #    stays below ear rows 360..400 so front ear width stays <= 34 px!)
    mid_cheek_fill = (
        np.exp(-((ax - 0.061) / 0.022) ** 2)
        * np.exp(-((y + 0.006) / 0.034) ** 2)
        * np.exp(-((z + 0.053) / 0.018) ** 2)
        * (1.0 - _smooth(-0.042, -0.030, z))
        * front_jaw
    )
    W[:, 0] += sx * 0.0058 * mid_cheek_fill
    W[:, 1] -= 0.0038 * mid_cheek_fill

    # 1) Continuous broad rounded pear/egg cheek-to-jowl sweep below the ears
    cheek_jowl_bridge = (
        np.exp(-((ax - 0.060) / 0.024) ** 2)
        * np.exp(-((y + 0.004) / 0.038) ** 2)
        * np.exp(-((z + 0.068) / 0.022) ** 2)
        * (1.0 - _smooth(-0.048, -0.036, z))
        * front_jaw
    )
    W[:, 0] += sx * 0.0076 * cheek_jowl_bridge
    W[:, 1] -= 0.0030 * cheek_jowl_bridge

    # Wide, full, heavy rounded jowl cushions on both sides (broad soft pear/egg outline matching F1!)
    jowl = (
        np.exp(-((ax - 0.058) / 0.030) ** 2)
        * np.exp(-((y + 0.004) / 0.040) ** 2)
        * np.exp(-((z + 0.084) / 0.027) ** 2)
        * (1.0 - _smooth(-0.052, -0.040, z))
        * front_jaw
    )
    W[:, 0] += sx * 0.0110 * jowl
    W[:, 1] -= 0.0044 * jowl
    W[:, 2] -= 0.0042 * jowl * _smooth(0.012, 0.028, ax)

    # Target 4 (Pass 10): Gentle lower-cheek/jowl roundness strictly lateral to mouth corners
    # (fades out before ax < 0.046 so Pass 9's clean viewer-left mouth commissure is completely untouched!)
    lower_cheek_full = (
        np.exp(-((ax - 0.064) / 0.022) ** 2)
        * _smooth(0.046, 0.058, ax)
        * np.exp(-((y + 0.008) / 0.036) ** 2)
        * np.exp(-((z + 0.086) / 0.022) ** 2)
        * front_jaw
    )
    W[:, 0] += sx * 0.0044 * lower_cheek_full
    W[:, 1] -= 0.0024 * lower_cheek_full
    W[:, 2] -= 0.0016 * lower_cheek_full

    # 2) Rounded lower jaw / chin shoulders curving smoothly into F1's broad heavy chin base
    jaw_shoulder = (
        np.exp(-((ax - 0.040) / 0.028) ** 2)
        * np.exp(-((y + 0.008) / 0.036) ** 2)
        * np.exp(-((z + 0.105) / 0.023) ** 2)
        * front_jaw
    )
    W[:, 0] += sx * 0.0078 * jaw_shoulder
    W[:, 1] -= 0.0030 * jaw_shoulder
    W[:, 2] -= 0.0068 * jaw_shoulder * _smooth(0.012, 0.028, ax)

    # Smoothly round the outer bottom-jaw corners inward & upward into F1's continuous curved pear/egg bowl
    jaw_corner_round = (
        _smooth(0.050, 0.070, ax)
        * np.exp(-((y + 0.004) / 0.038) ** 2)
        * np.exp(-((z + 0.106) / 0.020) ** 2)
        * front_jaw
    )
    W[:, 0] -= sx * 0.0038 * jaw_corner_round
    W[:, 2] += 0.0038 * jaw_corner_round

    # 3) Blunt the sharp downward V-chin point below chin_center (z < -0.114) while keeping chin_center on landmark
    chin_point = (
        np.exp(-((ax) / 0.024) ** 2)
        * _smooth(0.015, -0.018, y)
        * _smooth(-0.112, -0.128, z)
        * skin
    )
    W[:, 2] += 0.0056 * chin_point
    W[:, 1] += 0.0014 * chin_point

    # 4) Broader rounded double-chin / submental cushion directly beneath & behind chin (F1 heavy chin base!)
    dbl_chin = (
        np.exp(-((ax) / 0.055) ** 2)
        * np.exp(-((y - 0.012) / 0.044) ** 2)
        * np.exp(-((z + 0.118) / 0.026) ** 2)
        * _smooth(0.084, 0.042, y)
        * _smooth(-0.105, -0.112, z)
        * skin
    )
    W[:, 2] -= 0.0194 * dbl_chin
    W[:, 1] -= 0.0064 * dbl_chin
    # Broader rounded lateral fullness (F1 heavy chin base without square bottom blocks)
    W[:, 0] += sx * 0.0076 * dbl_chin * _smooth(0.010, 0.034, ax)

    # B. Target 2 (Pass 9): Rounder, plumper chunky bulbous nose ball & fuller upper bridge between the eyes
    #    (keeps front/side layout gates, nose_tip_before_lip <= 34 px, built_underside_lt60_px = 0!)
    nose_root_fwd = (
        np.exp(-((ax) / 0.0125) ** 2)
        * np.exp(-((z - 0.003) / 0.011) ** 2)
        * _smooth(-0.006, -0.018, y)
        * skin
    )
    W[:, 1] -= 0.0026 * nose_root_fwd

    # Fuller, broader vertical nasal bridge / dorsum column below nose_root down to supratip
    # Kept strictly behind nose_tip & below nose_root so side.nose_root & side.nose_tip stay <= 6 px!
    nose_dorsum = (
        np.exp(-((ax) / 0.0145) ** 2)
        * np.exp(-((z + 0.0175) / 0.0115) ** 2)
        * (1.0 - _smooth(-0.005, 0.001, z))
        * _smooth(-0.014, -0.028, y)
        * skin
    )
    W[:, 1] -= 0.0022 * nose_dorsum
    # Gently fill & widen upper-to-mid bridge sidewalls between the eyes (fades out at midline so nose_root stays pinned!)
    nose_bridge_sides = (
        np.exp(-((ax - 0.0135) / 0.0065) ** 2)
        * np.exp(-((z + 0.0105) / 0.0135) ** 2)
        * _smooth(0.004, 0.009, ax)
        * _smooth(-0.012, -0.024, y)
        * skin
    )
    W[:, 0] += sx * 0.0012 * nose_bridge_sides
    W[:, 1] -= 0.0008 * nose_bridge_sides

    # Target 2 (Pass 10): Rounder, softer central bulbous nose ball & fleshy underside droop matching F1/P1
    # while keeping front/side layout gates, nose_tip_before_lip <= 34 px, and built_underside_lt60_px = 0!
    nose_bulb = (
        np.exp(-((ax) / 0.0178) ** 2)
        * np.exp(-((y + 0.049) / 0.0185) ** 2)
        * np.exp(-((z + 0.0342) / 0.0125) ** 2)
        * _smooth(-0.022, -0.036, y)
        * skin
    )
    W[:, 1] -= 0.0040 * nose_bulb
    W[:, 2] -= 0.0014 * nose_bulb
    W[:, 0] += sx * 0.0031 * nose_bulb * _smooth(0.002, 0.012, ax)

    # Plumper, rounder drooping nasal infratip lobe & fleshy underside curve (strictly below nose_tip landmark z < -0.034
    # and strictly above profile lip_under_nose row y=320 so abs(chin_minus_lip) <= 10 px!)
    nose_infratip = (
        np.exp(-((ax) / 0.0172) ** 2)
        * np.exp(-((y + 0.045) / 0.0168) ** 2)
        * np.exp(-((z + 0.0360) / 0.0062) ** 2)
        * (1.0 - _smooth(-0.0358, -0.0334, z))
        * _smooth(-0.024, -0.035, y)
        * skin
    )
    W[:, 2] -= 0.0021 * nose_infratip
    W[:, 1] -= 0.0025 * nose_infratip

    # Full rounded columella/septum hanging in the center (|x| < 0.0100) strictly below nose_tip landmark
    columella = (
        np.exp(-((ax) / 0.0100) ** 2)
        * np.exp(-((y + 0.044) / 0.0145) ** 2)
        * np.exp(-((z + 0.0370) / 0.0060) ** 2)
        * (1.0 - _smooth(-0.0358, -0.0334, z))
        * _smooth(-0.024, -0.034, y)
        * skin
    )
    W[:, 2] -= 0.0013 * columella
    W[:, 1] -= 0.0016 * columella

    # Pass 11 Target 2: Subtle central nose-tip fleshy overhang/roundness toward F1's plump nose tip
    # (focused tightly on central tip ball |x| < 0.012, fading above z=-0.041 so profile row y=320 stays 100% clean!)
    nose_tip_overhang = (
        np.exp(-((ax) / 0.0118) ** 2)
        * np.exp(-((y + 0.049) / 0.0135) ** 2)
        * np.exp(-((z + 0.0358) / 0.0052) ** 2)
        * (1.0 - _smooth(-0.0352, -0.0324, z))
        * _smooth(-0.0408, -0.0382, z)
        * _smooth(-0.028, -0.038, y)
        * skin
    )
    W[:, 2] -= 0.0011 * nose_tip_overhang
    W[:, 1] -= 0.0016 * nose_tip_overhang

    # Keep flanking nostril arches subtly higher than the drooping central ball so the nose reads as a rounded ball
    nostril_arch = (
        np.exp(-((ax - 0.0130) / 0.0055) ** 2)
        * np.exp(-((y + 0.039) / 0.010) ** 2)
        * np.exp(-((z + 0.0362) / 0.0055) ** 2)
        * _smooth(-0.024, -0.033, y)
        * skin
    )
    W[:, 2] += 0.0001 * nostril_arch

    # Plump, rounded fleshy nostril wings (alae): fuller lower-outer lobes without flat/angular outer rim
    alar_wing = (
        np.exp(-((ax - 0.0185) / 0.0080) ** 2)
        * np.exp(-((y + 0.036) / 0.0115) ** 2)
        * np.exp(-((z + 0.0320) / 0.0090) ** 2)
        * _smooth(-0.016, -0.028, y)
        * skin
    )
    W[:, 0] -= sx * 0.0002 * alar_wing
    W[:, 1] -= 0.0033 * alar_wing
    W[:, 2] -= 0.0012 * alar_wing

    # Gently tuck outer alar flare inward without pinching the bottom rim upward (keeps nose_wing_left <= 8 px)
    alar_narrow = (
        np.exp(-((ax - 0.0238) / 0.0068) ** 2)
        * np.exp(-((y + 0.034) / 0.011) ** 2)
        * np.exp(-((z + 0.0320) / 0.0090) ** 2)
        * _smooth(-0.016, -0.026, y)
        * skin
    )
    W[:, 0] -= sx * 0.0015 * alar_narrow

    # Subtle curved alar crease separating rounded nostril wing from cheek
    alar_crease = (
        np.exp(-((ax - 0.0262) / 0.0038) ** 2)
        * np.exp(-((y + 0.030) / 0.011) ** 2)
        * np.exp(-((z + 0.0315) / 0.0095) ** 2)
        * _smooth(-0.014, -0.024, y)
        * skin
    )
    W[:, 1] += 0.0014 * alar_crease

    # Local 4-iter smoothing on alar-cheek seam + gentle 3-iter clay rounding on nose ball & alar lobes
    alar_smooth_w = (
        np.exp(-((ax - 0.0250) / 0.0068) ** 2)
        * np.exp(-((z + 0.0320) / 0.011) ** 2)
        * _smooth(-0.014, -0.024, y)
        * skin
    )
    if alar_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, alar_smooth_w, iters=4, lam=0.45)

    nose_lobe_smooth_w = (
        (1.0 - _smooth(0.022, 0.029, ax))
        * _smooth(-0.045, -0.039, z)
        * (1.0 - _smooth(-0.025, -0.019, z))
        * _smooth(-0.022, -0.032, y)
        * skin
    )
    if nose_lobe_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, nose_lobe_smooth_w, iters=2, lam=0.28)

    # C. Plump rounded mid-cheeks (smooths out the angular malar cheekbone shelf!)
    cheek_apple = (
        np.exp(-((ax - 0.054) / 0.022) ** 2)
        * np.exp(-((y + 0.014) / 0.028) ** 2)
        * np.exp(-((z + 0.038) / 0.022) ** 2)
        * _smooth(0.020, -0.008, y)
        * skin
    )
    W[:, 1] -= 0.0056 * cheek_apple
    W[:, 0] += sx * 0.0032 * cheek_apple

    # Local Laplacian fairing strictly on the mid-cheek & lateral jowl sweep to remove angular facets/pinches
    cheek_smooth_w = (
        _smooth(0.032, 0.044, ax)
        * (1.0 - _smooth(0.078, 0.088, ax))
        * _smooth(-0.116, -0.098, z)
        * (1.0 - _smooth(-0.016, -0.006, z))
        * _smooth(0.022, -0.006, y)
        * skin
    )
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er = eyes[side]["r"]
        cheek_smooth_w *= _smooth(er * 1.45, er * 1.95, np.linalg.norm(W - ec, axis=1))
    if cheek_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, cheek_smooth_w, iters=8, lam=0.48)

    # Target 4 (Pass 9): Smooth vertical pre-auricular cheek ridge directly in front of each ear (Sheet 3 3x)
    # Ears are separate meshes added afterward, so this fairs only the skin cheek-to-temple transition (ear_front <= 34 px).
    pre_aur_smooth_w = (
        _smooth(0.048, 0.058, ax)
        * _smooth(-0.088, -0.072, z)
        * (1.0 - _smooth(0.010, 0.024, z))
        * _smooth(-0.032, -0.012, y)
        * (1.0 - _smooth(0.058, 0.078, y))
        * skin
    )
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er = eyes[side]["r"]
        pre_aur_smooth_w *= _smooth(er * 1.50, er * 1.95, np.linalg.norm(W - ec, axis=1))
    if pre_aur_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, pre_aur_smooth_w, iters=14, lam=0.50)

    # D. Target 2: Firm broad gently downturned closed mouth seam, zero viewer-left corner notch,
    #    thick rounded lower-lip cushion (NO wavy M-shaped protruding shelf!), and clean cigar wrap (F1)
    # Broad, smooth downturned frown curve across viewer-left mouth half (eliminates localized kink at corner)
    vl_frown_slope = (
        _smooth(0.008, -0.042, x)
        * (1.0 - _smooth(0.044, 0.058, -x))
        * np.exp(-((z + 0.074) / 0.014) ** 2)
        * _smooth(-0.008, -0.024, y)
        * skin
    )
    W[:, 2] -= 0.0034 * vl_frown_slope

    # Gently smooth upper lip skin strictly ABOVE the parting edge (z > -0.059) so rest_gap_mm stays <= 0.30 mm!
    ulip_smooth_w = (
        (1.0 - _smooth(0.032, 0.046, ax))
        * _smooth(-0.0585, -0.0535, z)
        * (1.0 - _smooth(-0.047, -0.041, z))
        * _smooth(-0.010, -0.022, y)
        * skin
    )
    if ulip_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, ulip_smooth_w, iters=4, lam=0.42)

    # Firm, smooth fleshy upper lip pillow draping cleanly over the closed seam & top of the cigar
    upper_lip_roll = (
        _smooth(-0.046, -0.026, x)
        * (1.0 - _smooth(0.034, 0.048, x))
        * np.exp(-((z + 0.0704) / 0.0048) ** 2)
        * _smooth(-0.0738, -0.0710, z)
        * (1.0 - _smooth(-0.0665, -0.0635, z))
        * _smooth(-0.014, -0.025, y)
        * skin
    )
    W[:, 1] -= 0.0068 * upper_lip_roll
    # Subtle central upper-lip tubercle cushion matching F1's firm clay upper lip
    upper_tubercle = (
        np.exp(-((ax) / 0.0155) ** 2)
        * np.exp(-((z + 0.0708) / 0.0034) ** 2)
        * _smooth(-0.0738, -0.0714, z)
        * (1.0 - _smooth(-0.0670, -0.0644, z))
        * _smooth(-0.014, -0.025, y)
        * skin
    )
    W[:, 1] -= 0.0024 * upper_tubercle

    # Pass 12 Target 1: Gentle Laplacian fairing along center-left mouth-slit margins BEFORE seam seating
    # so slight waviness along the center-left lip border smooths into a clean continuous downturned scowl curve!
    frown_z = -0.0740 - 0.0034 * _smooth(0.008, -0.042, x)
    slit_fair_w = (
        _smooth(-0.040, -0.026, x)
        * (1.0 - _smooth(0.006, 0.015, x))
        * np.exp(-((W[:, 2] - frown_z) / 0.0048) ** 2)
        * _smooth(-0.012, -0.022, y)
        * skin
    )
    if slit_fair_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, slit_fair_w, iters=3, lam=0.36)

    # Firmly seat upper & lower lip edges together along the closed inner mouth seam (fading smoothly before viewer-left
    # commissure x < -0.024 so upper & lower vertices NEVER cross/fold into a horizontal crease pocket at the corner!)
    z_cur = W[:, 2].copy()
    dz_seam = z_cur - frown_z
    upper_edge_seat = (
        _smooth(-0.036, -0.022, x)
        * (1.0 - _smooth(0.006, 0.016, x))
        * np.exp(-(dz_seam / 0.0032) ** 2)
        * _smooth(-0.0004, 0.0004, dz_seam)
        * _smooth(-0.012, -0.022, y)
        * skin
    )
    W[:, 2] -= 0.0015 * upper_edge_seat
    lower_edge_seat = (
        _smooth(-0.036, -0.022, x)
        * (1.0 - _smooth(0.006, 0.016, x))
        * np.exp(-(dz_seam / 0.0032) ** 2)
        * (1.0 - _smooth(-0.0004, 0.0004, dz_seam))
        * _smooth(-0.012, -0.022, y)
        * skin
    )
    W[:, 2] += 0.0015 * lower_edge_seat

    # Gentle viewer-left commissure forward fill & non-folding taper (zero pinched flap or dark crease pocket!)
    vl_corner_close = (
        np.exp(-((x + 0.036) / 0.012) ** 2)
        * np.exp(-(dz_seam / 0.0075) ** 2)
        * _smooth(-0.006, -0.018, y)
        * skin
    )
    W[:, 1] -= 0.0026 * vl_corner_close
    W[:, 2] -= 0.0005 * vl_corner_close * _smooth(-0.0004, 0.0022, dz_seam)
    W[:, 2] += 0.0006 * vl_corner_close * (1.0 - _smooth(-0.0022, 0.0004, dz_seam))

    # Thick, broad, rounded lower-lip cushion (eliminates the thin wavy M-shaped curled-out shelf of P7!)
    lower_lip = (
        _smooth(-0.046, -0.028, x)
        * (1.0 - _smooth(0.034, 0.048, x))
        * np.exp(-((z + 0.0785) / 0.0098) ** 2)
        * _smooth(-0.0705, -0.0740, z)
        * _smooth(-0.012, -0.024, y)
        * skin
    )
    W[:, 1] -= 0.0058 * lower_lip
    W[:, 2] -= 0.0012 * lower_lip * _smooth(-0.0760, -0.0840, z)

    # Gentle broad rounded vermilion cushion on the lower lip (vertical thickness instead of a thin protruding ledge!)
    lip_roll = (
        _smooth(-0.044, -0.024, x)
        * (1.0 - _smooth(0.032, 0.046, x))
        * np.exp(-((z + 0.0782) / 0.0074) ** 2)
        * _smooth(-0.0715, -0.0745, z)
        * (1.0 - _smooth(-0.0845, -0.0895, z))
        * _smooth(-0.014, -0.025, y)
        * skin
    )
    W[:, 1] -= 0.0036 * lip_roll

    # Pass 11/12 Target 1: Fuller rolled fleshy lower-lip cushion (central-to-VL) with brighter smooth upper-bevel roll
    # Fades out smoothly before VL mouth commissure and before VR cigar entry (x > +0.014)!
    lower_lip_cushion = (
        _smooth(-0.038, -0.022, x)
        * (1.0 - _smooth(0.004, 0.016, x))
        * np.exp(-((z + 0.0786) / 0.0056) ** 2)
        * _smooth(-0.0725, -0.0752, z)
        * (1.0 - _smooth(-0.0840, -0.0880, z))
        * _smooth(-0.014, -0.025, y)
        * skin
    )
    W[:, 1] -= 0.0038 * lower_lip_cushion
    W[:, 2] += 0.0012 * lower_lip_cushion * (1.0 - _smooth(-0.0792, -0.0758, z))
    W[:, 2] -= 0.0009 * lower_lip_cushion * _smooth(-0.0780, -0.0835, z)

    llip_cush_smooth_w = (
        _smooth(-0.038, -0.024, x)
        * (1.0 - _smooth(0.004, 0.014, x))
        * _smooth(-0.0865, -0.0825, z)
        * (1.0 - _smooth(-0.0758, -0.0738, z))
        * _smooth(-0.014, -0.024, y)
        * skin
    )
    if llip_cush_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, llip_cush_smooth_w, iters=3, lam=0.38)

    # Pass 12 Target 1: Post-cushion continuous mouth-slit fairing along the upper-lip border (x in [-0.044, +0.014])
    # so the upper-lip seam flows as one smooth downturned scowl curve WITHOUT flattening the rolled lower-lip bevel!
    slit_post_fair_w = (
        _smooth(-0.044, -0.032, x)
        * (1.0 - _smooth(0.006, 0.014, x))
        * np.exp(-((W[:, 2] - frown_z) / 0.0052) ** 2)
        * _smooth(-0.0010, 0.0015, W[:, 2] - frown_z)
        * _smooth(-0.012, -0.022, y)
        * skin
    )
    if slit_post_fair_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, slit_post_fair_w, iters=4, lam=0.40)

    # Pass 13 Target 2: Subtle rolled upper-lip cushion directly above the downturned mouth-slit curve
    # (especially across viewer-left to center) so the upper lip reads sculpted rather than transitioning flatly
    # into the dark mouth slit, without disturbing cigar seating (x > +0.014) or VL commissure (x < -0.038)
    dz_ulip = W[:, 2] - frown_z
    ulip_ridge = (
        _smooth(-0.038, -0.022, x)
        * (1.0 - _smooth(0.004, 0.014, x))
        * np.exp(-((dz_ulip - 0.0044) / 0.0033) ** 2)
        * _smooth(0.0008, 0.0024, dz_ulip)
        * (1.0 - _smooth(0.0080, 0.0115, dz_ulip))
        * _smooth(-0.014, -0.025, y)
        * skin
    )
    W[:, 1] -= 0.0028 * ulip_ridge
    W[:, 2] += 0.00045 * ulip_ridge * _smooth(0.0036, 0.0062, dz_ulip)
    W[:, 2] -= 0.00035 * ulip_ridge * (1.0 - _smooth(0.0018, 0.0040, dz_ulip))

    # Gentle local Laplacian fairing on viewer-right lower-lip cigar-entry transition & viewer-left corner blend
    cigar_lip_smooth_w = (
        (
            _smooth(0.008, 0.016, x) * (1.0 - _smooth(0.034, 0.044, x))
            + _smooth(-0.046, -0.038, x) * (1.0 - _smooth(-0.032, -0.024, x))
        )
        * _smooth(-0.089, -0.082, z)
        * (1.0 - _smooth(-0.0745, -0.0725, z))
        * _smooth(-0.012, -0.024, y)
        * skin
    )
    cigar_lip_smooth_w = np.clip(cigar_lip_smooth_w, 0.0, 1.0)
    if cigar_lip_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, cigar_lip_smooth_w, iters=3, lam=0.38)

    # Target 1 (Pass 9): Dedicated smooth fairing across the outer viewer-left mouth commissure (x in [-0.048, -0.025],
    # z in [-0.086, -0.068]) so the lip seam tapers cleanly into F1's single soft downturned corner shadow with zero fold!
    vl_comm_smooth_w = (
        _smooth(-0.050, -0.042, x)
        * (1.0 - _smooth(-0.028, -0.020, x))
        * _smooth(-0.087, -0.081, z)
        * (1.0 - _smooth(-0.071, -0.065, z))
        * _smooth(-0.008, -0.020, y)
        * skin
    )
    if vl_comm_smooth_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, vl_comm_smooth_w, iters=5, lam=0.45)

    # Soft sculpted labiomental roll groove directly beneath thick lower lip cushion (softer so lower lip never looks curled out)
    labiomental = (
        np.exp(-((ax) / 0.028) ** 2)
        * np.exp(-((z + 0.0882) / 0.0050) ** 2)
        * _smooth(-0.010, -0.024, y)
        * skin
    )
    W[:, 1] += 0.0024 * labiomental

    # Soft rounded chin-cleft pillow below mentolabial crease (keeps chin_center <= 8 px & even_under_the_lip clean)
    chin_pad = (
        np.exp(-((ax) / 0.028) ** 2)
        * np.exp(-((z + 0.0962) / 0.0125) ** 2)
        * _smooth(-0.008, -0.022, y)
        * skin
    )
    W[:, 1] -= 0.0032 * chin_pad
    W[:, 2] += 0.0010 * chin_pad

    # E. Target 1 (Pass 10): Gentle crown dome lift toward F1 (Crown y=50 -> ~41..43) & broader upper-temple dome curve
    #    (keeping dome_rms <= 0.80 px, dome_ge250_px = 0, front layout <= 8 px, and side.forehead_fullest <= 6.0 px!)
    crown_lift = (
        np.exp(-((ax) / 0.072) ** 2)
        * _smooth(0.044, 0.088, z)
        * _smooth(-0.028, 0.015, y)
        * _smooth(0.145, 0.085, y)
        * skin
    )
    W[:, 2] += 0.0030 * crown_lift

    dome_lat_full = (
        ((ax / 0.056) ** 2)
        * np.exp(-((ax) / 0.072) ** 2)
        * np.exp(-((z - 0.066) / 0.034) ** 2)
        * _smooth(-0.036, 0.004, y)
        * _smooth(0.125, 0.075, y)
        * skin
    )
    W[:, 0] += sx * 0.0056 * dome_lat_full
    W[:, 2] += 0.0022 * dome_lat_full

    # Upper forehead profile fullness (trimmed slightly so side.forehead_fullest stays comfortably <= 6.0 px!)
    forehead_fwd = (
        np.exp(-((ax) / 0.058) ** 2)
        * np.exp(-((z - 0.050) / 0.026) ** 2)
        * _smooth(0.020, 0.034, z)
        * _smooth(0.045, 0.005, y)
        * skin
    )
    W[:, 1] -= 0.0052 * forehead_fwd

    # Smooth dome fairing strictly on the upper bald dome outline (z > 0.042) to keep dome_rms <= 0.65 px
    # and side.crown <= 6 px
    dome_fair_w = _smooth(0.042, 0.060, z) * _smooth(-0.034, 0.006, y) * _smooth(0.105, 0.068, y) * skin
    if dome_fair_w.max() > 1e-4:
        W = _laplacian_smooth_field(W, polys, dome_fair_w, iters=7, lam=0.48)

    # Pin rear occipital back_of_skull cleanly to sal_table.json (keeps side_all_le_6px = True!)
    occ_w = _smooth(0.125, 0.165, y) * _smooth(-0.045, 0.015, z) * skin
    W[:, 1] -= 0.0030 * occ_w
    W[:, 2] += 0.0042 * occ_w

    # Refresh coordinates after volume sculpting
    x, y, z = W[:, 0], W[:, 1], W[:, 2]
    ax = np.abs(x)

    # Outward normals on current laid-out mesh
    N = np.zeros_like(W)
    for p in polys:
        v0, v1, v2 = W[p[0]], W[p[1]], W[p[2]]
        fn = np.cross(v1 - v0, v2 - v0)
        for idx in p:
            N[idx] += fn
    N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)

    front = _smooth(0.015, -0.010, y) * skin
    disp_n = np.zeros(len(W), dtype=np.float64)

    # 1. Target 3 (Pass 10): Crisp glabella 11s (two gently converging vertical frown creases between inner brows + plump central pad)
    t_g11 = np.clip((z - 0.009) / 0.024, 0.0, 1.0)
    x_g11 = 0.0064 + 0.0034 * t_g11
    g11 = (
        np.exp(-((ax - x_g11) / 0.0021) ** 2)
        * np.exp(-((z - 0.0205) / 0.0110) ** 2)
        * front
    )
    g_mid = (
        np.exp(-((ax) / 0.0048) ** 2)
        * np.exp(-((z - 0.0205) / 0.0105) ** 2)
        * front
    )
    g_horiz = (
        np.exp(-((ax) / 0.0120) ** 2)
        * np.exp(-((z - 0.0075) / 0.0020) ** 2)
        * front
    )
    disp_n += -0.0046 * g11 + 0.0022 * g_mid - 0.0018 * g_horiz

    # 2. Pass 13 Target 3: Two soft, low-amplitude horizontal forehead worry creases above the brow ridge
    # matching F1's expression lines (strictly on front forehead y < 0.036, |x| < 0.058, z in [0.031, 0.064]
    # so dome_rms stays <= 0.80 px and dome_ge250_px == 0)
    fh_front = _smooth(0.036, 0.006, y) * skin
    fh_env = _smooth(0.058, 0.038, ax) * _smooth(0.031, 0.037, z) * _smooth(0.064, 0.056, z) * fh_front
    for z_arc, amp, x_w, arch_lift in (
        (0.0405, 0.0018, 0.052, 0.0015),
        (0.0518, 0.0015, 0.046, 0.0012),
    ):
        x_env = _smooth(x_w + 0.008, x_w - 0.012, ax)
        z_curve = z_arc + arch_lift * np.exp(-((ax - 0.023) / 0.018) ** 2) - 0.0036 * (ax / 0.052) ** 2
        dz_fh = z - z_curve
        groove_fh = np.exp(-(dz_fh / 0.0026) ** 2)
        cush_fh = np.exp(-((dz_fh - 0.0038) / 0.0030) ** 2)
        disp_n += (-amp * groove_fh + 0.28 * amp * cush_fh) * fh_env * x_env

    # 3. Heavy-lidded poker-table eyes: lowered resting upper eyelid covering top ~25-30% of iris,
    #    fleshy upper-lid hood, thicker lower eyelid rim & puffy under-eye pouches matching F1
    #    (clear_eyes() and blink calibration run downstream, preserving closed lids showing_at_1 = 0!)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er = eyes[side]["r"]
        dx_e = x - ec[0]
        dz_e = z - ec[2]
        d_eye = np.linalg.norm(W - ec, axis=1)
        # Pass 12 Target 2: Rounder upper-lid arch over pupil (less horizontally flat) while preserving
        # heavy-lidded outer drape & 0 blink sclera leak at 6x closed lids!
        upper_lid_drop = (
            np.exp(-((dx_e) / 0.0210) ** 2)
            * _smooth(0.0012, 0.0042, dz_e)
            * (1.0 - _smooth(0.0125, 0.0185, dz_e))
            * _smooth(ec[1] + 0.004, ec[1] - 0.008, y)
            * skin
        )
        lid_arch_profile = 0.00055 + 0.00275 * np.clip((dx_e / 0.0135) ** 2, 0.0, 1.2)
        W[:, 2] -= lid_arch_profile * upper_lid_drop
        W[:, 1] -= 0.0008 * upper_lid_drop
        # Slightly rounder lower eyelid rim hugging bottom of iris like F1
        lower_lid_lift = (
            np.exp(-((dx_e) / 0.0155) ** 2)
            * _smooth(-0.0018, -0.0048, dz_e)
            * (1.0 - _smooth(-0.0105, -0.0155, dz_e))
            * _smooth(ec[1] + 0.004, ec[1] - 0.008, y)
            * skin
        )
        lower_lid_profile = 0.00075 + 0.00055 * np.clip((dx_e / 0.0135) ** 2, 0.0, 1.0)
        W[:, 2] += lower_lid_profile * lower_lid_lift
        W[:, 1] -= 0.0011 * lower_lid_lift
        # Heavy fleshy arched upper-lid hood draping over lowered upper lid (matching F1!)
        dz_hood_arc = dz_e - (0.0110 - 0.0052 * (dx_e / 0.020) ** 2)
        hood = (
            np.exp(-((dx_e) / 0.0205) ** 2)
            * np.exp(-(dz_hood_arc / 0.0056) ** 2)
            * _smooth(er * 1.12, er * 1.30, d_eye)
            * front
        )
        disp_n += 0.0068 * hood
        W[:, 2] -= 0.0024 * hood * (0.48 + 0.52 * np.clip((dx_e / 0.016) ** 2, 0.0, 1.0))
        # Arched crease directly below upper-lid hood
        dz_hc_arc = dz_e - (0.0074 - 0.0046 * (dx_e / 0.019) ** 2)
        hood_crease = (
            np.exp(-((dx_e) / 0.0185) ** 2)
            * np.exp(-(dz_hc_arc / 0.0024) ** 2)
            * _smooth(er * 1.07, er * 1.22, d_eye)
            * front
        )
        disp_n -= 0.0026 * hood_crease
        # Pass 12 Target 2: Fuller, plumper curved lower eye-bag pillow roll beneath lower lid margin (matches F1!)
        dz_bag_arc = dz_e + (0.0110 - 0.0042 * (dx_e / 0.020) ** 2)
        bag = (
            np.exp(-((dx_e) / 0.0205) ** 2)
            * np.exp(-(dz_bag_arc / 0.0058) ** 2)
            * _smooth(er * 1.07, er * 1.24, d_eye)
            * front
        )
        # Clear curved tear-trough / infraorbital crease directly beneath the puffy pouch
        dz_trough_arc = dz_e + (0.0188 - 0.0046 * (dx_e / 0.023) ** 2)
        trough = (
            np.exp(-((dx_e) / 0.0230) ** 2)
            * np.exp(-(dz_trough_arc / 0.0036) ** 2)
            * _smooth(er * 1.18, er * 1.38, d_eye)
            * front
        )
        disp_n += 0.0104 * bag - 0.0058 * trough
        W[:, 1] -= 0.0018 * bag
        # Crow's feet radiating at outer eye corner
        sgn = 1.0 if side == "L" else -1.0
        ox_e = dx_e * sgn - 0.018
        cf_env = _smooth(-0.002, 0.004, ox_e) * _smooth(0.022, 0.012, ox_e) * front
        for slope in (-0.30, 0.0, 0.30):
            disp_n -= 0.0010 * np.exp(-((dz_e - slope * ox_e) / 0.0018) ** 2) * cf_env

    # 4. Deep curved nasolabial folds (sweeping from rounded nose wings down past mouth corners)
    t_nlf = np.clip((-0.030 - z) / 0.048, 0.0, 1.0)
    x_nlf = 0.026 + 0.022 * (t_nlf ** 0.85)
    nlf_env = _smooth(-0.024, -0.034, z) * _smooth(-0.092, -0.076, z) * front
    nlf_groove = np.exp(-((ax - x_nlf) / 0.0042) ** 2) * nlf_env
    nlf_puff = np.exp(-((ax - (x_nlf + 0.0095)) / 0.0085) ** 2) * nlf_env
    disp_n += -0.0054 * nlf_groove + 0.0050 * nlf_puff

    # 5. Marionette creases & downturned mouth corners (M156 3(g))
    mar_env = _smooth(-0.064, -0.072, z) * _smooth(-0.106, -0.090, z) * front
    mar_groove = np.exp(-((ax - 0.041) / 0.0048) ** 2) * mar_env
    disp_n -= 0.0028 * mar_groove

    # 6. Mentolabial crease (soft fold between thick lower lip cushion and chin pad) + subtle sculpted chin cleft (Target 4 Pass 10)
    mento = np.exp(-((ax) / 0.024) ** 2) * np.exp(-((z + 0.0850) / 0.0046) ** 2) * front
    disp_n -= 0.0020 * mento
    cleft = np.exp(-((ax) / 0.0046) ** 2) * np.exp(-((z + 0.1055) / 0.0085) ** 2) * front
    cleft_pillow = (
        np.exp(-((ax - 0.0115) / 0.0085) ** 2)
        * np.exp(-((z + 0.1050) / 0.0105) ** 2)
        * front
    )
    disp_n += -0.0026 * cleft + 0.0011 * cleft_pillow

    # Apply normal displacement cleanly (keep zero near silhouette edge where |N_y| is small)
    W = W + N * disp_n[:, None]
    return W
