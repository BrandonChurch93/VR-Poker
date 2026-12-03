"""Call 232 / Call 241 Pass 4 direct 3D Blender sculpting & anatomical forms for Sal.

Pass 4 method (M149 pt 6):
  Instead of small Gaussian field tweaks on the lean template, we use big-volume envelope
  sculpting + masked Laplacian fairing directly on the head mesh (keeping the ICT-FaceKit
  topology and all 68 blendshapes working cleanly), paired with rebuilt manifold 3D sub-meshes
  for the ears (angled outward with rolled helix rim, shaded concha bowl, and plump lobe)
  and brows (blunt-ended warm grey-brown clay slabs with one-way diagonal combed grooves).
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
    # Build edge adjacency once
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
    """Apply Pass 4 big-volume envelope sculpting + Laplacian fairing to the continuous head mesh W.

    Coordinates of W (Blender Sal head frame, metres, pupil line z ~ 0, IPD ~ 0.0807 m):
      +X = Sal's left, -Y = front, +Z = up. (1 px on 700x740 F1 tile ~ 0.429 mm.)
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
    # Hold Pass 1/2 crown (row 44) & upper dome width (compensate Laplacian fairing ~2mm crown settle)
    m_crown_up = _smooth(0.025, 0.095, z)
    Ws[:, 2] += 0.0102 * m_crown_up

    m_dome_w = _smooth(0.042, 0.075, z) * (1.0 - _smooth(0.098, 0.116, z))
    Ws[:, 0] += sx * (ax * 0.075) * m_dome_w

    m_temple_in = _smooth(-0.005, 0.015, z) * (1.0 - _smooth(0.042, 0.068, z)) * _smooth(0.072, 0.092, ax)
    Ws[:, 0] -= sx * (0.0012 * m_temple_in)

    # Mid-cheeks holding F1's 2.36 IPD
    m_cheek = _smooth(-0.082, -0.052, z) * (1.0 - _smooth(-0.014, 0.010, z)) * (1.0 - _smooth(0.065, 0.105, y))
    Ws[:, 0] += sx * (0.0055 * _smooth(0.045, 0.082, ax)) * m_cheek
    Ws[:, 1] -= 0.0025 * _smooth(0.045, 0.078, ax) * m_cheek

    # Lower mouth band to F1's row 463 (keeping nose base at row 404)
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
    # 2. M149 3(b): BIG-VOLUME LOWER FACE, HEAVY JOWLS & FULL SECOND CHIN
    # ------------------------------------------------------------------
    # Exact F1 U-curve envelope (metres @ 0.4289 mm/px):
    #   row 560 (z=-0.117): 410 px (hw=0.0879 m)
    #   row 600 (z=-0.135): 382 px (hw=0.0819 m)
    #   row 620 (z=-0.143): 352 px (hw=0.0755 m)
    #   row 640 (z=-0.152): 308 px (hw=0.0660 m)
    #   row 660 (z=-0.160): 256 px (hw=0.0549 m)
    #   row 680 (z=-0.169): 203 px (hw=0.0435 m)
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)

    # First expand the lean template's lower jaw/jowls & second chin downward/forward
    m_jowl_y = 1.0 - _smooth(0.055, 0.105, y)
    z_jowl_bell = np.exp(-((z + 0.138) / 0.020) ** 2)
    Ws[:, 0] += sx * (0.0095 * z_jowl_bell) * _smooth(0.036, 0.068, ax) * m_jowl_y
    Ws[:, 1] -= (0.0068 * z_jowl_bell) * _smooth(0.025, 0.062, ax) * (1.0 - _smooth(0.020, 0.065, y))

    # Full convex second-chin roll extending smoothly down to z ~ -0.172 (into collar, zero gap!)
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    m_dchin = (1.0 - _smooth(0.048, 0.084, ax)) * (1.0 - _smooth(0.018, 0.062, y)) * (1.0 - _smooth(-0.144, -0.104, z))
    Ws[:, 2] -= 0.0115 * m_dchin
    Ws[:, 1] -= 0.0090 * m_dchin
    # Prominent convex second-chin cushion under the main chin fold (z ~ -0.150..-0.172)
    m_dchin_roll = _lobe3(ax, y, z, 0.0, -0.026, -0.158, 0.054, 0.048, 0.018)
    Ws[:, 1] -= 0.0085 * m_dchin_roll
    Ws[:, 2] -= 0.0045 * m_dchin_roll

    # Direct silhouette-envelope shaping on rows 560..690 (z < -0.114) to match F1's exact U-curve!
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    z_knots = np.array([-0.176, -0.169, -0.160, -0.152, -0.143, -0.135, -0.126, -0.117, -0.105])
    hw_knots = np.array([0.031, 0.0430, 0.0500, 0.0588, 0.0705, 0.0785, 0.0838, 0.0870, 0.0905])
    target_hw = np.interp(z, z_knots, hw_knots)
    m_env = (1.0 - _smooth(-0.118, -0.106, z)) * _smooth(0.030, 0.055, ax)
    # Smoothly pull lateral outline vertices toward target_hw (both expanding narrow spots & rounding boxy overshoot)
    # Preserve relative radial spacing by scaling outer shell (ax > 0.5 * target_hw)
    outer_w = _smooth(target_hw * 0.55, target_hw * 0.92, ax)
    # Soft-cap + pull: if ax > target_hw pull in, if outer silhouette < target_hw push out
    new_ax = np.where(
        ax > target_hw,
        target_hw + 0.15 * (ax - target_hw),
        ax + 0.55 * (target_hw - ax) * outer_w * (1.0 - _smooth(0.035, 0.075, y))
    )
    Ws[:, 0] = sx * (ax * (1.0 - m_env) + new_ax * m_env)

    # ------------------------------------------------------------------
    # 3. TUCK TEMPLATE'S POINTED EAR FLAPS INTO THE SKULL
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    m_old_ear = (
        _smooth(0.062, 0.082, y)
        * (1.0 - _smooth(0.132, 0.160, y))
        * _smooth(-0.078, -0.050, z)
        * (1.0 - _smooth(0.025, 0.048, z))
        * _smooth(0.082, 0.094, ax)
    )
    target_ax = np.minimum(ax, 0.086)
    Ws[:, 0] = sx * (ax * (1.0 - m_old_ear) + target_ax * m_old_ear)

    # ------------------------------------------------------------------
    # 4. M149 3(h) + PASS 5 CAVEAT 2: ROUNDER, HEAVIER HANGING BULBOUS NOSE TIP
    #    (ZERO FRONT NOSTRIL HOLES/SPECKS, min grey >= 60, ZERO FOLDED TRIS!)
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    # Broad z transition so downward hang of the nose tip NEVER inverts dz_new/dz_old!
    z_above_lip = _smooth(-0.062, -0.042, z)

    # First: smoothly fill the template's concave front-facing nostril cavities (broad Gaussian = zero fold/pinhole!)
    nostril_cav = _lobe3(ax, y, z, 0.011, -0.050, -0.043, 0.014, 0.015, 0.011) * z_above_lip
    Ws[:, 1] -= 0.0052 * nostril_cav

    # Plump fleshy nasal bridge leading smoothly into the heavy hanging bulb (F1 2x pair)
    bridge = _lobe3(ax, y, z, 0.0, -0.050, -0.018, 0.0150, 0.017, 0.016) * z_above_lip
    Ws[:, 1] -= 0.0046 * bridge
    Ws[:, 0] += sx * (0.0022 * _smooth(0.002, 0.010, ax) * bridge)

    # Big round fleshy central hanging bulb (wider, heavier, rounder & gently hanging like F1, zero fold!)
    bulb = _lobe3(ax, y, z, 0.0, -0.062, -0.036, 0.0195, 0.023, 0.0165) * z_above_lip
    Ws[:, 1] -= 0.0082 * bulb
    Ws[:, 0] += sx * (0.0032 * _smooth(0.002, 0.014, ax) * bulb)
    Ws[:, 2] -= 0.0012 * bulb

    # Heavy spherical hanging nasal ball at the lower tip (round clay potato tip hiding nostril underside!)
    bulb_ball = _lobe3(ax, y, z, 0.0, -0.068, -0.041, 0.0185, 0.020, 0.0155) * z_above_lip
    Ws[:, 1] -= 0.0092 * bulb_ball
    Ws[:, 2] -= 0.0014 * bulb_ball

    # Soft compact rounded alar wings tucked snugly beside the big hanging bulb (no outer tuck -> zero speck!)
    wing = _lobe3(ax, y, z, 0.0172, -0.050, -0.0385, 0.0105, 0.0140, 0.0092) * z_above_lip
    Ws[:, 0] += sx * (0.0010 * wing)
    Ws[:, 1] -= 0.0038 * wing
    Ws[:, 2] += 0.0012 * wing  # wings sit slightly higher than the hanging central bulb tip, just like F1!

    # ------------------------------------------------------------------
    # 5. M149 3(d): HEAVY UPPER LIDS & FULL PUFFY UNDER-EYE ROLLS (NOT DARK HOLLOWS!)
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    front_face = 1.0 - _smooth(-0.015, 0.025, y)

    # Heavy upper-lid hood + soft lid fold crease
    lid_hood = _lobe3(ax, y, z, 0.041, -0.027, 0.0160, 0.0215, 0.017, 0.0060)
    Ws[:, 1] -= 0.0044 * lid_hood
    Ws[:, 2] -= 0.0010 * lid_hood
    lid_crease = _lobe3(ax, y, z, 0.040, -0.027, 0.0108, 0.0195, 0.015, 0.0026)
    Ws[:, 1] += 0.0024 * lid_crease

    # Heavy brow ridge behind/above the 3D brows
    brow_ridge = _lobe3(ax, y, z, 0.040, -0.036, 0.0245, 0.026, 0.022, 0.0095)
    Ws[:, 1] -= 0.0038 * brow_ridge

    # FULL PUFFY CONVEX UNDER-EYE ROLLS (wide light-catching cushions right under lower lids!)
    bag_arc = [[0.020, -0.014], [0.035, -0.0190], [0.050, -0.0180], [0.061, -0.011]]
    d_bag = SC._seg_dist(ax, z, bag_arc)
    g_bag = np.exp(-(d_bag / 0.0085) ** 2) * front_face * _smooth(0.013, 0.020, ax)
    Ws[:, 1] -= 0.0056 * g_bag
    Ws[:, 2] -= 0.0004 * g_bag

    # Clean, crisp clay crease tucked BELOW the full puffy roll (not crushing the bag into a dark hollow!)
    bag_grv_arc = [[0.019, -0.021], [0.035, -0.0275], [0.052, -0.0265], [0.064, -0.017]]
    d_bg = SC._seg_dist(ax, z, bag_grv_arc)
    g_bg = np.exp(-(d_bg / 0.0030) ** 2) * front_face * _smooth(0.014, 0.020, ax)
    Ws[:, 1] += 0.0028 * g_bg

    # Pass 5 Caveat 1: Crisp hand-sculpted crow's-feet creases fanning from outer eye corners
    cf1 = SC._seg_dist(ax, z, [[0.055, -0.006], [0.068, -0.012], [0.078, -0.016]])
    cf2 = SC._seg_dist(ax, z, [[0.056, -0.001], [0.070, -0.003], [0.079, -0.005]])
    cf3 = SC._seg_dist(ax, z, [[0.058,  0.004], [0.071,  0.006]])
    g_cf = (
        np.exp(-(cf1 / 0.0019) ** 2)
        + np.exp(-(cf2 / 0.0019) ** 2)
        + 0.75 * np.exp(-(cf3 / 0.0019) ** 2)
    ) * front_face
    Ws[:, 1] += 0.0036 * g_cf

    # Pass 5 Caveat 1: Crisp glabella frown creases + horizontal nasal-root bridge crease (F1 2x Brows & Eyes)
    glab_v = SC._seg_dist(ax, z, [[0.0065, 0.011], [0.0086, 0.025], [0.0104, 0.035]])
    g_glab_v = np.exp(-(glab_v / 0.0023) ** 2) * front_face
    Ws[:, 1] += 0.0044 * g_glab_v
    # Flanking brow-frown clay pads beside the vertical frown furrows
    glab_flank = _lobe3(ax, y, z, 0.0135, -0.042, 0.023, 0.0055, 0.014, 0.0090) * front_face
    Ws[:, 1] -= 0.0028 * glab_flank
    glab_pad = _lobe3(ax, y, z, 0.0, -0.044, 0.021, 0.0048, 0.014, 0.0085) * front_face
    Ws[:, 1] -= 0.0026 * glab_pad
    # Horizontal nasal-root bridge crease right below the glabella (signature F1 detail!)
    glab_h = SC._seg_dist(ax, z, [[0.0, 0.0085], [0.0115, 0.0095]])
    g_glab_h = np.exp(-(glab_h / 0.0021) ** 2) * front_face
    Ws[:, 1] += 0.0038 * g_glab_h

    # ------------------------------------------------------------------
    # 6. M149 3(c) + PASS 5 CAVEAT 1 & 3: DEEP NASOLABIAL FOLDS, WIDE DOWNTURNED MOUTH,
    #    TIGHT CIGAR LIP WRAP, CHIN DIMPLE & DOUBLE-CHIN ROLL
    # ------------------------------------------------------------------
    # Protect the entire upper-lip & inner mouth cavity (y > -0.047) so look.lip.test.ts stays 0/0/0/0!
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
        * _smooth(-0.047, -0.042, y)
    )
    outer_lip_face = (1.0 - _smooth(-0.052, -0.047, y)) * not_inner_mouth

    # Deep, bold F1 nasolabial folds sweeping from outside alar wings past mouth corners
    # Starts cleanly at [0.034, -0.049] (outside alar-cheek corner -> zero nose speck, min grey >= 100!)
    nl_line = [[0.034, -0.049], [0.042, -0.061], [0.049, -0.076], [0.052, -0.092], [0.050, -0.106]]
    d_nl = SC._seg_dist(ax, z, nl_line)
    g_nl = np.exp(-(d_nl / 0.0036) ** 2) * front_face * outside_ulip * not_inner_mouth
    Ws[:, 1] += 0.0052 * g_nl
    # Full overhanging clay cheek roll immediately above/outside the nasolabial fold
    nl_out = [[0.043, -0.047], [0.051, -0.060], [0.059, -0.076], [0.061, -0.093]]
    d_nlo = SC._seg_dist(ax, z, nl_out)
    g_nlo = np.exp(-(d_nlo / 0.0095) ** 2) * front_face * outside_ulip * not_inner_mouth
    Ws[:, 1] -= 0.0056 * g_nlo

    # PASS 5 CAVEAT 3: Widen & turn down the viewer-left (x < 0) mouth corner with deep frowning crease!
    is_vleft = _smooth(-0.014, -0.028, x)   # viewer-left (-X, non-cigar side)
    is_vright = _smooth(0.014, 0.026, x)    # viewer-right (+X, cigar side)

    # Pull viewer-left outer mouth corner wider outward (-X) and downward (-Z) into F1's heavy frown
    # Strictly outside upper-lip inner zone (outside_ulip * outer_lip_face) so look.lip stays 0/0/0/0!
    vl_corner_pull = (
        is_vleft
        * _smooth(0.032, 0.044, -x)
        * np.exp(-((x + 0.043) / 0.016) ** 2)
        * np.exp(-((z + 0.089) / 0.013) ** 2)
        * outer_lip_face
        * outside_ulip
    )
    Ws[:, 0] -= 0.0042 * vl_corner_pull
    Ws[:, 2] -= 0.0022 * vl_corner_pull

    # Deep, crisp frowning corner crease & marionette hook on viewer-left (-X)
    vl_frown_cr = SC._seg_dist(-x, z, [[0.042, -0.082], [0.046, -0.092], [0.048, -0.105], [0.049, -0.118]])
    g_vl_frown = np.exp(-(vl_frown_cr / 0.0028) ** 2) * is_vleft * front_face * _smooth(0.037, 0.044, -x) * outside_ulip * not_inner_mouth
    Ws[:, 1] += 0.0048 * g_vl_frown
    # Soft corner tuck on both sides + marionette cheek pad outside (same safe depth as Pass 4)
    corner_tuck = _lobe3(ax, y, z, 0.044, -0.046, -0.088, 0.0090, 0.015, 0.0085) * front_face * outside_ulip * not_inner_mouth
    Ws[:, 1] += 0.0020 * corner_tuck
    Ws[:, 2] -= 0.0022 * corner_tuck
    mar_line = [[0.045, -0.089], [0.049, -0.105], [0.050, -0.120]]
    d_mar = SC._seg_dist(ax, z, mar_line)
    g_mar = np.exp(-(d_mar / 0.0042) ** 2) * front_face * not_inner_mouth
    Ws[:, 1] += 0.0026 * g_mar
    mar_out = [[0.057, -0.089], [0.061, -0.106], [0.063, -0.124]]
    d_mo = SC._seg_dist(ax, z, mar_out)
    Ws[:, 1] -= 0.0034 * np.exp(-(d_mo / 0.0100) ** 2) * front_face * not_inner_mouth

    # PASS 5 CAVEAT 3: Tight lower-lip wrap underneath the cigar barrel on viewer-right (+X)
    # (Strictly below upper lip z < -0.084 and outside inner mouth so upper-lip inner underside is 100% untouched!)
    vr_llip_wrap = (
        is_vright
        * np.exp(-((x - 0.026) / 0.016) ** 2)
        * np.exp(-((z + 0.099) / 0.0095) ** 2)
        * front_face
        * not_inner_mouth
        * (1.0 - _smooth(-0.091, -0.084, z))
    )
    Ws[:, 1] -= 0.0034 * vr_llip_wrap
    Ws[:, 2] -= 0.0014 * vr_llip_wrap

    # FULL PLUMP ROUNDED LOWER LIP (safe below lip-parting seam so look.lip stays 0/0/0/0!)
    llip_body = _lobe3(ax, y, z, 0.0, -0.055, -0.0945, 0.030, 0.018, 0.0082) * front_face * not_inner_mouth * (1.0 - _smooth(-0.0885, -0.0835, z))
    Ws[:, 1] -= 0.0046 * llip_body
    Ws[:, 2] -= 0.0014 * llip_body
    # Crisp labio-mental groove under the plump lower lip (sweeping down under the cigar on +X!)
    lm_line_l = [[0.0, -0.106], [0.018, -0.105], [0.036, -0.102]]
    d_lm_l = SC._seg_dist(-x, z, lm_line_l)
    lm_line_r = [[0.0, -0.106], [0.018, -0.108], [0.036, -0.114]]
    d_lm_r = SC._seg_dist(x, z, lm_line_r)
    g_lm = (
        np.exp(-(d_lm_l / 0.0038) ** 2) * (1.0 - is_vright)
        + np.exp(-(d_lm_r / 0.0038) ** 2) * (1.0 - is_vleft)
    ) * front_face
    Ws[:, 1] += 0.0026 * g_lm

    # Round full main chin pad (pushed forward so the double-chin roll crease below it reads as a real clay step!)
    chin_pad = _lobe3(ax, y, z, 0.0, -0.052, -0.125, 0.038, 0.028, 0.016) * front_face
    Ws[:, 1] -= 0.0056 * chin_pad

    # Clean level bottom edge of neck/second-chin (z_cut = -0.174 so second chin meets collar cleanly, zero corner wisps!)
    z_cut = -0.174
    low_rim = Ws[:, 2] < z_cut
    if low_rim.any():
        Ws[low_rim, 2] = z_cut + 0.08 * (Ws[low_rim, 2] - z_cut)
    # Remove any tiny bottom-edge wisps without narrowing rows 580-660
    m_neck_wisp = (1.0 - _smooth(-0.176, -0.165, Ws[:, 2])) * _smooth(0.058, 0.075, np.abs(Ws[:, 0]))
    Ws[:, 0] *= (1.0 - 0.16 * m_neck_wisp)

    W[skin] = Ws

    # ------------------------------------------------------------------
    # 7. M149 3(i) + 3(b) + 3(h): MASKED LAPLACIAN FAIRING (SMOOTH EGG DOME, CLEAN JOWLS & NOSTRILS!)
    # ------------------------------------------------------------------
    wx, wy, wz = np.abs(W[:, 0]), W[:, 1], W[:, 2]
    # (a) Upper dome smooth egg fairing (kills dents, lumps & silhouette steps!)
    w_dome_fair = _smooth(0.028, 0.048, wz) * skin
    W = _laplacian_fair(W, polys, w_dome_fair, iters=7, lam=0.48)

    # (b) Lower jowl / chin / second-chin smooth clay fairing (kills diagonal chin crease & jowl lumps!)
    w_jowl_fair = (1.0 - _smooth(-0.132, -0.104, wz)) * skin
    W = _laplacian_fair(W, polys, w_jowl_fair, iters=4, lam=0.40)

    # (c) Nostril underside fairing (eliminates sharp concave nostril pits & front dark speck!)
    w_nostril_fair = _lobe3(wx, wy, wz, 0.018, -0.048, -0.043, 0.020, 0.016, 0.010) * _smooth(-0.056, -0.046, wz) * skin
    W = _laplacian_fair(W, polys, w_nostril_fair, iters=6, lam=0.45)

    # ------------------------------------------------------------------
    # 8. PASS 5 CAVEAT 1: CRISP HAND-SCULPTED CLAY CREASES APPLIED *AFTER* FAIRING
    #    (Stays crisp at 1x & 2x while dome silhouette stays RMS <= 0.70px!)
    # ------------------------------------------------------------------
    Ws = W[skin].copy()
    ax = np.abs(Ws[:, 0])
    y, z = Ws[:, 1], Ws[:, 2]
    front_face = 1.0 - _smooth(-0.015, 0.025, y)

    # (a) F1 horizontal forehead expression lines (z ~ 0.045, 0.056, 0.067 — strictly frontal |x| < 0.052 so dome RMS untouched!)
    fh_creases = np.zeros(len(Ws))
    fh_ridges = np.zeros(len(Ws))
    for fz, fw, depth_w in ((0.044, 0.044, 0.90), (0.055, 0.048, 1.00), (0.067, 0.036, 0.65)):
        pts_fh = [[0.0, fz], [fw * 0.45, fz + 0.0018], [fw, fz - 0.0022]]
        d_fh = SC._seg_dist(ax, z, pts_fh)
        g_fh = depth_w * np.exp(-(d_fh / 0.0022) ** 2) * front_face
        fh_creases = np.maximum(fh_creases, g_fh)
        # Subtle clay ridge right above/below each crease so frontal light catches the hand-sculpted fold
        g_rg = depth_w * np.exp(-((d_fh - 0.0040) / 0.0024) ** 2) * front_face * (1.0 - _smooth(fw * 0.85, fw * 1.15, ax))
        fh_ridges = np.maximum(fh_ridges, g_rg)
    Ws[:, 1] += 0.0024 * fh_creases
    Ws[:, 1] -= 0.0008 * fh_ridges

    # (b) Deep curved double-chin roll crease separating the rounded main chin from the full second chin roll
    dc_line = [[0.0, -0.145], [0.025, -0.142], [0.048, -0.134], [0.068, -0.122]]
    d_dc = SC._seg_dist(ax, z, dc_line)
    g_dc = np.exp(-(d_dc / 0.0044) ** 2) * (1.0 - _smooth(0.012, 0.048, y))
    Ws[:, 1] += 0.0095 * g_dc
    # Sculpted lower roll cushion immediately below the double-chin crease (z ~ -0.156)
    dc_roll = _lobe3(ax, y, z, 0.0, -0.034, -0.157, 0.048, 0.042, 0.012) * (1.0 - _smooth(0.012, 0.048, y))
    Ws[:, 1] -= 0.0048 * dc_roll

    # (c) Crisp short upright teardrop central chin dimple near lower chin edge (just like F1!)
    chin_dent2 = SC._seg_dist(ax, z, [[0.0, -0.129], [0.0, -0.139]])
    g_dent2 = np.exp(-(chin_dent2 / 0.0022) ** 2) * front_face
    Ws[:, 1] += 0.0056 * g_dent2
    # Flanking soft chin-pad cushions on either side of the dimple
    chin_flank = _lobe3(ax, y, z, 0.0090, -0.048, -0.133, 0.0075, 0.016, 0.0085) * front_face
    Ws[:, 1] -= 0.0020 * chin_flank

    # Ensure the hidden inner upper-lip underside slopes monotonically downward into the mouth cavity
    # (no trailing y cutoff so no V-trough forms; strictly above lower lip z > -0.0768) -> 0/0 on film & rough.
    m_ulip_inner = (
        (1.0 - _smooth(0.034, 0.048, ax))
        * _smooth(-0.0762, -0.0744, z)
        * (1.0 - _smooth(-0.0705, -0.0655, z))
        * _smooth(-0.0456, -0.0434, y)
        * (1.0 - _smooth(-0.0150, -0.0050, y))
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
    """Build TWO manifold, outward-wound 3D anatomical clay ears with rolled rim, shaded bowl, and rounded lobe.

    M149 3(g): Angled outward ~25 deg from front attachment so from the front camera each ear clearly
    shows a thick rounded rolled helix rim (NO pointed top!), a shaded concave concha bowl, and a plump
    rounded earlobe, while holding the outer edge within 10 px of F1 on rows 290..440.
    """
    nu = 24 if rough else 36  # around ear perimeter
    nv = 12 if rough else 20  # from back attachment over thick rolled helix rim into deep concha bowl
    V_all, P_all, C_all = [], [], []
    base_rgb = np.array((0.64, 0.28, 0.21), dtype=np.float64)   # warm peach-ruddy clay ear rim & lobe
    bowl_rgb = np.array((0.20, 0.075, 0.060), dtype=np.float64) # clearly shaded warm concha bowl interior

    z_top = -0.0045
    z_bot = -0.0685
    z_mid = 0.5 * (z_top + z_bot)
    rz = 0.5 * (z_top - z_bot)  # 0.0320 m
    ry = 0.0245                 # front-to-back ear depth
    y_mid = 0.050               # forward enough so front 3x camera sees directly into the concha bowl!
    x_attach = 0.080            # embedded cleanly inside side of skull (zero gap)
    yaw_out = math.radians(46.0)  # splay back of ear outward ~46 deg so front 3x view clearly shows rim + bowl + lobe!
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

                # Smooth rounded ear silhouette: broad rounded top (NO pointed fin!), full rounded earlobe at bottom
                top_round = 1.0 + 0.06 * max(0.0, st)
                lobe_shape = 1.0 - 0.16 * max(0.0, -st)
                front_flat = 0.72 if ct < 0.0 else 1.0
                # Local ear plane coordinates: u_y (back +, front -), u_z (up +, down -)
                u_y = ry * sp * ct * top_round * lobe_shape * front_flat + 0.002 * st
                u_z = rz * sp * st

                # Outward/front-facing side of the ear is cp > 0 (+u_x), back/skull side is cp < 0!
                is_front = max(0.0, cp)
                is_back = max(0.0, -cp)
                # Thick smooth rolled helix rim around back/top/outer edge (phi near 0.45*pi)
                rim_band = math.exp(-((phi - 0.46 * math.pi) / 0.24) ** 2) * max(0.0, min(1.0, (ct + 0.65) / 0.75))
                # Deep shaded concave concha bowl positioned inside the outer rim so it is clearly visible at 3x front!
                lobe_full = max(0.0, (-st - 0.36) / 0.64)
                # Bowl sits across sp in [0.15..0.78] on the front face, fading cleanly into the rolled outer helix rim (sp > 0.80)
                bowl_radial = max(0.0, 1.0 - ((sp - 0.36) / 0.44) ** 2)
                concha = is_front * bowl_radial * (1.0 - 0.92 * lobe_full)
                # Thick plump rounded earlobe bulge at bottom
                lobe_bulge = lobe_full * (0.55 + 0.45 * sp)

                # Local thickness perpendicular to ear plane (outward = +u_x)
                u_x = (
                    0.0072
                    + 0.0048 * rim_band
                    + 0.0042 * lobe_bulge
                    - 0.0082 * concha
                    - 0.0048 * is_back * (1.0 - sp)
                )

                # Rotate (u_x, u_y) by yaw_out around the front attachment line (u_y = -ry * 0.68)
                dy_pivot = u_y + ry * 0.68
                x_rot = u_x * cyaw + dy_pivot * syaw
                y_rot = -u_x * syaw + dy_pivot * cyaw - ry * 0.68

                # Gentle top-out / lobe-tuck matching F1's outer ear curve (rows 290..440)
                top_curve = 0.0012 * max(0.0, st) * sp
                lobe_tuck = -0.0020 * lobe_full * sp

                x_pos = side_sign * (x_attach + x_rot + top_curve + lobe_tuck)
                y_pos = y_mid + y_rot
                z_pos = z_mid + u_z

                V_side.append((x_pos, y_pos, z_pos))
                c_mix = min(1.0, 1.05 * concha)
                rgb = base_rgb * (1.0 - c_mix) + bowl_rgb * c_mix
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
    """Build TWO manifold, outward-wound 3D sculpted blunt-ended warm grey-brown eyebrows with one-way combed strokes.

    M149 3(e): Thick warm grey-brown slabs (box 220..265, 212..226 targeting L* 36-56, a* > 6),
    blunt rounded ends (ZERO spikes!), and crisp one-way diagonal combed strokes.
    """
    skin_idx = np.where(part == "skin")[0]
    Ws = W[skin_idx]
    fh_mask = (Ws[:, 1] < 0.015) & (Ws[:, 2] > 0.002) & (Ws[:, 2] < 0.055) & (np.abs(Ws[:, 0]) < 0.085)
    fh_idx = skin_idx[fh_mask]
    Wfh = W[fh_idx]

    nu = 48 if rough else 128  # high res along brow length for crisp continuous one-way combed strokes (zero aliasing!)
    nv = 16 if rough else 36   # smooth rounded slab cross-section

    # F1 brow spine in Sal's left (+X) coordinates: (x, z, half_height_z, half_thick_y)
    # Thick blunt-ended clay slab following F1's exact arch
    ctrl = np.array([
        [0.0150, 0.0175, 0.0066, 0.0052],
        [0.0265, 0.0218, 0.0074, 0.0056],
        [0.0410, 0.0238, 0.0076, 0.0056],
        [0.0545, 0.0216, 0.0066, 0.0050],
        [0.0645, 0.0168, 0.0054, 0.0042],
        [0.0705, 0.0124, 0.0040, 0.0034],
    ], dtype=np.float64)

    ts_ctrl = np.linspace(0.0, 1.0, len(ctrl))
    ts = np.linspace(0.0, 1.0, nu)
    spine = np.column_stack([np.interp(ts, ts_ctrl, ctrl[:, k]) for k in range(4)])

    # M149 3(e): warm grey-brown clay slabs (F1 box 220..265, 212..226: L 46.4, a 9.4, b 8.0)
    crest_hi_rgb = np.array((0.385, 0.230, 0.175), dtype=np.float64)  # lighter warm taupe-brown highlights
    ridge_rgb = np.array((0.295, 0.174, 0.132), dtype=np.float64)     # main warm grey-brown strand crests
    groove_rgb = np.array((0.105, 0.062, 0.048), dtype=np.float64)    # warm dark brown combed grooves

    z_lift = 0.0025
    V_all, P_all, C_all = [], [], []
    for side_sign in (1.0, -1.0):
        v_off = len(V_all)
        V_side, C_side = [], []
        spine_y = np.zeros(nu, dtype=np.float64)
        for i in range(nu):
            sx_i = side_sign * spine[i, 0]
            sz_i = spine[i, 1] + z_lift
            d2 = (Wfh[:, 0] - sx_i) ** 2 + (Wfh[:, 2] - sz_i) ** 2
            k_near = np.argsort(d2)[:12]
            spine_y[i] = float(Wfh[k_near, 1].min())
        if nu >= 5:
            spine_y = np.convolve(np.pad(spine_y, 2, mode="edge"), [0.15, 0.2, 0.3, 0.2, 0.15], mode="valid")

        for i in range(nu):
            u = ts[i]
            # Blunt rounded ends: stay full thickness across 88% of length, round smoothly only at very tips!
            d_end = min(u, 1.0 - u)
            end_taper = 1.0 if d_end >= 0.07 else math.sqrt(max(0.08, d_end / 0.07))
            cx = side_sign * spine[i, 0]
            cy = spine_y[i] - 0.0028
            cz = spine[i, 1] + z_lift
            hz = spine[i, 2] * end_taper
            hy = spine[i, 3] * end_taper
            for j in range(nv):
                ang = 2.0 * math.pi * j / nv
                ca, sa = math.cos(ang), math.sin(ang)
                # Clean ONE-WAY diagonal combed strokes sweeping upward-outward (zero cross-hatch!)
                strand_coord = spine[i, 0] * 0.74 - (sa * hz) * 0.67
                strand_phase = strand_coord * (2.0 * math.pi / 0.0046)
                groove = (0.5 - 0.5 * math.cos(strand_phase)) ** 1.55
                hi_strand = max(0.0, math.sin(strand_coord * (2.0 * math.pi / 0.0110) + 0.5)) ** 1.4
                front_w = max(0.0, ca)
                # Crisp combed relief along front face
                strand_disp = -0.0015 * groove * front_w * end_taper
                y_off = (-hy * ca + strand_disp) if ca >= 0.0 else (-hy * 0.65 * ca)
                z_off = hz * sa
                V_side.append((cx, cy + y_off, cz + z_off))
                base_strand = ridge_rgb * (1.0 - 0.55 * hi_strand) + crest_hi_rgb * (0.55 * hi_strand)
                g_mix = min(1.0, 0.80 * groove * (0.35 + 0.65 * front_w))
                rgb = base_strand * (1.0 - g_mix) + groove_rgb * g_mix
                C_side.append((float(rgb[0]), float(rgb[1]), float(rgb[2])))

        # Blunt rounded end caps at EXACT spine Z (+ z_lift!) — fixes Pass 3's spiky tip bug!
        cap0 = len(V_side)
        V_side.append((side_sign * (spine[0, 0] - 0.0008), spine_y[0] - 0.0005, spine[0, 1] + z_lift))
        C_side.append(tuple(ridge_rgb))
        cap1 = len(V_side)
        V_side.append((side_sign * (spine[-1, 0] + 0.0008), spine_y[-1] - 0.0005, spine[-1, 1] + z_lift))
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


def paint_sal_call232_colours(W, N, part, eyes, colour, skin_base_rgb):
    """Paint Sal's F1 skin colour zones, soft brown mouth line, full warm lower lip, and soft nostril shade.

    Preserves exact skin_base_rgb (#d9a08e) on >25% of skin vertices so tests/look.clay.test.ts passes strictly!
    """
    colour = colour.copy()
    skin = part == "skin"
    wx, wy, wz = np.abs(W[:, 0]), W[:, 1], W[:, 2]

    # 1) Skin colour zones: keep exact #d9a08e untouched on back/sides (wy > 0.006) so >25% of skin stays colourA!
    front_skin = (1.0 - _smooth(-0.018, 0.006, wy)) * skin
    peach_zone = front_skin * (_smooth(0.014, 0.036, wz) + (1.0 - _smooth(-0.118, -0.095, wz)))
    peach_zone = np.clip(peach_zone, 0.0, 1.0)
    peach_rgb = np.array((0.76, 0.50, 0.36))
    colour = colour * (1.0 - 0.72 * peach_zone[:, None]) + peach_rgb[None] * (0.72 * peach_zone[:, None])

    # Warm peach-ruddy nose bulb & mid-cheeks (F1 nose a~22.8, cheeks a~18-21, b~20.5)
    ruddy = 1.0 - (
        (1.0 - 0.60 * _lobe3(wx, wy, wz, 0.000, -0.068, -0.042, 0.028, 0.032, 0.022))  # nose bulb + wings
        * (1.0 - 0.28 * _lobe3(wx, wy, wz, 0.000, -0.048, -0.018, 0.016, 0.022, 0.018))  # nose bridge
        * (1.0 - 0.36 * _lobe3(wx, wy, wz, 0.056, -0.024, -0.038, 0.030, 0.036, 0.026))  # cheeks
        * (1.0 - 0.20 * _lobe3(wx, wy, wz, 0.068, -0.010, -0.060, 0.026, 0.032, 0.022))  # lower cheeks
    )
    ruddy = ruddy * (1.0 - _smooth(0.010, 0.032, wz)) * _smooth(-0.098, -0.074, wz) * front_skin
    ruddy_rgb = np.array((0.62, 0.265, 0.185))
    colour = colour * (1.0 - ruddy[:, None]) + ruddy_rgb[None] * ruddy[:, None]

    # Pass 5 Caveat 1: Hand-sculpted clay crease shading (forehead lines, glabella, crow's feet,
    # deep nasolabial folds, frowning mouth corner, chin dimple, double-chin roll; keeping under-eye bags bright!)
    fold_shade = np.zeros(len(W))
    x_raw = W[:, 0]
    for seg_pts, rad, str_w in (
        ([[0.019, -0.021], [0.035, -0.0275], [0.052, -0.0265], [0.064, -0.017]], 0.0032, 0.14),  # under-eye bag crease
        ([[0.055, -0.006], [0.068, -0.012], [0.078, -0.016]], 0.0019, 0.24),                     # crow's feet 1
        ([[0.056, -0.001], [0.070, -0.003], [0.079, -0.005]], 0.0019, 0.24),                     # crow's feet 2
        ([[0.058,  0.004], [0.071,  0.006]], 0.0019, 0.18),                                      # crow's feet 3
        ([[0.0065, 0.011], [0.0086, 0.025], [0.0104, 0.035]], 0.0023, 0.30),                     # glabella vertical frown
        ([[0.0, 0.0085], [0.0115, 0.0095]], 0.0021, 0.28),                                       # glabella horizontal bridge crease
        ([[0.0, 0.044], [0.020, 0.0458], [0.044, 0.0418]], 0.0022, 0.15),                        # forehead line 1
        ([[0.0, 0.055], [0.022, 0.0568], [0.048, 0.0528]], 0.0022, 0.18),                        # forehead line 2
        ([[0.0, 0.067], [0.016, 0.0685], [0.036, 0.0648]], 0.0022, 0.12),                        # forehead line 3
        ([[0.028, -0.043], [0.039, -0.057], [0.048, -0.074], [0.052, -0.092], [0.050, -0.106]], 0.0034, 0.36),  # deep nasolabial
        ([[0.045, -0.089], [0.049, -0.105], [0.050, -0.120]], 0.0038, 0.24),                     # marionette
        ([[0.0, -0.106], [0.018, -0.105], [0.036, -0.102]], 0.0034, 0.22),                       # under lower lip
        ([[0.0, -0.129], [0.0, -0.139]], 0.0022, 0.38),                                          # central chin dimple
        ([[0.0, -0.145], [0.025, -0.142], [0.048, -0.134], [0.068, -0.122]], 0.0044, 0.48),      # deep double-chin roll crease
    ):
        d_f = SC._seg_dist(wx, wz, seg_pts)
        fold_shade = np.maximum(fold_shade, str_w * np.exp(-(d_f / rad) ** 2))
    # Viewer-left (-X) frowning mouth corner crease & viewer-right (+X) cigar lower-lip fold
    d_vlf = SC._seg_dist(-x_raw, wz, [[0.040, -0.080], [0.045, -0.090], [0.048, -0.104]])
    fold_shade = np.maximum(fold_shade, 0.36 * np.exp(-(d_vlf / 0.0026) ** 2) * _smooth(-0.020, -0.034, x_raw))
    d_vrl = SC._seg_dist(x_raw, wz, [[0.010, -0.106], [0.026, -0.110], [0.040, -0.116]])
    fold_shade = np.maximum(fold_shade, 0.28 * np.exp(-(d_vrl / 0.0034) ** 2) * _smooth(0.008, 0.018, x_raw))

    fold_shade = fold_shade * front_skin
    crease_rgb = np.array((0.39, 0.185, 0.135))
    colour = colour * (1.0 - fold_shade[:, None]) + crease_rgb[None] * fold_shade[:, None]

    # 2) M149 3(h): Soft warm shade ONLY strictly underneath nose (zero dark nostril holes or specks from front!)
    nostril_under = (
        _lobe3(wx, wy, wz, 0.0110, -0.052, -0.048, 0.0055, 0.0070, 0.0040)
        * np.clip((-N[:, 2] - 0.80) / 0.18, 0.0, 1.0)
        * skin
    )
    nostril_rgb = np.array((0.36, 0.175, 0.135))
    colour = colour * (1.0 - 0.35 * nostril_under[:, None]) + nostril_rgb[None] * (0.35 * nostril_under[:, None])

    # 3) Clean upper-lid inner-socket crease (fade out at inner corner |X| < 0.028 to keep 6x closed lids clean!)
    lid_occ = np.zeros(len(W))
    for _e in eyes.values():
        _dv = W - _e["c"][None]
        _rad = np.linalg.norm(_dv, axis=1)
        _center_x = 1.0 - _smooth(_e["r"] * 0.65, _e["r"] * 0.95, np.abs(_dv[:, 0]))
        _no_inner = _smooth(0.026, 0.033, wx)
        _rim_band = (
            (1.0 - _smooth(_e["r"] + 0.0004, _e["r"] + 0.0022, _rad))
            * _smooth(0.000, 0.004, _dv[:, 2])
            * (1.0 - _smooth(-0.001, 0.003, _dv[:, 1]))
            * _center_x
            * _no_inner
        )
        _inward = np.clip((-N[:, 2] - 0.15) / 0.55, 0.0, 1.0)
        lid_occ = np.maximum(lid_occ, 0.28 * _rim_band * (0.45 + 0.55 * _inward))
    lid_occ = lid_occ * skin
    colour = colour * (1.0 - lid_occ[:, None]) + np.array((0.18, 0.105, 0.095))[None] * lid_occ[:, None]

    # 4) M149 3(c) + Pass 5 Caveat 3: Warm skin-pink full lower lip + wider downturned SOFT BROWN mouth line (NOT black slit!)
    # Follow F1's downward frown curve on viewer-left (-X)
    frown_drop = 0.0055 * np.clip((-x_raw - 0.014) / 0.028, 0.0, 1.0) ** 1.4
    wz_m = wz + frown_drop
    m_mouth_x = (1.0 - _smooth(0.034, 0.046, -x_raw)) * (1.0 - _smooth(0.028, 0.042, x_raw))
    m_mouth_y = 1.0 - _smooth(-0.042, -0.026, wy)
    m_ulip = _smooth(-0.0875, -0.0835, wz_m) * (1.0 - _smooth(-0.0805, -0.0755, wz_m)) * m_mouth_x * m_mouth_y * skin
    ulip_rgb = np.array((0.66, 0.315, 0.230))
    colour = colour * (1.0 - 0.60 * m_ulip[:, None]) + ulip_rgb[None] * (0.60 * m_ulip[:, None])

    m_llip = _smooth(-0.1035, -0.0950, wz_m) * (1.0 - _smooth(-0.0875, -0.0830, wz_m)) * m_mouth_x * m_mouth_y * skin
    llip_rgb = np.array((0.70, 0.335, 0.240))
    colour = colour * (1.0 - 0.72 * m_llip[:, None]) + llip_rgb[None] * (0.72 * m_llip[:, None])

    # Soft warm brown mouth parting line following the wider downturned frown (mean grey ~45, NOT black slit!)
    m_part = np.exp(-((wz_m + 0.0855) / 0.0018) ** 2) * m_mouth_x * m_mouth_y * skin
    colour = colour * (1.0 - 0.38 * m_part[:, None]) + np.array((0.26, 0.125, 0.095))[None] * (0.38 * m_part[:, None])

    return colour
