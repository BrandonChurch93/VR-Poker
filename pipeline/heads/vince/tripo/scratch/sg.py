# sg.py <dir> <tier>: in each head-alone picture (white = head or neck, black = not), black patches wholly enclosed by white (not joined to the
# outside, a corner-to-corner step counting as joined: an outline's one-pixel diagonal notch is outline, not a hole), by size; and the back-first
# pixels of the scene mask (red: no pure front colour behind in the scene) that have NO head front in the head-alone picture
import sys, glob, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
D, T = sys.argv[1:3]; rows = {}
for f in sorted(glob.glob(f'{D}/{T}.*.solo.png')):
    m = np.array(Image.open(f).convert('L')) > 127
    lab, n = ndimage.label(~m, structure=np.ones((3, 3)))
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    sizes = ndimage.sum(~m, lab, range(1, n + 1))
    enc = [int(s) for i, s in enumerate(sizes, 1) if i not in edge]
    k = np.array(Image.open(f[:-9] + '.mask.png').convert('RGB')).astype(int); back = k[..., 0] > 200
    rows[os.path.basename(f)[len(T) + 1:-9]] = {"headPixels": int(m.sum()), "enclosedPatches": len(enc), "enclosedPixels": int(sum(enc)), "largest": max(enc) if enc else 0,
                                                "backFirst": int(back.sum()), "backFirstWithNoHeadFrontInTheHeadAlonePass": int((back & ~m).sum())}
json.dump(rows, open(f'{D}/{T}.solo.json', 'w'), indent=1)
print(len(rows), 'views; enclosed pixels total', sum(r['enclosedPixels'] for r in rows.values()), 'views with any', sum(1 for r in rows.values() if r['enclosedPixels']), '; back first', sum(r['backFirst'] for r in rows.values()), 'of those no head front in head-alone', sum(r['backFirstWithNoHeadFrontInTheHeadAlonePass'] for r in rows.values()))
for k, r in rows.items():
    if r['enclosedPixels']: print(k, r)
