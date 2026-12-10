#!/usr/bin/env python3
"""pic_cells3.py <out.png> (b5700/RESULT_3.md): for the lead, not for a reader (the kinds are named on it): the sheet's two cells that were not laid, the trial's
still (VT95r) at the left and the base's (the carried rough) at the right, the widest speech. Close: x 310..1029, y 240..689, the still's own px, not scaled.
From the seat: x 525..764, y 303..452, each px 3 times (nearest, no smoothing). Nothing drawn over the cells.
One mend after the first run (the lower labels ran into each other and off the edge): each label is on two lines. No px of a cell is changed by it."""
import sys
from PIL import Image, ImageDraw, ImageFont
LIT = '/dev/shm/mi/lit'; FN = 'vince_rough_cam_aaWidest.png'; CW, CH = 720, 450
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: f = ImageFont.load_default()
out = Image.new('RGB', (20 + CW + 12 + CW + 20, 20 + 2 * (CH + 44)), (22, 22, 28)); d = ImageDraw.Draw(out)
for r, (nm, a, b, box, k) in enumerate((("close (13.3 degrees), x 310..1029, y 240..689, own px, not scaled", 'lmB_r13', 'k3_c13', (310, 240, 1030, 690), 1), ("from the seat (70 degrees), x 525..764, y 303..452, each px 3 times (nearest)", 'lmB_r70', 'k3_c70', (525, 303, 765, 453), 3))):
    for i, (lab, who) in enumerate(((a, "VT95r"), (b, "the carried rough"))):
        im = Image.open(f'{LIT}/{lab}/{FN}').convert('RGB').crop(box)
        if k != 1: im = im.resize((im.size[0] * k, im.size[1] * k), Image.NEAREST)
        assert im.size == (CW, CH); x = 20 + i * (CW + 12); y = 20 + r * (CH + 44); out.paste(im, (x, y)); d.text((x, y + CH + 4), f"{who} ({lab}); the widest speech", fill=(210, 210, 210), font=f); d.text((x, y + CH + 21), nm, fill=(210, 210, 210), font=f)
out.save(sys.argv[1]); print(sys.argv[1], out.size)
