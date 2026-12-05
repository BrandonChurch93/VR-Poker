#!/usr/bin/env python3
"""
Compose the Call 219 (Hands Pass 2) labeled comparison sheets under
pipeline/look/bench/hands_pass2/:
  1. hands_pass2_poses_vs_H3_H5.jpg  — open palm, pinch, fist, rest side-by-side
     beside H3/H5 at the SAME size and pose, BOTH film and rough.
  2. hands_pass2_seat_and_watch.jpg  — seat frame (film & rough vs H5), left wrist
     turned toward face showing watch at cuff edge (film & rough), and measured stats.
Read-only copies of H3/H5 are placed into git-ignored out/work/hands_pass2/.
"""
import json
import os
import shutil
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RENDERS = os.path.join(ROOT, "out/work/hands_pass2/renders")
WORK = os.path.join(ROOT, "out/work/hands_pass2")
APPROVED = os.path.join(ROOT, "references/approved")
OUT_POSES = os.path.join(HERE, "hands_pass2_poses_vs_H3_H5.jpg")
OUT_SEAT = os.path.join(HERE, "hands_pass2_seat_and_watch.jpg")

os.makedirs(WORK, exist_ok=True)

try:
    FONT_TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    FONT_LABEL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    FONT_SMALL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception:
    FONT_TITLE = FONT_LABEL = FONT_SMALL = ImageFont.load_default()


def copy_ref(filename):
    src = os.path.join(APPROVED, filename)
    dst = os.path.join(WORK, filename)
    if not os.path.exists(dst):
        shutil.copy2(src, dst)
    return dst


def crop_box(im, box, out_w, out_h):
    """Crop normalized (x0, y0, x1, y1) box from PIL Image and fit cleanly into (out_w, out_h)."""
    iw, ih = im.size
    c = im.crop((int(box[0] * iw), int(box[1] * ih), int(box[2] * iw), int(box[3] * ih)))
    cw, ch = c.size
    # Cover-crop to fill tile at matching scale
    scale = max(out_w / cw, out_h / ch)
    nw, nh = int(round(cw * scale)), int(round(ch * scale))
    c = c.resize((nw, nh), Image.Resampling.LANCZOS)
    ox = (nw - out_w) // 2
    oy = (nh - out_h) // 2
    return c.crop((ox, oy, ox + out_w, oy + out_h))


def fit_tile(im_or_path, w, h):
    im = Image.open(im_or_path).convert("RGB") if isinstance(im_or_path, str) else im_or_path.convert("RGB")
    iw, ih = im.size
    scale = min(w / iw, h / ih)
    nw, nh = int(round(iw * scale)), int(round(ih * scale))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    bg = Image.new("RGB", (w, h), (18, 16, 15))
    bg.paste(im, ((w - nw) // 2, (h - nh) // 2))
    return bg


def main():
    h3_path = copy_ref("VR Poker - R5 H3 - 2752x1536.png")
    h5_path = copy_ref("VR Poker - R5 H5 - 2720x1530.png")
    h3 = Image.open(h3_path).convert("RGB")
    h5 = Image.open(h5_path).convert("RGB")

    summary = json.load(open(os.path.join(RENDERS, "summary.json")))
    build_film = json.load(open(os.path.join(ROOT, "public/models/hands/build.film.json")))
    build_rough = json.load(open(os.path.join(ROOT, "public/models/hands/build.rough.json")))

    # --- Sheet 1: Close-up Poses vs H3 / H5 (SAME size & SAME pose, BOTH film and rough) ---
    pad = 16
    hdr_h = 64
    cap_h = 28
    tw, th = 560, 420

    # H3 has 5 hands across [0..1]; extract tight pose crops matching our close-up camera framing
    # Render outputs are 1280x720; center-crop 960x720 (4:3) to match tw x th (560x420) cleanly!
    pose_rows = [
        (
            "Open palm",
            ("REF H3 — Open palm (same pose & size)", crop_box(h3, (0.01, 0.16, 0.25, 0.90), tw, th)),
            ("Built FILM — Open palm (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_open_film.png")), (0.18, 0.02, 0.82, 0.98), tw, th)),
            ("Built ROUGH — Open palm (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_open_rough.png")), (0.18, 0.02, 0.82, 0.98), tw, th)),
        ),
        (
            "Pinch",
            ("REF H3 — Pinch (same pose & size)", crop_box(h3, (0.20, 0.16, 0.43, 0.90), tw, th)),
            ("Built FILM — Pinch (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_pinch_film.png")), (0.18, 0.02, 0.82, 0.98), tw, th)),
            ("Built ROUGH — Pinch (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_pinch_rough.png")), (0.18, 0.02, 0.82, 0.98), tw, th)),
        ),
        (
            "Fist",
            ("REF H3 — Fist / curled grip (same pose & size)", crop_box(h3, (0.76, 0.18, 0.99, 0.92), tw, th)),
            ("Built FILM — Fist / grab (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_fist_film.png")), (0.18, 0.02, 0.82, 0.98), tw, th)),
            ("Built ROUGH — Fist / grab (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_fist_rough.png")), (0.18, 0.02, 0.82, 0.98), tw, th)),
        ),
        (
            "Rest",
            ("REF H5 — Resting hand over bills (same pose & size)", crop_box(h5, (0.48, 0.62, 0.98, 1.00), tw, th)),
            ("Built FILM — Resting hand open (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_rest_film.png")), (0.10, 0.06, 0.90, 0.96), tw, th)),
            ("Built ROUGH — Resting hand open (live L3)", crop_box(Image.open(os.path.join(RENDERS, "pose_rest_rough.png")), (0.10, 0.06, 0.90, 0.96), tw, th)),
        ),
    ]

    W1 = pad + 3 * (tw + pad)
    H1 = hdr_h + pad + len(pose_rows) * (th + cap_h + pad)
    sh1 = Image.new("RGB", (W1, H1), (22, 20, 19))
    d1 = ImageDraw.Draw(sh1)
    d1.text((pad, 14), "VR Poker — Call 219 (Hands Pass 2) Close-Ups vs Approved H3 / H5 (Same Size & Pose, FILM + ROUGH)", fill=(242, 232, 214), font=FONT_TITLE)
    d1.text((pad, 42), "Plump stop-motion clay fingers & thumb, clear palm creases, smooth dorsal + recessed nails, sculpted denim cuff/placket/thin double stitch", fill=(182, 170, 152), font=FONT_SMALL)

    for r_idx, (_, col0, col1, col2) in enumerate(pose_rows):
        y0 = hdr_h + pad + r_idx * (th + cap_h + pad)
        for c_idx, (label, tile) in enumerate((col0, col1, col2)):
            x0 = pad + c_idx * (tw + pad)
            sh1.paste(tile, (x0, y0))
            d1.rectangle([x0, y0, x0 + tw, y0 + th], outline=(68, 62, 55), width=1)
            d1.rectangle([x0, y0 + th, x0 + tw, y0 + th + cap_h], fill=(32, 29, 26))
            d1.text((x0 + 8, y0 + th + 6), label, fill=(232, 222, 204), font=FONT_LABEL)

    sh1.save(OUT_POSES, quality=92, optimize=True)
    print(f"[sheet] wrote {OUT_POSES} ({W1}x{H1}, {os.path.getsize(OUT_POSES)/1024:.1f} KB)")

    # --- Sheet 2: Seat Frame (FILM & ROUGH vs H5) + Watch Turned to Face (FILM & ROUGH) + Stats ---
    stw, sth = 640, 360
    W2 = pad + 3 * (stw + pad)
    H2 = hdr_h + pad + 2 * (sth + cap_h + pad)
    sh2 = Image.new("RGB", (W2, H2), (22, 20, 19))
    d2 = ImageDraw.Draw(sh2)
    d2.text((pad, 14), "VR Poker — Call 219 (Hands Pass 2) Seat Frame & Watch Turned Toward Face (FILM + ROUGH)", fill=(242, 232, 214), font=FONT_TITLE)
    d2.text((pad, 42), "Cuff ends at base of palm (kit/03 l.117); watch seated at cuff edge, showing clearly when left wrist turns to face (kit/02 l.133)", fill=(182, 170, 152), font=FONT_SMALL)

    seat_rows = [
        [
            ("REF H5 (approved copy) — Seat frame", fit_tile(h5, stw, sth)),
            ("Seat frame — FILM (live L3, zero overrides)", fit_tile(os.path.join(RENDERS, "seat_rest_film.png"), stw, sth)),
            ("Seat frame — ROUGH (live L3, zero overrides)", fit_tile(os.path.join(RENDERS, "seat_rest_rough.png"), stw, sth)),
        ],
        [
            ("Left wrist turned to face (watch at cuff edge) — FILM", fit_tile(os.path.join(RENDERS, "watch_face_film.png"), stw, sth)),
            ("Left wrist turned to face (watch at cuff edge) — ROUGH", fit_tile(os.path.join(RENDERS, "watch_face_rough.png"), stw, sth)),
            ("__METRICS__", None),
        ],
    ]

    for r_idx, row in enumerate(seat_rows):
        y0 = hdr_h + pad + r_idx * (sth + cap_h + pad)
        for c_idx, (label, tile) in enumerate(row):
            x0 = pad + c_idx * (stw + pad)
            if label == "__METRICS__":
                d2.rectangle([x0, y0, x0 + stw, y0 + sth + cap_h], fill=(30, 27, 25), outline=(72, 66, 58), width=1)
                lines = [
                    "CALL 219 (PASS 2) MEASURED VERIFICATION",
                    "",
                ]
                for tag, b in [("FILM", build_film), ("ROUGH", build_rough)]:
                    for h in b["hands"]:
                        lines.append(
                            f"  {tag:5s} {h['side']:5s}: {h['totalTris']:6d} tris | {h['meshCount']}m | {h['boneCount']}b | {h.get('skinningWarnings', 0)} warn | {h['kb']:.1f} KB"
                        )
                sr_f = summary["film"]["seat_rest"]["stats"]["perSample"]
                sr_r = summary["rough"]["seat_rest"]["stats"]["perSample"]
                lines.append(f"  Scene FILM : {sr_f['calls']} draws, {sr_f['triangles']} tris")
                lines.append(f"  Scene ROUGH: {sr_r['calls']} draws, {sr_r['triangles']} tris")
                all_errs = [
                    v
                    for tier_k in ("film", "rough")
                    for sname in ("seat_rest", "pose_open", "pose_pinch", "pose_fist", "pose_rest", "watch_face")
                    for d in summary[tier_k][sname]["tipErrs"].values()
                    for v in d.values()
                ]
                mx_err = max(all_errs) if all_errs else 0.0
                lines.append(f"  Fingertip error vs src/hands/skeleton.ts: max {mx_err:.2f} mm")
                lines.append("")
                lines.append("  Call 219 Fixes Applied (M131):")
                lines.append("   1. Short, plump clay fingers + fleshy thumb & thenar pad + palm lines")
                lines.append("   2. Dorsal tendon stripes removed; recessed nails harmonized to clay")
                lines.append("   3. Resting hand opens cleanly like H5 with every finger/nail readable")
                lines.append("   4. Uniform grainy palm noise removed -> fine stipple + tool marks")
                lines.append("   5. Mid-blue twill denim + 3D cuff/placket/frayed edge + thin 2-row stitch")
                lines.append("   6. Cuff ends at base of palm; watch seated cleanly at cuff edge")
                ty = y0 + 14
                for idx_l, line in enumerate(lines):
                    fnt = FONT_LABEL if idx_l == 0 else FONT_SMALL
                    col = (242, 224, 188) if idx_l == 0 else (210, 202, 190)
                    d2.text((x0 + 14, ty), line, fill=col, font=fnt)
                    ty += 22 if idx_l == 0 else 19
                continue

            sh2.paste(tile, (x0, y0))
            d2.rectangle([x0, y0, x0 + stw, y0 + sth], outline=(68, 62, 55), width=1)
            d2.rectangle([x0, y0 + sth, x0 + stw, y0 + sth + cap_h], fill=(32, 29, 26))
            d2.text((x0 + 8, y0 + sth + 6), label, fill=(232, 222, 204), font=FONT_LABEL)

    sh2.save(OUT_SEAT, quality=92, optimize=True)
    print(f"[sheet] wrote {OUT_SEAT} ({W2}x{H2}, {os.path.getsize(OUT_SEAT)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
