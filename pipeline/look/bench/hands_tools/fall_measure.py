import sys, numpy as np
from PIL import Image
# python3 fall_measure.py REF.png FILE.png ... [--mask OUT.png] : for a still that looks down the forearms
# (still_long's eyes view or a free camera): the sleeves' cloth is masked on REF (blue over red) and held for every file; median luma in
# eight bands down each forearm from the cuff's seam (band 1) to the picture's foot (band 8), and band 1 over the darkest band
ref = np.asarray(Image.open(sys.argv[1]).convert('RGB'), dtype=float); H, W = ref.shape[:2]
r, g, b = ref[..., 0], ref[..., 1], ref[..., 2]
mask = (b > r * 1.25) & (b > g * 1.02) & (b > 25)
yy, xx = np.mgrid[0:H, 0:W]; fy, fx = yy / H, xx / W
sides = {'L': mask & (fx > 0.20) & (fx < 0.44) & (fy > 0.70), 'R': mask & (fx > 0.56) & (fx < 0.80) & (fy > 0.70) & ~((fx > 0.74) & (fy < 0.90))}
maskOut = sys.argv[sys.argv.index('--mask') + 1] if '--mask' in sys.argv else None
if maskOut:
    o = ref.copy(); o[sides['L']] = [255, 0, 0]; o[sides['R']] = [0, 255, 0]; Image.fromarray(o.astype(np.uint8)).save(maskOut)
for f in [a for a in sys.argv[2:] if not a.startswith('--') and a != maskOut]:
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]; out = []
    for s, m in sides.items():
        ys = np.where(m.any(axis=1))[0]; y0, y1 = ys.min(), H; e = np.linspace(y0, y1, 9).astype(int)
        v = [float(np.median(L[e[i]:e[i + 1]][m[e[i]:e[i + 1]]])) for i in range(8)]
        out.append(f"{s} " + ' '.join(f'{x:5.1f}' for x in v) + f"  top/least {v[0] / min(v):.2f}, band 2 / band 6 {v[1] / v[5]:.2f}, px {int(m.sum())}")
    print(f.split('/')[-1].replace('.png', ''), ' | '.join(out))
