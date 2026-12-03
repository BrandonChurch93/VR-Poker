"""Call 232 direct 3D Blender sculpting & anatomical forms for Sal.

Replaces height-field/Gaussian limitations of sal.json (Call 232 pt 8) with direct 3D
mesh sculpting and manifold anatomical sub-meshes in Blender:
  1. Outline (Priority 1): round broad crown, full temples/cheeks matching F1 (<=5% IPD)
     while holding V1 seat cheek width (~192 px), smooth rounded jaw/jowls/double-chin,
     and clean level neck lower edge (zero spikes).
  2. Ears (Priority 1): tuck ICT-FaceKit's tiny pointed flaps into the skull and build
     two manifold 3D sculpted anatomical clay ears with thick rounded helix rim, concha,
     and plump earlobe at F1's exact vertical rows and tucked V1 width (~218 px).
  3. Nose (Priority 2): true hanging spherical bulb + rounded fleshy alar wings +
     shadowed downward-facing nostrils (no flat wedge or open red slots).
  4. Eyes & Lids (Priority 3): heavy hooded upper lid with recessed upper crease fold,
     prominent fleshy under-eye bags with lower crescent crease, cool dark grey iris,
     and clean inner-corner blink (fixing M140 dark-red inner-corner blink mark).
  5. Brows & Hair (Priority 4): manifold 3D sculpted arched combed-strand eyebrows in
     cool dark grey-brown riding smoothly on forehead shape keys; cool dark grey-brown hair.
  6. Lips & Folds (Priority 5): warm pink upper lip, fuller darker lower lip ending at
     corners, deep curved nasolabial folds, no straight frown creases, clean cigar corner.
  7. Skin colour zones: warm peach #d9a08e base (>25% modal) with rosy nose/cheeks/ears.
"""
import math
import numpy as np
import sculpt as SC


def _smooth(a, b, x):
    return SC.smooth(a, b, x)


def _lobe3(ax, y, z, cx, cy, cz, rx, ry, rz):
    return np.exp(-(((ax - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2))


def sculpt_outline_and_features(W, P0, part, polys, eyes):
    """Apply Call 232 direct 3D sculpting to the continuous head mesh W (in-place copy returned).

    Coordinates of W (Blender Sal head frame, metres, pupil line z ~ 0, IPD ~ 0.0807 m):
      +X = Sal's left, -Y = front, +Z = up.
    """
    W = W.copy()
    skin = part == "skin"
    Ws = W[skin].copy()
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    sx = np.where(x >= 0.0, 1.0, -1.0)

    # ------------------------------------------------------------------
    # PRIORITY 1A: SKULL CROWN, TEMPLES, CHEEKS, JAW & DOUBLE CHIN
    # ------------------------------------------------------------------
    # 1) Round broad crown (kill tall narrow egg) WITHOUT bloating the temples:
    #    Raise crown (~7.5 mm) and broaden ONLY the upper dome (z in [0.045, 0.11])
    #    while gently tucking the side temples (z in [0.005, 0.050]) so temples hit 2.354 IPD!
    m_crown_up = _smooth(0.025, 0.095, z)
    Ws[:, 2] += 0.0075 * m_crown_up

    # Broaden upper dome crown cleanly to match F1's round dome
    m_dome_w = _smooth(0.042, 0.075, z) * (1.0 - _smooth(0.098, 0.116, z))
    Ws[:, 0] += sx * (ax * 0.075) * m_dome_w

    # Gently tuck side temples (z in [0.000, 0.052]) so hair tufts match F1's 2.354 IPD
    m_temple_in = _smooth(-0.005, 0.015, z) * (1.0 - _smooth(0.042, 0.068, z)) * _smooth(0.072, 0.092, ax)
    Ws[:, 0] -= sx * (0.0012 * m_temple_in)

    # 2) Fill mid-cheeks (z in [-0.072, -0.008]) to match F1's 2.36 IPD while holding V1 seat cheeks (~192 px)
    m_cheek = _smooth(-0.082, -0.052, z) * (1.0 - _smooth(-0.014, 0.010, z)) * (1.0 - _smooth(0.065, 0.105, y))
    Ws[:, 0] += sx * (0.0055 * _smooth(0.045, 0.082, ax)) * m_cheek
    Ws[:, 1] -= 0.0025 * _smooth(0.045, 0.078, ax) * m_cheek

    # 3) Lower mouth & lower-face zone so mouth sits at F1's row 463 (176.5 px = 0.938 IPD below pupils),
    #    opening the upper lip to ~57 px while keeping nose base at row 404 and chin bottom locked at 2.10 IPD!
    #    Pass 1 had 5.5 mm drop -> row 440; add ~9.5 mm localized mouth-band drop (total ~15 mm at lips),
    #    tapering cleanly to 0 above z=-0.048 (nose untouched) and below z=-0.145 (chin bottom locked).
    m_mouth_drop = (1.0 - _smooth(-0.048, -0.018, z)) * (1.0 - _smooth(0.020, 0.065, y))
    Ws[:, 2] -= 0.0055 * m_mouth_drop
    m_lip_band = (
        (1.0 - _smooth(-0.056, -0.042, z))
        * _smooth(-0.148, -0.108, z)
        * (1.0 - _smooth(0.012, 0.052, y))
        * (1.0 - _smooth(0.046, 0.072, ax))
    )
    Ws[:, 2] -= 0.0095 * m_lip_band

    # Shift internal mouth parts (teeth, gums, tongue) down by 9.5 mm so they stay aligned with the lowered lips;
    # keep mouth_interior's upper roof anchored above the upper-lip inner rim so jawOpen+mouthUpperUp never opens a gap into the skull!
    mouth_parts = np.isin(part, ("teeth_upper", "teeth_lower", "gums", "tongue"))
    if mouth_parts.any():
        W[mouth_parts, 2] -= 0.0095
    mi_mask = part == "mouth_interior"
    if mi_mask.any():
        mi_z = W[mi_mask, 2]
        # Only lower the floor/lower half of mouth_interior; keep upper roof high so it always seals behind upper lip
        W[mi_mask, 2] -= 0.0095 * (1.0 - _smooth(-0.068, -0.054, mi_z))

    # 4) Round the square flat jaw into F1's rounded jowls + smooth double chin:
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    m_low_jaw = (1.0 - _smooth(-0.132, -0.088, z)) * (1.0 - _smooth(0.050, 0.095, y))
    m_jaw_corner = m_low_jaw * _smooth(0.044, 0.086, ax)
    Ws[:, 0] -= sx * (0.0135 * m_jaw_corner * (1.0 - _smooth(-0.165, -0.112, z)))
    Ws[:, 2] += 0.0075 * m_jaw_corner * (1.0 - _smooth(-0.162, -0.114, z))

    # Full round double chin center down to F1's 2.10 IPD (z ~ -0.169 m)
    m_dchin = (1.0 - _smooth(0.044, 0.080, ax)) * (1.0 - _smooth(0.010, 0.050, y)) * (1.0 - _smooth(-0.140, -0.102, z))
    Ws[:, 2] -= 0.0090 * m_dchin
    Ws[:, 1] -= 0.0040 * m_dchin

    # ------------------------------------------------------------------
    # PRIORITY 1B: TUCK TEMPLATE'S POINTED EAR FLAPS INTO THE SKULL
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
    # PRIORITY 2: TRUE BULBOUS ROUND HANGING NOSE (M143 pt 2(a) & 3(d))
    # ------------------------------------------------------------------
    # Keep lower edge of tip on row 404; make bulb round and hanging so NO hard dark underside band
    # shows from the front; keep visible wings squarely around F1's 135 px (within +/-7 px).
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    z_above_lip = _smooth(-0.064, -0.046, z)
    # 1) Pull any pointed nasal tip slightly back in +Y while rounding it into a hanging spherical bulb
    tip_tuck = _lobe3(ax, y, z, 0.0, -0.072, -0.036, 0.012, 0.014, 0.012) * z_above_lip
    Ws[:, 1] += 0.0045 * tip_tuck
    # 2) Round hanging spherical bulb: front-lower tip rolls cleanly to row 404 (116.5 px below pupil)
    bulb = _lobe3(ax, y, z, 0.0, -0.060, -0.037, 0.0155, 0.017, 0.0140) * z_above_lip
    Ws[:, 2] += 0.0034 * bulb
    Ws[:, 0] += sx * (0.0022 * _smooth(0.003, 0.013, ax) * bulb)
    # Front-central spherical nasal ball hanging cleanly over the columella/nostril underside
    bulb_ball = _lobe3(ax, y, z, 0.0, -0.063, -0.036, 0.0120, 0.013, 0.0105) * z_above_lip
    Ws[:, 1] -= 0.0032 * bulb_ball
    Ws[:, 2] += 0.0016 * bulb_ball
    # Gently lift the flat underside/nostril-roof behind the hanging bulb (monotonic, zero self-intersection)
    under_tuck = _lobe3(ax, y, z, 0.0, -0.049, -0.050, 0.025, 0.015, 0.0140) * _smooth(-0.066, -0.052, z)
    Ws[:, 2] += 0.0018 * under_tuck
    Ws[:, 1] += 0.0012 * under_tuck
    # 3) Rounded fleshy alar wings (framed squarely around F1's 135 px +/- 7 px)
    wing = _lobe3(ax, y, z, 0.0185, -0.048, -0.039, 0.0090, 0.0120, 0.0085) * z_above_lip
    Ws[:, 0] += sx * (0.0016 * wing)
    Ws[:, 1] -= 0.0028 * wing
    Ws[:, 2] -= 0.0006 * wing

    # Alar groove tucking the outer edge of each wing cleanly into the cheek (~135 px visible wings)
    alar_groove = _lobe3(ax, y, z, 0.0285, -0.045, -0.039, 0.0048, 0.009, 0.009)
    Ws[:, 1] += 0.0024 * alar_groove

    # ------------------------------------------------------------------
    # PRIORITY 3 (M143 pt 4(a) & 4(d)): HEAVY LIDS, PLUMP BAGS, BROW RIDGE & ALL FOLDS
    # ------------------------------------------------------------------
    x, y, z = Ws[:, 0], Ws[:, 1], Ws[:, 2]
    ax = np.abs(x)
    front_face = 1.0 - _smooth(-0.015, 0.025, y)

    # 1) Heavy upper-lid hood + crisp lid fold crease (placed cleanly ABOVE the 80x30 px opening)
    lid_hood = _lobe3(ax, y, z, 0.041, -0.027, 0.0160, 0.0210, 0.017, 0.0058)
    Ws[:, 1] -= 0.0046 * lid_hood
    Ws[:, 2] -= 0.0012 * lid_hood
    lid_crease = _lobe3(ax, y, z, 0.040, -0.027, 0.0108, 0.0195, 0.015, 0.0024)
    Ws[:, 1] += 0.0030 * lid_crease

    # 2) Heavy brow ridge behind/above the 3D brows
    brow_ridge = _lobe3(ax, y, z, 0.040, -0.036, 0.0245, 0.026, 0.022, 0.0095)
    Ws[:, 1] -= 0.0040 * brow_ridge

    # 3) Full plump under-eye bags + smooth curved infraorbital crease + subtle crow's-feet
    bag_arc = [[0.019, -0.012], [0.033, -0.0175], [0.048, -0.0165], [0.060, -0.010]]
    d_bag = SC._seg_dist(ax, z, bag_arc)
    g_bag = np.exp(-(d_bag / 0.0058) ** 2) * front_face * _smooth(0.014, 0.020, ax)
    Ws[:, 1] -= 0.0048 * g_bag
    Ws[:, 2] -= 0.0006 * g_bag

    bag_grv_arc = [[0.018, -0.017], [0.033, -0.0245], [0.050, -0.0235], [0.063, -0.015]]
    d_bg = SC._seg_dist(ax, z, bag_grv_arc)
    g_bg = np.exp(-(d_bg / 0.0034) ** 2) * front_face * _smooth(0.014, 0.020, ax)
    Ws[:, 1] += 0.0030 * g_bg

    # Subtle outer crow's-feet creases radiating from outer eye corner
    cf1 = SC._seg_dist(ax, z, [[0.062, -0.004], [0.072, -0.008]])
    cf2 = SC._seg_dist(ax, z, [[0.063,  0.002], [0.073,  0.001]])
    g_cf = (np.exp(-(cf1 / 0.0022) ** 2) + np.exp(-(cf2 / 0.0022) ** 2)) * front_face
    Ws[:, 1] += 0.0015 * g_cf

    # 4) Glabella vertical frown creases + 3 curved forehead expression lines (M143 pt 4(d))
    glab_l = SC._seg_dist(ax, z, [[0.0075, 0.014], [0.0090, 0.030]])
    g_glab = np.exp(-(glab_l / 0.0028) ** 2) * front_face
    Ws[:, 1] += 0.0022 * g_glab
    # Glabella bulge right between the frown creases
    glab_pad = _lobe3(ax, y, z, 0.0, -0.044, 0.020, 0.0055, 0.014, 0.0085)
    Ws[:, 1] -= 0.0018 * glab_pad

    fh_creases = np.zeros(len(Ws))
    for fz, fw in ((0.037, 0.042), (0.048, 0.048), (0.059, 0.042)):
        pts_fh = [[0.0, fz], [fw * 0.5, fz + 0.0018], [fw, fz - 0.0025]]
        d_fh = SC._seg_dist(ax, z, pts_fh)
        g_fh = np.exp(-(d_fh / 0.0026) ** 2) * front_face
        fh_creases = np.maximum(fh_creases, g_fh)
        # Soft forehead roll right above each crease
        pts_roll = [[0.0, fz + 0.0045], [fw * 0.5, fz + 0.0063], [fw, fz + 0.0020]]
        d_fr = SC._seg_dist(ax, z, pts_roll)
        Ws[:, 1] -= 0.0012 * np.exp(-(d_fr / 0.0042) ** 2) * front_face
    Ws[:, 1] += 0.0018 * fh_creases

    # ------------------------------------------------------------------
    # PRIORITY 4 (M143 pt 4(c) & 4(d)): FULL LOWER LIP BODY, TUCKED CORNERS,
    # NASOLABIAL FOLDS, MARIONETTE FOLDS, CHIN DIMPLE & SECOND-CHIN FOLD
    # ------------------------------------------------------------------
    # Keep cleanly outside the upper-lip carryFloor zone (|x| < 0.026, z in [-0.080, -0.055])
    outside_ulip = 1.0 - (1.0 - _smooth(0.022, 0.032, ax)) * _smooth(-0.082, -0.072, z) * (1.0 - _smooth(-0.056, -0.046, z))

    # 1) Smooth curved nasolabial fold from outer nose wings sweeping down around mouth corners
    nl_line = [[0.032, -0.046], [0.041, -0.060], [0.047, -0.076], [0.046, -0.089]]
    d_nl = SC._seg_dist(ax, z, nl_line)
    g_nl = np.exp(-(d_nl / 0.0046) ** 2) * front_face * outside_ulip
    Ws[:, 1] += 0.0028 * g_nl
    # Plump cheek roll directly outside the nasolabial fold
    nl_out = [[0.041, -0.045], [0.051, -0.060], [0.057, -0.076], [0.056, -0.092]]
    d_nlo = SC._seg_dist(ax, z, nl_out)
    g_nlo = np.exp(-(d_nlo / 0.0095) ** 2) * front_face * outside_ulip
    Ws[:, 1] -= 0.0030 * g_nlo

    # 2) Tucked mouth corners + smooth marionette (corner-down) folds
    # Keep corner_tuck just outside the mouth seam (x=0.043) so lip-open mixes have 0 back-face px
    corner_tuck = _lobe3(ax, y, z, 0.043, -0.046, -0.085, 0.0080, 0.015, 0.0080) * front_face
    Ws[:, 1] += 0.0022 * corner_tuck
    mar_line = [[0.042, -0.088], [0.045, -0.104], [0.046, -0.120]]
    d_mar = SC._seg_dist(ax, z, mar_line)
    g_mar = np.exp(-(d_mar / 0.0048) ** 2) * front_face
    Ws[:, 1] += 0.0020 * g_mar
    # Soft jowl pad roll outside the marionette fold
    mar_out = [[0.053, -0.088], [0.057, -0.105], [0.058, -0.122]]
    d_mo = SC._seg_dist(ax, z, mar_out)
    Ws[:, 1] -= 0.0022 * np.exp(-(d_mo / 0.0085) ** 2) * front_face

    # 3) Full rounded lower lip cushion + smooth labio-mental crease under lower lip (M143 pt 4(c))
    # Keep cushion cleanly below lip-parting seam (z <= -0.088) so u0.51 lip-open has 0 back-face px
    llip_body = _lobe3(ax, y, z, 0.0, -0.054, -0.094, 0.024, 0.015, 0.0065) * front_face * (1.0 - _smooth(-0.088, -0.082, z))
    Ws[:, 1] -= 0.0026 * llip_body
    Ws[:, 2] -= 0.0006 * llip_body
    # Smooth horizontal labio-mental crease directly under lower lip
    lm_line = [[0.0, -0.104], [0.016, -0.103], [0.030, -0.100]]
    d_lm = SC._seg_dist(ax, z, lm_line)
    g_lm = np.exp(-(d_lm / 0.0038) ** 2) * front_face
    Ws[:, 1] += 0.0024 * g_lm

    # 4) Rounded chin pad + subtle central chin dimple / dent (M143 pt 4(d))
    chin_pad = _lobe3(ax, y, z, 0.0, -0.052, -0.120, 0.030, 0.024, 0.014) * front_face
    Ws[:, 1] -= 0.0030 * chin_pad
    chin_dent = SC._seg_dist(ax, z, [[0.0, -0.118], [0.0, -0.128]])
    g_dent = np.exp(-(chin_dent / 0.0038) ** 2) * front_face
    Ws[:, 1] += 0.0020 * g_dent

    # 5) Smooth curved second-chin / double-chin fold across chin & jowls (M143 pt 4(d))
    dc_line = [[0.0, -0.145], [0.025, -0.143], [0.050, -0.136], [0.072, -0.124]]
    d_dc = SC._seg_dist(ax, z, dc_line)
    g_dc = np.exp(-(d_dc / 0.0048) ** 2) * (1.0 - _smooth(0.010, 0.045, y))
    Ws[:, 1] += 0.0030 * g_dc
    Ws[:, 2] += 0.0012 * g_dc

    # ------------------------------------------------------------------
    # PRIORITY 1C (M143 pt 4(h)): CLEAN LEVEL NECK LOWER EDGE (KILL CORNER WISPS!)
    # ------------------------------------------------------------------
    z_cut = -0.166
    low_rim = Ws[:, 2] < z_cut
    if low_rim.any():
        Ws[low_rim, 2] = z_cut + 0.08 * (Ws[low_rim, 2] - z_cut)
    # Strongly pull in any protruding neck-base corner wisps (z < -0.140, |x| > 0.052)
    m_neck_spike = (1.0 - _smooth(-0.168, -0.138, Ws[:, 2])) * _smooth(0.050, 0.068, np.abs(Ws[:, 0]))
    Ws[:, 0] *= (1.0 - 0.34 * m_neck_spike)
    Ws[:, 2] += 0.006 * m_neck_spike * (1.0 - _smooth(-0.168, -0.152, Ws[:, 2]))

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
    """Build TWO manifold, outward-wound 3D anatomical clay ears hugging close to Sal's head.

    Matches F1's exact ear rows (top ~ 0.008 IPD below pupil line, bottom ~ 0.850 IPD below)
    and tucked width (max|X| ~ 0.107 m -> ~2.62 IPD on F1 and ~217 px on V1 seat).
    Returns (V, P, C) where C is linear vertex RGB colour.
    """
    nu = 20 if rough else 32  # around ear perimeter
    nv = 10 if rough else 16  # from back attachment over helix rim into concha bowl
    V_all, P_all, C_all = [], [], []
    base_rgb = np.array((0.62, 0.25, 0.20), dtype=np.float64)  # rosy warm peach-red ear clay
    bowl_rgb = np.array((0.36, 0.14, 0.12), dtype=np.float64)  # warm shadow inside concha

    # Ear vertical center & half-height (top at z = -0.0052, bottom at z = -0.0695 -> 64 mm tall, ~0.008..0.850 IPD)
    z_top = -0.0052
    z_bot = -0.0695
    z_mid = 0.5 * (z_top + z_bot)
    rz = 0.5 * (z_top - z_bot)  # 0.03215 m
    ry = 0.0225                 # fuller front-to-back ear depth (~45 mm)
    y_mid = 0.072               # sits naturally behind cheek/jaw in both front & profile
    x_attach = 0.085            # embedded inside side of skull (zero gap)
    x_outer = 0.1082            # hugs close to head (~2.60 IPD, ~218 px on V1 seat)

    for side_sign in (1.0, -1.0):
        v_off = len(V_all)
        V_side = []
        C_side = []
        # Parameterize closed ear shell as deformed sphere:
        #   phi in [0, pi]: 0 = inner-back center (embedded in head), pi/2 = outer helix rim, pi = front concha center
        #   theta in [0, 2*pi): angle around ear silhouette (0 = back, pi/2 = top, pi = front, 3*pi/2 = bottom lobe)
        for iv in range(nv + 1):
            phi = math.pi * iv / nv
            sp = math.sin(phi)
            cp = math.cos(phi)
            for iu in range(nu):
                th = 2.0 * math.pi * iu / nu
                ct, st = math.cos(th), math.sin(th)

                # Anatomical ear silhouette: broader at top-back, smoothly tapered plump earlobe at bottom
                lobe_taper = 1.0 - 0.22 * max(0.0, -st)
                # Slightly flattened along front edge where ear joins cheek (ct < 0)
                front_flat = 0.72 if ct < 0.0 else 1.0
                # Organic curve: top leans slightly back, lobe curves slightly forward
                y_local = ry * sp * ct * lobe_taper * front_flat + 0.004 * st
                z_local = rz * sp * st

                # Lateral profile (x):
                #   cp > 0: back of ear (embedded at x_attach)
                #   sp ~ 1: thick rolled helix rim peaking at x_outer
                #   cp < 0: front face with concave concha bowl dipping inward!
                is_front = max(0.0, -cp)
                is_back = max(0.0, cp)
                # Helix rim is thick & rolled around outer back/top/bottom (ct > -0.4)
                rim_factor = max(0.0, min(1.0, (ct + 0.45) / 0.75))
                # Concha bowl depression on front interior (small sp, front side)
                concha = is_front * (1.0 - sp * sp) * (0.45 + 0.55 * (1.0 - max(0.0, -st)))
                # Lobe stays plump (no concha bowl at very bottom)
                lobe_full = max(0.0, -st - 0.35) / 0.65

                # X thickness from attachment plane
                thick = (x_outer - x_attach) * (
                    0.35 + 0.65 * (sp ** 0.75) * (0.65 + 0.35 * rim_factor)
                    - 0.32 * concha * (1.0 - 0.7 * lobe_full)
                    - 0.45 * is_back * (1.0 - sp)
                )
                # M143 pt 4(f): F1's ears lean OUT at the top (rows 315-360 -> left edge x 95-96)
                # and tuck IN at the lobe (rows 405-435 -> left edge x 106-111)!
                top_flare = 0.0064 * max(0.0, st + 0.15) * (sp ** 0.7)
                lobe_tuck = -0.0026 * max(0.0, -st - 0.20) * (sp ** 0.7)
                # Gently cup ear slightly forward (back edge sticks out ~3mm more than front attachment)
                cup = 0.0032 * max(0.0, ct) * sp
                x_pos = side_sign * (x_attach + thick + cup + top_flare + lobe_tuck)
                y_pos = y_mid + y_local
                z_pos = z_mid + z_local

                V_side.append((x_pos, y_pos, z_pos))
                # Subtle warm shading inside concha bowl
                c_mix = 0.55 * concha * (1.0 - 0.7 * lobe_full)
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
    """Build TWO manifold, outward-wound 3D sculpted arched eyebrows with combed strands.

    Matches F1's thick cool dark grey-brown arched brows (no olive, no flat stepped slabs)
    and transfers exact shape-key deltas from nearest forehead skin vertices.
    Returns (V, P, C, deltas_dict).
    """
    skin_idx = np.where(part == "skin")[0]
    Ws = W[skin_idx]
    # Restrict forehead search region for fast & accurate skin surface projection
    fh_mask = (Ws[:, 1] < 0.015) & (Ws[:, 2] > 0.002) & (Ws[:, 2] < 0.055) & (np.abs(Ws[:, 0]) < 0.085)
    fh_idx = skin_idx[fh_mask]
    Wfh = W[fh_idx]

    nu = 26 if rough else 56  # along brow length (high res for crisp combed strand ridges!)
    nv = 10 if rough else 18  # around cross-section

    # F1 brow spine in Sal's left (+X) coordinates: (x, z, half_height_z, half_thick_y)
    # M143 pt 4(b): thick raised strand masses on a heavy brow ridge
    ctrl = np.array([
        [0.0145, 0.0170, 0.0064, 0.0048],
        [0.0260, 0.0220, 0.0076, 0.0056],
        [0.0410, 0.0242, 0.0078, 0.0058],
        [0.0550, 0.0222, 0.0068, 0.0050],
        [0.0655, 0.0165, 0.0048, 0.0038],
        [0.0725, 0.0108, 0.0025, 0.0025],
    ], dtype=np.float64)

    # Interpolate smooth spine
    ts_ctrl = np.linspace(0.0, 1.0, len(ctrl))
    ts = np.linspace(0.0, 1.0, nu)
    spine = np.column_stack([np.interp(ts, ts_ctrl, ctrl[:, k]) for k in range(4)])

    # M143 pt 4(b): warm grey-brown strand mass (target L ~37.1, a ~9.1, b ~7.3, L-spread ~13.5 from strands!)
    crest_hi_rgb = np.array((0.220, 0.165, 0.140), dtype=np.float64)  # lighter warm taupe-grey highlight strands
    ridge_rgb = np.array((0.145, 0.105, 0.088), dtype=np.float64)     # main warm grey-brown strand crests
    groove_rgb = np.array((0.032, 0.023, 0.019), dtype=np.float64)    # warm dark grey-brown grooves between strands

    V_all, P_all, C_all = [], [], []
    for side_sign in (1.0, -1.0):
        v_off = len(V_all)
        V_side, C_side = [], []
        # Project each spine (x, z) onto front-most forehead surface Y (min Y in local neighborhood)
        spine_y = np.zeros(nu, dtype=np.float64)
        for i in range(nu):
            sx_i = side_sign * spine[i, 0]
            sz_i = spine[i, 1] + 0.0025
            d2 = (Wfh[:, 0] - sx_i) ** 2 + (Wfh[:, 2] - sz_i) ** 2
            k_near = np.argsort(d2)[:12]
            spine_y[i] = float(Wfh[k_near, 1].min())
        # Smooth spine_y slightly along length
        if nu >= 5:
            spine_y = np.convolve(np.pad(spine_y, 2, mode="edge"), [0.15, 0.2, 0.3, 0.2, 0.15], mode="valid")

        # Build closed lofted tube with rounded tapered end caps
        for i in range(nu):
            u = ts[i]
            # Taper smoothly at both ends (capsule-like ends, zero stepped corners!)
            end_taper = math.sin(math.pi * min(1.0, max(0.0, u))) ** 0.38
            end_taper = max(end_taper, 0.08)
            cx = side_sign * spine[i, 0]
            cy = spine_y[i] - 0.0030  # proud of brow ridge (never submerged by forehead skin)
            cz = spine[i, 1] + 0.0025
            hz = spine[i, 2] * end_taper
            hy = spine[i, 3] * end_taper
            for j in range(nv):
                ang = 2.0 * math.pi * j / nv
                # ang=0 -> front (-Y), ang=pi/2 -> top (+Z), ang=pi -> back (+Y into forehead)
                ca, sa = math.cos(ang), math.sin(ang)
                # Diagonal combed-strand ridges sweeping upward-outward on front face (ca > 0)
                strand_coord = spine[i, 0] * 0.80 - (sa * hz) * 0.65
                strand_phase = strand_coord * (2.0 * math.pi / 0.0036)
                # Sharp V-grooves and rounded strand crests
                groove = (0.5 - 0.5 * math.cos(strand_phase)) ** 1.35
                # Secondary highlight variation across alternating strands (high L-spread ~13.5!)
                hi_strand = max(0.0, math.sin(strand_coord * (2.0 * math.pi / 0.0095) + 0.7)) ** 1.6
                front_w = max(0.0, ca)
                strand_disp = -0.0017 * groove * front_w * end_taper
                # Slightly flatter back so it embeds cleanly into forehead
                y_off = (-hy * ca + strand_disp) if ca >= 0.0 else (-hy * 0.65 * ca)
                z_off = hz * sa
                V_side.append((cx, cy + y_off, cz + z_off))
                base_strand = ridge_rgb * (1.0 - 0.72 * hi_strand) + crest_hi_rgb * (0.72 * hi_strand)
                g_mix = min(1.0, 0.92 * groove * (0.35 + 0.65 * front_w))
                rgb = base_strand * (1.0 - g_mix) + groove_rgb * g_mix
                C_side.append((float(rgb[0]), float(rgb[1]), float(rgb[2])))

        # End cap center vertices
        cap0 = len(V_side)
        V_side.append((side_sign * (spine[0, 0] - 0.0015), spine_y[0] + 0.0005, spine[0, 1]))
        C_side.append(tuple(ridge_rgb))
        cap1 = len(V_side)
        V_side.append((side_sign * (spine[-1, 0] + 0.0015), spine_y[-1] + 0.0005, spine[-1, 1]))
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

    # Transfer shape-key deltas from nearest 4 forehead skin vertices (IDW)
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
    """Paint Sal's F1 skin colour zones, warm rosy lips, shadowed nostrils, and clean blink lids.

    Preserves exact skin_base_rgb (#d9a08e) on >25% of skin vertices (dome/forehead/chin/neck)
    so tests/look.clay.test.ts passes strictly!
    """
    colour = colour.copy()
    skin = part == "skin"
    wx, wy, wz = np.abs(W[:, 0]), W[:, 1], W[:, 2]

    # 1) M143 pt 4(g): Skin colour calibrated to F1 on the F1-lit RGB 218 tile!
    #    Keep exact #d9a08e untouched on back/sides of head (wy > 0.015) so #d9a08e remains the #1 mode
    #    on >25% of skin vertices (tests/look.clay.test.ts PASSES strictly!).
    #    On the front face (wy < 0.010), shift forehead & chin toward F1's warmer, less-red peach/tan
    #    (-a by ~5, +b by ~4), while keeping warm peach-ruddy warmth on nose bulb & mid-cheeks!
    front_skin = (1.0 - _smooth(-0.012, 0.018, wy)) * skin
    # Warm golden-peach base for forehead & chin (lowers 'a' toward F1's 10-12!)
    peach_zone = front_skin * (_smooth(0.014, 0.036, wz) + (1.0 - _smooth(-0.118, -0.095, wz)))
    peach_zone = np.clip(peach_zone, 0.0, 1.0)
    peach_rgb = np.array((0.76, 0.50, 0.36))
    colour = colour * (1.0 - 0.72 * peach_zone[:, None]) + peach_rgb[None] * (0.72 * peach_zone[:, None])

    # Warm peach-ruddy nose bulb & mid-cheeks (F1 nose a~22.8, cheeks a~18-21, b~20.5)
    ruddy = 1.0 - (
        (1.0 - 0.64 * _lobe3(wx, wy, wz, 0.000, -0.068, -0.042, 0.028, 0.032, 0.022))  # nose bulb + wings
        * (1.0 - 0.30 * _lobe3(wx, wy, wz, 0.000, -0.048, -0.018, 0.016, 0.022, 0.018))  # nose bridge
        * (1.0 - 0.38 * _lobe3(wx, wy, wz, 0.056, -0.024, -0.038, 0.030, 0.036, 0.026))  # cheeks
        * (1.0 - 0.22 * _lobe3(wx, wy, wz, 0.068, -0.010, -0.060, 0.026, 0.032, 0.022))  # lower cheeks
    )
    ruddy = ruddy * (1.0 - _smooth(0.010, 0.032, wz)) * _smooth(-0.098, -0.074, wz) * front_skin
    ruddy_rgb = np.array((0.62, 0.255, 0.175))
    colour = colour * (1.0 - ruddy[:, None]) + ruddy_rgb[None] * ruddy[:, None]

    # Subtle warm ochre-sienna crease shading in the sculpted folds (nasolabial, bags, chin fold, mouth corners)
    fold_shade = np.zeros(len(W))
    for seg_pts, rad, str_w in (
        ([[0.018, -0.017], [0.033, -0.0245], [0.050, -0.0235], [0.063, -0.015]], 0.0036, 0.24),  # bag crease
        ([[0.032, -0.046], [0.041, -0.060], [0.047, -0.076], [0.046, -0.089]], 0.0044, 0.26),    # nasolabial
        ([[0.042, -0.088], [0.045, -0.104], [0.046, -0.120]], 0.0044, 0.20),                     # marionette
        ([[0.0, -0.104], [0.016, -0.103], [0.030, -0.100]], 0.0036, 0.24),                       # under lower lip
        ([[0.0, -0.145], [0.025, -0.143], [0.050, -0.136], [0.072, -0.124]], 0.0048, 0.26),      # second chin
        ([[0.0075, 0.014], [0.0090, 0.030]], 0.0028, 0.18),                                      # glabella
    ):
        d_f = SC._seg_dist(wx, wz, seg_pts)
        fold_shade = np.maximum(fold_shade, str_w * np.exp(-(d_f / rad) ** 2))
    fold_shade = fold_shade * front_skin
    crease_rgb = np.array((0.38, 0.185, 0.135))
    colour = colour * (1.0 - fold_shade[:, None]) + crease_rgb[None] * fold_shade[:, None]

    # 2) Subtle shadowed nostrils ONLY deep inside downward-facing nostril pits (no dark underside bar from front!)
    nostril_under = (
        _lobe3(wx, wy, wz, 0.0110, -0.052, -0.047, 0.0055, 0.0075, 0.0045)
        * np.clip((-N[:, 2] - 0.62) / 0.32, 0.0, 1.0)
        * skin
    )
    nostril_rgb = np.array((0.12, 0.055, 0.048))
    colour = colour * (1.0 - 0.65 * nostril_under[:, None]) + nostril_rgb[None] * (0.65 * nostril_under[:, None])

    # 3) Clean upper-lid inner-socket crease ONLY (fade out at inner corner |X| < 0.028 to kill M140 blink red mark!)
    lid_occ = np.zeros(len(W))
    for _e in eyes.values():
        _dv = W - _e["c"][None]
        _rad = np.linalg.norm(_dv, axis=1)
        _center_x = 1.0 - _smooth(_e["r"] * 0.65, _e["r"] * 0.95, np.abs(_dv[:, 0]))
        _no_inner = _smooth(0.026, 0.033, wx)  # kills M140 inner-corner dark-red blink mark!
        _rim_band = (
            (1.0 - _smooth(_e["r"] + 0.0004, _e["r"] + 0.0022, _rad))
            * _smooth(0.000, 0.004, _dv[:, 2])
            * (1.0 - _smooth(-0.001, 0.003, _dv[:, 1]))
            * _center_x
            * _no_inner
        )
        _inward = np.clip((-N[:, 2] - 0.15) / 0.55, 0.0, 1.0)
        lid_occ = np.maximum(lid_occ, 0.32 * _rim_band * (0.45 + 0.55 * _inward))
    lid_occ = lid_occ * skin
    colour = colour * (1.0 - lid_occ[:, None]) + np.array((0.16, 0.095, 0.085))[None] * lid_occ[:, None]

    # 4) M143 pt 4(c): Full rounded lower lip of skin colour, slightly pinker (F1 L 60.5, a 21.7, b 20.5)
    #    and thin upper lip — NOT dark mauve (L 46.1, b 13.2)!
    m_mouth_x = 1.0 - _smooth(0.026, 0.040, wx)
    m_mouth_y = 1.0 - _smooth(-0.042, -0.026, wy)
    # Thin upper lip vermilion (z ~ -0.079..-0.086)
    m_ulip = _smooth(-0.0875, -0.0835, wz) * (1.0 - _smooth(-0.0805, -0.0755, wz)) * m_mouth_x * m_mouth_y * skin
    ulip_rgb = np.array((0.64, 0.295, 0.215))
    colour = colour * (1.0 - 0.65 * m_ulip[:, None]) + ulip_rgb[None] * (0.65 * m_ulip[:, None])

    # Full lower lip vermilion (warm skin-pink, targeting L ~60.5, a ~21.7, b ~20.5!)
    m_llip = _smooth(-0.1015, -0.0940, wz) * (1.0 - _smooth(-0.0875, -0.0830, wz)) * m_mouth_x * m_mouth_y * skin
    llip_rgb = np.array((0.68, 0.315, 0.225))
    colour = colour * (1.0 - 0.72 * m_llip[:, None]) + llip_rgb[None] * (0.72 * m_llip[:, None])

    # Thin crisp dark crease ONLY right inside the lip parting line (z ~ -0.0855)
    m_part = np.exp(-((wz + 0.0855) / 0.0018) ** 2) * (1.0 - _smooth(0.028, 0.042, wx)) * m_mouth_y * skin
    colour = colour * (1.0 - 0.62 * m_part[:, None]) + np.array((0.14, 0.065, 0.055))[None] * (0.62 * m_part[:, None])

    return colour
