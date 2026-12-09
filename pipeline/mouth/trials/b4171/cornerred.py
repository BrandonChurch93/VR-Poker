#!/usr/bin/env python3
"""cornerred.py <out.json> <name=lit still,parts still,x0,x1,y0,y1> ...: B4159's row 8 (and 16): the red at the mouth's right corner at the widest speech
shape from the seat (seat1, 26.3 degrees). Each px of the box is classed by the parts picture as partsprint.py does (pipeline/mouth/trials/b4089). The box is
placed by hand on the still, under the cigar between the lower row's end and the lip's corner, and is named in the record (film x 565 to 578, y 576 to 584;
rough x 560 to 585, y 570 to 590, on the 1280 by 720 seat1 still). In it are counted: the mouth's inside's px (part 5), those of them red by the readers' rule
(R > 60 and G/R <= 0.33 on the lit still), the skin's px red by the rule, and all red px. Writes the record; prints one line a still."""
import sys, json, numpy as np
from PIL import Image
PAL = ((209, 184, 184), (250, 10, 20), (20, 250, 20), (250, 250, 20), (250, 10, 250), (236, 218, 218), (250, 140, 20), (20, 250, 250))
def classes(lit, pa):
    same = abs(lit - pa).max(-1) <= 12
    d = np.stack([np.sqrt(((pa - np.array(c)) ** 2).sum(-1)) for c in PAL], -1); k = d.argmin(-1); far = d.min(-1) > 60
    return np.where(same, 8, np.where(far, 9, k))
out = {}
for a in sys.argv[2:]:
    name, rest = a.split('=', 1); l, p, x0, x1, y0, y1 = rest.split(','); x0, x1, y0, y1 = int(x0), int(x1), int(y0), int(y1)
    lit = np.asarray(Image.open(l).convert('RGB')).astype(int); pa = np.asarray(Image.open(p).convert('RGB')).astype(int)
    kind = classes(lit, pa); red = (lit[..., 0] > 60) & (lit[..., 1] / np.maximum(lit[..., 0], 1) <= 0.33); ins = kind == 5
    b = (slice(y0, y1 + 1), slice(x0, x1 + 1))
    r = dict(box=[x0, x1, y0, y1], boxPx=int(red[b].size), insidePx=int(ins[b].sum()), insideRedPx=int((ins[b] & red[b]).sum()), skinPx=int((kind[b] == 0).sum()),
             skinRedPx=int(((kind[b] == 0) & red[b]).sum()), redPx=int(red[b].sum()), insideRedMedian=np.median(lit[b][ins[b] & red[b]], 0).astype(int).tolist() if (ins[b] & red[b]).any() else None)
    out[name] = r; print(name, json.dumps(r))
json.dump(out, open(sys.argv[1], 'w'), indent=1)
