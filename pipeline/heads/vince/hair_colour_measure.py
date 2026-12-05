"""The hair's mean sRGB on F2's tile (a COPY, A.png in the folder named by VINCE_PACK, default /tmp/vh/pack; never references/approved)
and on a front picture, read the same way on each (lead's B517): the crown (hair above row 180), the sides (hair in rows 230 to
330), the brows apart; each as mean R, G, B and the pixel count, with the 10th, 50th and 90th percentile of the brightness.
Usage: hair_colour_measure.py <picture, the render in its right 1200 columns>"""
import os, sys, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hairline_measure import hairline, head_mask, W
from PIL import Image
from scipy import ndimage as ndi
def read(im):
    hair, edge, hm = hairline(im)
    full = hm & (im[:, :, 0] < 125)
    lab, n = ndi.label(full); top = np.where(hm.any(1))[0].min()
    hair_all = ndi.binary_fill_holes(lab == np.bincount(lab[top:top + 12][lab[top:top + 12] > 0]).argmax())
    hair_in = ndi.binary_erosion(hair_all, iterations=3)
    rows = np.arange(im.shape[0])[:, None]
    crown = hair_in & (rows < 180); side = hair_in & (rows >= 230) & (rows < 330)
    brow = np.zeros_like(hair_in); brow[270:330, 440:760] = True; brow &= hm & (im[:, :, 0] < 110) & ~hair_all; brow = ndi.binary_erosion(brow, iterations=2)
    f = lambda m: [round(float(x), 1) for x in im[m].mean(0)] + [int(m.sum())]
    p = lambda m: [round(float(np.percentile(im[m].mean(1), q)), 1) for q in (10, 50, 90)]
    return {"crown": f(crown), "side": f(side), "brows": f(brow), "crownLum10_50_90": p(crown), "sideLum10_50_90": p(side)}
tile = np.asarray(Image.open(os.environ.get('VINCE_PACK', '/tmp/vh/pack') + '/A.png').convert('RGB'))[:, :W]; ren = np.asarray(Image.open(sys.argv[1]).convert('RGB'))[:, -W:]
print(json.dumps({"sheet": read(tile), "picture": read(ren)}))
