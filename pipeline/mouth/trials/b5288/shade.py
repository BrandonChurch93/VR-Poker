"""shade.py: the lead's B5288 (3), second read: which light or shade puts the opening's px under luma 35. Written before the no-shadow stills were read.
For the same px (READ A3g's opening, a px to the part with the greatest share of it), three lumas: the files-alone UNLIT paint (texel times COLOR_0, no
light), the page's lit still WITH its shadow maps (B5266 (4)'s), and the page's lit still with NO shadow maps (chain_ns.sh). For each part: px; px under
35 with and without the shadow maps; the middle luma of each; the middle of (with / without) = what the shadow maps leave of the light; the middle of
(without / unlit) = what the lights alone (their facing and the room's fill) leave of the paint.
usage: shade.py <label> <with.png> <without.png> <shares_cull.npz>"""
import sys, numpy as np
from PIL import Image
lab, p1, p2, npz = sys.argv[1:5]
def lum(p): A = np.asarray(Image.open(p).convert("RGB")).astype(float); return 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
z = np.load(npz); sh = z["share"]; un = z["lum"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; W = lum(p1)[y0:y1 + 1, x0:x1 + 1]; N = lum(p2)[y0:y1 + 1, x0:x1 + 1]
op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7
print(f"{lab} | the opening: {int(op.sum())} px; under 35 with the shadow maps: {int((W[op] < 35).sum())}; without: {int((N[op] < 35).sum())}; under 70: {int((W[op] < 70).sum())}; without: {int((N[op] < 70).sum())}; middle luma {np.median(W[op]):.1f}; without {np.median(N[op]):.1f}")
for k, nm in ((9, "lining"), (8, "tongue"), (7, "gums")):
    m = op & (top == k); n = int(m.sum())
    if not n: continue
    w, v, u = W[m], N[m], np.maximum(un[m], 1)
    print(f"{lab} |   {nm}: {n} px; under 35 with: {int((w < 35).sum())}, without: {int((v < 35).sum())}; middle luma unlit {np.median(u):.1f}, with {np.median(w):.1f}, without {np.median(v):.1f}; with / without middle {np.median(w / np.maximum(v, 1)):.2f}; without / unlit middle {np.median(v / u):.2f}")
    d = w < 35
    if d.any(): print(f"{lab} |      its px under 35 with the shadow maps: unlit {np.median(u[d]):.1f}, with {np.median(w[d]):.1f}, without {np.median(v[d]):.1f}; with / without {np.median(w[d] / np.maximum(v[d], 1)):.2f}; without / unlit {np.median(v[d] / u[d]):.2f}")
