#!/usr/bin/env python3
"""Compose all four M165 5(d) proof sheets + try2_p1_front_pair_only.png + metrics JSON.

Usage:
  python3 pipeline/heads/sal/compose_try2_proof.py <raw_dir> <out_proof_dir> [--commit=<sha>]
"""

import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
TRY2_WORK = os.path.join(REPO, "out", "work", "try2")
SEAT_IMG = os.path.join(REPO, "out", "work", "sal", "stills", "seated.film.v1cam.png")

APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
APPROVED_V1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 V1 - 2720x1530.png")

PASS_NUM = 2
PASS_TAG = f"p{PASS_NUM}"


def _copy_approved():
    os.makedirs("/tmp/approved_copies", exist_ok=True)
    paths = {}
    for k, src in [("F1", APPROVED_F1), ("P1", APPROVED_P1), ("V1", APPROVED_V1)]:
        dst = f"/tmp/approved_copies/{k}.png"
        if not os.path.isfile(dst):
            shutil.copyfile(src, dst)
        paths[k] = dst
    return paths


def _font(size=18):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.isfile(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _git_head():
    try:
        sha = subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=REPO).decode().strip()
        dirty = subprocess.check_output(["git", "status", "--porcelain"], cwd=REPO).decode().strip()
        return sha + ("+changes" if dirty else "")
    except Exception:
        return "unknown"


def _silhouette_mask(arr_rgb, bg=218.0, thr=16.0):
    diff = np.abs(arr_rgb.astype(np.float32) - bg).max(axis=-1)
    return diff > thr


def compose_front(f1_tile, built_front, out_dir, tag):
    """M165 5(d) #1: Front beside F1 at one size + midline split + 50/50 blend + pair-only."""
    w, h = 700, 740
    f1 = f1_tile.resize((w, h), Image.Resampling.LANCZOS)
    bt = built_front.resize((w, h), Image.Resampling.LANCZOS)

    # 1. Pair-only (NO labels, NO scores, NO split/blend — for fresh reviewer!)
    pair = Image.new("RGB", (w * 2, h), (218, 218, 218))
    pair.paste(f1, (0, 0))
    pair.paste(bt, (w, 0))
    pair.save(os.path.join(out_dir, f"try2_{PASS_TAG}_front_pair_only.png"))

    # 2. Split on exact midline x = 347.5 (left half F1, right half Built)
    mid = 348
    f1_np = np.array(f1, dtype=np.float32)
    bt_np = np.array(bt, dtype=np.float32)
    split_np = f1_np.copy()
    split_np[:, mid:] = bt_np[:, mid:]
    split_im = Image.fromarray(split_np.astype(np.uint8))
    d_sp = ImageDraw.Draw(split_im)
    d_sp.line([(mid, 0), (mid, h)], fill=(255, 255, 255), width=2)

    # 3. 50/50 blend
    blend_np = 0.5 * f1_np + 0.5 * bt_np
    blend_im = Image.fromarray(np.clip(blend_np, 0, 255).astype(np.uint8))

    # Measure front head silhouette (y in [70..520], strictly above F1's shirt/jacket collar!)
    m_f1 = _silhouette_mask(f1_np, bg=218.0, thr=20.0)
    m_bt = _silhouette_mask(bt_np, bg=218.0, thr=14.0)
    sil_l_errs, sil_r_errs = [], []
    for y in range(70, 520, 6):
        xs_f = np.where(m_f1[y])[0]
        xs_b = np.where(m_bt[y])[0]
        if len(xs_f) > 20 and len(xs_b) > 20:
            sil_l_errs.append(abs(float(xs_b[0] - xs_f[0])))
            if y < 440:  # avoid F1 cigar protrusion on right
                sil_r_errs.append(abs(float(xs_b[-1] - xs_f[-1])))

    # Compose 4-panel sheet: F1 | Built | Split (F1 L / Built R) | 50/50 Blend
    pad, hdr, cap = 16, 56, 36
    cw = pad + 4 * w + 3 * pad + pad
    ch = hdr + cap + h + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(24)
    f_cap = _font(20)
    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Front vs F1 (1:1 700x740, commit {tag})  |  sil L max {max(sil_l_errs or [0]):.1f}px  R max {max(sil_r_errs or [0]):.1f}px",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    panels = [
        ("Approved F1 (rest tile)", f1),
        (f"Built Try 2 Pass {PASS_NUM} (rest)", bt),
        ("Midline Split (F1 L | Built R)", split_im),
        ("50/50 Blend (F1 + Built)", blend_im),
    ]
    for i, (label, im) in enumerate(panels):
        x0 = pad + i * (w + pad)
        dr.text((x0 + 8, hdr + 6), label, fill=(30, 30, 30), font=f_cap)
        sheet.paste(im, (x0, hdr + cap))
    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_front_split_blend.png"))

    return dict(
        front_sil_left_max_px=round(float(max(sil_l_errs or [0])), 2),
        front_sil_left_rms_px=round(float(np.sqrt(np.mean(np.square(sil_l_errs or [0])))), 2),
        front_sil_right_max_px=round(float(max(sil_r_errs or [0])), 2),
        front_sil_right_rms_px=round(float(np.sqrt(np.mean(np.square(sil_r_errs or [0])))), 2),
    )


def compose_side(p1_im, built_side, built_side_nocigar, tbl, out_dir, tag):
    """M165 5(d) #2: Side beside P1 at one size with M158 pt 5 whole-edge distances printed."""
    box = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510] -> 370x360
    p1_crop = p1_im.crop((box[0], box[1], box[2], box[3]))
    # Scale P1 crop to match 600x600 built_side (same scale: 600 / 370 = 1.62162)
    scale = 600.0 / float(box[2] - box[0])
    p1_h_s = int(round((box[3] - box[1]) * scale))
    p1_scaled = p1_crop.resize((600, p1_h_s), Image.Resampling.LANCZOS)
    p1_600 = Image.new("RGB", (600, 600), (218, 218, 218))
    y_off = (600 - p1_h_s) // 2
    p1_600.paste(p1_scaled, (0, y_off))

    # Measure M158 pt 5 whole-edge distances on built_side_nocigar in P1 pixels!
    bt_nc = np.array(built_side_nocigar.convert("RGB"), dtype=np.float32)
    mask = _silhouette_mask(bt_nc, bg=218.0, thr=14.0)

    def p1_to_raw(px, py):
        rx = (px - box[0]) * scale
        ry = y_off + (py - box[1]) * scale
        return rx, ry

    sil = {int(k): v for k, v in tbl["p1_side"]["silhouette_by_row"].items()}
    back_rows, front_rows = [], []
    # Measure whole head edge from crown+12 (row 188) down to nape/chin above P1 shirt collar (row 398)
    for p1_y in sorted(sil.keys()):
        if p1_y < 188 or p1_y > 398:
            continue
        ref_l, ref_r = float(sil[p1_y][0]), float(sil[p1_y][1])
        _, ry = p1_to_raw(ref_l, p1_y)
        ry_i = int(round(ry))
        if not (0 <= ry_i < 600):
            continue
        xs = np.where(mask[ry_i])[0]
        if len(xs) < 10:
            continue
        built_l_p1 = box[0] + float(xs[0]) / scale
        built_r_p1 = box[0] + float(xs[-1]) / scale
        err_l = built_l_p1 - ref_l
        err_r = built_r_p1 - ref_r
        back_rows.append((p1_y, err_l))
        # Avoid P1's open laugh/cigar teeth zone (rows 358..395) if needed, or report both!
        front_rows.append((p1_y, err_r))

    # Named front/back landmarks from sal_table.json
    pts = tbl["p1_side"]["points"]
    named_keys = [
        ("forehead_fullest", "front"),
        ("brow", "front"),
        ("nose_root", "front"),
        ("nose_tip", "front"),
        ("nose_base", "front"),
        ("chin_center", "front"),
        ("second_chin_fullest", "front"),
        ("back_of_skull", "back"),
    ]
    named_errs = {}
    for k, side_kind in named_keys:
        if k not in pts:
            continue
        px, py = float(pts[k][0]), float(pts[k][1])
        _, ry = p1_to_raw(px, py)
        ry_i = int(np.clip(round(ry), 0, 599))
        xs = np.where(mask[ry_i])[0]
        if len(xs) < 5:
            continue
        built_x_p1 = box[0] + (float(xs[-1]) if side_kind == "front" else float(xs[0])) / scale
        named_errs[k] = round(built_x_p1 - px, 2)

    back_abs = [abs(e) for _, e in back_rows]
    front_clean = [(y, e) for y, e in front_rows if not (356 <= y <= 394)]  # exclude P1 cigar/open mouth
    front_abs = [abs(e) for _, e in front_clean]

    back_max = max(back_abs) if back_abs else 0.0
    back_rms = float(np.sqrt(np.mean(np.square(back_abs)))) if back_abs else 0.0
    front_max = max(front_abs) if front_abs else 0.0
    front_rms = float(np.sqrt(np.mean(np.square(front_abs)))) if front_abs else 0.0

    # Draw overlay panel (built side with P1 green reference edge & red built edge)
    ov = built_side.copy().convert("RGB")
    dov = ImageDraw.Draw(ov)
    for p1_y in sorted(sil.keys()):
        if 184 <= p1_y <= 424:
            ref_l, ref_r = float(sil[p1_y][0]), float(sil[p1_y][1])
            rx_l, ry = p1_to_raw(ref_l, p1_y)
            rx_r, _ = p1_to_raw(ref_r, p1_y)
            dov.ellipse([(rx_l - 1.5, ry - 1.5), (rx_l + 1.5, ry + 1.5)], fill=(30, 210, 60))
            dov.ellipse([(rx_r - 1.5, ry - 1.5), (rx_r + 1.5, ry + 1.5)], fill=(30, 210, 60))

    # Compose 3-panel + right metrics column
    pad, hdr, cap = 16, 56, 36
    panel_w = 600
    text_w = 430
    cw = pad + 3 * panel_w + 2 * pad + pad + text_w + pad
    ch = hdr + cap + 600 + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(22)
    f_cap = _font(19)
    f_txt = _font(16)

    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Side vs P1 (1:1 scale, commit {tag})  |  M158 pt 5 whole-edge distances (P1 px, bound <= 8.0 px)",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    panels = [
        ("Approved P1 (side)", p1_600),
        (f"Built Try 2 Pass {PASS_NUM} (side)", built_side),
        ("Overlay (green = P1 edge)", ov),
    ]
    for i, (label, im) in enumerate(panels):
        x0 = pad + i * (panel_w + pad)
        dr.text((x0 + 8, hdr + 6), label, fill=(30, 30, 30), font=f_cap)
        sheet.paste(im, (x0, hdr + cap))

    tx = pad + 3 * (panel_w + pad)
    ty = hdr + cap + 6
    lines = [
        f"BACK EDGE (rows 188..418):",
        f"  max: {back_max:.2f} px  {'PASS' if back_max <= 8.0 else 'OVER (>8)'}",
        f"  RMS: {back_rms:.2f} px",
        "",
        f"FRONT EDGE (excl cigar 356..394):",
        f"  max: {front_max:.2f} px  {'PASS' if front_max <= 8.0 else 'OVER (>8)'}",
        f"  RMS: {front_rms:.2f} px",
        "",
        "NAMED SIDE POINTS (built - P1):",
    ]
    over_points = []
    for k, err in named_errs.items():
        flag = "PASS" if abs(err) <= 8.0 else "OVER"
        if abs(err) > 8.0:
            over_points.append((k, err))
        lines.append(f"  {k:20s}: {err:+5.2f} px ({flag})")

    lines.append("")
    lines.append("WORST 5 BACK ROWS:")
    for y, e in sorted(back_rows, key=lambda t: -abs(t[1]))[:5]:
        lines.append(f"  row {y}: {e:+5.2f} px {'OVER' if abs(e) > 8.0 else ''}")
    lines.append("")
    lines.append("WORST 5 FRONT ROWS:")
    for y, e in sorted(front_clean, key=lambda t: -abs(t[1]))[:5]:
        lines.append(f"  row {y}: {e:+5.2f} px {'OVER' if abs(e) > 8.0 else ''}")

    for ln in lines:
        col = (180, 20, 20) if "OVER" in ln else (25, 25, 25)
        dr.text((tx, ty), ln, fill=col, font=f_txt)
        ty += 22

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_side_edge.png"))

    return dict(
        side_back_max_px=round(back_max, 2),
        side_back_rms_px=round(back_rms, 2),
        side_front_max_px=round(front_max, 2),
        side_front_rms_px=round(front_rms, 2),
        side_named_px=named_errs,
        side_over_8px=[dict(point=k, err_px=e) for k, e in over_points],
    )


def compose_turned(raw_dir, out_dir, tag):
    """M165 5(d) #3: -50, -30, +30, +50 deg Built vs lifted F1 tile (test picture, not approved)."""
    angles = [("m50", "-50 deg"), ("m30", "-30 deg"), ("p30", "+30 deg"), ("p50", "+50 deg")]
    w, h = 520, 560
    pad, hdr, cap = 16, 58, 34
    cw = pad + 4 * w + 3 * pad + pad
    ch = hdr + 2 * (cap + h + pad)
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(22)
    f_cap = _font(19)

    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Turned 30 & 50 deg (commit {tag})  |  Top: Built head   Bottom: Lifted F1 tile (test picture, not approved)",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    for i, (atag, alabel) in enumerate(angles):
        x0 = pad + i * (w + pad)
        built_im = Image.open(os.path.join(raw_dir, f"built_turn_{atag}.png")).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
        lift_im = Image.open(os.path.join(TRY2_WORK, f"lifted_tile_color_{atag}.png")).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)

        y_top = hdr
        dr.text((x0 + 8, y_top + 4), f"Built {alabel}", fill=(25, 25, 25), font=f_cap)
        sheet.paste(built_im, (x0, y_top + cap))

        y_bot = hdr + cap + h + pad
        dr.text((x0 + 8, y_bot + 4), f"Lifted F1 tile {alabel} (test only)", fill=(60, 60, 60), font=f_cap)
        sheet.paste(lift_im, (x0, y_bot + cap))

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_turned_30_50.png"))


def compose_seat(v1_im, seat_path, out_dir, tag):
    """M165 5(d) #4: Seated Sal head beside V1 head at one size."""
    seat_im = Image.open(seat_path).convert("RGB")
    # Crop tightly around Sal's head + collar in V1 (1920x1080) and seated.film.v1cam.png (1920x1080)
    # Sal sits center-back in V1: head box ~ x[770..1150], y[120..520] (380x400) -> upscale 1.5x to 570x600
    v1_w, v1_h = v1_im.size
    if seat_im.size != (v1_w, v1_h):
        seat_im = seat_im.resize((v1_w, v1_h), Image.Resampling.LANCZOS)

    crop_box = (1160, 410, 1560, 810)  # 400x400 exact same pixel crop on 2720x1530 V1!
    v1_head = v1_im.crop(crop_box).resize((600, 600), Image.Resampling.LANCZOS)
    bt_head = seat_im.crop(crop_box).resize((600, 600), Image.Resampling.LANCZOS)

    # Also include a wider table-context pair below
    ctx_box = (880, 320, 1840, 1080)  # 960x760
    v1_ctx = v1_im.crop(ctx_box).resize((600, 475), Image.Resampling.LANCZOS)
    bt_ctx = seat_im.crop(ctx_box).resize((600, 475), Image.Resampling.LANCZOS)

    pad, hdr, cap = 16, 56, 34
    cw = pad + 2 * 600 + pad + pad
    ch = hdr + cap + 600 + pad + cap + 475 + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(22)
    f_cap = _font(19)

    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Seat beside V1 at one size (commit {tag})",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    dr.text((pad + 8, hdr + 4), "Approved V1 (head crop)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(v1_head, (pad, hdr + cap))
    dr.text((pad + 600 + pad + 8, hdr + 4), f"Built Try 2 Pass {PASS_NUM} at seat (headMount 1.55)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(bt_head, (pad + 600 + pad, hdr + cap))

    y2 = hdr + cap + 600 + pad
    dr.text((pad + 8, y2 + 4), "Approved V1 (seat context)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(v1_ctx, (pad, y2 + cap))
    dr.text((pad + 600 + pad + 8, y2 + 4), f"Built Try 2 Pass {PASS_NUM} (seat context)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(bt_ctx, (pad + 600 + pad, y2 + cap))

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_seat_v1.png"))


def main():
    if len(sys.argv) < 3:
        raise SystemExit("usage: compose_try2_proof.py <raw_dir> <out_proof_dir> [--commit=<sha>]")
    raw_dir = os.path.abspath(sys.argv[1])
    out_dir = os.path.abspath(sys.argv[2])
    commit = _git_head()
    for a in sys.argv[3:]:
        if a.startswith("--commit="):
            commit = a.split("=", 1)[1]

    os.makedirs(out_dir, exist_ok=True)
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)

    app = _copy_approved()
    f1_full = Image.open(app["F1"]).convert("RGB")
    f1_tile = f1_full.crop((250, 60, 950, 800))  # exact 700x740 rest tile
    p1_im = Image.open(app["P1"]).convert("RGB")
    v1_im = Image.open(app["V1"]).convert("RGB")

    built_front = Image.open(os.path.join(raw_dir, "built_front.png")).convert("RGB")
    built_side = Image.open(os.path.join(raw_dir, "built_side.png")).convert("RGB")
    built_side_nocigar = Image.open(os.path.join(raw_dir, "built_side_nocigar.png")).convert("RGB")

    m_front = compose_front(f1_tile, built_front, out_dir, commit)
    m_side = compose_side(p1_im, built_side, built_side_nocigar, tbl, out_dir, commit)
    compose_turned(raw_dir, out_dir, commit)
    if os.path.isfile(SEAT_IMG):
        compose_seat(v1_im, SEAT_IMG, out_dir, commit)

    metrics = dict(commit=commit, **m_front, **m_side)
    with open(os.path.join(out_dir, f"try2_{PASS_TAG}_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
