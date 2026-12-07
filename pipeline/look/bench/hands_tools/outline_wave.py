import sys, numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
# python3 pipeline/look/bench/hands_tools/outline_wave.py "FILE|name|x0,y0,x1,y1[|poly]" ... : how far the sleeve's outline wanders from its own smooth run on the forearm. The cloth's outline is traced;
# of it, the part that lies inside the polygon and 12 px or more from the box's sides (the forearm's own edge, not the cut by the picture's edge or the polygon);
# each point's distance from the same outline smoothed over RUN px along it (default 60); given: the sd and the 95th percentile of that, px, and as shares of the sleeve's width.
RUN = float(sys.argv[sys.argv.index('--run') + 1]) if '--run' in sys.argv else 60.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    p = a.split('|'); f, name = p[0], p[1]; x0, y0, x1, y1 = [int(v) for v in p[2].split(',')]
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1]; r, g, b = im[..., 0], im[..., 1], im[..., 2]
    m0 = (b > r * 1.12) & (b > g) & (b > 25); m0 = ndi.binary_opening(m0, iterations=2); lab, n = ndi.label(m0)
    m0 = ndi.binary_fill_holes(lab == (1 + int(np.argmax(ndi.sum(m0, lab, range(1, n + 1))))))
    cs, _ = cv2.findContours(m0.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=len)[:, 0, :].astype(float)
    # arc length, smooth along the closed outline
    seg = np.linalg.norm(np.diff(np.vstack([c, c[:1]]), axis=0), axis=1); step = seg.mean(); sg = RUN / step / 2.355
    sm = np.stack([ndi.gaussian_filter1d(c[:, i], sg, mode='wrap') for i in range(2)], 1)
    tan = np.stack([ndi.gaussian_filter1d(sm[:, i], 2, order=1, mode='wrap') for i in range(2)], 1); tan /= np.maximum(np.linalg.norm(tan, axis=1, keepdims=True), 1e-9)
    off = (c - sm) @ np.array([[0, 1], [-1, 0]]) ; d = (off * tan).sum(1) if False else ((c - sm)[:, 0] * -tan[:, 1] + (c - sm)[:, 1] * tan[:, 0])
    H, W = m0.shape; keep = (c[:, 0] > 12) & (c[:, 0] < W - 13) & (c[:, 1] > 12) & (c[:, 1] < H - 13)
    if len(p) > 3:
        poly = Image.new('L', (W, H), 0); ImageDraw.Draw(poly).polygon([(float(q.split(',')[0]) - x0, float(q.split(',')[1]) - y0) for q in p[3].split(';')], fill=255)
        pin = ndi.binary_erosion(np.asarray(poly) > 0, iterations=14); keep &= pin[np.clip(sm[:, 1].round().astype(int), 0, H - 1), np.clip(sm[:, 0].round().astype(int), 0, W - 1)] | pin[c[:, 1].astype(int), c[:, 0].astype(int)]
    # a corner of the outline is not a wave: leave out where the smooth run turns fast
    turn = np.abs(ndi.gaussian_filter1d(np.unwrap(np.arctan2(tan[:, 1], tan[:, 0])), 3, order=1, mode='nearest')) * (RUN / step)
    keep &= turn < 0.6
    v = d[keep]; print('%-8s outline px read %d: wave sd %.2f px, 95th of |.| %.2f px' % (name, keep.sum(), v.std() if keep.sum() else 0, np.percentile(np.abs(v), 95) if keep.sum() else 0))
