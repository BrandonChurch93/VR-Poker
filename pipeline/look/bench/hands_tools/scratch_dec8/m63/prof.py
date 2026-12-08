import sys, cv2, numpy as np
for p in sys.argv[1:]:
    im = cv2.imread(p).astype(np.float32); b, g, r = im[..., 0], im[..., 1], im[..., 2]
    m = ((b > 1.35 * r) & (b > 1.12 * g) & (b > 45)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    pc = lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    ys, xs = np.nonzero(pc); y0 = ys.min()
    out = []
    for a in range(y0, 765, 40):
        s = pc & (np.indices(pc.shape)[0] >= a) & (np.indices(pc.shape)[0] < a + 40)
        if s.sum() > 50: out.append(f"y{a}:{lum[s].mean():.0f}({int(s.sum())})")
    print(p[-32:], " ".join(out))
