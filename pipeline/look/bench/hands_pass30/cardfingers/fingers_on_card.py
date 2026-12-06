# Where the holding hand's fingertips lie on the house card, in the card's own units, read from a picture's pixels.
# usage: fingers_on_card.py <read.jpg> <eyes.jpg> <out.json>
import json, sys, math
import numpy as np
from PIL import Image
from scipy.optimize import least_squares
W_M, H_M, T_M = 0.19, 0.125, 0.0016
def qrot(q, v):
    x, y, z, w = q; u = np.array([x, y, z]); v = np.array(v, float)
    return v + 2 * np.cross(u, np.cross(u, v) + w * v)
def card_point(p, q, u, v): return np.array(p) + qrot(q, [(u - 0.5) * W_M, T_M * 0.5, (0.5 - v) * H_M])
def lookat(place, aim):
    f = np.array(aim, float) - np.array(place, float); f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    return np.stack([r, u, -f])  # rows: camera axes in the room
def rodrigues(w):
    th = np.linalg.norm(w)
    if th < 1e-12: return np.eye(3)
    k = w / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * K @ K
def project(R, place, fov, size, P):
    c = R @ (np.array(P) - np.array(place)); f = (size[1] / 2) / math.tan(math.radians(fov) / 2)
    return np.array([size[0] / 2 + f * c[0] / -c[2], size[1] / 2 - f * c[1] / -c[2]])
def uv_of_pixels(R, place, fov, size, p, q, xs, ys):
    f = (size[1] / 2) / math.tan(math.radians(fov) / 2)
    d = np.stack([(xs + 0.5 - size[0] / 2) / f, -(ys + 0.5 - size[1] / 2) / f, -np.ones_like(xs, float)], 1) @ R  # room rays
    n = qrot(q, [0, 1, 0]); o = np.array(p) + n * T_M * 0.5
    t = ((o - np.array(place)) @ n) / (d @ n)
    hit = np.array(place) + d * t[:, None]
    qc = [-q[0], -q[1], -q[2], q[3]]
    loc = np.array([qrot(qc, h - np.array(p)) for h in hit])
    return loc[:, 0] / W_M + 0.5, 0.5 - loc[:, 2] / H_M
def skin(a): return (a[..., 0] > 170) & (a[..., 1] > 100) & (a[..., 0] - a[..., 2] > 50) & (a[..., 0] - a[..., 1] > 30)
def cardish(a): return (a[..., 0] > 78) & (a[..., 0] < 165) & (a[..., 1] > 26) & (a[..., 1] < 115) & (a[..., 2] < 80) & (a[..., 0] - a[..., 2] > 45) & (a[..., 0] - a[..., 1] > 25)
def measure(path, R, place, fov, p, q):
    from scipy import ndimage
    a = np.asarray(Image.open(path).convert('RGB')).astype(int); size = (a.shape[1], a.shape[0])
    ys, xs = np.nonzero(skin(a)); u, v = uv_of_pixels(R, place, fov, size, p, q, xs, ys)
    on = (u >= 0) & (u <= 1) & (v >= 0) & (v <= 0.5)  # the lower half of the face: the holding hand (the pointing one is on the tabs)
    u, v, xs, ys = u[on], v[on], xs[on], ys[on]
    m = np.zeros(a.shape[:2], bool); m[ys, xs] = True
    lab, n = ndimage.label(m); keep = np.zeros(len(xs), bool)
    for i in range(1, n + 1):
        s_ = lab[ys, xs] == i
        if s_.sum() >= 40 and v[s_].min() < 0.03: keep |= s_   # a finger of the holding hand comes up over the lower edge
    if not keep.any(): return None
    u, v = u[keep], v[keep]
    out = {'picture': path.split('/')[-1], 'size': list(size), 'fov': fov, 'skin_pixels_on_the_lower_half_of_the_face': int(keep.sum()),
           'u_left_to_right': [round(float(u.min()), 3), round(float(u.max()), 3)], 'v_up_from_the_lower_edge_highest': round(float(v.max()), 3),
           'layout_x': [round(float(u.min()), 3), round(float(u.max()), 3)], 'layout_y_down_from_the_top_highest_point': round(float(1 - v.max()), 3),
           'mm_from_the_left_edge': [round(float(u.min()) * W_M * 1000, 1), round(float(u.max()) * W_M * 1000, 1)], 'mm_up_from_the_lower_edge': round(float(v.max()) * H_M * 1000, 1),
           'px_per_card_width': round(float(np.linalg.norm(project(R, place, fov, size, card_point(p, q, 1, 0.5)) - project(R, place, fov, size, card_point(p, q, 0, 0.5)))), 1)}
    # the top of the fingers by column of u, in steps of 0.02
    prof = {}
    for b in np.arange(math.floor(u.min() * 50) / 50, u.max(), 0.02):
        s = (u >= b) & (u < b + 0.02)
        if s.sum(): prof[f'{b:.2f}'] = round(float(1 - v[s].max()), 3)
    out['layout_y_of_the_fingers_top_by_layout_x'] = prof
    return out
def edge_points(a, p0, R0, place, fov):
    return None
if __name__ == '__main__':
    read, eyes, outp = sys.argv[1:4]
    rec = json.load(open(read + '.record.json')); w = rec['worldAtTheFrame']; p, q = w['houseCard']['p'], w['houseCard']['q']
    cam = rec['camera']; place = cam['place']; R = lookat(place, cam['aim'])
    res = {'card': {'p': p, 'q': q, 'width_m': W_M, 'height_m': H_M}, 'eyes_place': place, 'commit_of_the_pictures': rec['commit'],
           'hand': w['hands']['left'], 'units': 'layout_x and layout_y are HOUSE_CARD_LAYOUT\'s (src/shop/card.ts): 0..1 from the left and from the TOP; v = 1 - layout_y'}
    a = np.asarray(Image.open(read).convert('RGB')).astype(int)
    # check of the read lens: the card's left edge and lower edge as projected against the picture's own card pixels
    cm = cardish(a); chk = {}
    for name, (u_, v_) in {'left edge at v 0.5': (0, 0.5), 'left edge at v 0.3': (0, 0.3), 'lower edge at u 0.2': (0.2, 0), 'lower edge at u 0.4': (0.4, 0), 'upper edge at u 0.2': (0.2, 1)}.items():
        pr = project(R, place, cam['fov'], (a.shape[1], a.shape[0]), card_point(p, q, u_, v_)); x, y = int(round(pr[0])), int(round(pr[1]))
        if 'left' in name:
            row = cm[y, :]; xs_ = np.nonzero(row[x - 25:x + 25])[0]; found = x - 25 + int(xs_.min()) if len(xs_) else None; chk[name] = {'projected_px': round(float(pr[0]), 1), 'first_card_pixel': found}
        else:
            col = cm[:, x]; ys_ = np.nonzero(col[y - 25:y + 25])[0]
            found = (y - 25 + int(ys_.max() if 'lower' in name else ys_.min())) if len(ys_) else None; chk[name] = {'projected_px': round(float(pr[1]), 1), 'card_pixel_at_the_edge': found}
    res['read_lens_check'] = chk
    res['read'] = measure(read, R, place, cam['fov'], p, q)
    # the eyes lens: the same place, the seat's lens (70 degrees upright); the turn of the head is fitted to the card's edges in the picture
    b = np.asarray(Image.open(eyes).convert('RGB')).astype(int); size = (b.shape[1], b.shape[0]); cmb = cardish(b)
    R0 = lookat(place, p)
    def edges(Rc):
        e = []
        for v_ in (0.25, 0.35, 0.45, 0.55, 0.65, 0.75): e.append(('L', v_, project(Rc, place, 70, size, card_point(p, q, 0, v_))))
        for v_ in (0.3, 0.4, 0.5, 0.6): e.append(('R', v_, project(Rc, place, 70, size, card_point(p, q, 1, v_))))
        for u_ in (0.08, 0.16, 0.24, 0.32, 0.4): e.append(('B', u_, project(Rc, place, 70, size, card_point(p, q, u_, 0))))
        return e
    def found_edges(Rc):
        out = []; Wn = 14
        for kind, t, pr in edges(Rc):
            x, y = int(round(pr[0])), int(round(pr[1]))
            if kind == 'L':
                seg = cmb[y, x - Wn:x + Wn]; run = [i for i in range(len(seg) - 4) if seg[i:i + 4].all() and not seg[max(0, i - 3):i].any()]
                out.append((x - Wn + run[0], None) if run else None)
            elif kind == 'R':
                seg = cmb[y, x - Wn:x + Wn]; run = [i for i in range(4, len(seg)) if seg[i - 4:i].all() and not seg[i:i + 3].any()]
                out.append((x - Wn + run[-1], None) if run else None)
            else:
                seg = cmb[y - Wn:y + Wn, x]; run = [i for i in range(4, len(seg)) if seg[i - 4:i].all() and not seg[i:i + 3].any()]
                out.append((None, y - Wn + run[-1]) if run else None)
        return out
    Rc = R0
    for it in range(6):
        fe = found_edges(Rc); ed = edges(Rc)
        def resid(wv):
            Rn = rodrigues(wv) @ Rc; r = []
            for (kind, t, _), f in zip(edges(Rn), fe):
                if f is None: continue
                pr = _
                r.append(pr[0] - f[0] if kind in ('L', 'R') else pr[1] - f[1])
            return r
        sol = least_squares(resid, [0, 0, 0]); Rc = rodrigues(sol.x) @ Rc
    rr = np.array(resid([0, 0, 0]))
    res['eyes_lens_fit'] = {'what': 'the place of the eyes held at the read lens\'s place, the lens 70 degrees upright, the turn of the head fitted to points of the card\'s left, right and lower edges in the picture', 'edge_points_used': int(len(rr)), 'worst_px': round(float(np.abs(rr).max()), 2), 'rms_px': round(float(np.sqrt((rr ** 2).mean())), 2)}
    res['eyes'] = measure(eyes, Rc, place, 70, p, q)
    json.dump(res, open(outp, 'w'), indent=1)
    for k in ('read_lens_check', 'read', 'eyes_lens_fit', 'eyes'): print(k, json.dumps(res[k]))
