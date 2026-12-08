import sys, cv2, numpy as np
plain = cv2.imread('/tmp/wp/hp/t_line/rough/brow_seat.png').astype(np.float32)
b, g, r = plain[..., 0], plain[..., 1], plain[..., 2]
m = ((b > 1.35 * r) & (b > 1.12 * g) & (b > 45)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
pc = lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))
pc = cv2.erode(pc.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0   # keep off the band's rim
box = lambda x0, y0, x1, y1: (np.indices(pc.shape)[1] >= x0) & (np.indices(pc.shape)[1] < x1) & (np.indices(pc.shape)[0] >= y0) & (np.indices(pc.shape)[0] < y1)
fore = pc & box(710, 270, 820, 350); piece = pc & box(900, 420, 1300, 765)
print("pixels read: forearm", int(fore.sum()), "piece", int(piece.sum()))
for name, p in [("plain", '/tmp/wp/hp/t_line/rough/brow_seat.png')] + [(v, f'/tmp/wp/hp/t_parts/{v}/brow_seat.png') for v in sys.argv[1:]]:
    im = cv2.imread(p)
    if im is None: print(name, "no still"); continue
    im = im.astype(np.float32); lum = 0.2126 * im[..., 2] + 0.7152 * im[..., 1] + 0.0722 * im[..., 0]
    f, q = lum[fore].mean(), lum[piece].mean()
    print(f"{name}: forearm {f:.1f}, piece {q:.1f}, piece over forearm {q / f:.3f}; piece's upper third {lum[piece & box(0,420,1360,535)].mean():.1f}, lower third {lum[piece & box(0,650,1360,765)].mean():.1f}")
