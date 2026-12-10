"""lm_parts.py (B5577 (4), beside lm_read.py): the px that differ between the two trees on film at the widest speech, close, BY PART (bar4s.py's close lay of
VT96f, 4 x 4 cells a px; a px is of a part when that part holds half or more of its cells), in the mouth's box x 300..980, y 330..719: px, px that differ
over 2 of 255, the mean change (after less before) of R, G, B, and the middle of R over G before and after."""
import sys, numpy as np
from PIL import Image
L = "/dev/shm/mi/lit"; im = lambda k: np.asarray(Image.open(f"{L}/lm{k}_f13/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "VT96f", "/dev/shm/mi/vt96/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", f"{L}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
S = 4; box = (300, 330, 980, 719); K = ns["draw"](13.3, S, box)[0]; B, A = (im(k)[box[1]:box[3] + 1, box[0]:box[2] + 1] for k in "BA"); D = np.abs(A - B).max(2)
NAME = {-1: "nothing of the head", 0: "skin that shows", 1: "skin behind the lips", 2: "upper teeth", 3: "lower teeth", 4: "gums", 5: "tongue", 6: "lining", 7: "hair or brow"}
for k in sorted(NAME):
    m = (K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) >= 8
    if not m.any(): continue
    d = (A - B)[m & (D > 2)]; rg = lambda F: float(np.median(F[m][:, 0] / np.maximum(F[m][:, 1], 1))); lum = lambda F: float(np.median(F[m] @ np.array([0.2126, 0.7152, 0.0722])))
    print(f"{NAME[k]}: {int(m.sum())} px; differ at all {int((D[m] > 0).sum())}, over 2 of 255 {int((D[m] > 2).sum())}" + (f"; on those the mean change R {d[:, 0].mean():+.1f}, G {d[:, 1].mean():+.1f}, B {d[:, 2].mean():+.1f}; greatest {D[m].max():.0f}" if len(d) else "") + f"; middle of R over G before {rg(B):.4f}, after {rg(A):.4f}; middle luma before {lum(B):.1f}, after {lum(A):.1f}")
