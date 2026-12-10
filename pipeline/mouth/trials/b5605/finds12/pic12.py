#!/usr/bin/env python3
"""pic12.py <out.png>: the places finds12.out names at the widest speech, cut from B5577's lit stills of the base tree (film VT96f lmB_f13, rough VT95r
lmB_r13; close, 13.3 degrees), each cut x 8 nearest, shown twice: bare, and with the rule's box drawn 1 px outside the place (white). No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; S = 8
CUTS = [("(P3) film: pale px in the lining, 164 px, x 737..752, y 429..452", "film", (700, 405, 790, 475), [(737, 429, 752, 452)]),
        ("(P7) film: lining between tongue px, 8 px, x 650..651, y 502..506", "film", (615, 480, 690, 525), [(650, 502, 651, 506)]),
        ("(P6) film: lower teeth apart from the row: x 581..586, y 559..564 (17 px); x 714..726, y 566..572 (21 px)", "film", (560, 535, 750, 585), [(581, 559, 586, 564), (714, 566, 726, 572)]),
        ("(P6) rough: lower teeth apart from the row: x 572..581, y 543..554 (58 px); x 722..737, y 544..552 (93 px)", "rough", (555, 525, 755, 575), [(572, 543, 581, 554), (722, 544, 737, 552)])]
cells = []
for title, tier, (x0, y0, x1, y1), boxes in CUTS:
    F = Image.open(f"{LIT}/lmB_{tier[0]}13/vince_{tier}_cam_aaWidest.png").convert("RGB").crop((x0, y0, x1 + 1, y1 + 1)); a = F.resize((F.width * S, F.height * S), Image.NEAREST); b = a.copy(); d = ImageDraw.Draw(b)
    for (bx0, by0, bx1, by1) in boxes: d.rectangle(((bx0 - x0) * S - 2, (by0 - y0) * S - 2, (bx1 - x0 + 1) * S + 1, (by1 - y0 + 1) * S + 1), outline=(255, 255, 255))
    cells.append((title + f"   [cut x {x0}..{x1}, y {y0}..{y1}, x 8 nearest]", a, b))
pad = 8; W = max(2 * c[1].width + 3 * pad for c in cells); H = 30 + sum(c[1].height + 22 + pad for c in cells)
out = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(out); d.text((pad, 6), "b5605/finds12: the widest speech, close (13.3 degrees), the base tree b581e6db; stills in hand, no draw. Left bare; right with the rule's box.", fill=(230, 230, 230)); y = 30
for title, a, b in cells:
    d.text((pad, y), title, fill=(230, 230, 230)); y += 22; out.paste(a, (pad, y)); out.paste(b, (2 * pad + a.width, y)); y += a.height + pad
out.save(sys.argv[1]); print(out.size)
