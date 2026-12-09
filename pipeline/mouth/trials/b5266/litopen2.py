"""litopen2.py: READ A2, WRITTEN AFTER THE PRINT of litopen.py was seen (12:55 PM MT, Dec 9, by the clock), because READ A's mask on the fitted files takes in a band of px
under the lower lip where the files-alone read has the lining nearest the eye and the page's lit still is px for px the placed pair's skin (cause UNKNOWN;
the files-alone read draws both sides of a triangle). READ A2 = READ A's px (half or more lining or tongue) at or above a cut a column: the lowest row of
that column that is half or more upper teeth, lower teeth or tongue; in a column with none, the lowest such row of the whole box. Same luma, same counts.
READ A2g (also after the print: the placed pair's own gums stand where the fitted pair's lining does) = the same with the gums: half or more lining, tongue
or gums (kinds 9, 8, 7), the same cut.
usage: litopen2.py <label> <still.png> <shares.npz>"""
import sys, numpy as np
from PIL import Image
lab, pic, npz = sys.argv[1:4]; assert "references/approved" not in pic
A = np.asarray(Image.open(pic).convert("RGB")).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
z = np.load(npz); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
op = sh[:, :, 8] + sh[:, :, 9] >= 32; ref = (sh[:, :, 5] >= 32) | (sh[:, :, 6] >= 32) | (sh[:, :, 8] >= 32); rows = np.arange(op.shape[0])[:, None]
allcut = np.nonzero(ref.any(1))[0].max(); cut = np.where(ref.any(0), (ref * rows).max(0), allcut); a2 = op & (rows <= cut[None, :])
v = L[y0:y1 + 1, x0:x1 + 1][a2]; n = len(v); ys, xs = np.nonzero(a2)
print(f"{lab} | READ A2: {n} px of READ A's {int(op.sum())}; under luma 70: {int((v < 70).sum())} ({(v < 70).mean():.2f}); under 35: {int((v < 35).sum())} ({(v < 35).mean():.2f}); middle luma {np.median(v):.1f}, least {v.min():.1f}, greatest {v.max():.1f}; x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}")
np.save(npz.replace(".npz", ".a2.npy"), a2)
g = (sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32) & (rows <= cut[None, :]); v = L[y0:y1 + 1, x0:x1 + 1][g]; ys, xs = np.nonzero(g)
print(f"{lab} | READ A2g: {len(v)} px; under luma 70: {int((v < 70).sum())} ({(v < 70).mean():.2f}); under 35: {int((v < 35).sum())} ({(v < 35).mean():.2f}); middle luma {np.median(v):.1f}, least {v.min():.1f}, greatest {v.max():.1f}; x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}")
np.save(npz.replace(".npz", ".a2g.npy"), g)
