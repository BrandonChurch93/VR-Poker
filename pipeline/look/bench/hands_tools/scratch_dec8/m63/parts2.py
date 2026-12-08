import cv2, numpy as np
P='/tmp/wp/hp/t_line/rough/brow_seat.png'
plain = cv2.imread(P).astype(np.float32); b, g, r = plain[..., 0], plain[..., 1], plain[..., 2]
m = ((b > 1.35 * r) & (b > 1.12 * g) & (b > 45)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
order = 1 + np.argsort(-st[1:, cv2.CC_STAT_AREA])
for k in order[:3]: print("blue piece", st[k].tolist())
big, second = lab == order[0], lab == order[1]
er = lambda x: cv2.erode(x.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
big, second = er(big), er(second)
for v in ("plain", "tex", "shadow", "flat"):
    im = cv2.imread(P if v == "plain" else f'/tmp/wp/hp/t_parts/{v}/brow_seat.png').astype(np.float32)
    lum = 0.2126 * im[..., 2] + 0.7152 * im[..., 1] + 0.0722 * im[..., 0]
    d = np.abs(im - plain).max(axis=2)
    print(f"{v}: reaching sleeve {lum[big].mean():.1f}; the other sleeve {lum[second].mean():.1f}; pixels of the frame differing from plain by over 8: {int((d > 8).sum())}, of them on the reaching sleeve {int((d[big] > 8).sum())}, on the other {int((d[second] > 8).sum())}")
