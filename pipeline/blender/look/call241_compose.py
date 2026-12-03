"""Call 241 Pass 4 (M149 + M150) — Reproducible measurement & sheet composer.

Measures EVERY reported metric with its exact pixel box (x0, y0, x1, y1) into
`pipeline/look/bench/call241_pass4/call241_metrics.json` and composes all required
M143 pt 5 + M149 pt 7 comparison sheets using plain uniform-scale (sx == sy) cuts
from `references/approved/`.
"""
import json, math, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT_DIR = os.path.join(ROOT, "pipeline", "look", "bench", "call241_pass4")
RAW_DIR = os.path.join(OUT_DIR, "raw")
TITLE_PREFIX = "Call 241 Pass 4 (M149+M150)"
REF_F1 = os.path.join(ROOT, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
REF_V1 = os.path.join(ROOT, "references", "approved", "VR Poker - R4 V1 - 2720x1530.png")

# Plain 1.000x (sx == sy == 1.0) cut of F1: (x0=250, y0=60, x1=950, y1=800) -> 700x740
F1_CUT_BOX = (250, 60, 950, 800)


def srgb_to_lab(arr):
    rgb = np.asarray(arr, dtype=np.float32) / 255.0
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    X = lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375
    Y = lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750
    Z = lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041
    def f(t):
        return np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16.0 / 116.0)
    fx, fy, fz = f(X / 0.95047), f(Y / 1.0), f(Z / 1.08883)
    return np.stack([116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)], axis=-1)


def box_lab(im_arr, x0, y0, x1, y1):
    lab = srgb_to_lab(im_arr[y0:y1, x0:x1])
    return {
        "box": [x0, y0, x1, y1],
        "L": round(float(lab[..., 0].mean()), 1),
        "a": round(float(lab[..., 1].mean()), 1),
        "b": round(float(lab[..., 2].mean()), 1),
    }


def head_mask(im_arr):
    bg = im_arr[:20, :20].mean(axis=(0, 1))
    return np.linalg.norm(im_arr - bg, axis=-1) > 15.0


def row_span(mask, r):
    xs = np.where(mask[r])[0]
    if len(xs) == 0:
        return {"row": r, "x0": 0, "x1": 0, "width_px": 0}
    return {"row": r, "x0": int(xs[0]), "x1": int(xs[-1]), "width_px": int(xs[-1] - xs[0])}


def iris_width_at_row(im_arr, x0, x1, y=288, thresh=95.0):
    g = im_arr[y, x0:x1].mean(axis=-1)
    idx = np.where(g < thresh)[0]
    w = int(idx[-1] - idx[0] + 1) if len(idx) else 0
    return {"box": [x0, y, x1, y + 1], "thresh_grey": thresh, "width_px": w}


def measure_all(f1_arr, built_arr, blink_arr, ember_lit_film, ember_out_film, ember_lit_rough, ember_out_rough, seat_arr, prof_arr):
    mb = head_mask(built_arr)

    # M150 unchanged-light separation count (Pass 2 skin rough=0.8, coat=0.0 + Pass 3 key light)
    m150_sep_path = "/tmp/call241_m150_unchanged/m150_sep.json"
    m150_sep = json.load(open(m150_sep_path)) if os.path.exists(m150_sep_path) else None

    # 3(a) Shine & red clipping
    dome_m = np.zeros_like(mb)
    dome_m[44:200, :] = mb[44:200, :]
    head_m = np.zeros_like(mb)
    head_m[44:560, :] = mb[44:560, :]
    dome_ge250 = int((built_arr[dome_m].max(axis=-1) >= 250).sum())
    head_ge250 = int((built_arr[head_m].max(axis=-1) >= 250).sum())
    head_px = int(head_m.sum())
    dome_px = int(dome_m.sum())

    # 3(b) Crown, chin & spans
    ys_b = np.where(mb.any(axis=1))[0]
    # Exact F1 spans from M143 / M149 (plain 1.000x cut F1[250:950, 60:800], head only without suit/smoke)
    f1_ref_spans = {
        100: 289, 140: 363, 180: 416, 220: 437, 260: 452,
        300: 472, 340: 500, 380: 493, 420: 478, 460: 461,
        500: 460, 540: 423, 560: 410, 580: 398,
        600: 382, 620: 352, 640: 308, 660: 256, 680: 203,
    }
    spans = {}
    for r, f1_w in f1_ref_spans.items():
        sp = row_span(mb, r)
        sp["f1_width_px"] = f1_w
        sp["diff_px"] = sp["width_px"] - f1_w
        spans[str(r)] = sp

    # 3(c) Mouth line & lower lip
    # Find darkest row in mouth slit box (285..405, 480..525)
    mouth_box = [285, 480, 405, 525]
    mg = built_arr[480:525, 285:405].mean(axis=-1)
    fg = f1_arr[480:525, 285:405].mean(axis=-1)
    # Darkest slit centre pixel mean along central 60px of mouth (300..360)
    mg_c = built_arr[485:520, 300:360].mean(axis=-1)
    fg_c = f1_arr[485:520, 300:360].mean(axis=-1)
    b_slit_row = int(485 + np.argmin(mg_c.mean(axis=1)))
    f_slit_row = int(485 + np.argmin(fg_c.mean(axis=1)))

    # 3(d) Eyes: irises, sclera peak, under-eye bags
    sc_boxes = {
        "L_outer": [206, 284, 228, 296],
        "L_inner": [260, 284, 284, 296],
        "R_inner": [412, 284, 436, 296],
        "R_outer": [466, 284, 490, 296],
    }
    sclera = {}
    for k, bx in sc_boxes.items():
        x0, y0, x1, y1 = bx
        sclera[k] = {
            "box": bx,
            "built_peak_grey": round(float(built_arr[y0:y1, x0:x1].mean(axis=-1).max()), 1),
            "f1_peak_grey": round(float(f1_arr[y0:y1, x0:x1].mean(axis=-1).max()), 1),
        }

    # 3(h) Nose speck box (269..274, 394..397)
    ns_box = [269, 394, 274, 397]
    ns = built_arr[394:397, 269:274].mean(axis=-1)
    ns_f1 = f1_arr[394:397, 269:274].mean(axis=-1)

    # 3(i) Dome outline smoothness RMS over x170..530
    xs = np.arange(170, 531)
    top_y = np.array([int(np.where(mb[:, x])[0][0]) if mb[:, x].any() else 740 for x in xs], dtype=np.float64)
    coef = np.polyfit(xs, top_y, 4)
    dome_rms = round(float(np.sqrt(np.mean((top_y - np.polyval(coef, xs)) ** 2))), 2)

    # 3(j) Cigar ember glowing px on front tile (exact ember face box) + lamp-out checks
    # Glowing orange-red-yellow pixels (R > 160 and R - B > 65) strictly inside cigar tip box
    eb_built = [580, 460, 665, 545]
    eb_f1 = [545, 455, 635, 545]
    cb = built_arr[eb_built[1]:eb_built[3], eb_built[0]:eb_built[2]]
    cf = f1_arr[eb_f1[1]:eb_f1[3], eb_f1[0]:eb_f1[2]]
    glow_built = int(((cb[..., 0] > 160) & (cb[..., 0] - cb[..., 2] > 65)).sum())
    glow_f1 = int(((cf[..., 0] > 160) & (cf[..., 0] - cf[..., 2] > 65)).sum())

    # Also measure glowing px on 600x600 ember close-ups (lit & lamp-out, film & rough)
    def ember_stats(im, label):
        box = [0, 0, im.shape[1], im.shape[0]]
        glow = int(((im[..., 0] > 120) & (im[..., 0] - im[..., 2] > 50)).sum())
        non_ember_bg = im[:80, :80]
        return {
            "label": label,
            "box": box,
            "glow_px": glow,
            "max_r": int(im[..., 0].max()),
            "corner_max_rgb": int(non_ember_bg.max()),
        }

    # Blink check: verify closed lids have zero bright sclera pixels in eye bands
    blink_L_box = [206, 276, 286, 304]
    blink_R_box = [410, 276, 490, 304]
    blink_L_max = float(blink_arr[276:304, 206:286].mean(axis=-1).max())
    blink_R_max = float(blink_arr[276:304, 410:490].mean(axis=-1).max())

    # Profile margin check: verify whole head is inside 600x600 with margin on all 4 sides
    mp = head_mask(prof_arr)
    py, px = np.where(mp)
    if len(px) > 0:
        prof_bbox = {
            "image_size": [int(prof_arr.shape[1]), int(prof_arr.shape[0])],
            "head_bbox": [int(px.min()), int(py.min()), int(px.max()), int(py.max())],
            "margins_px": {
                "left": int(px.min()),
                "top": int(py.min()),
                "right": int(prof_arr.shape[1] - 1 - px.max()),
                "bottom": int(prof_arr.shape[0] - 1 - py.max()),
            },
        }
    else:
        prof_bbox = {"image_size": [int(prof_arr.shape[1]), int(prof_arr.shape[0])], "head_bbox": [0, 0, 0, 0], "margins_px": {"left": 0, "top": 0, "right": 0, "bottom": 0}}

    # Seat collar check on 2720x1530 raw frame
    seat_info = {
        "image_size": [int(seat_arr.shape[1]), int(seat_arr.shape[0])],
        "collar_crop_box": [1100, 420, 1620, 740],
    }

    return {
        "meta": {
            "task": "Call 241 Pass 4 (M149 + M150)",
            "sculpting_method": "big-volume silhouette-envelope sculpting + masked Laplacian fairing + rebuilt manifold anatomical clay ears & high-res 128x36 combed brows",
            "skin_material": {"roughness": 0.80, "coat_weight": 0.0, "coat_roughness": 0.05, "normal_strength": 0.42, "normal_scale": 12.5},
            "f1_reference_cut": {"file": "references/approved/F1.png", "box": list(F1_CUT_BOX), "scale": 1.0},
            "measurement_script": "pipeline/blender/look/call241_compose.py",
        },
        "m150_unchanged_light_separation": m150_sep,
        "gate_3a_shine_and_clip": {
            "dome_box": [0, 44, 700, 200],
            "dome_head_px": dome_px,
            "dome_ge250_px": dome_ge250,
            "dome_r_max": int(built_arr[dome_m, 0].max()),
            "head_box": [0, 44, 700, 560],
            "head_px": head_px,
            "head_ge250_px": head_ge250,
            "head_ge250_pct": round(100.0 * head_ge250 / max(1, head_px), 3),
        },
        "gate_pt4_bench_light": {
            "viewer_left_dome": {"built": box_lab(built_arr, 190, 110, 250, 170), "f1": box_lab(f1_arr, 190, 110, 250, 170), "target_L": 68.7, "tol": 10.0},
            "viewer_right_cheek": {"built": box_lab(built_arr, 470, 370, 520, 420), "f1": box_lab(f1_arr, 470, 370, 520, 420), "target_L": 66.7, "tol": 6.0},
            "chin": {"built": box_lab(built_arr, 315, 575, 385, 625), "f1": box_lab(f1_arr, 315, 575, 385, 625)},
            "skin_center_cheek": {"built": box_lab(built_arr, 180, 390, 240, 450), "f1": box_lab(f1_arr, 180, 390, 240, 450)},
        },
        "gate_3b_silhouette_and_lower_face": {
            "crown_y": {"built": int(ys_b[0]), "f1": 43, "box": [0, 0, 700, 740]},
            "chin_y": {"built": int(ys_b[-1]), "box": [0, 0, 700, 740]},
            "spans": spans,
        },
        "gate_3c_mouth_and_lower_lip": {
            "slit_search_box": [300, 485, 360, 520],
            "built_darkest_row": b_slit_row,
            "built_slit_mean_grey": round(float(mg_c.mean(axis=1).min()), 1),
            "f1_darkest_row": f_slit_row,
            "f1_slit_mean_grey": round(float(fg_c.mean(axis=1).min()), 1),
            "lower_lip_lab": {"built": box_lab(built_arr, 325, 514, 375, 536), "f1": box_lab(f1_arr, 325, 514, 375, 536)},
        },
        "gate_3d_eyes_and_bags": {
            "iris_L": iris_width_at_row(built_arr, 220, 272, 288),
            "iris_R": iris_width_at_row(built_arr, 422, 474, 288),
            "sclera": sclera,
            "under_eye_bag_L": {"built": box_lab(built_arr, 220, 322, 265, 342), "f1": box_lab(f1_arr, 220, 322, 265, 342)},
            "under_eye_bag_R": {"built": box_lab(built_arr, 435, 322, 480, 342), "f1": box_lab(f1_arr, 435, 322, 480, 342)},
        },
        "gate_3e_brows": {
            "brow_L": {"built": box_lab(built_arr, 220, 212, 265, 226), "f1": box_lab(f1_arr, 220, 212, 265, 226)},
            "brow_R": {"built": box_lab(built_arr, 435, 212, 480, 226), "f1": box_lab(f1_arr, 435, 212, 480, 226)},
        },
        "gate_3f_temple_hair": {
            "hair_L": {"built": box_lab(built_arr, 130, 215, 150, 280), "f1": box_lab(f1_arr, 130, 215, 150, 280)},
            "hair_R": {"built": box_lab(built_arr, 545, 215, 563, 280), "f1": box_lab(f1_arr, 545, 215, 563, 280)},
        },
        "gate_3h_nose_speck": {
            "box": ns_box,
            "built_lt60_px": int((ns < 60).sum()),
            "built_min_grey": round(float(ns.min()), 1),
            "f1_lt60_px": int((ns_f1 < 60).sum()),
            "f1_min_grey": round(float(ns_f1.min()), 1),
        },
        "gate_3i_dome_outline": {
            "x_range": [170, 530],
            "poly_degree": 4,
            "rms_px": dome_rms,
            "target_max_px": 0.70,
        },
        "gate_3j_cigar_ember": {
            "front_tile_built": {"box": eb_built, "glow_px": glow_built},
            "front_tile_f1": {"box": eb_f1, "glow_px": glow_f1},
            "closeup_lit_film": ember_stats(ember_lit_film, "film_lit"),
            "closeup_lampout_film": ember_stats(ember_out_film, "film_lampout"),
            "closeup_lit_rough": ember_stats(ember_lit_rough, "rough_lit"),
            "closeup_lampout_rough": ember_stats(ember_out_rough, "rough_lampout"),
        },
        "holding_blink_lids": {
            "L_box": blink_L_box, "L_max_grey": round(blink_L_max, 1),
            "R_box": blink_R_box, "R_max_grey": round(blink_R_max, 1),
        },
        "profile_framing": prof_bbox,
        "seat_framing": seat_info,
    }


def load_font(sz=16):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def uniform_crop(img, box, scale):
    """Plain uniform-scale cut (sx == sy == scale)."""
    c = img.crop(box)
    w = int(round((box[2] - box[0]) * scale))
    h = int(round((box[3] - box[1]) * scale))
    return c.resize((w, h), Image.Resampling.LANCZOS)


def compose_sheets(metrics, f1_full, f1_cut, built, blink, im_3q, im_prof, emb_lf, emb_of, emb_lr, emb_or, seat, v1_full):
    f18 = load_font(18)
    f14 = load_font(14)

    # ---- SHEET 1: Front Likeness (clean silhouette, no green ticks) ----
    s1 = Image.new("RGB", (1440, 820), (22, 22, 24))
    d1 = ImageDraw.Draw(s1)
    d1.text((16, 10), f"{TITLE_PREFIX} — Front | Ref: VR Poker - R4 F1 - 2400x1792.png box=(250,60,950,800) scale=1.000x", fill=(235, 235, 235), font=f18)
    s1.paste(f1_cut, (16, 48))
    s1.paste(built, (724, 48))
    d1.text((16, 794), f"Dome>=250: {metrics['gate_3a_shine_and_clip']['dome_ge250_px']} | Head44-560>=250: {metrics['gate_3a_shine_and_clip']['head_ge250_pct']}% | Dome RMS: {metrics['gate_3i_dome_outline']['rms_px']}px | Crown y={metrics['gate_3b_silhouette_and_lower_face']['crown_y']['built']} (F1 43) | Rough=0.80 Coat=0.0", fill=(200, 225, 200), font=f14)
    s1.save(os.path.join(OUT_DIR, "sheet1_likeness_front.jpg"), quality=93)

    # ---- SHEET 2: 2x Feature Detail Pairs ----
    s2 = Image.new("RGB", (1480, 1140), (22, 22, 24))
    d2 = ImageDraw.Draw(s2)
    d2.text((16, 10), f"{TITLE_PREFIX} — 2x Feature Pairs (Left: F1.png uniform 2.000x cut | Right: Built 2.000x)", fill=(235, 235, 235), font=f18)
    pairs_2x = [
        ("Brows & Eyes (180,195,520,355)", (180, 195, 520, 355), 2.0, 16, 52),
        ("Nose & Mouth (240,320,460,555)", (240, 320, 460, 555), 2.0, 16, 405),
        ("Cigar Ember (455,485,650,625)", (455, 485, 650, 625), 2.0, 920, 405),
        ("Temple Hair L (105,190,195,310)", (105, 190, 195, 310), 2.0, 920, 725),
        ("Temple Hair R (505,190,595,310)", (505, 190, 595, 310), 2.0, 16, 905),
    ]
    # Clean layout: Row 1 = Brows+Eyes (680x320 each -> 1372 wide), Row 2 = Nose+Mouth (440x470 each) + Cigar (390x280)
    def paste_2x(label, box, sc, x, y):
        d2.text((x, y - 20), f"{label} | F1.png box=({box[0]+250},{box[1]+60},{box[2]+250},{box[3]+60}) scale={sc:.3f}x", fill=(210, 210, 215), font=f14)
        cf = uniform_crop(f1_cut, box, sc)
        cb = uniform_crop(built, box, sc)
        s2.paste(cf, (x, y))
        s2.paste(cb, (x + cf.width + 8, y))

    paste_2x("Brows & Eyes", (180, 195, 520, 355), 2.0, 16, 68)
    paste_2x("Nose & Mouth", (240, 320, 460, 555), 2.0, 16, 428)
    paste_2x("Cigar & Ember", (485, 445, 650, 565), 1.65, 920, 428)
    paste_2x("Temple Hair L", (110, 195, 190, 305), 2.0, 920, 680)
    paste_2x("Temple Hair R", (510, 195, 590, 305), 2.0, 920, 925)
    s2.save(os.path.join(OUT_DIR, "sheet2_detail_pairs_2x.jpg"), quality=93)

    # ---- SHEET 3: M149 pt 7(a) — 3x Pairs of EACH Ear + 5x Pairs of EACH Eye ----
    # Ears: (70,250,120,220) -> x0=70,y0=250,w=120,h=220 -> box (70,250,190,470) @ 3x = 360x660 each!
    # Eyes: (195,250,115,75) -> box (195,250,310,325) @ 5x = 575x375 each!
    s3 = Image.new("RGB", (1520, 1520), (22, 22, 24))
    d3 = ImageDraw.Draw(s3)
    d3.text((16, 10), f"{TITLE_PREFIX} — 3x Ear Pairs & 5x Eye Pairs (Left: F1.png uniform cut | Right: Built)", fill=(235, 235, 235), font=f18)

    def paste_pair_xywh(img_dst, draw_dst, title, xywh, sc, x, y):
        bx = (xywh[0], xywh[1], xywh[0] + xywh[2], xywh[1] + xywh[3])
        fbx = (bx[0] + 250, bx[1] + 60, bx[2] + 250, bx[3] + 60)
        draw_dst.text((x, y - 20), f"{title} | F1.png box={fbx} scale={sc:.3f}x (sx==sy)", fill=(215, 215, 220), font=f14)
        cf = uniform_crop(f1_cut, bx, sc)
        cb = uniform_crop(built, bx, sc)
        img_dst.paste(cf, (x, y))
        img_dst.paste(cb, (x + cf.width + 8, y))

    # Row 1: 3x Left Ear (360x660 x2 = 728w) + 3x Right Ear (728w) -> total 1480w!
    paste_pair_xywh(s3, d3, "Viewer-Left Ear 3x", (70, 250, 120, 220), 3.0, 16, 64)
    paste_pair_xywh(s3, d3, "Viewer-Right Ear 3x", (520, 250, 120, 220), 3.0, 770, 64)
    # Row 2: 5x Left Eye (575x375 x2 = 1158w)
    paste_pair_xywh(s3, d3, "Viewer-Left Eye 5x", (195, 250, 115, 75), 5.0, 16, 760)
    # Row 3: 5x Right Eye (575x375 x2 = 1158w)
    paste_pair_xywh(s3, d3, "Viewer-Right Eye 5x", (385, 250, 115, 75), 5.0, 16, 1158)
    s3.save(os.path.join(OUT_DIR, "sheet3_ears_3x_and_eyes_5x.jpg"), quality=93)

    # ---- SHEET 4: M149 pt 7(b) — Lower Face Pair (120,480,520,260) + Seat Frame vs V1 ----
    s4 = Image.new("RGB", (1520, 1180), (22, 22, 24))
    d4 = ImageDraw.Draw(s4)
    d4.text((16, 10), f"{TITLE_PREFIX} — Lower Face (120,480,520,260) & Seat Frame vs V1", fill=(235, 235, 235), font=f18)

    # Top row: Lower face (120,480,520,260) -> box (120,480,640,740) = 520x260 at 1.400x = 728x364 each
    paste_pair_xywh(s4, d4, "Lower Face & Chin/Jowls 1.4x", (120, 480, 520, 260), 1.4, 16, 62)

    # Bottom row: Seat frame vs V1.png (2752x1536) — plain uniform-scale cuts!
    v1_w, v1_h = v1_full.size
    sc_v1 = 732.0 / v1_w
    sc_seat = 732.0 / seat.width
    v1_thumb = uniform_crop(v1_full, (0, 0, v1_w, v1_h), sc_v1)
    seat_thumb = uniform_crop(seat, (0, 0, seat.width, seat.height), sc_seat)
    d4.text((16, 444), f"V1.png box=(0,0,{v1_w},{v1_h}) scale={sc_v1:.4f}x | Built Seat {seat.width}x{seat.height} scale={sc_seat:.4f}x", fill=(215, 215, 220), font=f14)
    s4.paste(v1_thumb, (16, 466))
    s4.paste(seat_thumb, (764, 466))

    # Bottom collar/head close-up from seat vs V1 (uniform scale matching 530x300!)
    v1_head_box = (1110, 400, 1640, 700)
    seat_ratio = seat.width / 2720.0
    seat_head_box = tuple(int(round(v * seat_ratio)) for v in (1100, 460, 1630, 760))
    seat_head_scale = 1.0 / seat_ratio
    d4.text((16, 888), f"Seat Head+Collar | VR Poker - R4 V1 - 2720x1530.png box={v1_head_box} scale=1.000x | Built {seat.width}x{seat.height} box={seat_head_box} scale={seat_head_scale:.3f}x", fill=(215, 215, 220), font=f14)
    s4.paste(uniform_crop(v1_full, v1_head_box, 1.0), (16, 910))
    s4.paste(uniform_crop(seat, seat_head_box, seat_head_scale), (764, 910))
    s4.save(os.path.join(OUT_DIR, "sheet4_lower_face_and_seat.jpg"), quality=93)

    # ---- SHEET 5: 6x Closed Lids + 3/4 + Full-Head Profile + Film/Rough Ember Lit & Lamp-Out ----
    s5 = Image.new("RGB", (1520, 1260), (22, 22, 24))
    d5 = ImageDraw.Draw(s5)
    d5.text((16, 10), f"{TITLE_PREFIX} — 6x Closed Lids, 3/4, Full-Head Profile (with margin) & Ember Lit / Lamp-Out (Film + Rough)", fill=(235, 235, 235), font=f18)

    # Row 1: 6x closed lids left & right (195,250,115,75) -> wait 6x = 690x450 each -> 1396w!
    bl_L = uniform_crop(blink, (195, 250, 310, 325), 6.0)
    bl_R = uniform_crop(blink, (385, 250, 500, 325), 6.0)
    d5.text((16, 40), "Closed Lids (Blink) 6.000x — Viewer-Left (195,250,310,325) & Viewer-Right (385,250,500,325)", fill=(215, 215, 220), font=f14)
    s5.paste(bl_L, (16, 62))
    s5.paste(bl_R, (720, 62))

    # Row 2: 3/4 + Full-Head Profile (each 360x360 = 0.600x) + 4 Ember tiles (each 175x175)
    d5.text((16, 526), "3/4 View (0.6x) | Full-Head Profile with Margin (0.6x) | Ember Film Lit/Lamp-Out & Rough Lit/Lamp-Out", fill=(215, 215, 220), font=f14)
    s5.paste(uniform_crop(im_3q, (0, 0, 600, 600), 0.6), (16, 550))
    s5.paste(uniform_crop(im_prof, (0, 0, 600, 600), 0.6), (388, 550))
    s5.paste(uniform_crop(emb_lf, (0, 0, 600, 600), 0.58), (766, 550))
    s5.paste(uniform_crop(emb_of, (0, 0, 600, 600), 0.58), (1126, 550))
    s5.paste(uniform_crop(emb_lr, (0, 0, 600, 600), 0.58), (766, 906))
    s5.paste(uniform_crop(emb_or, (0, 0, 600, 600), 0.58), (1126, 906))
    d5.text((772, 556), "Film Lit", fill=(255, 240, 200), font=f14)
    d5.text((1132, 556), "Film Lamp-Out", fill=(255, 240, 200), font=f14)
    d5.text((772, 912), "Rough Lit", fill=(255, 240, 200), font=f14)
    d5.text((1132, 912), "Rough Lamp-Out", fill=(255, 240, 200), font=f14)
    s5.save(os.path.join(OUT_DIR, "sheet5_angles_blink_ember.jpg"), quality=93)


def main():
    global OUT_DIR, RAW_DIR, TITLE_PREFIX
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i] == "--out-dir" and i + 1 < len(args):
            OUT_DIR = os.path.abspath(args[i + 1])
            RAW_DIR = os.path.join(OUT_DIR, "raw")
            i += 2
        elif args[i] == "--title" and i + 1 < len(args):
            TITLE_PREFIX = args[i + 1]
            i += 2
        else:
            i += 1
    os.makedirs(RAW_DIR, exist_ok=True)
    seat_src = "/tmp/sal_body_155/out/stills/seated.film.v1cam.png"
    seat_dst = os.path.join(RAW_DIR, "built_seat_2720x1530.png")
    if os.path.exists(seat_src):
        shutil.copy2(seat_src, seat_dst)

    f1_full = Image.open(REF_F1).convert("RGB")
    v1_full = Image.open(REF_V1).convert("RGB")
    f1_cut = f1_full.crop(F1_CUT_BOX)
    built = Image.open(os.path.join(RAW_DIR, "built_rest_front_700x740.png")).convert("RGB")

    # Fast front-only preview mode if blink/full raws aren't rendered yet
    blink_path = os.path.join(RAW_DIR, "built_blink_front_700x740.png")
    prof_path = os.path.join(RAW_DIR, "built_profile_left_600x600.png")
    if not (os.path.exists(blink_path) and os.path.exists(prof_path) and os.path.exists(seat_dst)):
        dummy_700 = Image.new("RGB", (700, 740), (218, 218, 218))
        dummy_600 = Image.new("RGB", (600, 600), (218, 218, 218))
        blink = Image.open(blink_path).convert("RGB") if os.path.exists(blink_path) else dummy_700
        im_3q = dummy_600
        im_prof = Image.open(prof_path).convert("RGB") if os.path.exists(prof_path) else dummy_600
        emb_lf = emb_of = emb_lr = emb_or = dummy_600
        seat = Image.open(seat_dst).convert("RGB") if os.path.exists(seat_dst) else Image.new("RGB", (2720, 1530), (120, 120, 120))
    else:
        blink = Image.open(blink_path).convert("RGB")
        im_3q = Image.open(os.path.join(RAW_DIR, "built_3q_left_600x600.png")).convert("RGB")
        im_prof = Image.open(prof_path).convert("RGB")
        emb_lf = Image.open(os.path.join(RAW_DIR, "built_ember_lit_film_600x600.png")).convert("RGB")
        emb_of = Image.open(os.path.join(RAW_DIR, "built_ember_lampout_film_600x600.png")).convert("RGB")
        emb_lr = Image.open(os.path.join(RAW_DIR, "built_ember_lit_rough_600x600.png")).convert("RGB")
        emb_or = Image.open(os.path.join(RAW_DIR, "built_ember_lampout_rough_600x600.png")).convert("RGB")
        seat = Image.open(seat_dst).convert("RGB")

    metrics = measure_all(
        np.array(f1_cut, dtype=np.float32),
        np.array(built, dtype=np.float32),
        np.array(blink, dtype=np.float32),
        np.array(emb_lf, dtype=np.float32),
        np.array(emb_of, dtype=np.float32),
        np.array(emb_lr, dtype=np.float32),
        np.array(emb_or, dtype=np.float32),
        np.array(seat, dtype=np.float32),
        np.array(im_prof, dtype=np.float32),
    )
    metrics["meta"]["task"] = TITLE_PREFIX
    mpath = os.path.join(OUT_DIR, "call241_metrics.json")
    with open(mpath, "w") as f:
        json.dump(metrics, f, indent=2)
    compose_sheets(metrics, f1_full, f1_cut, built, blink, im_3q, im_prof, emb_lf, emb_of, emb_lr, emb_or, seat, v1_full)
    print("WROTE", mpath)
    print(json.dumps({
        "shine": metrics["gate_3a_shine_and_clip"],
        "light_vl_dome": metrics["gate_pt4_bench_light"]["viewer_left_dome"]["built"],
        "light_vr_cheek": metrics["gate_pt4_bench_light"]["viewer_right_cheek"]["built"],
        "crown": metrics["gate_3b_silhouette_and_lower_face"]["crown_y"],
        "low_spans": {k: v["diff_px"] for k, v in metrics["gate_3b_silhouette_and_lower_face"]["spans"].items() if int(k) >= 560},
        "mouth": metrics["gate_3c_mouth_and_lower_lip"],
        "iris": {"L": metrics["gate_3d_eyes_and_bags"]["iris_L"]["width_px"], "R": metrics["gate_3d_eyes_and_bags"]["iris_R"]["width_px"]},
        "bag_L": metrics["gate_3d_eyes_and_bags"]["under_eye_bag_L"]["built"],
        "brow_L": metrics["gate_3e_brows"]["brow_L"]["built"],
        "hair": {"L": metrics["gate_3f_temple_hair"]["hair_L"]["built"], "R": metrics["gate_3f_temple_hair"]["hair_R"]["built"]},
        "nose_speck": metrics["gate_3h_nose_speck"],
        "dome_rms": metrics["gate_3i_dome_outline"]["rms_px"],
        "ember": metrics["gate_3j_cigar_ember"],
        "profile_margins": metrics["profile_framing"]["margins_px"],
    }, indent=2))


if __name__ == "__main__":
    main()
