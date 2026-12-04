"""Cut one man out of a plain-backdrop sheet crop.

Method (written down for the record):
  1. rembg (model isnet-general-use, onnxruntime CPU) gives a coarse mask.
     The crop is run whole and, when it is taller than wide, also as
     overlapping square tiles at native size; the tile masks replace the
     whole-crop mask where they exist (they keep fingers and shoe edges).
  1b. any pixel that is plainly tinted (RGB max-min over 16) is added: the backdrop is neutral.
  2. a guided filter (guide = the picture's own luma, radius R px, eps E)
     pulls the coarse mask onto the picture's edges, so the edge is soft
     over about 2 px and follows the outline.
  3. the backdrop grey is taken out of the half-covered edge pixels
     (F = (I - (1-a)B)/a, B = median of the fully clear pixels nearby).
No pixel is enlarged here.
"""
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session

_session = None
def session():
    global _session
    if _session is None:
        _session = new_session("isnet-general-use")
    return _session

def _mask(rgb):
    return np.asarray(remove(Image.fromarray(rgb), session=session(), only_mask=True,
                             post_process_mask=False)).astype(np.float32) / 255.0

def coarse_mask(rgb, tiles=True):
    h, w = rgb.shape[:2]
    m = _mask(rgb)
    if tiles and h > 1.3 * w:
        n = int(np.ceil((h - w) / (w * 0.5))) + 1
        acc = np.zeros((h, w), np.float32); wt = np.zeros((h, w), np.float32)
        for i in range(n):
            y0 = int(round(i * (h - w) / max(1, n - 1)))
            t = _mask(rgb[y0:y0 + w])
            # weight falls off toward the tile's top and bottom edge
            ramp = np.minimum(np.arange(w) + 1, w - np.arange(w)).astype(np.float32)
            ramp = np.clip(ramp / (0.15 * w), 0, 1)[:, None]
            acc[y0:y0 + w] += t * ramp; wt[y0:y0 + w] += ramp
        tm = acc / np.maximum(wt, 1e-6)
        # a tile may see a lone shoe or hand less surely than the whole view:
        # keep whatever either pass is sure of, drop what the whole view calls clear
        m = np.where(m > 0.5, np.maximum(m, tm), np.minimum(m, tm))
    # the backdrop is a neutral grey (max-min of its RGB is 2 to 4); a pixel that is plainly
    # tinted (max-min over 16 after a 1.5 px blur) is the man even where the matting model
    # let it go (a cream shirt collar or sleeve against the light backdrop)
    f = cv2.GaussianBlur(rgb, (0, 0), 1.5).astype(np.int16)
    tinted = (f.max(2) - f.min(2)) > 16
    coarse_mask.tint_added = int((tinted & (m < 0.5)).sum())
    m = np.where(tinted, 1.0, m).astype(np.float32)
    return m

def flood_key(rgb, g_thr=2.0, close=7):
    """Backdrop = what can be reached from the picture's border without crossing an edge
    (max colour gradient over g_thr after a 1.2 px blur, gaps under `close` px shut).
    Returns True where the pixel is NOT reached: used only inside the rescue boxes named in
    inputs.config.json, where a white shoe or shirt is too close to the backdrop grey for
    the matting model."""
    f = cv2.GaussianBlur(rgb, (0, 0), 1.2).astype(np.float32)
    g = np.zeros(f.shape[:2], np.float32)
    for c in range(3):
        gx = cv2.Sobel(f[..., c], cv2.CV_32F, 1, 0, ksize=3) / 8; gy = cv2.Sobel(f[..., c], cv2.CV_32F, 0, 1, ksize=3) / 8
        g = np.maximum(g, np.hypot(gx, gy))
    edge = (g > g_thr).astype(np.uint8)
    edge = cv2.morphologyEx(edge, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close)))
    h, w = edge.shape
    pad = np.zeros((h + 2, w + 2), np.uint8); pad[1:-1, 1:-1] = edge
    cv2.floodFill(pad, None, (0, 0), 2)
    return pad[1:-1, 1:-1] != 2

def rescue(rgb, m, box):
    """Inside box (x0,y0,x1,y1 in crop pixels): add what the flood key or a plain
    brighter-than-backdrop test calls the man, shut small gaps, fill holes, shave whiskers."""
    x0, y0, x1, y1 = box
    sub = rgb[y0:y1, x0:x1]
    k = flood_key(sub)
    f = sub.astype(np.float32).mean(2)
    border = np.concatenate([f[:, :6].ravel(), f[:, -6:].ravel()])
    k |= cv2.GaussianBlur(f, (0, 0), 1.0) > np.median(border) + 9
    k |= m[y0:y1, x0:x1] > 0.5
    k = cv2.morphologyEx(k.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    pad = np.zeros((k.shape[0] + 2, k.shape[1] + 2), np.uint8); pad[1:-1, 1:-1] = k
    cv2.floodFill(pad, None, (0, 0), 2)
    k = (pad[1:-1, 1:-1] != 2).astype(np.uint8)
    k = cv2.morphologyEx(k, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    out = m.copy()
    out[y0:y1, x0:x1] = np.maximum(out[y0:y1, x0:x1], k.astype(np.float32))
    return out, int((k > 0).sum() - (m[y0:y1, x0:x1] > 0.5).sum())

def fill_enclosed(m, box):
    """Inside box: anything shut in by the man (not joined to the box edge through clear pixels) is his."""
    x0, y0, x1, y1 = box
    k = (m[y0:y1, x0:x1] > 0.9).astype(np.uint8)
    pad = np.zeros((k.shape[0] + 2, k.shape[1] + 2), np.uint8); pad[1:-1, 1:-1] = k
    for seed in [(0, 0)]:
        cv2.floodFill(pad, None, seed, 2)
    hole = pad[1:-1, 1:-1] == 0
    out = m.copy(); out[y0:y1, x0:x1][hole] = 1.0
    return out, int(hole.sum())

def guided(guide, src, r, eps):
    k = (2 * r + 1, 2 * r + 1)
    mI = cv2.boxFilter(guide, -1, k); mp = cv2.boxFilter(src, -1, k)
    cII = cv2.boxFilter(guide * guide, -1, k) - mI * mI
    cIp = cv2.boxFilter(guide * src, -1, k) - mI * mp
    a = cIp / (cII + eps); b = mp - a * mI
    return cv2.boxFilter(a, -1, k) * guide + cv2.boxFilter(b, -1, k)

def cutout(rgb, r=4, eps=2e-4, tiles=True, rescue_boxes=(), fill_boxes=()):
    m = coarse_mask(rgb, tiles)
    notes = {"tinted_px_added": coarse_mask.tint_added}
    for b in rescue_boxes:
        m, n = rescue(rgb, m, b); notes.setdefault("rescued_px", []).append(n)
    for b in fill_boxes:
        m, n = fill_enclosed(m, b); notes.setdefault("filled_px", []).append(n)
    cutout.notes = notes
    luma = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    a = guided(luma, m, r, eps)
    # sure inside / sure outside from the coarse mask stay as they are
    inside = cv2.erode((m > 0.9).astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)) > 0
    outside = cv2.dilate((m > 0.1).astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)) == 0
    a = np.clip((a - 0.08) / 0.84, 0, 1)
    a[inside] = 1.0; a[outside] = 0.0
    return a

def decontaminate(rgb, a):
    clear = a < 0.004
    B = np.median(rgb[clear], axis=0) if clear.sum() > 100 else np.array([215, 215, 215.0])
    f = rgb.astype(np.float32)
    aa = np.maximum(a, 0.25)[..., None]
    F = (f - (1 - aa) * B) / aa
    edge = ((a > 0.004) & (a < 0.996))[..., None]
    out = np.where(edge, F, f)
    return np.clip(out, 0, 255).astype(np.uint8), B

def square(rgba, margin=0.045, scale=1.0, long_edge=None):
    """Trim to the alpha box, optional Lanczos scale, centre on a square canvas."""
    a = rgba[..., 3]
    ys, xs = np.where(a > 8)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    cut = rgba[y0:y1, x0:x1]
    if scale != 1.0:
        im = Image.fromarray(cut).resize((int(round(cut.shape[1] * scale)), int(round(cut.shape[0] * scale))), Image.LANCZOS)
        cut = np.asarray(im)
    h, w = cut.shape[:2]
    side = int(round(max(h, w) * (1 + 2 * margin)))
    if long_edge: side = max(side, long_edge)
    side += side % 2
    canvas = np.zeros((side, side, 4), np.uint8)
    oy, ox = (side - h) // 2, (side - w) // 2
    canvas[oy:oy + h, ox:ox + w] = cut
    return canvas, dict(alpha_box_in_crop=[int(x0), int(y0), int(x1), int(y1)], scale=scale,
                        canvas=side, placed_at=[int(ox), int(oy)], content=[int(w), int(h)])
