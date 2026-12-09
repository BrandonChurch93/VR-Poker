# SCRATCH sheet6.py: the print of draw6: for each face and view two cells side by side: (1) the parts round the picture-left corner as the cell() of the test draws them (flat colours by part),
# (2) the same with the px marked where the open edges' own sheet is nearer the eye than everything drawn (magenta), and the corner's box outlined (white). No copy, no reader's sheet.
import json, sys, numpy as np
from PIL import Image, ImageDraw
COL = {'.': (0, 255, 0), 'b': (255, 128, 0), '0': (205, 165, 145), '1': (240, 240, 228), '2': (215, 215, 195), '3': (200, 90, 100), '4': (225, 125, 135), '5': (70, 20, 30), '7': (165, 105, 95), '9': (60, 90, 160)}
cells = [json.loads(l[8:]) for l in open('/tmp/s102/draw6.out') if l.startswith('CORNER6 ')]
CW, CH, PAD, TOP = 360, 360, 12, 48
out = Image.new('RGB', (1500, 60 + len(cells) * (CH + TOP + PAD)), (24, 24, 24)); d = ImageDraw.Draw(out)
d.text((PAD, 8), "Donnie film 1b847a62, the picture-left corner. Left cell: parts (skin, 5 hollow dark, 7 lip's inner face, teeth pale; green = nothing drawn; orange = a back face; blue = body).", fill=(230, 230, 230))
d.text((PAD, 24), "Right cell: the same, magenta = px where the eye looks in through an open edge of the skin's loop; white = the corner's box.", fill=(230, 230, 230))
y = 46
for c in cells:
    rows = c['rows']; h = len(rows); w = len(rows[0]); a = np.zeros((h, w, 3), np.uint8)
    for j, r in enumerate(rows):
        for i, ch in enumerate(r): a[j, i] = COL[ch]
    b = a.copy(); n = 0
    for j, r in enumerate(c['marks']):
        for i, ch in enumerate(r):
            if ch == '1': b[j, i] = (255, 0, 255); n += 1
    k = max(1, min(CW // w, CH // h)); wa = c['window']; bx = c['box']
    d.text((PAD, y), f"{c['face']}, {c['view']} ({c['w']} x {c['h']} at {c['fov']} degrees from the seat's eye): window x {wa[0]} to {wa[2]}, y {wa[1]} to {wa[3]}, each px drawn {k} x {k}; box {bx}", fill=(230, 230, 230))
    d.text((PAD, y + 14), f"in the box ({c['boxPx']} px): {c['inBox']}", fill=(230, 230, 230))
    d.text((PAD, y + 28), f"through an open edge: {c['throughPxInBox']} px, seeing {c['throughSees']}; nothing, back face or body in the box: {sum(v for q, v in c['inBox'].items() if q in ('nothing', 'back face', 'body'))} px", fill=(230, 230, 230))
    for col, arr in enumerate((a, b)):
        im = Image.fromarray(arr).resize((w * k, h * k), Image.NEAREST); x = PAD + col * (CW + PAD); out.paste(im, (x, y + TOP))
        if col == 1: d.rectangle([x + (bx[0] - wa[0]) * k - 1, y + TOP + (bx[1] - wa[1]) * k - 1, x + (bx[2] - wa[0] + 1) * k, y + TOP + (bx[3] - wa[1] + 1) * k], outline=(255, 255, 255))
    y += CH + TOP + PAD
out.save('/tmp/s102/corner6.png'); print(out.size)
