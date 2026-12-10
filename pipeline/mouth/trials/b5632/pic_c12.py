#!/usr/bin/env python3
"""pic_c12.py <out.png>: the places of cause12.py's cuts, cut from B5577's close stills of the base tree (13.3 degrees), each x 6 nearest, bare and with the
place's box (white, 1 px outside). Row 1: (A) the laugh's peak, film VT96f and rough VT95r, px x 630..730, y 395..470. Row 2: the widest speech: (C) film
x 715..775, y 415..465; (B) rough x 560..750, y 530..565; (D) film x 630..672, y 490..518. No draw."""
import sys
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; Z = 6; pad = 8
CELLS = [[("(A) laugh, film: 262 px", "f", "film", "laugh", (630, 395, 730, 470), [(668, 425, 695, 443)]), ("(A) laugh, rough: 200 px", "r", "rough", "laugh", (630, 395, 730, 470), [(664, 431, 688, 446)])],
         [("(C) wide, film: pale patch 164 px", "f", "film", "aaWidest", (715, 415, 775, 465), [(737, 429, 752, 452)]), ("(B) wide, rough: two patches, 93 and 58 px", "r", "rough", "aaWidest", (560, 530, 750, 565), [(722, 544, 737, 552), (572, 543, 581, 554)]), ("(D) wide, film: nick 8 px", "f", "film", "aaWidest", (630, 490, 672, 518), [(650, 502, 651, 506)])]]
rows = []
for line in CELLS:
    ims = []
    for title, t, tier, pose, (xa, ya, xb, yb), boxes in line:
        a = Image.open(f"{LIT}/lmB_{t}13/vince_{tier}_cam_{pose}.png").convert("RGB").crop((xa, ya, xb + 1, yb + 1)); a = a.resize((a.width * Z, a.height * Z), Image.NEAREST); b = a.copy(); d = ImageDraw.Draw(b)
        for (p, q, r, s) in boxes: d.rectangle(((p - xa) * Z - 2, (q - ya) * Z - 2, (r - xa + 1) * Z + 1, (s - ya + 1) * Z + 1), outline=(255, 255, 255))
        ims.append((title + f" (px x {xa}..{xb}, y {ya}..{yb})", a, b))
    rows.append(ims)
W = max(sum(2 * a.width + 2 * pad for _, a, _ in r) for r in rows) + pad; H = 30 + sum(max(a.height for _, a, _ in r) + 22 + pad for r in rows); out = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(out)
d.text((pad, 6), "b5632 cuts: B5577's close stills, the base tree b581e6db; x 6 nearest; each place bare, then with its box. No draw.", fill=(230, 230, 230)); y = 30
for r in rows:
    x = pad
    for title, a, b in r:
        d.text((x, y), title[: max(20, (2 * a.width) // 6)], fill=(230, 230, 230)); out.paste(a, (x, y + 20)); out.paste(b, (x + a.width + pad // 2, y + 20)); x += 2 * a.width + 2 * pad
    y += max(a.height for _, a, _ in r) + 22 + pad
out.save(sys.argv[1]); print(out.size)
