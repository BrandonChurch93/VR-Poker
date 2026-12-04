#!/usr/bin/env python3
"""The generated head's clay stills beside the approved pictures: mesh left, picture right, one scale.

  python3 pipeline/generated/trial/head_sheet.py <clay dir> <copies dir (/tmp)> <inputs record.json> <out dir>

The approved pictures are read only as copies under /tmp. Scale and level: the clay still and the picture crop are
set to the same height from the crown to the lowest row of the cut-out the mesh was generated from (the mesh was
generated from that cut-out, so its box is the cut-out's box); a line is drawn across both at the picture's eye row.
"""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
clay_dir, copies, rec_path, out = sys.argv[1:5]
rec = json.load(open(rec_path)); H = 1100
def panel(clay, key, title_l, title_r, name, eye_frac):
    f = rec["files"][key]; src = Image.open(os.path.join(copies, f["from"] + ".png")).convert("RGB")
    x0, y0, x1, y1 = f["sheet_box"]; ax0, ay0, ax1, ay1 = f["alpha_box_in_crop"]
    box = (x0 + ax0, y0 + ay0, x0 + ax1, y0 + ay1)                     # the cut-out's box on the sheet
    pic = src.crop(tuple(int(round(v)) for v in box)); pic = pic.resize((int(round(pic.width * H / pic.height)), H), Image.LANCZOS)
    c = Image.open(os.path.join(clay_dir, clay)).convert("RGBA"); a = np.array(c)[..., 3] > 8
    cols = np.where(a.any(0))[0]; rows = np.where(a.any(1))[0]; c = c.crop((cols[0], rows[0], cols[-1] + 1, rows[-1] + 1))
    c = c.resize((int(round(c.width * H / c.height)), H), Image.LANCZOS); bg = Image.new("RGB", c.size, (38, 38, 40)); bg.paste(c, (0, 0), c)
    pad = 24; top = 64; W = bg.width + pic.width + 3 * pad
    sheet = Image.new("RGB", (W, H + top + pad), (18, 18, 20)); sheet.paste(bg, (pad, top)); sheet.paste(pic, (2 * pad + bg.width, top))
    d = ImageDraw.Draw(sheet); d.text((pad, 14), title_l, fill=(235, 235, 235)); d.text((2 * pad + bg.width, 14), title_r, fill=(235, 235, 235))
    d.text((pad, 34), "one scale: crown to the cut-out's lowest row; the line is the picture's eye row", fill=(170, 170, 170))
    y = top + int(eye_frac * H); d.line([(pad, y), (W - pad, y)], fill=(255, 210, 60), width=1)
    sheet.save(os.path.join(out, name)); print("SHEET", name, sheet.size, "mesh panel", bg.size, "picture panel", pic.size)
panel("clay_front.png", "head_front.png", "generated shape mesh, clay (stand-in, never shipped)", "approved F1, rest face (copy under /tmp)", "front_vs_F1.png", float(sys.argv[5]))
panel("clay_side.png", "head_right.png", "generated shape mesh, clay, his right side (stand-in, never shipped)", "approved P1, side view head (copy under /tmp)", "side_vs_P1.png", float(sys.argv[6]))
