#!/usr/bin/env python3
"""
Compose the Pass 1 labeled comparison sheet:
  pipeline/look/bench/hands_pass1/hands_pass1_vs_H1_H5.jpg
comparing real Three.js L3-lit renders of our sculpted hands & wristwatch
against read-only copies of the approved hand references (H3, H4, H5 in out/work/hands_pass1/).
"""
import json
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RENDERS = os.path.join(ROOT, "out/work/hands_pass1/renders")
REFS = os.path.join(ROOT, "out/work/hands_pass1")
OUT_JPG = os.path.join(HERE, "hands_pass1_vs_H1_H5.jpg")

try:
    FONT_TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    FONT_LABEL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    FONT_SMALL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception:
    FONT_TITLE = FONT_LABEL = FONT_SMALL = ImageFont.load_default()


def fit_tile(path, w, h):
    im = Image.open(path).convert("RGB")
    iw, ih = im.size
    scale = min(w / iw, h / ih)
    nw, nh = int(round(iw * scale)), int(round(ih * scale))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    bg = Image.new("RGB", (w, h), (18, 16, 15))
    bg.paste(im, ((w - nw) // 2, (h - nh) // 2))
    return bg


def main():
    summary = json.load(open(os.path.join(RENDERS, "summary.json")))
    pad = 16
    hdr_h = 64
    cap_h = 28
    tw, th = 640, 360

    # 4 rows x 3 columns = 12 tiles
    # Row 1: Approved references (H5 Seat, H3 Poses, H4 Grips)
    # Row 2: Seat views under live L3 (Rest film, Rest rough, lamp.knock +0.153983 rad film)
    # Row 3: Close-ups under live L3 (Left hand + wristwatch, Right hand dorsal + cuff, Open palm)
    # Row 4: Grip poses under live L3 (Pinch / card-hold, Fist / grab, Build & skeleton metrics panel)
    rows = [
        [
            ("REF H5 (approved copy) — Both hands at table from seat", os.path.join(REFS, "VR Poker - R5 H5 - 2720x1530.png")),
            ("REF H3 (approved copy) — Open, pinch, fan, glass, cigar", os.path.join(REFS, "VR Poker - R5 H3 - 2752x1536.png")),
            ("REF H4 (approved copy) — Stack, roll, lighter, peanut, beer", os.path.join(REFS, "VR Poker - R5 H4 - 2752x1536.png")),
        ],
        [
            ("Seat at rest — FILM (live L3, zero overrides)", os.path.join(RENDERS, "seat_rest_film.png")),
            ("Seat at rest — ROUGH (live L3, zero overrides)", os.path.join(RENDERS, "seat_rest_rough.png")),
            ("Seat at lamp.knock far (+0.153983 rad) — FILM (M124)", os.path.join(RENDERS, "seat_knock_film.png")),
        ],
        [
            ("Close-up: Left hand + 1980s wristwatch — FILM (live L3)", os.path.join(RENDERS, "close_left_watch_film.png")),
            ("Close-up: Right hand dorsal + cuff/button — FILM (live L3)", os.path.join(RENDERS, "close_right_dorsal_film.png")),
            ("Grip pose: Open palm — FILM (live L3)", os.path.join(RENDERS, "pose_open_film.png")),
        ],
        [
            ("Grip pose: Pinch / card-hold — FILM (live L3)", os.path.join(RENDERS, "pose_pinch_film.png")),
            ("Grip pose: Fist / grab — FILM (live L3)", os.path.join(RENDERS, "pose_fist_film.png")),
            ("__METRICS__", None),
        ],
    ]

    W = pad + 3 * (tw + pad)
    H = hdr_h + pad + len(rows) * (th + cap_h + pad)
    sheet = Image.new("RGB", (W, H), (22, 20, 19))
    draw = ImageDraw.Draw(sheet)

    draw.text((pad, 14), "VR Poker — Phase 4 `hands` Unit Pass 1 (Sculpted Clay Hands, Denim Cuffs & Wristwatch) vs Approved H3-H5", fill=(242, 232, 214), font=FONT_TITLE)
    draw.text((pad, 42), "Real Three.js scene under live L3 lighting (zero overrides) | 25-joint WebXR skeleton matching src/hands/skeleton.ts | Note: H1/H2 not in approved set (only H3-H5)", fill=(182, 170, 152), font=FONT_SMALL)

    build_film = json.load(open(os.path.join(ROOT, "public/models/hands/build.film.json")))
    build_rough = json.load(open(os.path.join(ROOT, "public/models/hands/build.rough.json")))

    for r_idx, row in enumerate(rows):
        y0 = hdr_h + pad + r_idx * (th + cap_h + pad)
        for c_idx, (label, path) in enumerate(row):
            x0 = pad + c_idx * (tw + pad)
            if label == "__METRICS__":
                draw.rectangle([x0, y0, x0 + tw, y0 + th + cap_h], fill=(30, 27, 25), outline=(72, 66, 58), width=1)
                lines = [
                    "PASS 1 MEASURED STATS & M128 COLOR TABLE",
                    "",
                ]
                for tag, b in [("FILM", build_film), ("ROUGH", build_rough)]:
                    for h in b["hands"]:
                        lines.append(f"  {tag:5s} {h['side']:5s}: {h['totalTris']:6d} tris | {h['meshCount']}m | {h['boneCount']}b | {h['kb']:.1f} KB")
                sr_f = summary["film"]["seat_rest_film"]["stats"]["perSample"]
                sr_r = summary["rough"]["seat_rest_rough"]["stats"]["perSample"]
                lines.append(f"  Scene FILM: {sr_f['calls']} draws, {sr_f['triangles']} tris | ROUGH: {sr_r['calls']}d, {sr_r['triangles']}t")
                mx_err = max(
                    v
                    for sname in ("pose_open_film", "pose_pinch_film", "pose_fist_film")
                    for d in summary["film"][sname]["tipErrs"].values()
                    for v in d.values()
                )
                lines.append(f"  Skeleton tip error vs src/hands/skeleton.ts: max {mx_err:.2f} mm")
                lines.append("")
                lines.append("  Material sRGB Albedos (M128; 1 pre-M128 L3 adj noted):")
                lines.append("    Clay    : #C4866E / #8F523E (rough 0.72-0.90) *adj -12% L*")
                lines.append("    Nails   : #CFA08C (rough 0.58)")
                lines.append("    Denim   : #1C3558 warp / #527098 weft / #D87C24 stitch *adj")
                lines.append("    Strap   : #2A1B12 / #523624 leather (rough 0.72)")
                lines.append("    Case/Btn: #A88446 / #6E5634 brass (metal 0.85/0.78)")
                lines.append("    Dial    : #C8B38A -> #9A835C / #14100C ink *adj")
                lines.append("  Approved keys present: H3, H4, H5 (no H1/H2 in repo)")
                ty = y0 + 14
                for idx_l, line in enumerate(lines):
                    fnt = FONT_LABEL if idx_l == 0 else FONT_SMALL
                    col = (242, 224, 188) if idx_l == 0 else (210, 202, 190)
                    draw.text((x0 + 14, ty), line, fill=col, font=fnt)
                    ty += 22 if idx_l == 0 else 19
                continue

            tile = fit_tile(path, tw, th)
            sheet.paste(tile, (x0, y0))
            draw.rectangle([x0, y0, x0 + tw, y0 + th], outline=(68, 62, 55), width=1)
            draw.rectangle([x0, y0 + th, x0 + tw, y0 + th + cap_h], fill=(32, 29, 26))
            draw.text((x0 + 8, y0 + th + 6), label, fill=(232, 222, 204), font=FONT_LABEL)

    sheet.save(OUT_JPG, quality=92, optimize=True)
    print(f"[sheet] wrote {OUT_JPG} ({W}x{H}, {os.path.getsize(OUT_JPG) / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
