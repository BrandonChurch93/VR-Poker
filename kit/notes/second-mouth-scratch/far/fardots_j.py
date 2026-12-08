#!/usr/bin/env python3
"""fardots_j.py <dir> <tier> <paint.png>: the first mouth's fardots.py rule (agent/mouth-inside-trials 52bbe26a6) on far_frame_j.mjs's stills in
<dir>/{plain,mask,nopiece,nomask}/donnie_<tier>_cam13.3.png, for a head whose teeth are meshes of their own (the piece = the head's parts 1 to 5 AND the
two teeth meshes; join_variants.py). By the flat pair: the piece shows = mask against nomask by more than 8 in a channel; the opening = its largest joined
piece, holes filled, grown 2 px; a dot = a px where the piece shows outside the opening. Second print by the lit pair (plain against nopiece, same opening).
Printed too: which flat colour each dot holds in the mask's still (so it is said whether a dot is a tooth mesh's px or the head's own part), and every dot's px."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
d, tier, paint = sys.argv[1:4]; f = f'donnie_{tier}_cam13.3.png'
pl, mk, no, nm = [np.asarray(Image.open(f'{d}/{q}/{f}').convert('RGB')).astype(float) for q in ('plain', 'mask', 'nopiece', 'nomask')]
flat = np.abs(mk - nm).max(2) > 8; l2, n2 = ndi.label(flat); op = np.zeros(flat.shape, bool); pieces = []
if n2:
    s2 = ndi.sum(flat, l2, range(1, n2 + 1)); op = ndi.binary_dilation(ndi.binary_fill_holes(l2 == (int(np.argmax(s2)) + 1)), iterations=2); pieces = sorted([int(v) for v in s2], reverse=True)
lit = np.abs(pl - no).max(2) > 8; dots = flat & ~op; ys, xs = np.nonzero(dots)
names = {(255, 0, 0): 'teeth_upper mesh (flat red)', (0, 255, 0): 'teeth_lower mesh (flat green)', (255, 255, 0): 'head part 3', (255, 0, 255): 'head part 4', (255, 255, 255): 'head part 5', (0, 255, 255): 'skin seen from behind (cyan)'}
def what(c):
    best = min(names, key=lambda k: sum((a - b) ** 2 for a, b in zip(k, c))); dist = sum((a - b) ** 2 for a, b in zip(best, c)) ** 0.5
    return names[best] if dist < 60 else f'no flat colour within 60 ({tuple(int(v) for v in c)})'
back = json.load(open(f'{d}/plain/{tier}.back.json')); mx, my = back['mouthPointFallsAtPx']['13.3']
print(f"{tier}: line {back.get('lineId')} tick {back.get('tick')}; the piece shows (flat pair) at {int(flat.sum())} px in {n2} joined pieces {pieces[:8]}; the opening {int(op.sum())} px; DOTS outside the opening {len(xs)} px; by the lit pair: shows {int(lit.sum())} px, {int((lit & ~op).sum())} outside the same opening; mouth point at {mx},{my}")
for x, y in zip(xs.tolist(), ys.tolist()): print(f"  dot {x},{y}: mask {tuple(int(v) for v in mk[y, x])} = {what(mk[y, x])}; nomask {tuple(int(v) for v in nm[y, x])}; plain {tuple(int(v) for v in pl[y, x])}; from the mouth point {x - mx:+.0f},{y - my:+.0f}")
inside = {}
for c, nme in names.items():
    m = (np.abs(mk - np.array(c, float)).max(2) < 40); inside[nme] = (int((m & flat).sum()), int((m & flat & ~op).sum()))
print('  px of each flat colour where the piece shows (all, outside the opening):', inside)
p = (pl * 0.55).astype(np.uint8); p[op] = (40, 50, 130); p[ndi.binary_dilation(dots, iterations=1)] = (255, 230, 40); x0, y0 = int(mx) - 210, int(my) - 120
Image.fromarray(p).crop((x0, y0, x0 + 420, y0 + 240)).save(paint)
Image.fromarray(pl.astype(np.uint8)).crop((x0, y0, x0 + 420, y0 + 240)).save(paint.replace('.png', '.plain.png'))
Image.fromarray(mk.astype(np.uint8)).crop((x0, y0, x0 + 420, y0 + 240)).save(paint.replace('.png', '.mask.png'))
