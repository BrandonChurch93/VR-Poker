# python3 cells.py <item> : from /dev/shm/m39/before/<item>.png and after/<item>.png (two stills of the same
# night, frame and view, the order on its first place of before and of the trial), finds where the two
# pictures differ in the left and the right half, and cuts one cell of CW x CH px round each, as drawn,
# not scaled: the cell of the place of before from the still of before, the cell of the trial's place
# from the trial's still. Writes the pair side by side (before at the left, 8 px of grey between) as JPEG
# q90, and each whole still as JPEG q90. No label is drawn. Only rows from 950 px down are compared.
import sys, json
import numpy as np
from PIL import Image
item = sys.argv[1]
CW, CH = 760, 560
D = '/dev/shm/m39'
b = Image.open(f'{D}/before/{item}.png').convert('RGB')
a = Image.open(f'{D}/after/{item}.png').convert('RGB')
nb, na = np.asarray(b).astype(int), np.asarray(a).astype(int)
diff = np.abs(nb - na).max(axis=2) > 40
diff[:950, :] = False  # the felt in front of the far rim: Sal's arms over it differ too and are not the order
H, W = diff.shape
out = {}
def centre(mask, x0):
    ys, xs = np.nonzero(mask)
    if len(xs) == 0: return None
    # the densest patch: the median of the differing pixels
    return int(np.median(xs)) + x0, int(np.median(ys)), len(xs), int(xs.min()) + x0, int(xs.max()) + x0, int(ys.min()), int(ys.max())
left = centre(diff[:, : W // 2], 0)
right = centre(diff[:, W // 2 :], W // 2)
out['differing px, left half'] = left
out['differing px, right half'] = right
def cell(im, c):
    x = min(max(c[0] - CW // 2, 0), W - CW); y = min(max(c[1] - CH // 2, 0), H - CH)
    return im.crop((x, y, x + CW, y + CH)), (x, y)
cb, pb = cell(b, right)
ca, pa = cell(a, left)
pair = Image.new('RGB', (CW * 2 + 8, CH), (128, 128, 128))
pair.paste(cb, (0, 0)); pair.paste(ca, (CW + 8, 0))
pair.save(f'{D}/out/{item}.pair.jpg', quality=90)
b.save(f'{D}/out/{item}.before.jpg', quality=90)
a.save(f'{D}/out/{item}.trial.jpg', quality=90)
out['cell of before cut at'] = pb; out['cell of the trial cut at'] = pa; out['cell'] = [CW, CH]
print(item, json.dumps(out))
