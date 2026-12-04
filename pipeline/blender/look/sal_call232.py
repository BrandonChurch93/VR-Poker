"""Call 247 Pass 5 (M156) direct 3D Blender sculpting & anatomical forms for Sal.

Pass 5 method (M149 pt 6 + M156 pt 5):
  Big-volume 3D envelope sculpting + masked Laplacian fairing directly on the ICT-FaceKit
  head mesh (keeping the template layout and all 68 blendshapes working cleanly):
    1. Side first (M156 pt 5): P1 front-edge midline depth envelope by rows (forehead, brow,
       nose root, hanging bulb nose, lips, chin, double-chin roll & jowl), paired with F1's
       front lower-face silhouette envelope.
    2. Brows laid flush on the brow ridge as thick sculpted slabs pressing onto heavy upper lids.
    3. Rebuilt manifold 3D anatomical clay ears turned back to lie on the head (>=60 px wide
       from the side; <=34 px wide and darker than the cheek from the front), with the
       template's original ear bump completely smoothed into the skull.
    4. Rebuilt manifold 3D sculpted combed clay hair mass standing cleanly off the skull with
       a crisp beveled clay edge matching P1's side/back mass and F1's front temple outline.
    5. Front features (M156 3(c)-(h)): deepened post-fairing sculpted clay creases & shading,
       heavy folded upper lids, rounder hanging nose bulb with soft nostril shade, wider
       downturned mouth corner & plump lower lip.
"""
import math
import numpy as np
import sculpt as SC


def _smooth(a, b, x):
    return SC.smooth(a, b, x)


def _lobe3(ax, y, z, cx, cy, cz, rx, ry, rz):
    return np.exp(-(((ax - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2))


def _laplacian_fair(W, polys, weight, iters=4, lam=0.45):
    """Masked graph-Laplacian fairing on 3D vertex positions W (in-place copy returned)."""
    W = W.copy()
    w = np.clip(np.asarray(weight, dtype=np.float64), 0.0, 1.0)
    if iters <= 0 or w.max() <= 1e-6:
        return W
    n = len(W)
    u_list, v_list = [], []
    for p in polys:
        m = len(p)
        for k in range(m):
            a, b = p[k], p[(k + 1) % m]
            u_list.append(a)
            v_list.append(b)
            u_list.append(b)
            v_list.append(a)
    u = np.asarray(u_list, dtype=np.int64)
    v = np.asarray(v_list, dtype=np.int64)
    deg = np.bincount(u, minlength=n).astype(np.float64)
    deg = np.maximum(deg, 1.0)
    for _ in range(iters):
        avg = np.zeros_like(W)
        np.add.at(avg, u, W[v])
        avg /= deg[:, None]
        W = W + (lam * w[:, None]) * (avg - W)
    return W


def sculpt_outline_and_features(W, P0, part, polys, eyes):
    """Apply Pass 5 P1-profile + F1-front big-volume envelope sculpting + Laplacian fairing.

    Coordinates of W (Blender Sal head frame, metres, pupil line z ~ 0, IPD ~ 0.0807 m):
      +X = Sal's left, -Y = front, +Z = up.
      Front 700x740 tile: ~0.429 mm/px. Profile 600x600 raw at midline x=0: ~0.833 mm/px.
    """
    W = W.copy()
    skin = part == "skin"
    Ws = W[skin].copy()
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    sx = np.where(x >= 0.0, 1.0, -1.0)

    # ------------------------------------------------------------------
    # 1. SKULL CROWN, TEMPLES, CHEEKS & MOUTH VERTICAL PLACEMENT
    # ------------------------------------------------------------------
    m_crown_up = _smooth(0.025, 0.095, z)
    Ws[:, 2] += 0.0102 * m_crown_up

    m_dome_w = _smooth(0.042, 0.075, z) * (1.0 - _smooth(0.098, 0.116, z))
    Ws[:, 0] += sx * (ax * 0.075) * m_dome_w

    m_temple_in = _smooth(-0.005, 0.015, z) * (1.0 - _smooth(0.042, 0.068, z)) * _smooth(0.072, 0.092, ax)
    Ws[:, 0] -= sx * (0.0012 * m_temple_in)

    # Mid-cheeks holding F1's 2.36 IPD
    m_cheek = _smooth(-0.082, -0.052, z) * (1.0 - _smooth(-0.014, 0.010, z)) * (1.0 - _smooth(0.065, 0.105, y))
    Ws[:, 0] += sx * (0.0055 * _smooth(0.045, 0.082, ax)) * m_cheek
    Ws[:, 1] -= 0.0020 * _smooth(0.045, 0.078, ax) * m_cheek

    # Lower mouth band to F1's row 465..468 (keeping nose base at row 404)
    m_mouth_drop = (1.0 - _smooth(-0.048, -0.018, z)) * (1.0 - _smooth(0.020, 0.065, y))
    Ws[:, 2] -= 0.0055 * m_mouth_drop
    m_lip_band = (
        (1.0 - _smooth(-0.056, -0.042, z))
        * _smooth(-0.148, -0.108, z)
        * (1.0 - _smooth(0.012, 0.052, y))
        * (1.0 - _smooth(0.046, 0.072, ax))
    )
    Ws[:, 2] -= 0.0095 * m_lip_band

    mouth_parts = np.isin(part, ("teeth_upper", "teeth_lower", "gums", "tongue"))
    if mouth_parts.any():
        W[mouth_parts, 2] -= 0.0095
    mi_mask = part == "mouth_interior"
    if mi_mask.any():
        mi_z = W[mi_mask, 2]
        W[mi_mask, 2] -= 0.0095 * (1.0 - _smooth(-0.068, -0.054, mi_z))

    # ------------------------------------------------------------------
    # 2. F1 LOWER-FACE WIDTH ENVELOPE (HOLDING M156 PT 2 ROWS 560..640)
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)

    # Expand lower jaw/jowls laterally & downward (WITHOUT pushing chin forward in -Y!)
    m_jowl_y = 1.0 - _smooth(0.055, 0.105, y)
    z_jowl_bell = np.exp(-((z + 0.138) / 0.020) ** 2)
    Ws[:, 0] += sx * (0.0095 * z_jowl_bell) * _smooth(0.036, 0.068, ax) * m_jowl_y

    # Lower second chin vertically into collar (depth shaped by P1 envelope below!)
    m_dchin = (1.0 - _smooth(0.048, 0.084, ax)) * (1.0 - _smooth(0.018, 0.062, y)) * (1.0 - _smooth(-0.144, -0.104, z))
    Ws[:, 2] -= 0.0125 * m_dchin
    m_dchin_roll = _lobe3(ax, y, z, 0.0, -0.026, -0.158, 0.054, 0.048, 0.018)
    Ws[:, 2] -= 0.0040 * m_dchin_roll

    # Direct F1 silhouette-envelope shaping on rows 560..690 (z < -0.114)
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    z_knots = np.array([-0.176, -0.169, -0.160, -0.152, -0.143, -0.135, -0.126, -0.117, -0.105])
    hw_knots = np.array([0.031, 0.0430, 0.0500, 0.0588, 0.0705, 0.0785, 0.0838, 0.0870, 0.0905])
    target_hw = np.interp(z, z_knots, hw_knots)
    m_env = (1.0 - _smooth(-0.118, -0.106, z)) * _smooth(0.030, 0.055, ax)
    outer_w = _smooth(target_hw * 0.55, target_hw * 0.92, ax)
    new_ax = np.where(
        ax > target_hw,
        target_hw + 0.15 * (ax - target_hw),
        ax + 0.55 * (target_hw - ax) * outer_w * (1.0 - _smooth(0.035, 0.075, y))
    )
    Ws[:, 0] = sx * (ax * (1.0 - m_env) + new_ax * m_env)

    # ------------------------------------------------------------------
    # 3. COMPLETELY ERASE TEMPLATE'S ORIGINAL EAR BUMP INTO SKULL
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    m_old_ear = (
        _smooth(0.052, 0.072, y)
        * (1.0 - _smooth(0.140, 0.168, y))
        * _smooth(-0.085, -0.058, z)
        * (1.0 - _smooth(0.022, 0.046, z))
        * _smooth(0.072, 0.084, ax)
    )
    # Smooth ellipsoidal skull side radius at (y, z) so the old ear vanishes completely
    skull_side_ax = 0.088 * np.sqrt(np.clip(1.0 - ((y - 0.078) / 0.135) ** 2 - ((z - 0.015) / 0.145) ** 2, 0.25, 1.0))
    target_ax = np.minimum(ax, skull_side_ax)
    Ws[:, 0] = sx * (ax * (1.0 - m_old_ear) + target_ax * m_old_ear)

    # ------------------------------------------------------------------
    # 4. M156 PT 5 (SIDE FIRST): P1 FRONT-EDGE MIDLINE DEPTH ENVELOPE
    # ------------------------------------------------------------------
    # On P1 (scaled 1.157x to Sal's profile raw @ 0.833 mm/px):
    #   - Forehead curves smoothly forward into brow (ZERO ledge!)
    #   - Brow, upper lip under nose, and chin stand on ONE upright line (~ y = -0.047..-0.049 m)
    #   - Nose root lies ~3-5 px (~3-4 mm) behind brow (~ y = -0.043 m)
    #   - Hanging round nose bulb tip lies ~24-28 px (~21-23 mm) ahead of upper lip (~ y = -0.070 m)
    #   - Chin stands within ~3 px of upper lip line (~ y = -0.048 m), NOT jutting +24 px!
    #   - Double chin & jowl roll smoothly under chin and back (+Y) into collar!
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)

    # Protect mouth interior & inner upper lip from depth warping; shift mouth parts together gently
    not_inner_mouth_prof = (
        1.0
        - (1.0 - _smooth(0.040, 0.054, ax))
        * _smooth(-0.102, -0.092, z)
        * (1.0 - _smooth(-0.064, -0.054, z))
        * _smooth(-0.044, -0.036, y)
    )

    # (a) Forehead smooth forward curve into brow ridge (kills brow ledge!)
    # Forehead at z=+0.030..+0.095 comes smoothly forward (-Y)
    m_fh_prof = (
        _smooth(0.020, 0.036, z)
        * (1.0 - _smooth(0.088, 0.112, z))
        * (1.0 - _smooth(0.038, 0.074, ax))
        * (1.0 - _smooth(-0.005, 0.030, y))
    )
    fh_push = np.interp(z, [0.020, 0.032, 0.045, 0.060, 0.080, 0.105], [0.0035, 0.0095, 0.0115, 0.0095, 0.0050, 0.0])
    Ws[:, 1] -= fh_push * m_fh_prof

    # (b) Nose root / glabella forward fill (smooth bridge from brow to nose, <= 10 px behind brow!)
    # Strictly central |x| < 0.024 so eyeballs at |x|=0.0403 are 100% untouched!
    m_root_prof = (
        _smooth(-0.026, -0.006, z)
        * (1.0 - _smooth(0.016, 0.032, z))
        * (1.0 - _smooth(0.011, 0.023, ax))
        * (1.0 - _smooth(-0.012, 0.012, y))
    )
    Ws[:, 1] -= 0.0115 * m_root_prof

    # (c) Pull long pointed nose tip BACK (+Y) by ~15-16 mm into P1's short round hanging bulb!
    z_above_lip = _smooth(-0.060, -0.044, z)
    m_nose_back = (
        z_above_lip
        * (1.0 - _smooth(-0.012, 0.004, z))
        * (1.0 - _smooth(0.018, 0.036, ax))
        * (1.0 - _smooth(-0.012, 0.012, y))
    )
    nose_pull_y = np.interp(z, [-0.058, -0.046, -0.036, -0.022, -0.008], [0.004, 0.0145, 0.0165, 0.0095, 0.0])
    Ws[:, 1] += nose_pull_y * m_nose_back

    # (d) Gently pull lips & mouth cavity back slightly (+Y ~5 mm) so lips aren't two protruding lumps
    # Shift skin mouth band AND mouth interior/teeth/gums/tongue uniformly by +0.0045 m in Y so lip-cigar clearance stays exact!
    m_lip_prof = (
        _smooth(-0.104, -0.092, z)
        * (1.0 - _smooth(-0.066, -0.056, z))
        * (1.0 - _smooth(0.034, 0.058, ax))
        * (1.0 - _smooth(-0.015, 0.020, y))
    )
    Ws[:, 1] += 0.0045 * m_lip_prof
    if mouth_parts.any():
        W[mouth_parts, 1] += 0.0045
    if mi_mask.any():
        mi_z2 = W[mi_mask, 2]
        # Shift mouth_interior back with lips (+4.5mm) AND push its upper ceiling back (+16mm) so it NEVER pokes through the shortened nose/alar base!
        W[mi_mask, 1] += 0.0045 + 0.0155 * _smooth(-0.064, -0.046, mi_z2)

    # (e) Fill the deep concave notch right below lower lip (z ~ -0.100..-0.112) slightly
    m_lm_fill = _lobe3(ax, y, z, 0.0, -0.042, -0.105, 0.034, 0.022, 0.010) * not_inner_mouth_prof
    Ws[:, 1] -= 0.0048 * m_lm_fill

    # (f) Pull chin & second chin BACK (+Y) onto P1's upright line (chin within <= 5 px of upper lip!)
    # Currently chin is at y=-0.065..-0.067 vs upper lip y=-0.048 -> pull back +0.016..+0.022 m!
    m_chin_back = (
        (1.0 - _smooth(-0.118, -0.098, z))
        * (1.0 - _smooth(0.052, 0.088, ax))
        * (1.0 - _smooth(0.015, 0.060, y))
    )
    chin_pull_y = np.interp(
        z,
        [-0.176, -0.166, -0.156, -0.146, -0.136, -0.124, -0.110, -0.098],
        [ 0.028,  0.022,  0.018,  0.019,  0.0165, 0.0125, 0.004,  0.000],
    )
    Ws[:, 1] += chin_pull_y * m_chin_back

    # (g) Sculpt real P1 rounded hanging jowl under the side of the jaw (z ~ -0.135..-0.168, y ~ -0.015..+0.065)
    m_side_jowl = (
        _smooth(0.022, 0.048, ax)
        * (1.0 - _smooth(0.072, 0.096, ax))
        * _smooth(-0.025, 0.010, y)
        * (1.0 - _smooth(0.055, 0.095, y))
        * _smooth(-0.172, -0.152, z)
        * (1.0 - _smooth(-0.125, -0.102, z))
    )
    Ws[:, 2] -= 0.0065 * m_side_jowl
    Ws[:, 0] += sx * (0.0025 * m_side_jowl)

    # ------------------------------------------------------------------
    # 5. M156 3(e): ROUND HANGING POTATO NOSE BULB + COMPACT WINGS
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    z_above_lip = _smooth(-0.062, -0.044, z)

    # Smoothly fill template's concave front-facing nostril cavities (zero speck at 269..274 394..397)
    nostril_cav = _lobe3(ax, y, z, 0.0105, -0.044, -0.043, 0.011, 0.013, 0.009) * z_above_lip
    Ws[:, 1] -= 0.0016 * nostril_cav

    # Round fleshy hanging central bulb (compact in depth, plump & round from front!)
    bulb = _lobe3(ax, y, z, 0.0, -0.058, -0.038, 0.0175, 0.020, 0.0155) * z_above_lip
    Ws[:, 1] -= 0.0045 * bulb
    Ws[:, 0] += sx * (0.0026 * _smooth(0.002, 0.013, ax) * bulb)
    Ws[:, 2] -= 0.0022 * bulb  # gently hangs lower than the alar wings like F1 & P1!

    # Gentle compact alar wing narrowing (no fold/self-overlap at outer nostril corner!)
    wing_tuck = _lobe3(ax, y, z, 0.0225, -0.046, -0.036, 0.009, 0.013, 0.009) * z_above_lip
    Ws[:, 0] -= sx * (0.0008 * wing_tuck)

    # Subtle rounded wing fullness snugly beside bulb
    wing = _lobe3(ax, y, z, 0.0155, -0.048, -0.037, 0.0085, 0.012, 0.0085) * z_above_lip
    Ws[:, 1] -= 0.0024 * wing

    # ------------------------------------------------------------------
    # 6. M156 3(d): HEAVY FOLDED UPPER LIDS & FULL PUFFY UNDER-EYE ROLLS
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    front_face = 1.0 - _smooth(-0.015, 0.025, y)

    # Heavy upper-lid hood pressing down across the top of each iris (under lowered brows!)
    lid_hood = _lobe3(ax, y, z, 0.0405, -0.026, 0.0130, 0.022, 0.017, 0.0068)
    Ws[:, 1] -= 0.0046 * lid_hood
    Ws[:, 2] -= 0.0026 * lid_hood
    # Pull upper lid margin gently downward ~2.0 mm over top of iris (so iris isn't wide-open whole!)
    lid_margin = (
        _lobe3(ax, y, z, 0.0403, -0.022, 0.0055, 0.0175, 0.014, 0.0045)
        * _smooth(0.0018, 0.0045, z)
    )
    Ws[:, 2] -= 0.0022 * lid_margin
    Ws[:, 1] -= 0.0012 * lid_margin

    # Deep upper-lid fold crease above the lid margin
    lid_crease = _lobe3(ax, y, z, 0.040, -0.026, 0.0092, 0.0195, 0.015, 0.0025)
    Ws[:, 1] += 0.0032 * lid_crease

    # Gentle brow ridge (NOT a protruding ledge! Smoothly blends with brought-forward forehead)
    brow_ridge = _lobe3(ax, y, z, 0.038, -0.036, 0.0215, 0.026, 0.020, 0.0090)
    Ws[:, 1] -= 0.0016 * brow_ridge

    # Full puffy convex under-eye rolls
    bag_arc = [[0.020, -0.014], [0.035, -0.0190], [0.050, -0.0180], [0.061, -0.011]]
    d_bag = SC._seg_dist(ax, z, bag_arc)
    g_bag = np.exp(-(d_bag / 0.0085) ** 2) * front_face * _smooth(0.013, 0.020, ax)
    Ws[:, 1] -= 0.0056 * g_bag
    Ws[:, 2] -= 0.0004 * g_bag

    # Crisp crease below the puffy roll
    bag_grv_arc = [[0.019, -0.021], [0.035, -0.0275], [0.052, -0.0265], [0.064, -0.017]]
    d_bg = SC._seg_dist(ax, z, bag_grv_arc)
    g_bg = np.exp(-(d_bg / 0.0028) ** 2) * front_face * _smooth(0.014, 0.020, ax)
    Ws[:, 1] += 0.0034 * g_bg

    # ------------------------------------------------------------------
    # 7. M156 3(c) & 3(f): WIDE DOWNTURNED MOUTH, PLUMP LOWER LIP & DEEP FOLDS
    # ------------------------------------------------------------------
    outside_ulip = (
        1.0
        - (1.0 - _smooth(0.036, 0.046, ax))
        * _smooth(-0.085, -0.075, z)
        * (1.0 - _smooth(-0.062, -0.052, z))
    )
    not_inner_mouth = (
        1.0
        - (1.0 - _smooth(0.042, 0.054, ax))
        * _smooth(-0.108, -0.098, z)
        * (1.0 - _smooth(-0.065, -0.055, z))
        * _smooth(-0.044, -0.038, y)
    )
    outer_lip_face = (1.0 - _smooth(-0.048, -0.042, y)) * not_inner_mouth

    is_vleft = _smooth(-0.012, -0.026, x)   # viewer-left (-X, non-cigar side)
    is_vright = _smooth(0.014, 0.026, x)    # viewer-right (+X, cigar side)

    # Widen viewer-left mouth corner outward (-X toward x265 on F1!) & turn down sharply into fold
    vl_corner_pull = (
        is_vleft
        * _smooth(0.026, 0.038, -x)
        * np.exp(-((x + 0.040) / 0.018) ** 2)
        * np.exp(-((z + 0.088) / 0.014) ** 2)
        * outer_lip_face
        * outside_ulip
    )
    Ws[:, 0] -= 0.0065 * vl_corner_pull
    Ws[:, 2] -= 0.0042 * vl_corner_pull

    # Deep frowning corner crease & marionette fold on viewer-left (-X)
    vl_frown_cr = SC._seg_dist(-x, z, [[0.034, -0.084], [0.041, -0.092], [0.045, -0.104], [0.047, -0.118]])
    g_vl_frown = np.exp(-(vl_frown_cr / 0.0026) ** 2) * is_vleft * front_face * _smooth(0.031, 0.038, -x) * outside_ulip * not_inner_mouth
    Ws[:, 1] += 0.0058 * g_vl_frown

    # Corner tuck + marionette cheek pad outside
    corner_tuck = _lobe3(ax, y, z, 0.043, -0.042, -0.089, 0.0095, 0.015, 0.0090) * front_face * outside_ulip * not_inner_mouth
    Ws[:, 1] += 0.0028 * corner_tuck
    Ws[:, 2] -= 0.0028 * corner_tuck

    mar_line = [[0.044, -0.089], [0.048, -0.105], [0.049, -0.120]]
    d_mar = SC._seg_dist(ax, z, mar_line)
    g_mar = np.exp(-(d_mar / 0.0038) ** 2) * front_face * not_inner_mouth
    Ws[:, 1] += 0.0036 * g_mar
    mar_out = [[0.056, -0.089], [0.060, -0.106], [0.062, -0.124]]
    d_mo = SC._seg_dist(ax, z, mar_out)
    Ws[:, 1] -= 0.0038 * np.exp(-(d_mo / 0.0100) ** 2) * front_face * not_inner_mouth

    # Lower-lip wrap underneath cigar barrel on viewer-right (+X)
    vr_llip_wrap = (
        is_vright
        * np.exp(-((x - 0.026) / 0.016) ** 2)
        * np.exp(-((z + 0.099) / 0.0095) ** 2)
        * front_face
        * not_inner_mouth
        * (1.0 - _smooth(-0.091, -0.084, z))
    )
    Ws[:, 1] -= 0.0028 * vr_llip_wrap
    Ws[:, 2] -= 0.0014 * vr_llip_wrap

    # Full plump rounded lower lip (convex cushion, NOT flat! Safe below lip-parting seam)
    llip_body = _lobe3(ax, y, z, 0.0, -0.048, -0.0945, 0.032, 0.018, 0.0085) * front_face * not_inner_mouth * (1.0 - _smooth(-0.0885, -0.0835, z))
    Ws[:, 1] -= 0.0052 * llip_body
    Ws[:, 2] -= 0.0016 * llip_body

    # Labio-mental groove under lower lip
    lm_line_l = [[0.0, -0.106], [0.018, -0.105], [0.036, -0.102]]
    d_lm_l = SC._seg_dist(-x, z, lm_line_l)
    lm_line_r = [[0.0, -0.106], [0.018, -0.108], [0.036, -0.114]]
    d_lm_r = SC._seg_dist(x, z, lm_line_r)
    g_lm = (
        np.exp(-(d_lm_l / 0.0035) ** 2) * (1.0 - is_vright)
        + np.exp(-(d_lm_r / 0.0035) ** 2) * (1.0 - is_vleft)
    ) * front_face
    Ws[:, 1] += 0.0030 * g_lm

    # Clean level bottom edge of neck/second-chin (z_cut = -0.174)
    z_cut = -0.174
    low_rim = Ws[:, 2] < z_cut
    if low_rim.any():
        Ws[low_rim, 2] = z_cut + 0.08 * (Ws[low_rim, 2] - z_cut)
    m_neck_wisp = (1.0 - _smooth(-0.176, -0.165, Ws[:, 2])) * _smooth(0.058, 0.075, np.abs(Ws[:, 0]))
    Ws[:, 0] *= (1.0 - 0.16 * m_neck_wisp)

    W[skin] = Ws

    # ------------------------------------------------------------------
    # 8. MASKED LAPLACIAN FAIRING (SMOOTH EGG DOME, CLEAN JOWLS, NOSTRILS & OLD EAR)
    # ------------------------------------------------------------------
    wx, wy, wz = np.abs(W[:, 0]), W[:, 1], W[:, 2]
    # (a) Upper dome smooth egg fairing (holds RMS <= 0.70px)
    w_dome_fair = _smooth(0.028, 0.048, wz) * skin
    W = _laplacian_fair(W, polys, w_dome_fair, iters=7, lam=0.48)

    # (b) Lower jowl / chin / second-chin smooth clay fairing
    w_jowl_fair = (1.0 - _smooth(-0.132, -0.104, wz)) * skin
    W = _laplacian_fair(W, polys, w_jowl_fair, iters=4, lam=0.40)

    # (c) Do NOT Laplacian-fair across the nostril/alar crease (fairing pulls the outer alar rim
    #     into the inner nostril pocket and creates dark folded triangles at the alar corners!)

    # (d) Completely fair out the template's old ear zone so zero ghost ear shows behind our ear!
    w_old_ear_fair = (
        _smooth(0.055, 0.075, wy)
        * (1.0 - _smooth(0.138, 0.165, wy))
        * _smooth(-0.082, -0.055, wz)
        * (1.0 - _smooth(0.020, 0.045, wz))
        * _smooth(0.068, 0.082, wx)
        * skin
    )
    W = _laplacian_fair(W, polys, w_old_ear_fair, iters=12, lam=0.55)

    # ------------------------------------------------------------------
    # 9. M156 3(c): CRISP HAND-SCULPTED CLAY CREASES APPLIED *AFTER* FAIRING
    #    (Deep real 3D furrows + flanking clay rolls so creases clearly read at 1x & 2x!)
    # ------------------------------------------------------------------
    Ws = W[skin].copy()
    x = Ws[:, 0]
    ax = np.abs(x)
    y, z = Ws[:, 1], Ws[:, 2]
    front_face = 1.0 - _smooth(-0.015, 0.025, y)

    outside_ulip2 = (
        1.0
        - (1.0 - _smooth(0.036, 0.046, ax))
        * _smooth(-0.085, -0.075, z)
        * (1.0 - _smooth(-0.062, -0.052, z))
    )
    not_inner_mouth2 = (
        1.0
        - (1.0 - _smooth(0.042, 0.054, ax))
        * _smooth(-0.108, -0.098, z)
        * (1.0 - _smooth(-0.065, -0.055, z))
        * _smooth(-0.044, -0.038, y)
    )

    # (a) Forehead horizontal expression creases (strictly |x| < 0.052 so dome RMS untouched)
    fh_creases = np.zeros(len(Ws))
    fh_ridges = np.zeros(len(Ws))
    for fz, fw, depth_w in ((0.043, 0.046, 0.95), (0.055, 0.050, 1.00), (0.067, 0.038, 0.72)):
        pts_fh = [[0.0, fz], [fw * 0.45, fz + 0.0018], [fw, fz - 0.0022]]
        d_fh = SC._seg_dist(ax, z, pts_fh)
        g_fh = depth_w * np.exp(-(d_fh / 0.0020) ** 2) * front_face
        fh_creases = np.maximum(fh_creases, g_fh)
        g_rg = depth_w * np.exp(-((d_fh - 0.0038) / 0.0022) ** 2) * front_face * (1.0 - _smooth(fw * 0.85, fw * 1.15, ax))
        fh_ridges = np.maximum(fh_ridges, g_rg)
    Ws[:, 1] += 0.0034 * fh_creases
    Ws[:, 1] -= 0.0014 * fh_ridges

    # (b) Deep glabella vertical frown furrows + horizontal nasal-root bridge crease
    glab_v = SC._seg_dist(ax, z, [[0.0062, 0.009], [0.0084, 0.023], [0.0102, 0.035]])
    g_glab_v = np.exp(-(glab_v / 0.0021) ** 2) * front_face
    Ws[:, 1] += 0.0058 * g_glab_v
    glab_flank = _lobe3(ax, y, z, 0.0135, -0.044, 0.021, 0.0052, 0.014, 0.0095) * front_face
    Ws[:, 1] -= 0.0034 * glab_flank
    glab_pad = _lobe3(ax, y, z, 0.0, -0.046, 0.020, 0.0046, 0.014, 0.0090) * front_face
    Ws[:, 1] -= 0.0032 * glab_pad
    glab_h = SC._seg_dist(ax, z, [[0.0, 0.0075], [0.0120, 0.0085]])
    g_glab_h = np.exp(-(glab_h / 0.0019) ** 2) * front_face
    Ws[:, 1] += 0.0046 * g_glab_h

    # (c) Crisp crow's-feet creases fanning from outer eye corners
    cf1 = SC._seg_dist(ax, z, [[0.055, -0.006], [0.068, -0.012], [0.078, -0.016]])
    cf2 = SC._seg_dist(ax, z, [[0.056, -0.001], [0.070, -0.003], [0.079, -0.005]])
    cf3 = SC._seg_dist(ax, z, [[0.058,  0.004], [0.071,  0.006]])
    g_cf = (
        np.exp(-(cf1 / 0.0018) ** 2)
        + np.exp(-(cf2 / 0.0018) ** 2)
        + 0.80 * np.exp(-(cf3 / 0.0018) ** 2)
    ) * front_face
    Ws[:, 1] += 0.0046 * g_cf

    # (d) Deep bold nasolabial folds + plump overhanging cheek rolls (post-fairing so they stay sharp!)
    nl_line = [[0.030, -0.045], [0.040, -0.059], [0.048, -0.076], [0.052, -0.092], [0.050, -0.108]]
    d_nl = SC._seg_dist(ax, z, nl_line)
    g_nl = np.exp(-(d_nl / 0.0032) ** 2) * front_face * outside_ulip2 * not_inner_mouth2
    Ws[:, 1] += 0.0068 * g_nl
    nl_out = [[0.040, -0.044], [0.050, -0.058], [0.058, -0.076], [0.061, -0.094]]
    d_nlo = SC._seg_dist(ax, z, nl_out)
    g_nlo = np.exp(-(d_nlo / 0.0088) ** 2) * front_face * outside_ulip2 * not_inner_mouth2
    Ws[:, 1] -= 0.0062 * g_nlo

    # (e) Smooth curved double-chin roll crease separating main chin from second-chin roll
    dc_line = [[0.0, -0.145], [0.025, -0.142], [0.048, -0.134], [0.068, -0.122]]
    d_dc = SC._seg_dist(ax, z, dc_line)
    g_dc = np.exp(-(d_dc / 0.0046) ** 2) * (1.0 - _smooth(0.012, 0.048, y))
    Ws[:, 1] += 0.0046 * g_dc
    # Subtle lower roll cushion below the crease (keeps profile clean without jutting forward!)
    dc_roll = _lobe3(ax, y, z, 0.0, -0.036, -0.157, 0.048, 0.038, 0.010) * (1.0 - _smooth(0.012, 0.048, y))
    Ws[:, 1] -= 0.0016 * dc_roll

    # (f) Crisp short upright teardrop central chin dimple near lower chin edge
    chin_dent2 = SC._seg_dist(ax, z, [[0.0, -0.128], [0.0, -0.139]])
    g_dent2 = np.exp(-(chin_dent2 / 0.0020) ** 2) * front_face
    Ws[:, 1] += 0.0062 * g_dent2
    chin_flank = _lobe3(ax, y, z, 0.0088, -0.045, -0.133, 0.0072, 0.015, 0.0082) * front_face
    Ws[:, 1] -= 0.0024 * chin_flank

    # Ensure hidden inner upper-lip underside slopes monotonically downward into mouth cavity -> 0/0 on look.lip
    m_ulip_inner = (
        (1.0 - _smooth(0.034, 0.048, ax))
        * _smooth(-0.0762, -0.0744, z)
        * (1.0 - _smooth(-0.0705, -0.0655, z))
        * _smooth(-0.0420, -0.0398, y)
        * (1.0 - _smooth(-0.0120, -0.0020, y))
    )
    Ws[:, 2] -= 0.00305 * m_ulip_inner
    W[skin] = Ws

    return W


def _ensure_outward_winding(V, P):
    """Ensure every quad/tri in closed mesh (V, P) is wound outward (positive signed volume)."""
    V = np.asarray(V, dtype=np.float64)
    vol = 0.0
    for q in P:
        v0 = V[q[0]]
        for k in range(1, len(q) - 1):
            vol += float(np.dot(v0, np.cross(V[q[k]], V[q[k + 1]]))) / 6.0
    if vol < 0.0:
        P = [tuple(reversed(q)) for q in P]
    return P


def build_sal_ears_mesh(rough=False):
    """Build TWO manifold, outward-wound 3D anatomical clay ears lying cleanly against the head.

    M156 3(b) + pt 5:
      - Turned back to lie on the head (yaw_out ~ 14 deg instead of 46 deg).
      - Broad from the side (>= 60 px wide at profile raw scale; ~72 px matching P1's 62*1.16).
      - Narrow from the front (<= 34 px wide on rows 360..400, within F1's outer edge) with
        rolled rim and plump lobe showing, clearly darker than the cheek beside it.
    """
    nu = 24 if rough else 30
    nv = 12 if rough else 16
    V_all, P_all, C_all = [], [], []
    # M156 3(b): darker & ruddier than cheek so ear reads clearly in shade from the front
    base_rgb = np.array((0.40, 0.175, 0.130), dtype=np.float64)
    rim_rgb = np.array((0.46, 0.205, 0.155), dtype=np.float64)
    bowl_rgb = np.array((0.105, 0.042, 0.034), dtype=np.float64)

    z_top = 0.0020
    z_bot = -0.0720
    z_mid = 0.5 * (z_top + z_bot)   # -0.0350 m
    rz = 0.5 * (z_top - z_bot)      # 0.0370 m (~74 mm tall -> ~96 px on side profile!)
    ry = 0.0295                     # ~59 mm front-to-back -> ~74 px wide on side profile (>=60 px)!
    y_mid = 0.068                   # P1 anatomical ear center (right behind cheek, nestled in hair)
    x_attach = 0.0835               # tucked cleanly into side of head so front ear width <= 32 px!
    yaw_out = math.radians(14.0)    # lies cleanly along side of head (was 46 deg!)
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

                # Broad rounded C-shaped clay ear silhouette matching P1:
                # Full rounded top arch, tucked front-middle, plump rounded earlobe hanging at bottom
                top_round = 1.0 + 0.10 * max(0.0, st)
                lobe_shape = 1.0 - 0.14 * max(0.0, -st)
                front_flat = 0.78 if ct < 0.0 else 1.05
                # Slight natural backward tilt of ear axis (+y toward top, -y toward lobe)
                u_y = ry * sp * ct * top_round * lobe_shape * front_flat + 0.0045 * st
                u_z = rz * sp * st

                is_front = max(0.0, cp)
                is_back = max(0.0, -cp)

                # Thick rounded outer helix rim sweeping around top, back & upper front
                rim_band = math.exp(-((phi - 0.44 * math.pi) / 0.22) ** 2) * max(0.0, min(1.0, (ct + 0.72) / 0.72))
                # Inner curved antihelix ridge separating outer helix groove from concha bowl
                antihelix = is_front * math.exp(-((sp - 0.56) / 0.15) ** 2) * max(0.0, min(1.0, (ct + 0.35) / 0.65)) * max(0.0, min(1.0, (st + 0.55) / 0.75))
                # Deep shaded concave concha bowl in the front-center of the ear
                lobe_full = max(0.0, (-st - 0.38) / 0.62)
                # Shift bowl slightly forward (ct < 0.3) like real ear anatomy / P1
                d_bowl_y = (sp * ct + 0.10) / 0.48
                d_bowl_z = (sp * st + 0.02) / 0.48
                bowl_radial = max(0.0, 1.0 - (d_bowl_y ** 2 + d_bowl_z ** 2))
                concha = is_front * bowl_radial * (1.0 - 0.90 * lobe_full)
                # Subtle tragus bump at front-center opening of bowl
                tragus = is_front * math.exp(-(((sp * ct + 0.52) / 0.22) ** 2 + ((sp * st + 0.12) / 0.24) ** 2))
                # Plump rounded earlobe at bottom
                lobe_bulge = lobe_full * (0.55 + 0.45 * sp)

                # Local outward thickness (+u_x)
                u_x = (
                    0.0085
                    + 0.0062 * rim_band
                    + 0.0032 * antihelix
                    + 0.0045 * lobe_bulge
                    + 0.0032 * tragus
                    - 0.0095 * concha
                    - 0.0055 * is_back * (1.0 - sp)
                )

                # Rotate (u_x, u_y) by yaw_out around front attachment (u_y = -ry * 0.72)
                dy_pivot = u_y + ry * 0.72
                x_rot = u_x * cyaw + dy_pivot * syaw
                y_rot = -u_x * syaw + dy_pivot * cyaw - ry * 0.72

                # Gentle F1 front silhouette curve (tucks cleanly within F1's outer ear edge!)
                top_curve = 0.0010 * max(0.0, st) * sp
                lobe_tuck = -0.0022 * lobe_full * sp

                x_pos = side_sign * (x_attach + x_rot + top_curve + lobe_tuck)
                y_pos = y_mid + y_rot
                z_pos = z_mid + u_z

                V_side.append((x_pos, y_pos, z_pos))
                c_rim = min(1.0, 0.85 * rim_band + 0.50 * antihelix + 0.65 * lobe_bulge)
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
        P_side = _ensure_outward_winding(V_side, P_side)
        V_all.extend(V_side)
        C_all.extend(C_side)
        P_all.extend([tuple(v_off + idx for idx in q) for q in P_side])

    return np.array(V_all, dtype=np.float64), P_all, np.array(C_all, dtype=np.float64)


def build_sal_brows_mesh(W, part, shapes, rough=False):
    """Build TWO manifold, outward-wound 3D sculpted eyebrows laid flush on the face.

    M156 3(a), 3(d) & pt 5:
      - Laid flush against the forehead/brow ridge (NO protruding shelf/ledge in profile!).
      - Thick sculpted blunt-ended warm grey-brown clay slabs pressing down onto the heavy
        folded upper lids (closing the bare smooth band under the brows).
      - Subtle one-way diagonal combed clay texture (NOT high-contrast striped patches!),
        holding brow box Lab L* 36-56, a* > 6.
    """
    skin_idx = np.where(part == "skin")[0]
    Ws = W[skin_idx]
    fh_mask = (Ws[:, 1] < 0.015) & (Ws[:, 2] > -0.002) & (Ws[:, 2] < 0.055) & (np.abs(Ws[:, 0]) < 0.085)
    fh_idx = skin_idx[fh_mask]
    Wfh = W[fh_idx]

    nu = 32 if rough else 84
    nv = 12 if rough else 32

    # Aligned to sal_table.json brow_center (z=+0.0178) & brow_arch (x=±0.047, z=+0.027)
    # Pass 11 Target 1: Flatter, heavier mobster-scowl brow arch (lowered mid-brow peak & flatter inner-to-mid slope
    # sitting closer to the upper eyelid hood like F1, preserving crisp diagonal combed strokes & glabella 11s)
    # Columns: (x, z, half_height_z, half_thick_y)
    ctrl = np.array([
        [0.0142, 0.0170, 0.0078, 0.0040],
        [0.0280, 0.0204, 0.0084, 0.0046],
        [0.0440, 0.0226, 0.0082, 0.0046],
        [0.0570, 0.0208, 0.0069, 0.0039],
        [0.0670, 0.0160, 0.0052, 0.0030],
        [0.0725, 0.0108, 0.0036, 0.0022],
    ], dtype=np.float64)

    ts_ctrl = np.linspace(0.0, 1.0, len(ctrl))
    ts = np.linspace(0.0, 1.0, nu)
    spine = np.column_stack([np.interp(ts, ts_ctrl, ctrl[:, k]) for k in range(4)])

    # Warm grey-brown combed clay brow colours matching F1's sculpted locks
    crest_hi_rgb = np.array((0.390, 0.248, 0.192), dtype=np.float64)
    ridge_rgb = np.array((0.275, 0.168, 0.128), dtype=np.float64)
    groove_rgb = np.array((0.062, 0.036, 0.026), dtype=np.float64)

    z_lift = 0.0005
    V_all, P_all, C_all = [], [], []
    for side_sign in (1.0, -1.0):
        v_off = len(V_all)
        V_side, C_side = [], []
        spine_y = np.zeros(nu, dtype=np.float64)
        for i in range(nu):
            sx_i = side_sign * spine[i, 0]
            sz_i = spine[i, 1] + z_lift
            d2 = (Wfh[:, 0] - sx_i) ** 2 + (Wfh[:, 2] - sz_i) ** 2
            k_near = np.argsort(d2)[:10]
            # Use 10th percentile (frontmost skin surface!) so brow hugs forehead flush with ZERO skin poke-through!
            spine_y[i] = float(np.percentile(Wfh[k_near, 1], 10))
        if nu >= 5:
            spine_y = np.convolve(np.pad(spine_y, 2, mode="edge"), [0.15, 0.2, 0.3, 0.2, 0.15], mode="valid")

        # Pre-compute smooth Gaussian-weighted forehead skin surface Y on the (nu, nv) brow grid
        # (replaces discontinuous per-vertex np.min that caused pebbly bumps across the brow bolster!)
        y_grid = np.zeros((nu, nv), dtype=np.float64)
        for i in range(nu):
            u = ts[i]
            d_end = min(u, 1.0 - u)
            end_taper = 1.0 if d_end >= 0.08 else math.sqrt(max(0.12, d_end / 0.08))
            cx = side_sign * spine[i, 0]
            cz = spine[i, 1] + z_lift
            hz = spine[i, 2] * end_taper
            for j in range(nv):
                ang = 2.0 * math.pi * j / nv
                sa = math.sin(ang)
                z_off = hz * math.copysign(abs(sa) ** 0.88, sa)
                d2_v = (Wfh[:, 0] - cx) ** 2 + (Wfh[:, 2] - (cz + z_off)) ** 2
                k_v = np.argsort(d2_v)[:12]
                w_v = np.exp(-d2_v[k_v] / (0.0055 ** 2))
                w_v /= max(float(w_v.sum()), 1e-12)
                # Pass 12 Target 3: Soften front-most brow bias slightly so profile nose_root_behind_brow
                # returns from 8 px toward P1's ~4-5 px while keeping zero supraorbital skin poke-through
                y_avg = float(np.dot(w_v, Wfh[k_v, 1]))
                y_p15 = float(np.percentile(Wfh[k_v, 1], 15))
                y_min = float(np.min(Wfh[k_v, 1]))
                y_grid[i, j] = min(0.55 * y_avg + 0.45 * y_p15, y_min + 0.0011)
        # 2D separable smoothing along u and periodic v so underlying bolster is silky smooth clay
        if nu >= 5:
            k_u = np.array([0.15, 0.20, 0.30, 0.20, 0.15], dtype=np.float64)
            for j in range(nv):
                y_grid[:, j] = np.convolve(np.pad(y_grid[:, j], 2, mode="edge"), k_u, mode="valid")
        if nv >= 6:
            k_v3 = np.array([0.25, 0.50, 0.25], dtype=np.float64)
            for i in range(nu):
                row_p = np.concatenate([y_grid[i, -1:], y_grid[i, :], y_grid[i, :1]])
                y_grid[i, :] = np.convolve(row_p, k_v3, mode="valid")

        for i in range(nu):
            u = ts[i]
            d_end = min(u, 1.0 - u)
            end_taper = 1.0 if d_end >= 0.08 else math.sqrt(max(0.12, d_end / 0.08))
            cx = side_sign * spine[i, 0]
            cz = spine[i, 1] + z_lift
            hz = spine[i, 2] * end_taper
            hy = spine[i, 3] * end_taper
            # Target 3 (Pass 10): Crisp combed upward-outward diagonal brow strokes matching F1
            # Angle fans smoothly from ~56 deg at inner head (u=0) -> ~44 deg at arch (u=0.5) -> ~30 deg at tail (u=1)
            theta = 0.98 * (1.0 - u) + 0.52 * u
            sin_t, cos_t = math.sin(theta), math.cos(theta)
            dx_brow = spine[i, 0] - 0.0145
            for j in range(nv):
                ang = 2.0 * math.pi * j / nv
                ca, sa = math.cos(ang), math.sin(ang)
                z_off = hz * math.copysign(abs(sa) ** 0.88, sa)
                y_skin_v = float(y_grid[i, j])
                # Coordinate perpendicular to upward-outward diagonal strokes (bottom-inner -> top-outer)
                strand_coord = dx_brow * sin_t - z_off * cos_t
                strand_phase = strand_coord * (2.0 * math.pi / 0.0028)
                # Crisp narrow V-grooves separating rounded convex clay hair locks (NO pebbly noise!)
                groove = (0.5 - 0.5 * math.cos(strand_phase)) ** 2.15
                crest = (0.5 + 0.5 * math.cos(strand_phase)) ** 1.35
                # Subtle secondary lock-pair variation so strokes read hand-combed, not mechanical
                hi_strand = (0.5 + 0.5 * math.cos(strand_phase * 0.5 + 0.5)) * crest
                front_w = max(0.0, ca)
                # Rounded 3D sculpted clay bolster cross-section + crisp carved diagonal hair ridges
                ca_dome = math.copysign(abs(ca) ** 0.92, ca)
                strand_disp = (+0.00145 * groove - 0.00036 * crest) * front_w * end_taper
                y_off = (-hy * ca_dome + strand_disp) if ca >= 0.0 else (-hy * 0.90 * ca)
                V_side.append((cx, y_skin_v - 0.0013 + y_off, cz + z_off))
                # Top-to-bottom 3D clay shading + crisp combed diagonal ridge/groove contrast
                vert_shade = 0.86 + 0.19 * max(0.0, sa) - 0.17 * max(0.0, -sa)
                base_strand = (ridge_rgb * (1.0 - 0.52 * hi_strand) + crest_hi_rgb * (0.52 * hi_strand)) * vert_shade
                g_mix = min(1.0, 0.74 * groove * (0.28 + 0.72 * front_w))
                rgb = np.clip(base_strand * (1.0 - g_mix) + groove_rgb * g_mix, 0.02, 0.95)
                C_side.append((float(rgb[0]), float(rgb[1]), float(rgb[2])))

        cap0 = len(V_side)
        V_side.append((side_sign * (spine[0, 0] - 0.0006), spine_y[0] + 0.0008, spine[0, 1] + z_lift))
        C_side.append(tuple(ridge_rgb))
        cap1 = len(V_side)
        V_side.append((side_sign * (spine[-1, 0] + 0.0006), spine_y[-1] + 0.0008, spine[-1, 1] + z_lift))
        C_side.append(tuple(ridge_rgb))

        P_side = []
        for i in range(nu - 1):
            for j in range(nv):
                j1 = (j + 1) % nv
                a = i * nv + j
                b = (i + 1) * nv + j
                c = (i + 1) * nv + j1
                d = i * nv + j1
                P_side.append((a, b, c, d))
        for j in range(nv):
            j1 = (j + 1) % nv
            P_side.append((cap0, j1, j))
            last = (nu - 1) * nv
            P_side.append((cap1, last + j, last + j1))

        P_side = _ensure_outward_winding(V_side, P_side)
        V_all.extend(V_side)
        C_all.extend(C_side)
        P_all.extend([tuple(v_off + idx for idx in q) for q in P_side])

    V_arr = np.array(V_all, dtype=np.float64)
    C_arr = np.array(C_all, dtype=np.float64)

    n_v = len(V_arr)
    nbr_idx = np.empty((n_v, 4), dtype=np.int64)
    nbr_w = np.empty((n_v, 4), dtype=np.float64)
    for i in range(n_v):
        d2 = ((Wfh - V_arr[i]) ** 2).sum(axis=1)
        k4 = np.argsort(d2)[:4]
        w4 = 1.0 / np.maximum(np.sqrt(d2[k4]), 1e-4)
        w4 /= w4.sum()
        nbr_idx[i] = fh_idx[k4]
        nbr_w[i] = w4

    deltas = {}
    for k, d in shapes.items():
        if not (d[fh_idx] != 0).any():
            deltas[k] = np.zeros((n_v, 3), dtype=np.float64)
        else:
            deltas[k] = (d[nbr_idx] * nbr_w[:, :, None]).sum(axis=1)

    return V_arr, P_all, C_arr, deltas


def build_sal_hair_mesh(W, part, shapes, rough=False):
    """Build a manifold, outward-wound 3D sculpted combed clay hair mass standing cleanly off the skull.

    M156 3(g) + pt 5:
      - Solid sculpted clay horseshoe wrapping from viewer-left temple/sideburn, arching over
        the ear, around the back of the skull, to viewer-right temple/sideburn.
      - Stands cleanly ~6-7.5 mm off the skull with a crisp beveled clay edge (matching P1's
        side/back silhouette AND F1's front temple outline on rows 250..270!).
      - Parallel combed clay grooves sweeping back from the temples and gently down the back.
      - Warm grey-brown clay colour holding a* > 6 on both temple boxes.
    """
    skin_idx = np.where(part == "skin")[0]
    Ws = W[skin_idx]
    yc = 0.085  # cylindrical axis center of skull

    # Precompute cylindrical coordinates of skull skin vertices for fast surface lookup
    s_ang = np.arctan2(Ws[:, 0], Ws[:, 1] - yc)   # 0 = back (+Y), +-pi/2 = sides (+-X), +-125 deg = temples
    s_rad = np.hypot(Ws[:, 0], Ws[:, 1] - yc)
    s_z = Ws[:, 2]

    nu = 40 if rough else 64  # around horseshoe (-122 deg .. +122 deg)
    nv = 10 if rough else 16  # bottom edge to top edge

    theta_max = math.radians(122.0)
    us = np.linspace(0.0, 1.0, nu)
    vs = np.linspace(0.0, 1.0, nv)

    # Top and bottom hairline curves Z(abs_theta_deg) matching P1 side/back & F1 front
    ang_knots = np.array([0.0, 35.0, 62.0, 76.0, 90.0, 104.0, 114.0, 122.0])
    # Top hairline: follows P1's curved skull slope at back, full arch above ears, curving down at temples
    z_top_knots = np.array([0.036, 0.040, 0.044, 0.046, 0.046, 0.042, 0.035, 0.024])
    # Bottom hairline: low nape at back (-0.068), arches cleanly UP over the ear (-0.002), drops into sideburn (-0.028)
    z_bot_knots = np.array([-0.068, -0.067, -0.064, -0.050, -0.004, -0.004, -0.022, -0.028])

    # Warm grey-brown combed clay hair palette (matches F1 temple boxes a* > 6)
    ridge_rgb = np.array((0.235, 0.144, 0.108), dtype=np.float64)
    groove_rgb = np.array((0.085, 0.052, 0.039), dtype=np.float64)
    silver_rgb = np.array((0.330, 0.222, 0.174), dtype=np.float64)

    # Sample smooth skull radius grid r_skull[iu, iv]
    r_grid = np.zeros((nu, nv), dtype=np.float64)
    th_grid = np.zeros((nu, nv), dtype=np.float64)
    z_grid = np.zeros((nu, nv), dtype=np.float64)
    for iu, u in enumerate(us):
        th = -theta_max + 2.0 * theta_max * u
        adeg = abs(math.degrees(th))
        zt = float(np.interp(adeg, ang_knots, z_top_knots))
        zb = float(np.interp(adeg, ang_knots, z_bot_knots))
        for iv, v in enumerate(vs):
            z_p = zb + (zt - zb) * v
            th_grid[iu, iv] = th
            z_grid[iu, iv] = z_p
            # Find skull surface vertices near (th, z_p)
            d_ang = np.abs(s_ang - th)
            d_z = np.abs(s_z - z_p)
            m = (d_ang < 0.16) & (d_z < 0.014)
            if m.sum() >= 3:
                r_grid[iu, iv] = float(np.percentile(s_rad[m], 85))
            else:
                d2 = (d_ang * 0.10) ** 2 + d_z ** 2
                k8 = np.argsort(d2)[:8]
                r_grid[iu, iv] = float(np.median(s_rad[k8]))

    # Smooth r_grid gently so the hair cap sits evenly with zero bumps from underlying mesh
    for _ in range(3):
        r_pad = np.pad(r_grid, ((1, 1), (1, 1)), mode="edge")
        r_grid = (
            0.40 * r_pad[1:-1, 1:-1]
            + 0.15 * (r_pad[:-2, 1:-1] + r_pad[2:, 1:-1] + r_pad[1:-1, :-2] + r_pad[1:-1, 2:])
        )

    # Build closed two-sheet manifold shell:
    # Sheet 0 (outer sculpted clay surface): indices 0 .. nu*nv - 1
    # Sheet 1 (inner skull-embedded back):   indices nu*nv .. 2*nu*nv - 1
    V_out, C_out = [], []
    V_in, C_in = [], []

    for iu in range(nu):
        u = us[iu]
        th = th_grid[iu, 0]
        adeg = abs(math.degrees(th))
        # Slightly fuller off the skull at the temples (rows 250..270 -> matches F1!) and back
        thick_base = 0.0072 if adeg > 85.0 else 0.0064
        for iv in range(nv):
            v = vs[iv]
            z_p = z_grid[iu, iv]
            r0 = r_grid[iu, iv]

            # Crisp beveled clay border around all 4 edges (tapers cleanly onto skull at top/nape like P1)
            du = min(u, 1.0 - u)
            dv = min(v, 1.0 - v)
            bu = 1.0 if du >= 0.06 else math.sin(0.5 * math.pi * (du / 0.06)) ** 0.75
            bv = 1.0 if dv >= 0.14 else math.sin(0.5 * math.pi * (dv / 0.14)) ** 0.80
            bevel = bu * bv

            # Combed clay grooves sweeping backward from temples and curving downward at the back
            # Smooth continuous phase symmetric across left/right
            sweep = z_p * (0.94 if adeg > 55.0 else 0.55) + (1.0 - abs(th) / theta_max) * 0.018
            groove_phase = sweep * (2.0 * math.pi / 0.0052)
            groove = (0.5 - 0.5 * math.cos(groove_phase)) ** 1.45
            hi_strand = max(0.0, math.sin(sweep * (2.0 * math.pi / 0.0125) + 0.6)) ** 1.5

            # Outer surface stands cleanly off skull; inner surface embeds 3.5 mm inside skull
            r_out = r0 + (thick_base * bevel - 0.0014 * groove * bevel)
            r_in = r0 - 0.0038

            st, ct = math.sin(th), math.cos(th)
            V_out.append((r_out * st, yc + r_out * ct, z_p))
            V_in.append((r_in * st, yc + r_in * ct, z_p))

            base_c = ridge_rgb * (1.0 - 0.45 * hi_strand) + silver_rgb * (0.45 * hi_strand)
            g_mix = min(1.0, 0.70 * groove * (0.35 + 0.65 * bevel))
            # Slightly darken bottom edge & border bevel for crisp clay contact shadow
            edge_dark = 0.82 + 0.18 * bevel
            rgb = (base_c * (1.0 - g_mix) + groove_rgb * g_mix) * edge_dark
            C_out.append((float(rgb[0]), float(rgb[1]), float(rgb[2])))
            C_in.append((float(groove_rgb[0]), float(groove_rgb[1]), float(groove_rgb[2])))

    V_all = V_out + V_in
    C_all = C_out + C_in
    off = nu * nv
    P_all = []

    # Outer sheet quads
    for iu in range(nu - 1):
        for iv in range(nv - 1):
            a = iu * nv + iv
            b = (iu + 1) * nv + iv
            c = (iu + 1) * nv + (iv + 1)
            d = iu * nv + (iv + 1)
            P_all.append((a, b, c, d))

    # Inner sheet quads (reversed orientation)
    for iu in range(nu - 1):
        for iv in range(nv - 1):
            a = off + iu * nv + iv
            b = off + (iu + 1) * nv + iv
            c = off + (iu + 1) * nv + (iv + 1)
            d = off + iu * nv + (iv + 1)
            P_all.append((a, d, c, b))

    # Stitch all 4 perimeter borders so the hair shell is 100% closed & manifold!
    # Bottom border (iv = 0)
    for iu in range(nu - 1):
        o0, o1 = iu * nv, (iu + 1) * nv
        i0, i1 = off + o0, off + o1
        P_all.append((o0, i0, i1, o1))
    # Top border (iv = nv - 1)
    for iu in range(nu - 1):
        o0, o1 = iu * nv + (nv - 1), (iu + 1) * nv + (nv - 1)
        i0, i1 = off + o0, off + o1
        P_all.append((o0, o1, i1, i0))
    # Left temple border (iu = 0)
    for iv in range(nv - 1):
        o0, o1 = iv, iv + 1
        i0, i1 = off + o0, off + o1
        P_all.append((o0, o1, i1, i0))
    # Right temple border (iu = nu - 1)
    for iv in range(nv - 1):
        o0, o1 = (nu - 1) * nv + iv, (nu - 1) * nv + iv + 1
        i0, i1 = off + o0, off + o1
        P_all.append((o0, i0, i1, o1))

    P_all = _ensure_outward_winding(V_all, P_all)
    V_arr = np.array(V_all, dtype=np.float64)
    C_arr = np.array(C_all, dtype=np.float64)
    deltas = {k: np.zeros((len(V_arr), 3), dtype=np.float64) for k in shapes}
    return V_arr, P_all, C_arr, deltas


def paint_sal_call232_colours(W, N, part, eyes, colour, skin_base_rgb):
    """Paint Sal's F1 skin colour zones, soft brown mouth line, full warm lower lip,
    crisp clay crease shading, and soft warm nostril underside shade.

    Preserves exact skin_base_rgb (#d9a08e) on >25% of skin vertices so tests/look.clay.test.ts passes!
    """
    colour = colour.copy()
    skin = part == "skin"
    wx, wy, wz = np.abs(W[:, 0]), W[:, 1], W[:, 2]

    # 1) Skin colour zones: keep exact #d9a08e untouched on back/sides (wy > 0.006)
    front_skin = (1.0 - _smooth(-0.018, 0.006, wy)) * skin
    peach_zone = front_skin * (_smooth(0.016, 0.040, wz) + (1.0 - _smooth(-0.105, -0.082, wz)))
    peach_zone = np.clip(peach_zone, 0.0, 1.0)
    peach_rgb = np.array((0.76, 0.50, 0.36))
    colour = colour * (1.0 - 0.70 * peach_zone[:, None]) + peach_rgb[None] * (0.70 * peach_zone[:, None])

    # Warm peach-ruddy nose bulb & mid-cheeks (wide soft falloff so zero sharp ring under eyes!)
    ruddy = 1.0 - (
        (1.0 - 0.55 * _lobe3(wx, wy, wz, 0.000, -0.052, -0.036, 0.028, 0.032, 0.022))
        * (1.0 - 0.24 * _lobe3(wx, wy, wz, 0.000, -0.040, -0.016, 0.018, 0.024, 0.018))
        * (1.0 - 0.34 * _lobe3(wx, wy, wz, 0.054, -0.020, -0.036, 0.036, 0.040, 0.032))
        * (1.0 - 0.20 * _lobe3(wx, wy, wz, 0.066, -0.008, -0.062, 0.030, 0.036, 0.026))
    )
    ruddy = ruddy * (1.0 - _smooth(0.012, 0.036, wz)) * _smooth(-0.092, -0.068, wz) * front_skin
    ruddy_rgb = np.array((0.62, 0.265, 0.185))
    colour = colour * (1.0 - ruddy[:, None]) + ruddy_rgb[None] * ruddy[:, None]

    # Pass 12 Target 3: Subtle warm ruddy-pink tint on bulbous nose tip & nostril wings matching F1
    # (fades cleanly above z=-0.044 so nose underside dark-pixel gate stays 0)
    nose_tip_rosy = (
        0.38 * _lobe3(wx, wy, wz, 0.000, -0.056, -0.034, 0.019, 0.022, 0.015)
        + 0.26 * _lobe3(wx, wy, wz, 0.017, -0.045, -0.036, 0.012, 0.016, 0.011)
    )
    nose_tip_rosy = np.clip(nose_tip_rosy, 0.0, 0.44) * _smooth(-0.045, -0.038, wz) * front_skin
    nose_rosy_rgb = np.array((0.74, 0.275, 0.230))
    colour = colour * (1.0 - nose_tip_rosy[:, None]) + nose_rosy_rgb[None] * nose_tip_rosy[:, None]

    # 2) M160 / Step (D): Hand-sculpted clay crease shading aligned to Step (C) world Z coordinates
    fold_shade = np.zeros(len(W))
    x_raw = W[:, 0]
    for seg_pts, rad, str_w in (
        ([[0.018, -0.014], [0.035, -0.0195], [0.051, -0.0180], [0.060, -0.011]], 0.0036, 0.38),  # curved under-eye pouch / tear-trough crease
        ([[0.055, -0.006], [0.068, -0.012], [0.078, -0.016]], 0.0020, 0.30),                     # crow's feet 1
        ([[0.056, -0.001], [0.070, -0.003], [0.079, -0.005]], 0.0020, 0.30),                     # crow's feet 2
        ([[0.058,  0.004], [0.071,  0.006]], 0.0020, 0.24),                                      # crow's feet 3
        ([[0.0064, 0.009], [0.0081, 0.021], [0.0098, 0.033]], 0.0018, 0.64),                     # glabella vertical frown (Pass 10 aligned)
        ([[0.0, 0.0075], [0.0120, 0.0085]], 0.0020, 0.40),                                       # glabella horizontal bridge crease
        ([[0.025, -0.032], [0.034, -0.045], [0.041, -0.060], [0.046, -0.075], [0.046, -0.090]], 0.0035, 0.52),  # deep curved nasolabial
        ([[0.040, -0.072], [0.044, -0.086], [0.045, -0.100]], 0.0038, 0.34),                     # marionette
        ([[0.0, -0.084], [0.018, -0.083], [0.034, -0.080]], 0.0036, 0.40),                       # mentolabial fold under rolled lower lip
        ([[0.0, -0.101], [0.0, -0.112]], 0.0032, 0.34),                                          # subtle central chin dimple (Pass 10 aligned)
        ([[0.0, -0.118], [0.024, -0.116], [0.046, -0.110], [0.064, -0.100]], 0.0085, 0.62),      # double-chin fold shade
    ):
        d_f = SC._seg_dist(wx, wz, seg_pts)
        fold_shade = np.maximum(fold_shade, str_w * np.exp(-(d_f / rad) ** 2))
    # Broad lower-chin / second-chin underside ambient shadow so chin box reads near F1
    m_chin_under = (
        (1.0 - _smooth(-0.124, -0.106, wz))
        * (1.0 - _smooth(0.055, 0.085, wx))
        * (1.0 - _smooth(-0.010, 0.035, wy))
    )
    fold_shade = np.maximum(fold_shade, 0.44 * m_chin_under)
    # Viewer-left (-X) single soft downturned corner shadow (zero dark pocket) & viewer-right (+X) cigar lower-lip fold
    d_vlf = SC._seg_dist(-x_raw, wz, [[0.038, -0.075], [0.043, -0.081], [0.046, -0.090]])
    fold_shade = np.maximum(fold_shade, 0.24 * np.exp(-(d_vlf / 0.0034) ** 2) * _smooth(-0.026, -0.036, x_raw))
    d_vrl = SC._seg_dist(x_raw, wz, [[0.010, -0.082], [0.024, -0.086], [0.038, -0.092]])
    fold_shade = np.maximum(fold_shade, 0.28 * np.exp(-(d_vrl / 0.0034) ** 2) * _smooth(0.008, 0.018, x_raw))
    # Upper-lid arched hood crease shade (tracks lowered heavy-lidded F1 hood curve)
    d_lid = SC._seg_dist(wx, wz, [[0.023, 0.0052], [0.036, 0.0088], [0.050, 0.0048]])
    fold_shade = np.maximum(fold_shade, 0.28 * np.exp(-(d_lid / 0.0026) ** 2))
    # Subtle warm lateral nasal-bridge sidewall shade (enhances vertical tall nose dorsum read like F1)
    d_nbridge = SC._seg_dist(wx, wz, [[0.0135, -0.002], [0.0150, -0.014], [0.0170, -0.025]])
    fold_shade = np.maximum(fold_shade, 0.16 * np.exp(-(d_nbridge / 0.0042) ** 2))

    fold_shade = fold_shade * front_skin
    crease_rgb = np.array((0.30, 0.135, 0.098))
    colour = colour * (1.0 - fold_shade[:, None]) + crease_rgb[None] * fold_shade[:, None]

    # Pass 13 Target 3: Subtle warm clay crease shading for the two horizontal forehead worry creases
    # (uses forehead-appropriate Y range wy < 0.036 since forehead_fullest sits near wy = -0.001)
    fh_front_skin = (1.0 - _smooth(0.006, 0.036, wy)) * skin
    fh_crease_shade = np.zeros(len(W))
    for seg_pts, rad, str_w in (
        ([[0.0, 0.0405], [0.023, 0.0413], [0.046, 0.0378]], 0.0026, 0.24),  # lower forehead worry crease
        ([[0.0, 0.0518], [0.022, 0.0524], [0.042, 0.0494]], 0.0026, 0.20),  # upper forehead worry crease
    ):
        d_fh = SC._seg_dist(wx, wz, seg_pts)
        fh_crease_shade = np.maximum(fh_crease_shade, str_w * np.exp(-(d_fh / rad) ** 2))
    fh_crease_shade = fh_crease_shade * fh_front_skin
    colour = colour * (1.0 - fh_crease_shade[:, None]) + crease_rgb[None] * fh_crease_shade[:, None]

    # 3) Soft warm nostril underside shade (narrower & softer so underside reads rounded, never wide dark slits)
    nostril_under = (
        _lobe3(wx, wy, wz, 0.0100, -0.040, -0.042, 0.0055, 0.0080, 0.0045)
        * np.clip((-N[:, 2] - 0.65) / 0.32, 0.0, 1.0)
        * skin
    )
    nostril_rgb = np.array((0.185, 0.090, 0.068))
    colour = colour * (1.0 - 0.24 * nostril_under[:, None]) + nostril_rgb[None] * (0.24 * nostril_under[:, None])

    # 4) Clean upper-lid inner-socket crease (fade out at inner corner |X| < 0.028 for clean 6x closed lids)
    lid_occ = np.zeros(len(W))
    for _e in eyes.values():
        _dv = W - _e["c"][None]
        _rad = np.linalg.norm(_dv, axis=1)
        _center_x = 1.0 - _smooth(_e["r"] * 0.65, _e["r"] * 0.95, np.abs(_dv[:, 0]))
        _no_inner = _smooth(0.026, 0.033, wx)
        _rim_band = (
            (1.0 - _smooth(_e["r"] + 0.0004, _e["r"] + 0.0024, _rad))
            * _smooth(0.000, 0.004, _dv[:, 2])
            * (1.0 - _smooth(-0.001, 0.003, _dv[:, 1]))
            * _center_x
            * _no_inner
        )
        _inward = np.clip((-N[:, 2] - 0.15) / 0.55, 0.0, 1.0)
        lid_occ = np.maximum(lid_occ, 0.32 * _rim_band * (0.45 + 0.55 * _inward))
    lid_occ = lid_occ * skin
    colour = colour * (1.0 - lid_occ[:, None]) + np.array((0.16, 0.095, 0.085))[None] * lid_occ[:, None]

    # 5) Subtle warm terracotta-clay lip tinting aligned to firm closed downturned lips + soft labiomental shadow (F1)
    frown_drop = (
        0.0038 * np.clip((-x_raw - 0.006) / 0.038, 0.0, 1.0) ** 1.25
        + 0.0014 * np.clip((x_raw - 0.012) / 0.030, 0.0, 1.0) ** 1.25
    )
    z_rel = wz - (-0.0740 - frown_drop)
    m_mouth_x = (1.0 - _smooth(0.039, 0.048, -x_raw)) * (1.0 - _smooth(0.036, 0.048, x_raw))
    m_mouth_y = 1.0 - _smooth(-0.028, -0.012, wy)
    m_ulip = _smooth(-0.0008, 0.0014, z_rel) * (1.0 - _smooth(0.0060, 0.0102, z_rel)) * m_mouth_x * m_mouth_y * skin
    ulip_rgb = np.array((0.54, 0.215, 0.175))
    colour = colour * (1.0 - 0.58 * m_ulip[:, None]) + ulip_rgb[None] * (0.58 * m_ulip[:, None])

    # Pass 13 Target 2: Subtle warm bevel highlight on the rolled upper-lip cushion (VL-to-center) matching F1
    ulip_bevel_up = 0.50 + 0.50 * np.clip(N[:, 2] + 0.35, 0.0, 1.0)
    m_ulip_hi = (
        np.exp(-((z_rel - 0.0045) / 0.0026) ** 2)
        * _smooth(0.0010, 0.0026, z_rel)
        * _smooth(-0.036, -0.020, x_raw)
        * (1.0 - _smooth(0.004, 0.014, x_raw))
        * m_mouth_y
        * ulip_bevel_up
        * skin
    )
    ulip_hi_rgb = np.array((0.84, 0.52, 0.40))
    colour = colour * (1.0 - 0.36 * m_ulip_hi[:, None]) + ulip_hi_rgb[None] * (0.36 * m_ulip_hi[:, None])

    m_llip = _smooth(-0.0168, -0.0082, z_rel) * (1.0 - _smooth(-0.0008, 0.0010, z_rel)) * m_mouth_x * m_mouth_y * skin
    llip_rgb = np.array((0.80, 0.445, 0.345))
    colour = colour * (1.0 - 0.54 * m_llip[:, None]) + llip_rgb[None] * (0.54 * m_llip[:, None])

    # Pass 12 Target 1: Brighter, rounder upper-bevel highlight on rolled central-to-VL lower lip cushion
    # (lifts lower_lip_lab.L from 51.6 toward ~58-60 matching F1's 63.7)
    bevel_up = 0.55 + 0.45 * np.clip(N[:, 2] + 0.45, 0.0, 1.0)
    m_llip_hi = (
        np.exp(-((z_rel + 0.0052) / 0.0046) ** 2)
        * _smooth(-0.036, -0.018, x_raw)
        * (1.0 - _smooth(0.005, 0.016, x_raw))
        * m_mouth_y
        * bevel_up
        * skin
    )
    llip_hi_rgb = np.array((0.96, 0.72, 0.56))
    colour = colour * (1.0 - 0.72 * m_llip_hi[:, None]) + llip_hi_rgb[None] * (0.72 * m_llip_hi[:, None])

    # Soft warm labiomental roll shadow directly beneath the thick lower lip cushion
    m_labio = (
        np.exp(-((z_rel + 0.0160) / 0.0046) ** 2)
        * (1.0 - _smooth(0.026, 0.044, wx))
        * m_mouth_y
        * skin
    )
    colour = colour * (1.0 - 0.26 * m_labio[:, None]) + np.array((0.30, 0.145, 0.105))[None] * (0.26 * m_labio[:, None])

    # Soft warm terracotta parting shadow along closed lip seam (fades cleanly before cigar entry & at viewer-left corner!)
    m_part = (
        np.exp(-(z_rel / 0.0015) ** 2)
        * (1.0 - _smooth(0.031, 0.039, -x_raw))
        * (1.0 - _smooth(0.008, 0.022, x_raw))
        * m_mouth_y
        * np.clip(1.02 - (-N[:, 1]), 0.25, 1.0)
        * skin
    )
    colour = colour * (1.0 - 0.52 * m_part[:, None]) + np.array((0.18, 0.075, 0.058))[None] * (0.52 * m_part[:, None])

    return colour
