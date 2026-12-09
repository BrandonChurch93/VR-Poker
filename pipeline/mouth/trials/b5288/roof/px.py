import numpy as np, sys
sys.argv = ["x"]; import importlib.util
spec = importlib.util.spec_from_file_location("s4", "/dev/shm/mi/roof/sum4.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
from PIL import Image
C93 = s.glbcol("/dev/shm/mi/vt93/VT93r/vince-head.rough.glb")[0]
for p in ("laugh", "wide"):
    d = s.POSE[p]; x0, y0, x1, y1 = d["box"]; sh = d["sh"]; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; pure = sh[:, :, 9] >= 62
    Dr = np.asarray(Image.open(f"/dev/shm/mi/lit/vt93_made/vince_rough_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
    # per px: rows' weights
    k9 = d["C"][:, 2] == 9
    for rset, nm in (((6185, 6186, 6179, 6180, 6192, 6187), "ring 2's side rows, unchanged in the file"), ((6200, 6193), "rows 6200, 6193 (24 -> 40)"), ((6207,), "row 6207 (29 -> 43)"), ((6194, 6199), "rows 6194, 6199 (18 -> 37)"), ((6196, 6197, 6195, 6198), "rows 6195..6198 (18 -> 37)")):
        wsum = np.zeros(op.shape); 
        for i in range(3):
            m = k9 & np.isin(d["rows"][:, i], rset); np.add.at(wsum, (d["yy"][m], d["xx"][m]), d["wq"][m, i])
        sel = pure & (wsum / 64 >= 0.8)
        if sel.sum() < 2: print(f"{p}: px all lining with 0.8 or more of their weight on {nm}: {int(sel.sum())}"); continue
        ra = s.lin(Dr[sel]) / np.maximum(s.lin(d['A'][sel]), 1e-6)
        print(f"{p}: px all lining with 0.8 or more of their weight on {nm}: {int(sel.sum())}; drawn VT93r over drawn ad91a0d7, linear light, middle of the px: red {np.median(ra[:, 0]):.2f}, green {np.median(ra[:, 1]):.2f}, blue {np.median(ra[:, 2]):.2f}; the lit colours' middle: ad91a0d7 {tuple(int(v) for v in np.median(d['A'][sel], 0))}, VT93r {tuple(int(v) for v in np.median(Dr[sel], 0))}")
