#!/usr/bin/env python3
"""fardots.py <paint.png> <name=Man> ...: B3571 (5), the dots' row: px of the mouth's piece that show outside the mouth's opening at the far frame
(fardots.sh's three stills of /tmp/mouth-proof/fardots/<name>/: plain, mask, nopiece; rough, 13.3 degrees, 1,280 by 720). Bar: 0 px, each man.
  the head's px   = where the mask's still differs from the plain one by more than 10 in a channel (the head is drawn flat there);
  the opening     = of the head's px that are not the mask's skin grey (208,191,191 within 12), the joined piece that holds the most of the upper
                    row's red (255,15,19 within 40), holes filled, grown by 2 px; none if the still holds no red (a shut mouth);
  the piece shows = where the plain still differs from the one without the piece by more than 8 in a channel;
                    WHERE fardots2.sh's fourth still (nomask: the head flat, the piece left out) is there, the row is counted on the flat pair instead:
                    the piece shows = mask against nomask by more than 8 in a channel; the opening = the largest joined piece of that, holes filled, grown
                    2 px. The lit count over-counts (Vince 26 lit against 9 flat: 17 px of a lit column inside the mouth's far corner); it stays a second print.
  a dot           = a px where the piece shows outside the opening.
Printed: the opening's px, the px where the piece shows, the dots and where they stand (the first 16). Painted to <paint.png>: the plain still dimmed in a
box round the mouth, the opening blue, the dots yellow, each cell at twice its size. A leading + holds the man to the bar (exit 1 over 0)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
paint = sys.argv[1]; bad = 0; cells = []
for k in sys.argv[2:]:
    name, man = k.split('='); held = name.startswith('+'); name = name.lstrip('+'); d = f'/tmp/mouth-proof/fardots/{name}'; f = f'{man.lower()}_rough_cam13.3.png'
    pl, mk, no = [np.asarray(Image.open(f'{d}/{q}/{f}').convert('RGB')).astype(float) for q in ('plain', 'mask', 'nopiece')]
    head = np.abs(mk - pl).max(2) > 10; skin = np.linalg.norm(mk - np.array([208., 191., 191.]), axis=2) < 12; red = np.linalg.norm(mk - np.array([255., 15., 19.]), axis=2) < 40
    l, n = ndi.label(head & ~skin); op = np.zeros(head.shape, bool)
    if n and red.any():
        cnt = ndi.sum(red, l, range(1, n + 1))
        if cnt.max() > 0: op = ndi.binary_dilation(ndi.binary_fill_holes(l == (int(np.argmax(cnt)) + 1)), iterations=2)
    lit = np.abs(pl - no).max(2) > 8; nmf = f'{d}/nomask/{f}'; flat = None
    if __import__('os').path.exists(nmf):  # fardots2.sh's fourth still: the head flat WITHOUT the piece. Flat colours hold no light, so a change is the piece itself
        nm = np.asarray(Image.open(nmf).convert('RGB')).astype(float); flat = np.abs(mk - nm).max(2) > 8; l2, n2 = ndi.label(flat); op = np.zeros(head.shape, bool)
        if n2: s2 = ndi.sum(flat, l2, range(1, n2 + 1)); op = ndi.binary_dilation(ndi.binary_fill_holes(l2 == (int(np.argmax(s2)) + 1)), iterations=2)
    shows = lit if flat is None else flat; dots = shows & ~op; ys, xs = np.nonzero(dots); bad += int(held and len(xs) > 0)
    if flat is not None: print(f"{name}: BY THE FLAT STILLS (mask against the mask without the piece): shows {int(flat.sum())} px, the opening is its largest joined piece; second print, by the lit stills: shows {int(lit.sum())} px, {int((lit & ~op).sum())} outside the same opening")
    else: print(f"{name}: by the lit stills only (no nomask still): light that changes with the piece is counted with it")
    back = __import__('json').load(open(f'{d}/plain/rough.back.json')); mx, my = back['mouthPointFallsAtPx']['13.3']
    print(f"{name} ({man}; line {back.get('lineId')}, action {back.get('action')}): the opening {int(op.sum())} px ({int(red.sum())} red px in the mask); the piece shows at {int(shows.sum())} px; DOTS outside the opening {len(xs)} px" + (': ' + ' '.join(f'{x},{y}' for x, y in list(zip(xs.tolist(), ys.tolist()))[:16]) if len(xs) else '') + ('' if not held else ('  0: in the bar' if not len(xs) else '  OVER 0')))
    p = (pl * 0.55).astype(np.uint8); p[op] = (40, 50, 130); p[ndi.binary_dilation(dots, iterations=1)] = (255, 230, 40); x0, y0 = int(mx) - 210, int(my) - 120
    cells.append(Image.fromarray(p).crop((x0, y0, x0 + 420, y0 + 240)).resize((840, 480), Image.NEAREST))
W = Image.new('RGB', (840 * len(cells), 480), (0, 0, 0))
for i, c in enumerate(cells): W.paste(c, (840 * i, 0))
W.save(paint); print(paint, W.size); sys.exit(1 if bad else 0)
