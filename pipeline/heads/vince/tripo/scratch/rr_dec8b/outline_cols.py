import sys, json, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import opening_form_row as F, upper_lip_row as U
def pc_of(work, tier):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white | tint; s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6); full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for a0, a1 in zip(ys[:-1], ys[1:]):
            if a1 - a0 > 1 and not skin[a0 + 1:a1, x].any(): full[a0 + 1:a1, x] = True
    return F.piece(full, red), c
def edges(work, tier):
    pc, c = pc_of(work, tier); out = {}
    for x in np.nonzero(pc.any(0))[0]:
        ys = np.nonzero(pc[:, x])[0]; out[int(x + c[0])] = (int(ys.min() + c[1]), int(ys.max() + c[1]))
    return out
if __name__ == "__main__":
    wf, wr = sys.argv[1:3]; f = edges(wf, "film"); r = edges(wr, "rough"); xs = sorted(set(f) & set(r)); step = int(sys.argv[3]) if len(sys.argv) > 3 else 10
    print("x: film top, rough top (rough - film) | film lowest, rough lowest (rough - film)")
    for x0 in range(xs[0], xs[-1] + 1, step):
        c = [x for x in xs if x0 <= x < x0 + step]
        if not c: continue
        ft = np.median([f[x][0] for x in c]); rt = np.median([r[x][0] for x in c]); fb = np.median([f[x][1] for x in c]); rb = np.median([r[x][1] for x in c])
        print("%d-%d: top %.0f %.0f (%+.0f) | lowest %.0f %.0f (%+.0f) | height film %.0f rough %.0f" % (x0, x0 + step - 1, ft, rt, rt - ft, fb, rb, rb - fb, fb - ft + 1, rb - rt + 1))
