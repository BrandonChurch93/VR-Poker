"""litopen3.py: READ A3 (written after the print and after band.py; 1:01 PM MT, Dec 9, by the clock): litopen.py's READ A with the masks drawn ONE-SIDED
(shares_cull.sh), as the page draws: the opening = the px of which half or more is the lining or the tongue nearest the eye, a triangle seen from its back
left out. No cut by rows. READ A3g = the same with the gums (lining, tongue or gums), since the placed pair's own gums stand where the fitted pair's lining
does. Same luma (Rec. 709 on the 8 bit values), same counts.   usage: litopen3.py <label> <still.png> <shares.npz>"""
import sys, numpy as np
from PIL import Image
lab, pic, npz = sys.argv[1:4]; assert "references/approved" not in pic
A = np.asarray(Image.open(pic).convert("RGB")).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
z = np.load(npz); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; Lb = L[y0:y1 + 1, x0:x1 + 1]
for nm, m in (("READ A3 (lining, tongue)", sh[:, :, 8] + sh[:, :, 9] >= 32), ("READ A3g (lining, tongue, gums)", sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32)):
    v = Lb[m]; ys, xs = np.nonzero(m)
    print(f"{lab} | {nm}: {len(v)} px; under luma 70: {int((v < 70).sum())} ({(v < 70).mean():.2f}); under 35: {int((v < 35).sum())} ({(v < 35).mean():.2f}); middle luma {np.median(v):.1f}, least {v.min():.1f}, greatest {v.max():.1f}; x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}")
    np.save(npz.replace(".npz", ".a3g.npy" if "g" in nm.split()[1] else ".a3.npy"), m)
