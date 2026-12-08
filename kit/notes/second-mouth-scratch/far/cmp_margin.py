#!/usr/bin/env python3
"""cmp_margin.py <dir with t<tick>/<a>/…png and t<tick>/<b>/…png> <a> <b> <pose dir pattern with {t}> <tier> [ticks]: B3880 (4): "the px outside a margin of 3 px round the
lips differ by 0 against c2". Two far-frame stills of the same tick (drawn in one run of far_frame_j.mjs, samples as the tier ships them, captions=0) are compared px by px
(any channel, any amount). The lips: the line of the mouth's piece whose two ends lie at rest on skin points (the sewn rim of the head <a>, the dots' row's own line),
carried to px by the page's pose of <a>, the space it closes filled. The margin: 3 px round that. Printed per tick: the px that differ in all; inside the lips; in the
margin; outside it, with each one's place, both colours and its distance from the line. Judges no look."""
import sys, json, base64, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
d, a, b, pat, tier = sys.argv[1:6]; ticks = [int(v) for v in (sys.argv[6].split(',') if len(sys.argv) > 6 else '40,71,100,125'.split(','))]; SK = sys.argv[7] if len(sys.argv) > 7 else None
dec = lambda s, ty: np.frombuffer(base64.b64decode(s), ty)
for t in ticks:
    A = np.asarray(Image.open(f'{d}/t{t}/{a}/donnie_{tier}_cam13.3.png').convert('RGB')).astype(int); B = np.asarray(Image.open(f'{d}/t{t}/{b}/donnie_{tier}_cam13.3.png').convert('RGB')).astype(int)
    J = json.load(open(pat.format(t=t))); s = [s for s in J['pose'] if s['name'] == 'head'][0]
    I = dec(s['index'], np.uint32).reshape(-1, 3); part = dec(s['part'], np.float32).round().astype(int); P = dec(s['world'], np.float32).reshape(-1, 3).astype(float); R = dec(s['rest'], np.float32).reshape(-1, 3)
    skin = {R[i].tobytes() for i in np.where(part == 0)[0]}; rim = np.array([part[i] != 0 and R[i].tobytes() in skin for i in range(len(part))]); E = set()
    for tr in I[(part[I] != 0).all(1)]:
        for i, j in ((0, 1), (1, 2), (2, 0)):
            if rim[tr[i]] and rim[tr[j]]: E.add((min(tr[i], tr[j]), max(tr[i], tr[j])))
    eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
    f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); tn = np.tan(np.radians(fov) / 2)
    def proj(X): dd = X - eye; z = dd @ f; return np.stack([W / 2 + (dd @ r) / z / tn * (H / 2), H / 2 - (dd @ u) / z / tn * (H / 2)], 1)
    segs = [proj(P[[i, j]]) for i, j in E]
    im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im)
    for S in segs: dr.line([tuple(S[0] - .5), tuple(S[1] - .5)], fill=255, width=1)
    line = np.asarray(im) > 0; lips = ndimage.binary_fill_holes(line)
    yy, xx = np.mgrid[0:H, 0:W]; dist = np.full((H, W), 1e9)
    x0, x1 = int(min(S[:, 0].min() for S in segs)) - 8, int(max(S[:, 0].max() for S in segs)) + 8; y0, y1 = int(min(S[:, 1].min() for S in segs)) - 8, int(max(S[:, 1].max() for S in segs)) + 8
    Q = np.stack([xx[y0:y1, x0:x1] + .5, yy[y0:y1, x0:x1] + .5], -1)
    for S0, S1 in segs:
        v = S1 - S0; L = v @ v; k = np.clip(((Q - S0) @ v) / (L if L else 1), 0, 1); dd = np.linalg.norm(S0 + k[..., None] * v - Q, axis=-1); dist[y0:y1, x0:x1] = np.minimum(dist[y0:y1, x0:x1], dd)
    margin = (dist <= 3) | ndimage.binary_dilation(lips, iterations=3)
    if SK:   # the second reading: the opening as the skin alone leaves it (skinalone.mjs: the px of the two clears' stills that differ, the pieces that meet the line's box), and the line itself, each with 3 px round it
        M = np.asarray(Image.open(f'{SK}/t{t}.magenta.png').convert('RGB')).astype(int); G = np.asarray(Image.open(f'{SK}/t{t}.green.png').convert('RGB')).astype(int)
        cl = np.abs(M - G).max(2) > 8; lab, n = ndimage.label(cl); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))); keep = [k for k in np.unique(lab[y0:y1, x0:x1]) if k and k not in edge]
        opening = np.isin(lab, keep); m2 = (dist <= 3) | ndimage.binary_dilation(opening, iterations=3); o2 = (A != B).any(2) & ~m2; ys2, xs2 = np.nonzero(o2)
        print(f"tick {t}, the second reading: the opening the skin alone leaves {int(opening.sum())} px; px that differ outside 3 px round it and round the line: {int(o2.sum())}" + ("" if not o2.sum() else f", box x {xs2.min()} to {xs2.max()}, y {ys2.min()} to {ys2.max()}; skin covers the px whole at {int((o2 & ~cl).sum())} of them"))
        for x, y in sorted(zip(xs2.tolist(), ys2.tolist()), key=lambda p: (p[1], p[0]))[:60]:
            print(f"    {x},{y}: {a} {A[y, x].tolist()} {b} {B[y, x].tolist()}, {dist[y, x]:.1f} px from the line, {'skin whole' if not cl[y, x] else 'the clear by a sample'}")
    diff = (A != B).any(2); out = diff & ~margin; ys, xs = np.nonzero(out)
    print(f"tick {t}: lips' line {len(E)} edges, x {x0 + 8} to {x1 - 8}, y {y0 + 8} to {y1 - 8}; the space it closes {int(lips.sum())} px. px that differ between {a} and {b}: {int(diff.sum())}; inside the lips {int((diff & lips).sum())}; in the margin of 3 px round them {int((diff & margin & ~lips).sum())}; OUTSIDE the margin {int(out.sum())}")
    for x, y in sorted(zip(xs.tolist(), ys.tolist()), key=lambda p: (p[1], p[0]))[:40]:
        print(f"    {x},{y}: {a} {A[y, x].tolist()} {b} {B[y, x].tolist()}" + (f", {dist[y, x]:.1f} px from the line" if dist[y, x] < 1e8 else ", more than 8 px from the line's box"))
    if out.sum() > 40: print(f"    and {int(out.sum()) - 40} more; box x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}")
