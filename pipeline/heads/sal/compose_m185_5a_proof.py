#!/usr/bin/env python3
"""Compose M185 Point 5(a) + 5(c) + 6 proof sheets and metrics.json (system Python).

Usage:
  python3 pipeline/heads/sal/compose_m185_5a_proof.py /tmp/m185_5a_proof /tmp/m185_5a_proof/sheets
"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")


def _font(size=20):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.isfile(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _header(w, h=38, bg=(242, 242, 242)):
    return Image.new("RGB", (w, h), bg)


def _git_info(out_dir=None):
    sha = subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], cwd=REPO, text=True).strip()
    porcelain = subprocess.check_output(["git", "status", "--porcelain"], cwd=REPO, text=True).splitlines()
    rel_out = os.path.relpath(out_dir, REPO).replace("\\", "/").rstrip("/") + "/" if out_dir else None
    dirty = []
    for line in porcelain:
        if not line.strip():
            continue
        path = line[3:].strip()
        if rel_out and path.startswith(rel_out):
            continue
        dirty.append(line)
    return sha, (len(dirty) == 0)


def _unstretched_p1_side(tbl):
    p1 = Image.open(APPROVED_P1).convert("RGB")
    pb = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510] -> 370x360
    crop = p1.crop(tuple(pb))
    cw, ch = crop.size
    scaled_h = int(round(600.0 * ch / cw))  # 584 px, preserving true 370:360 aspect ratio!
    res = crop.resize((600, scaled_h), Image.Resampling.LANCZOS)
    bg = res.getpixel((4, 4))
    canvas = Image.new("RGB", (600, 600), bg)
    y_off = (600 - scaled_h) // 2
    canvas.paste(res, (0, y_off))
    return canvas, (600, scaled_h, y_off)


def _extract_f1_panels():
    """Crop the 4 panels of VR Poker - R4 F1 - 2400x1792.png (neutral, open laugh, scowl, sceptical side-eye)."""
    f1 = Image.open(APPROVED_F1).convert("RGB")
    # F1 is 2400x1792 = 2x2 grid of 1200x896 panels; crop centered head frame (700x740 aspect) from each panel
    # Top-left: neutral, Top-right: open laugh, Bottom-left: scowl, Bottom-right: sceptical side-eye
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    b0 = tbl["f1_front"]["cut_box"]  # [x0, y0, x1, y1] inside panel 0 (top-left)
    w0, h0 = b0[2] - b0[0], b0[3] - b0[1]
    panels = []
    for py, px in ((0, 0), (0, 1200), (896, 0), (896, 1200)):
        box = (px + b0[0], py + b0[1], px + b0[0] + w0, py + b0[1] + h0)
        panels.append(f1.crop(box).resize((700, 740), Image.Resampling.LANCZOS))
    return panels


def _silhouette_mask(img_rgb, tol=16.0):
    arr = np.asarray(img_rgb, dtype=np.float32)
    corners = np.concatenate([
        arr[:12, :12].reshape(-1, 3),
        arr[:12, -12:].reshape(-1, 3),
        arr[-12:, :12].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    return np.linalg.norm(arr - bg[None, None, :], axis=2) > tol


def main():
    raw_dir = os.path.abspath(sys.argv[1])
    out_dir = os.path.abspath(sys.argv[2])
    os.makedirs(out_dir, exist_ok=True)

    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    sha, clean_tree = _git_info(out_dir)
    font = _font(22)
    font_sm = _font(18)

    f1_panels = _extract_f1_panels()
    front_rest = Image.open(os.path.join(raw_dir, "front_rest.png")).convert("RGB")
    side_rest = Image.open(os.path.join(raw_dir, "side_rest.png")).convert("RGB")
    side_nocigar = Image.open(os.path.join(raw_dir, "side_nocigar.png")).convert("RGB")
    turn_30 = Image.open(os.path.join(raw_dir, "turn_30.png")).convert("RGB")
    turn_50 = Image.open(os.path.join(raw_dir, "turn_50.png")).convert("RGB")
    jaw_open = Image.open(os.path.join(raw_dir, "jaw_open_front.png")).convert("RGB")
    p1_side, p1_dims = _unstretched_p1_side(tbl)

    # ------------------------------------------------------------------
    # 01_front_pair.png: ONLY F1 rest tile beside Built Front
    # ------------------------------------------------------------------
    pad, hdr = 18, 42
    w1 = 700 * 2 + pad * 3
    h1 = 740 + hdr + pad * 2
    s1 = Image.new("RGB", (w1, h1), (242, 242, 242))
    d1 = ImageDraw.Draw(s1)
    d1.text((pad, 10), "Built Front (68-Shape Rigged Head)", fill=(20, 20, 20), font=font)
    d1.text((pad * 2 + 700, 10), "Approved F1 Rest Tile", fill=(20, 20, 20), font=font)
    s1.paste(front_rest, (pad, hdr))
    s1.paste(f1_panels[0], (pad * 2 + 700, hdr))
    s1.save(os.path.join(out_dir, "01_front_pair.png"))

    # ------------------------------------------------------------------
    # 02_side_profile.png: Built Side | Built No-Cigar + Unstretched P1 Edge | Unstretched P1 Side
    # ------------------------------------------------------------------
    m_p1 = _silhouette_mask(p1_side, tol=15.0)
    m_p1[340:456, 488:] = False
    m_p1[:, 550:] = False
    overlay = side_nocigar.copy()
    ov_arr = np.asarray(overlay, dtype=np.uint8).copy()
    for py in range(45, 555):
        xs = np.where(m_p1[py])[0]
        if len(xs) >= 10:
            for ex in (int(xs[0]), int(xs[-1])):
                ov_arr[py, max(0, ex - 1) : min(600, ex + 2)] = [30, 210, 45]
    overlay = Image.fromarray(ov_arr)

    w2 = 600 * 3 + pad * 4
    h2 = 600 + hdr + pad * 2
    s2 = Image.new("RGB", (w2, h2), (242, 242, 242))
    d2 = ImageDraw.Draw(s2)
    d2.text((pad, 10), "Built Side (68-Shape Rig)", fill=(20, 20, 20), font=font)
    d2.text((pad * 2 + 600, 10), "Built No-Cigar + Unstretched P1 Edge", fill=(20, 20, 20), font=font)
    d2.text((pad * 3 + 1200, 10), "Approved P1 Side (Unstretched 600x584)", fill=(20, 20, 20), font=font)
    s2.paste(side_rest, (pad, hdr))
    s2.paste(overlay, (pad * 2 + 600, hdr))
    s2.paste(p1_side, (pad * 3 + 1200, hdr))
    s2.save(os.path.join(out_dir, "02_side_profile.png"))

    # ------------------------------------------------------------------
    # 03_turns_30_50.png: 30 deg & 50 deg 3/4 turns
    # ------------------------------------------------------------------
    w3 = 600 * 2 + pad * 3
    h3 = 640 + hdr + pad * 2
    s3 = Image.new("RGB", (w3, h3), (242, 242, 242))
    d3 = ImageDraw.Draw(s3)
    d3.text((pad, 10), "30° Three-Quarter Turn", fill=(20, 20, 20), font=font)
    d3.text((pad * 2 + 600, 10), "50° Three-Quarter Turn", fill=(20, 20, 20), font=font)
    s3.paste(turn_30, (pad, hdr))
    s3.paste(turn_50, (pad * 2 + 600, hdr))
    s3.save(os.path.join(out_dir, "03_turns_30_50.png"))

    # ------------------------------------------------------------------
    # 04_jaw_open_corners.png: M177 5(c) + M190 Point 2 Jaw Open (0.75) + 3x corners + 6x viewer-right crop
    # ------------------------------------------------------------------
    # Mouth sits around x=240..460, y=420..570 in 700x740 front render
    # Viewer-left corner box: (225, 425, 345, 545) -> 120x120 zoomed 3x to 360x360
    # Viewer-right corner box: (355, 425, 475, 545) -> 120x120 zoomed 3x to 360x360
    # Viewer-right 6x close-up box: (386, 466, 446, 526) -> 60x60 zoomed 6x to 360x360
    vl_crop = jaw_open.crop((225, 425, 345, 545)).resize((360, 360), Image.Resampling.LANCZOS)
    vr_crop = jaw_open.crop((355, 425, 475, 545)).resize((360, 360), Image.Resampling.LANCZOS)
    vr_crop_6x = jaw_open.crop((386, 466, 446, 526)).resize((360, 360), Image.Resampling.LANCZOS)
    jaw_box = jaw_open.copy()
    dj = ImageDraw.Draw(jaw_box)
    dj.rectangle((225, 425, 345, 545), outline=(30, 160, 255), width=2)
    dj.rectangle((355, 425, 475, 545), outline=(255, 130, 30), width=2)
    dj.rectangle((386, 466, 446, 526), outline=(220, 30, 45), width=2)

    w4 = 700 + 360 * 2 + pad * 4
    h4 = 740 + hdr + pad * 2
    s4 = Image.new("RGB", (w4, h4), (242, 242, 242))
    d4 = ImageDraw.Draw(s4)
    d4.text((pad, 10), "Jaw Open (jawOpen=0.75, No Cigar)", fill=(20, 20, 20), font=font)
    d4.text((pad * 2 + 700, 10), "Viewer-Left Corner (3x)", fill=(20, 100, 200), font=font_sm)
    s4.paste(jaw_box, (pad, hdr))
    s4.paste(vl_crop, (pad * 2 + 700, hdr))
    d4.text((pad * 2 + 700, hdr + 368), "Viewer-Right Corner (3x)", fill=(200, 90, 15), font=font_sm)
    s4.paste(vr_crop, (pad * 2 + 700, hdr + 394))
    d4.text((pad * 3 + 1060, 10), "Viewer-Right Corner (6x Close-Up)", fill=(195, 25, 35), font=font_sm)
    s4.paste(vr_crop_6x, (pad * 3 + 1060, hdr))
    s4.save(os.path.join(out_dir, "04_jaw_open_corners.png"))

    # ------------------------------------------------------------------
    # 05_four_presets_vs_f1.png: All 4 presets beside all 4 F1 panels
    # ------------------------------------------------------------------
    preset_files = [
        ("preset_0_neutral.png", "1. Neutral (Rest)"),
        ("preset_1_open_laugh.png", "2. Open Laugh"),
        ("preset_2_scowl.png", "3. Scowl"),
        ("preset_3_side_eye.png", "4. Sceptical Side-Eye"),
    ]
    tw, th = 420, 444
    w5 = tw * 4 + pad * 5
    h5 = th * 2 + hdr * 2 + pad * 3
    s5 = Image.new("RGB", (w5, h5), (242, 242, 242))
    d5 = ImageDraw.Draw(s5)
    for i, (pf, label) in enumerate(preset_files):
        x = pad + i * (tw + pad)
        built_im = Image.open(os.path.join(raw_dir, pf)).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        ref_im = f1_panels[i].resize((tw, th), Image.Resampling.LANCZOS)
        d5.text((x, 10), f"Built: {label}", fill=(20, 20, 20), font=font_sm)
        s5.paste(built_im, (x, hdr))
        d5.text((x, hdr + th + pad + 6), f"F1 Ref: {label}", fill=(20, 20, 20), font=font_sm)
        s5.paste(ref_im, (x, hdr * 2 + th + pad))
    s5.save(os.path.join(out_dir, "05_four_presets_vs_f1.png"))

    # ------------------------------------------------------------------
    # Blind comparison pairs (M190 Point 4(b)): unlabeled, neutral grey bg, matched size
    # ------------------------------------------------------------------
    blind_bg = (204, 204, 204)
    bpad = 20
    bf = Image.new("RGB", (700 * 2 + bpad * 3, 740 + bpad * 2), blind_bg)
    bf.paste(front_rest, (bpad, bpad))
    bf.paste(f1_panels[0], (bpad * 2 + 700, bpad))
    bf.save(os.path.join(out_dir, "blind_front_pair.png"))

    bs = Image.new("RGB", (600 * 2 + bpad * 3, 600 + bpad * 2), blind_bg)
    bs.paste(side_rest, (bpad, bpad))
    bs.paste(p1_side, (bpad * 2 + 600, bpad))
    bs.save(os.path.join(out_dir, "blind_side_pair.png"))

    side_laugh_path = os.path.join(raw_dir, "side_open_laugh.png")
    has_side_laugh = os.path.isfile(side_laugh_path)
    if has_side_laugh:
        side_laugh = Image.open(side_laugh_path).convert("RGB")
        bsl = Image.new("RGB", (600 * 2 + bpad * 3, 600 + bpad * 2), blind_bg)
        bsl.paste(side_laugh, (bpad, bpad))
        bsl.paste(p1_side, (bpad * 2 + 600, bpad))
        bsl.save(os.path.join(out_dir, "blind_side_laugh_pair.png"))

    # Pass 18 Step 1 & Step 2 likeness table + outline overlays (outline_overlay_front.png, outline_overlay_side.png)
    likeness_data = None
    likeness_script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "measure_likeness.py")
    if os.path.isfile(likeness_script):
        subprocess.run(
            [
                sys.executable,
                likeness_script,
                "--front-img",
                os.path.join(raw_dir, "front_rest.png"),
                "--side-img",
                os.path.join(raw_dir, "side_nocigar.png"),
                "--out-dir",
                out_dir,
            ],
            check=True,
        )
        rep_path = os.path.join(out_dir, "likeness_report.json")
        if os.path.isfile(rep_path):
            with open(rep_path, "r", encoding="utf-8") as rf:
                likeness_data = json.load(rf)
            os.remove(rep_path)

    # Compute side-profile silhouette error vs unstretched P1
    m_built_side = _silhouette_mask(side_nocigar, tol=15.0)
    front_errs, back_errs = [], []
    front_errs_head, back_errs_head = [], []
    for py in range(70, 505):
        xs_p = np.where(m_p1[py])[0]
        xs_b = np.where(m_built_side[py])[0]
        if len(xs_p) >= 10 and len(xs_b) >= 10:
            eb = abs(int(xs_b[0]) - int(xs_p[0]))
            ef = abs(int(xs_b[-1]) - int(xs_p[-1]))
            back_errs.append(eb)
            front_errs.append(ef)
            if 80 <= py <= 322:
                front_errs_head.append(ef)
            if 80 <= py <= 400:
                back_errs_head.append(eb)

    # Optional M190 Point 4(d) target_form_source & Pass 18 film/rough GLB metadata from CLI flags
    target_branch = None
    target_commit = None
    target_glb = None
    film_glb = None
    rough_glb = None
    for arg in sys.argv[3:]:
        if arg.startswith("--target-branch="):
            target_branch = arg.split("=", 1)[1]
        elif arg.startswith("--target-commit="):
            target_commit = arg.split("=", 1)[1]
        elif arg.startswith("--target-glb="):
            target_glb = arg.split("=", 1)[1]
        elif arg.startswith("--film-glb="):
            film_glb = arg.split("=", 1)[1]
        elif arg.startswith("--rough-glb="):
            rough_glb = arg.split("=", 1)[1]

    def _file_info(fpath):
        if not fpath or not os.path.isfile(fpath):
            return None
        hh = hashlib.sha256()
        with open(fpath, "rb") as tf:
            for chunk in iter(lambda: tf.read(1 << 20), b""):
                hh.update(chunk)
        return dict(path=fpath, bytes=os.path.getsize(fpath), sha256=hh.hexdigest())

    target_form_source = None
    if target_glb and os.path.isfile(target_glb):
        fi = _file_info(target_glb)
        target_form_source = dict(
            mode="glb",
            branch=target_branch,
            commit=target_commit,
            glb_path=target_glb,
            bytes=fi["bytes"],
            sha256=fi["sha256"],
        )

    sheets = [
        "01_front_pair.png",
        "02_side_profile.png",
        "03_turns_30_50.png",
        "04_jaw_open_corners.png",
        "05_four_presets_vs_f1.png",
        "blind_front_pair.png",
        "blind_side_pair.png",
    ]
    if os.path.isfile(os.path.join(out_dir, "outline_overlay_front.png")):
        sheets.append("outline_overlay_front.png")
    if os.path.isfile(os.path.join(out_dir, "outline_overlay_side.png")):
        sheets.append("outline_overlay_side.png")
    if has_side_laugh:
        sheets.append("blind_side_laugh_pair.png")

    metrics = dict(
        commit=sha,
        clean_tree=clean_tree,
        render_script="pipeline/heads/sal/render_m185_5a_proof.py + pipeline/heads/sal/compose_m185_5a_proof.py",
        files_rendered=sheets,
        target_form_source=target_form_source,
        film_glb=_file_info(film_glb),
        rough_glb=_file_info(rough_glb),
        compression_choice=(
            "JPEG q=88 texture export (all 5 embedded textures, core glTF 2.0 image/jpeg, reducing images from 2.10 MB to 0.36 MB) "
            "+ C0-continuous 0.25mm sparse morph deadband on non-blink shapes (68/68 film shapes preserved, eyeBlink_L/R untouched)."
        ),
        p1_unstretched_size=list(p1_dims),
        side_front_mean_abs_px=round(float(np.mean(front_errs)), 2) if front_errs else None,
        side_back_mean_abs_px=round(float(np.mean(back_errs)), 2) if back_errs else None,
        side_front_80_322_px=round(float(np.mean(front_errs_head)), 2) if front_errs_head else None,
        side_back_80_400_px=round(float(np.mean(back_errs_head)), 2) if back_errs_head else None,
        likeness=likeness_data.get("likeness") if likeness_data else None,
        front_outline=likeness_data.get("front_outline") if likeness_data else None,
        side_outline_40_rows=likeness_data.get("side_outline") if likeness_data else None,
        sheets=sheets,
    )
    with open(os.path.join(out_dir, "metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
