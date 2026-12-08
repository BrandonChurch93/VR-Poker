import sys, cv2, numpy as np
for p in sys.argv[1:]:
    im = cv2.imread(p).astype(np.float32); b, g, r = im[..., 0], im[..., 1], im[..., 2]
    m = ((b > 1.35 * r) & (b > 1.12 * g) & (b > 45)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n < 2: print(p, "no piece"); continue
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); pc = lab == k
    H, W = pc.shape; lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    x, y, w, h, a = st[k]
    print(f"{p[-40:]}: {a} px {100*a/(W*H):.1f}% box x {x}-{x+w} y {y}-{y+h}; on the edge bottom {int(pc[-1].sum())} right {int(pc[:, -1].sum())} left {int(pc[:, 0].sum())} top {int(pc[0].sum())}; luma {lum[pc].mean():.1f}")
