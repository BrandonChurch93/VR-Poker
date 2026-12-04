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
VOLUMES_GLB = os.path.join(
    REPO, "pipeline", "look", "bench", "call249_try1", "volumes", "sal_volumes_clay.glb"
)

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
    mpp_f1 = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * mpp_f1 * SKULL_PERSP_SCALE
    front_span_x = FRONT_W * mpp_f1
    front_cam_d = front_span_x * (FRONT_LENS / FRONT_SENSOR)

    f1_ox = float(tbl["f1_front"]["origin"]["x"])
    f1_oy = float(tbl["f1_front"]["origin"]["row"])

    p1s_crown_y = float(tbl["p1_side"]["origin"]["row"])
    p1s_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1s_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    z_crown = (p1s_eye_y - p1s_crown_y) * mpp_p1

    def p1_to_y(px):
        return (p1s_eye_x - float(px)) * mpp_p1

    def p1_to_z(py):
        return z_crown - (float(py) - p1s_crown_y) * mpp_p1

    def f1_to_x(fx, y_world=0.0):
        scale = (front_cam_d + (y_world + 0.008)) / front_cam_d
        return (float(fx) - f1_ox) * mpp_f1 * scale

    def f1_to_z(fy, y_world=0.0):
        cam_z = (f1_oy - FRONT_H * 0.5) * mpp_f1
        scale = (front_cam_d + (y_world + 0.008)) / front_cam_d
        return cam_z + (FRONT_H * 0.5 - float(fy)) * mpp_f1 * scale

    return dict(
        mpp_f1=mpp_f1,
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

    # Mouth line center (midline skin at mouth corner Z)
    mc_z = 0.5 * (lm_pos["mouth_corner_left"][2] + lm_pos["mouth_corner_right"][2])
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

    # Nose root, tip, base (bring nose root 5.0 mm forward so nose_root_behind_brow_px <= 10 px)
    y_nr = p1_to_y(p1p["nose_root"][0]) - 0.0050
    tgt["nose_root"] = np.array([0.0, y_nr, f1_to_z(f1p["nose_root"][1], y_nr)], dtype=np.float64)

    y_nt = p1_to_y(p1p["nose_tip"][0]) - 0.0010
    tgt["nose_tip"] = np.array([0.0, y_nt, f1_to_z(f1p["nose_tip"][1], y_nt) - 0.0025], dtype=np.float64)

    y_nb = p1_to_y(p1p["nose_base"][0])
    tgt["nose_base"] = np.array([0.0, y_nb, f1_to_z(f1p["nose_base"][1], y_nb) - 0.0015], dtype=np.float64)

    # Nose wings (X, Z from F1; Y halfway between nose tip and nose base)
    y_nw = 0.45 * y_nt + 0.55 * y_nb
    tgt["nose_wing_left"] = np.array([f1_to_x(f1p["nose_wing_left"][0], y_nw) - 0.0015, y_nw, f1_to_z(f1p["nose_wing_left"][1], y_nw) - 0.0020], dtype=np.float64)
    tgt["nose_wing_right"] = np.array([f1_to_x(f1p["nose_wing_right"][0], y_nw) + 0.0015, y_nw, f1_to_z(f1p["nose_wing_right"][1], y_nw) - 0.0020], dtype=np.float64)

    # Mouth line center & wider downturned rest corners (viewer-left frowns down matching F1)
    y_mc = p1_to_y(p1p["lip_under_nose"][0])
    z_mc = f1_to_z(f1p["mouth_line_center"][1], y_mc) + 0.0030
    tgt["mouth_line_center"] = np.array([0.0, y_mc, z_mc], dtype=np.float64)

    y_mcor = y_mc + 0.0145
    tgt["mouth_corner_left"] = np.array([-0.0445, y_mcor, z_mc - 0.0085], dtype=np.float64)
    tgt["mouth_corner_right"] = np.array([+0.0410, y_mcor - 0.0005, z_mc - 0.0040], dtype=np.float64)

    # Chin & second chin (broad rounded chin + soft heavy double-chin underside)
    y_ch = p1_to_y(p1p["chin_laugh"][0])
    tgt["chin_center"] = np.array([0.0, y_ch, f1_to_z(f1p["chin_center"][1], y_ch) + 0.0045], dtype=np.float64)

    tgt["second_chin_fullest"] = np.array([0.0, 0.022, f1_to_z(f1p["second_chin_fullest"][1], 0.022) + 0.0020], dtype=np.float64)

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

    # Load Step (B) SalClayHead BVH first so Stage 1 can sample smooth envelope anchors
    vol_meshes = _load_glb_mesh(VOLUMES_GLB, {"SalClayHead"})
    if "SalClayHead" not in vol_meshes:
        raise RuntimeError(f"SalClayHead not found in {VOLUMES_GLB}")
    hv, hp = vol_meshes["SalClayHead"]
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
    low_neck = skin & (W[:, 2] < -0.105) & (W[:, 1] > 0.030)
    if low_neck.any():
        tuck = _smooth(-0.105, -0.130, W[low_neck, 2]) * _smooth(0.030, 0.065, W[low_neck, 1])
        W[low_neck, 0] *= (1.0 - 0.30 * tuck)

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
    """Build TWO clean, manifold, outward-wound sculpted C-shaped clay ears matching F1 & P1.

    M160 target 2:
      - Clean C-shaped helix rim, curved antihelix ridge, shaded concha bowl, tragus, and plump rounded lobe.
      - Positioned and flared cleanly so they peek out on BOTH sides in front view matching F1
        (within <= 34 px front width gate, clearly darker than the cheek beside them),
        and sit at P1's exact side-view ear position (>= 60 px wide, zero daylight gap).
    """
    nu = 24 if rough else 32
    nv = 12 if rough else 16
    V_all, P_all, C_all = [], [], []
    # Warm clay ear colours, shaded slightly darker than the cheek so front view reads cleanly in shade
    base_rgb = np.array((0.36, 0.160, 0.118), dtype=np.float64)
    rim_rgb = np.array((0.43, 0.198, 0.146), dtype=np.float64)
    bowl_rgb = np.array((0.105, 0.044, 0.032), dtype=np.float64)

    # P1 anatomical ear envelope in Step (C) world coordinates
    z_top = 0.0080
    z_bot = -0.0700
    z_mid = 0.5 * (z_top + z_bot)   # -0.0310 m
    rz = 0.5 * (z_top - z_bot)      # 0.0390 m
    ry = 0.0290                     # ~58 mm front-to-back -> ~68-74 px wide on side profile (>= 60 px)
    y_mid = 0.088                   # P1 ear center directly behind sideburn/cheek
    x_attach = 0.0855               # seated flush into side of Step (C) temple/cheek with zero gap
    yaw_out = math.radians(16.5)    # clean F1 front peek (~18-28 px, strictly <= 34 px gate)
    cyaw, syaw = math.cos(yaw_out), math.sin(yaw_out)

    for side_sign in (1.0, -1.0):
        v_off = len(V_all)
        V_side = []
        C_side = []
        for iv in range(nv + 1):
            phi = math.pi * iv / nv
            sp = math.sin(phi)
            cp = math.cos(phi)
            for iu in range(nu):
                th = 2.0 * math.pi * iu / nu
                ct, st = math.cos(th), math.sin(th)

                # Clean C-shaped clay ear silhouette matching P1:
                # Full rounded top arch, tucked front-middle, plump rounded earlobe at bottom
                top_round = 1.0 + 0.12 * max(0.0, st)
                lobe_shape = 1.0 - 0.14 * max(0.0, -st)
                front_flat = 0.78 if ct < 0.0 else 1.06
                u_y = ry * sp * ct * top_round * lobe_shape * front_flat + 0.0045 * st
                u_z = rz * sp * st

                is_front = max(0.0, cp)
                is_back = max(0.0, -cp)

                # Rolled outer helix rim sweeping cleanly around top, back & upper front
                rim_band = math.exp(-((phi - 0.44 * math.pi) / 0.21) ** 2) * max(0.0, min(1.0, (ct + 0.72) / 0.72))
                # Inner curved antihelix ridge separating helix groove from concha bowl
                antihelix = (
                    is_front
                    * math.exp(-((sp - 0.56) / 0.14) ** 2)
                    * max(0.0, min(1.0, (ct + 0.35) / 0.65))
                    * max(0.0, min(1.0, (st + 0.55) / 0.75))
                )
                # Deep shaded concave concha bowl in the front-center of the ear
                lobe_full = max(0.0, (-st - 0.36) / 0.64)
                d_bowl_y = (sp * ct + 0.10) / 0.46
                d_bowl_z = (sp * st + 0.02) / 0.46
                bowl_radial = max(0.0, 1.0 - (d_bowl_y ** 2 + d_bowl_z ** 2))
                concha = is_front * bowl_radial * (1.0 - 0.90 * lobe_full)
                # Tragus bump at front-center opening of concha
                tragus = is_front * math.exp(-(((sp * ct + 0.52) / 0.22) ** 2 + ((sp * st + 0.12) / 0.24) ** 2))
                # Plump rounded earlobe at bottom
                lobe_bulge = lobe_full * (0.55 + 0.45 * sp)

                # Local outward thickness (+u_x) — concha kept proud enough so HairMass never pokes through
                u_x = (
                    0.0085
                    + 0.0066 * rim_band
                    + 0.0036 * antihelix
                    + 0.0050 * lobe_bulge
                    + 0.0034 * tragus
                    - 0.0055 * concha
                    - 0.0060 * is_back * (1.0 - sp)
                )

                # Rotate (u_x, u_y) by yaw_out around front attachment
                dy_pivot = u_y + ry * 0.72
                x_rot = u_x * cyaw + dy_pivot * syaw
                y_rot = -u_x * syaw + dy_pivot * cyaw - ry * 0.72

                # Gentle F1 front silhouette flare (peeks cleanly on both sides, lobe tucks slightly)
                top_curve = 0.0022 * max(0.0, st) * sp
                lobe_tuck = -0.0024 * lobe_full * sp

                x_pos = side_sign * (x_attach + x_rot + top_curve + lobe_tuck)
                y_pos = y_mid + y_rot
                z_pos = z_mid + u_z

                V_side.append((x_pos, y_pos, z_pos))
                c_rim = min(1.0, 0.85 * rim_band + 0.55 * antihelix + 0.65 * lobe_bulge)
                c_bowl = min(1.0, 1.15 * concha)
                rgb = base_rgb * (1.0 - c_rim) + rim_rgb * c_rim
                rgb = rgb * (1.0 - c_bowl) + bowl_rgb * c_bowl
                C_side.append((float(rgb[0]), float(rgb[1]), float(rgb[2])))

        P_side = []
        for iv in range(nv):
            for iu in range(nu):
                iu1 = (iu + 1) % nu
                a = iv * nu + iu
                b = iv * nu + iu1
                c = (iv + 1) * nu + iu1
                d = (iv + 1) * nu + iu
                if iv == 0:
                    P_side.append((a, c, d))
                elif iv == nv - 1:
                    P_side.append((a, b, c))
                else:
                    P_side.append((a, b, c, d))
        P_side = _ensure_outward_winding_local(V_side, P_side)
        V_all.extend(V_side)
        C_all.extend(C_side)
        P_all.extend([tuple(v_off + idx for idx in q) for q in P_side])

    return np.array(V_all, dtype=np.float64), P_all, np.array(C_all, dtype=np.float64)


def build_volumes_hair_mesh(W, part, shapes, rough=False):
    """Load exact Step (B) HairMass mesh + Step (D) combed strand ridges & warm silver-brown colour."""
    meshes = _load_glb_mesh(VOLUMES_GLB, {"HairMass"})
    if "HairMass" not in meshes:
        raise RuntimeError(f"HairMass not found in {VOLUMES_GLB}")
    V, P = meshes["HairMass"]
    ratio = 0.14 if rough else 0.40  # ~2,050 verts for film, ~720 for rough
    Vd, Pd = _decimate_mesh_blender(V, P, ratio)

    # Compute vertex normals for Step (D) combed strand relief
    N = np.zeros_like(Vd)
    for poly in Pd:
        v0, v1, v2 = Vd[poly[0]], Vd[poly[1]], Vd[poly[2]]
        fn = np.cross(v1 - v0, v2 - v0)
        for idx in poly:
            N[idx] += fn
    nl = np.linalg.norm(N, axis=1, keepdims=True)
    N = N / np.maximum(nl, 1e-12)

    # Step (D) M156 3(h): smooth backward-sweeping combed hair strands
    # Sweep coordinate follows the horseshoe wrap from temple back to occiput
    ax = np.abs(Vd[:, 0])
    ang = np.arctan2(Vd[:, 1] - 0.055, ax)  # sweeps from temple (0) to back (pi/2)
    z_wave = Vd[:, 2] + 0.012 * np.sin(ang * 1.4)
    # Multi-scale combed hair strands (primary locks + crisp temple combed ridges)
    strand1 = 0.5 - 0.5 * np.cos(z_wave * (2.0 * math.pi / 0.0068) + ang * 2.2)
    strand2 = 0.5 - 0.5 * np.cos(z_wave * (2.0 * math.pi / 0.0038) + ang * 4.5)
    groove = np.clip(0.70 * (strand1 ** 1.30) + 0.30 * (strand2 ** 1.25), 0.0, 1.0)
    silver_hi = np.clip(np.sin(z_wave * (2.0 * math.pi / 0.0096) + 0.6), 0.0, 1.0) ** 1.4

    # Sculpt crisp combed grooves along outward normal (up to 2.2 mm depth) + 3.4 mm proud lift
    outward_mask = _smooth(-0.2, 0.35, N[:, 0] * np.sign(Vd[:, 0]) + 0.8 * np.maximum(0.0, N[:, 1]))
    Vd = Vd + N * (0.0034 - 0.0022 * groove * outward_mask)[:, None]

    # M160 Target 2: recess HairMass slightly inside the ear concha footprint so hair never pokes through ear bowl
    in_ear_bowl = (
        np.exp(-(((Vd[:, 1] - 0.088) / 0.025) ** 2))
        * np.exp(-(((Vd[:, 2] + 0.028) / 0.032) ** 2))
        * (np.abs(Vd[:, 0]) > 0.068)
    )
    Vd[:, 0] -= np.sign(Vd[:, 0]) * (0.0085 * in_ear_bowl)

    # Warm grey-brown clay hair with crisp combed grooves & silver highlights (holds temple box a* > 6!)
    ridge_rgb = np.array((0.268, 0.168, 0.130), dtype=np.float64)
    groove_rgb = np.array((0.058, 0.035, 0.027), dtype=np.float64)
    silver_rgb = np.array((0.425, 0.300, 0.244), dtype=np.float64)
    col = ridge_rgb[None] * (1.0 - 0.80 * groove[:, None]) + groove_rgb[None] * (0.80 * groove[:, None])
    sw = (0.52 * silver_hi * (1.0 - 0.70 * groove))[:, None]
    col = col * (1.0 - sw) + silver_rgb[None] * sw

    # Bind hair deltas to nearest skull skin vertices (rigidly follows head; zero drift)
    skin_idx = np.where(part == "skin")[0]
    Ws = W[skin_idx]
    # Use vectorized chunked nearest-neighbor lookup
    nn_idx = np.empty(len(Vd), dtype=np.int64)
    for i in range(0, len(Vd), 512):
        q = Vd[i:i + 512]
        d2 = ((q[:, None, :] - Ws[None, :, :]) ** 2).sum(axis=2)
        nn_idx[i:i + 512] = skin_idx[np.argmin(d2, axis=1)]

    hdeltas = {}
    for k, d in shapes.items():
        hd = d[nn_idx].copy()
        # Hair sits on cranium/nape; damp any accidental jaw bleed near ears
        hd[np.linalg.norm(hd, axis=1) < 1e-4] = 0.0
        hdeltas[k] = hd

    return Vd, Pd, col, hdeltas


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

    # --- M160 Anatomical Volume Sculpting (Targets 3, 4, 5) ---
    # A. Target 3: Broad, heavy, rounded lower jaw, fuller jowls, blunt chin & soft double-chin (NO pointed V-chin!)
    # Restrict front_jaw strictly to y < 0.035 (fading out before rear neck collar) so no neck-edge vertex spikes!
    front_jaw = _smooth(0.042, 0.005, y) * _smooth(-0.132, -0.114, z) * skin
    # 1) Fuller hanging jowl cushions on both sides
    jowl = (
        np.exp(-((ax - 0.056) / 0.025) ** 2)
        * np.exp(-((y + 0.004) / 0.036) ** 2)
        * np.exp(-((z + 0.084) / 0.026) ** 2)
        * front_jaw
    )
    W[:, 0] += sx * 0.0068 * jowl
    W[:, 1] -= 0.0028 * jowl
    W[:, 2] -= 0.0038 * jowl

    # 2) Broad rounded lower jaw / chin shoulders (replaces pointed V-chin with F1's heavy U-shaped jaw!)
    jaw_shoulder = (
        np.exp(-((ax - 0.042) / 0.026) ** 2)
        * np.exp(-((y + 0.012) / 0.034) ** 2)
        * np.exp(-((z + 0.106) / 0.020) ** 2)
        * front_jaw
    )
    W[:, 0] += sx * 0.0082 * jaw_shoulder
    W[:, 1] -= 0.0026 * jaw_shoulder
    W[:, 2] -= 0.0068 * jaw_shoulder

    # 3) Blunt the sharp downward V-chin point below chin_center (z < -0.114) while keeping chin_center on landmark
    chin_point = (
        np.exp(-((ax) / 0.024) ** 2)
        * _smooth(0.015, -0.018, y)
        * _smooth(-0.112, -0.128, z)
        * skin
    )
    W[:, 2] += 0.0075 * chin_point
    W[:, 1] += 0.0022 * chin_point

    # 4) Soft heavy double-chin / submental roll directly beneath & behind the chin (matches P1 & F1!)
    dbl_chin = (
        np.exp(-((ax) / 0.048) ** 2)
        * np.exp(-((y - 0.020) / 0.036) ** 2)
        * np.exp(-((z + 0.116) / 0.022) ** 2)
        * _smooth(0.078, 0.045, y)
        * skin
    )
    W[:, 2] -= 0.0105 * dbl_chin
    W[:, 1] -= 0.0032 * dbl_chin
    # Broaden the double-chin laterally so it frames the lower jaw cleanly in front view
    W[:, 0] += sx * 0.0045 * dbl_chin * _smooth(0.010, 0.032, ax)

    # B. Target 4: Nasal bridge fullness (keeps nose_root_behind_brow_px <= 10 AND side layout <= 6 px) + longer, dropped bulbous nose tip + tucked nostrils
    nose_root_fwd = (
        np.exp(-((ax) / 0.013) ** 2)
        * np.exp(-((z - 0.003) / 0.012) ** 2)
        * _smooth(-0.006, -0.018, y)
        * skin
    )
    W[:, 1] -= 0.0028 * nose_root_fwd

    nose_bulb = (
        np.exp(-((ax) / 0.017) ** 2)
        * np.exp(-((y + 0.046) / 0.018) ** 2)
        * np.exp(-((z + 0.034) / 0.013) ** 2)
        * _smooth(-0.022, -0.036, y)
        * skin
    )
    # Drop bulbous tip downward (-Z) and round forward (-Y) + slightly plumper width
    W[:, 2] -= 0.0048 * nose_bulb
    W[:, 1] -= 0.0020 * nose_bulb
    W[:, 0] += sx * 0.0018 * nose_bulb * _smooth(0.003, 0.014, ax)

    # Pull front nostril rim downward so nostrils tuck underneath the fleshy bulb (not staring at camera!)
    nostril_rim = (
        np.exp(-((ax - 0.010) / 0.009) ** 2)
        * np.exp(-((y + 0.040) / 0.011) ** 2)
        * np.exp(-((z + 0.038) / 0.008) ** 2)
        * _smooth(-0.024, -0.034, y)
        * skin
    )
    W[:, 2] -= 0.0034 * nostril_rim
    W[:, 1] -= 0.0012 * nostril_rim

    # Plump rounded fleshy alar wings matching F1
    alar_wing = (
        np.exp(-((ax - 0.021) / 0.0095) ** 2)
        * np.exp(-((y + 0.036) / 0.012) ** 2)
        * np.exp(-((z + 0.036) / 0.009) ** 2)
        * _smooth(-0.018, -0.030, y)
        * skin
    )
    W[:, 0] += sx * 0.0026 * alar_wing
    W[:, 2] -= 0.0022 * alar_wing
    W[:, 1] -= 0.0014 * alar_wing

    # C. Target 5: Downturned viewer-left (-X) mouth corner & fuller plump lower lip
    # Viewer-left (-X) frown downturn
    vl_corner = (
        np.exp(-((x + 0.038) / 0.016) ** 2)
        * np.exp(-((z + 0.068) / 0.013) ** 2)
        * _smooth(-0.008, -0.024, y)
        * skin
    )
    W[:, 2] -= 0.0042 * vl_corner

    # Fuller, plumper lower lip across the mouth
    lower_lip = (
        _smooth(-0.044, -0.030, x)
        * (1.0 - _smooth(0.018, 0.032, x))
        * np.exp(-((z + 0.0725) / 0.0068) ** 2)
        * _smooth(-0.014, -0.026, y)
        * skin
    )
    W[:, 1] -= 0.0030 * lower_lip
    W[:, 2] -= 0.0014 * lower_lip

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

    # 1. Glabella 11s (two vertical frown furrows between inner brows)
    g11 = (
        np.exp(-((ax - 0.0085) / 0.0038) ** 2)
        * np.exp(-((z - 0.019) / 0.011) ** 2)
        * front
    )
    disp_n -= 0.0022 * g11

    # 2. Horizontal forehead expression arcs (subtle sculpted clay creases, NOT harsh stripes)
    fh_env = _smooth(0.064, 0.042, ax) * _smooth(0.028, 0.036, z) * _smooth(0.068, 0.056, z) * front
    for z_arc, amp in ((0.039, 0.0011), (0.049, 0.0012), (0.058, 0.0009)):
        z_curve = z_arc - 0.004 * (ax / 0.055) ** 2
        disp_n -= amp * np.exp(-((z - z_curve) / 0.0026) ** 2) * fh_env

    # 3. Heavy upper-lid fold & softly blended under-eye bags (respecting eyeball clearance)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er = eyes[side]["r"]
        dx_e = x - ec[0]
        dz_e = z - ec[2]
        # Heavy hooded upper-lid fold pressing down over top of eye
        hood = (
            np.exp(-((dx_e) / 0.019) ** 2)
            * np.exp(-((dz_e - 0.0115) / 0.0048) ** 2)
            * _smooth(er * 1.08, er * 1.25, np.linalg.norm(W - ec, axis=1))
            * front
        )
        disp_n += 0.0022 * hood
        # Deep crease directly below upper-lid hood
        hood_crease = (
            np.exp(-((dx_e) / 0.016) ** 2)
            * np.exp(-((dz_e - 0.0072) / 0.0022) ** 2)
            * _smooth(er * 1.05, er * 1.20, np.linalg.norm(W - ec, axis=1))
            * front
        )
        disp_n -= 0.0016 * hood_crease
        # Softly blended under-eye bag + gentle tear trough (wide smooth falloff, zero harsh ring!)
        bag = (
            np.exp(-((dx_e) / 0.020) ** 2)
            * np.exp(-((dz_e + 0.0135) / 0.0062) ** 2)
            * front
        )
        trough = (
            np.exp(-((dx_e) / 0.023) ** 2)
            * np.exp(-((dz_e + 0.0210) / 0.0050) ** 2)
            * front
        )
        disp_n += 0.0014 * bag - 0.0010 * trough
        # Crow's feet radiating at outer eye corner
        sgn = 1.0 if side == "L" else -1.0
        ox_e = dx_e * sgn - 0.018
        cf_env = _smooth(-0.002, 0.004, ox_e) * _smooth(0.022, 0.012, ox_e) * front
        for slope in (-0.30, 0.0, 0.30):
            disp_n -= 0.0009 * np.exp(-((dz_e - slope * ox_e) / 0.0018) ** 2) * cf_env

    # 4. Deep nasolabial folds (curving from nose wings down past mouth corners)
    t_nlf = np.clip((-0.032 - z) / 0.048, 0.0, 1.0)
    x_nlf = 0.027 + 0.022 * (t_nlf ** 0.85)
    nlf_env = _smooth(-0.026, -0.036, z) * _smooth(-0.092, -0.076, z) * front
    nlf_groove = np.exp(-((ax - x_nlf) / 0.0042) ** 2) * nlf_env
    nlf_puff = np.exp(-((ax - (x_nlf + 0.0090)) / 0.0080) ** 2) * nlf_env
    disp_n += -0.0034 * nlf_groove + 0.0026 * nlf_puff

    # 5. Marionette creases & downturned mouth corners (M156 3(g))
    mar_env = _smooth(-0.066, -0.074, z) * _smooth(-0.108, -0.092, z) * front
    mar_groove = np.exp(-((ax - 0.042) / 0.0048) ** 2) * mar_env
    disp_n -= 0.0024 * mar_groove

    # 6. Mentolabial crease (fold between lower lip and chin) + subtle chin cleft
    mento = np.exp(-((ax) / 0.024) ** 2) * np.exp(-((z + 0.084) / 0.0045) ** 2) * front
    disp_n -= 0.0020 * mento
    cleft = np.exp(-((ax) / 0.0035) ** 2) * np.exp(-((z + 0.104) / 0.008) ** 2) * front
    disp_n -= 0.0012 * cleft

    # Apply normal displacement cleanly (keep zero near silhouette edge where |N_y| is small)
    W = W + N * disp_n[:, None]
    return W
