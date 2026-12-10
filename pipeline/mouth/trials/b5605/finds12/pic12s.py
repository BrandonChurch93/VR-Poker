#!/usr/bin/env python3
"""pic12s.py <out.png>: finds12s.out's places at the widest speech from seat 1 (70 degrees), cut from B5577's seat stills of the base tree (film VT96f
lmB_f70, rough VT95r lmB_r70): the mask's box x 595..695, y 345..410, x 10 nearest, each shown bare and with the rule's boxes (white, 1 px outside). No draw."""
import sys
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; S = 10; x0, y0, x1, y1 = 595, 345, 695, 410
ROWS = [("film VT96f: (P3s) 2 pale px at x 657, y 372..373; (P6s) 0.39 px in area on 5 px, x 630..654, y 393..395; (P7s) 0.14 px on 2 px, x 641, y 383..384", "film", [(657, 372, 657, 373), (630, 393, 654, 395), (641, 383, 641, 384)]),
        ("rough VT95r: (P6s) 3.42 px in area on 13 px, 3 by half or more, x 628..656, y 390..392", "rough", [(628, 390, 656, 392)])]
pad = 8; cw, ch = (x1 - x0 + 1) * S, (y1 - y0 + 1) * S; out = Image.new("RGB", (2 * cw + 3 * pad, 30 + len(ROWS) * (ch + 22 + pad)), (24, 24, 24)); d = ImageDraw.Draw(out)
d.text((pad, 6), "b5605/finds12 at the seat: the widest speech, seat 1 (70 degrees), the base tree b581e6db; stills in hand, no draw; x 10 nearest. Left bare; right with the rules' boxes.", fill=(230, 230, 230)); y = 30
for title, tier, boxes in ROWS:
    a = Image.open(f"{LIT}/lmB_{tier[0]}70/vince_{tier}_cam_aaWidest.png").convert("RGB").crop((x0, y0, x1 + 1, y1 + 1)).resize((cw, ch), Image.NEAREST); b = a.copy(); db = ImageDraw.Draw(b)
    for (p, q, r, s) in boxes: db.rectangle(((p - x0) * S - 2, (q - y0) * S - 2, (r - x0 + 1) * S + 1, (s - y0 + 1) * S + 1), outline=(255, 255, 255))
    d.text((pad, y), title, fill=(230, 230, 230)); y += 22; out.paste(a, (pad, y)); out.paste(b, (2 * pad + cw, y)); y += ch + pad
out.save(sys.argv[1]); print(out.size)
