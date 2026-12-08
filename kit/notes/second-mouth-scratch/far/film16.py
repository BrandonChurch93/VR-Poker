#!/usr/bin/env python3
"""film16.py <dir of film16.mjs> <pose json as piece_before_skin.py takes it (px = the row's dots)>: B3880 (5). For each of film's draws of one still (its samples), the
px of the box where the draw with the piece and the draw without it differ by more than 0.03 in a channel (linear light, before the samples are laid together): the piece
shows in that sample. Printed: how many draws; each sample's offsets; for the named px, grouped by what stands nearest at the px's middle in the posed head (the skin's
front, the piece, a teeth node, nothing), in how many of the samples the piece shows. Judges nothing."""
import sys, json, base64, numpy as np
d = sys.argv[1]; A = json.load(open(f'{d}/mask.samples.json')); B = json.load(open(f'{d}/nomask.samples.json')); J = json.load(open(sys.argv[2]))
x0, y0, x1, y1 = A['box']; bw, bh = x1 - x0 + 1, y1 - y0 + 1; n = len(A['samples']); assert n == len(B['samples']), (n, len(B['samples']))
def box(s): return np.frombuffer(base64.b64decode(s['box']), np.float32).reshape(bh, bw, 4)[::-1, :, :3]
shows = np.stack([np.abs(box(a) - box(b)).max(2) > 0.03 for a, b in zip(A['samples'], B['samples'])])
print(f"tick {A['tick']}, line {A['line']}: draws with a perspective camera in one still: {n} (the page's stats().samples {A['pageStatsSamples']}); gl errors {sum(1 for s in A['samples'] if s['glError'])}; gl.SAMPLES of the framebuffer each was drawn to: {sorted({s['glSamples'] for s in A['samples']})}; a framebuffer of the page's was bound: {sorted({s['boundAFramebuffer'] for s in A['samples']})}")
e8 = np.array([s['e8'] for s in A['samples']]); e9 = np.array([s['e9'] for s in A['samples']]); eye = np.array([s['eye'] for s in A['samples']])
print("each sample's place in the px (from the projection's elements 8 and 9 against their mean, in px): " + "; ".join(f"{-(a - e8.mean()) * A['W'] / 2:+.3f},{-(b - e9.mean()) * A['H'] / 2:+.3f}" for a, b in zip(e8, e9)))
print(f"the eye moves between samples by up to {1000 * np.abs(eye - eye.mean(0)).max():.2f} mm (the lens); head shapes not 0 in the first and the last sample: {A['samples'][0]['headShapes']} | {A['samples'][-1]['headShapes']}")
print(f"px of the box where the piece shows, by sample: {shows.reshape(n, -1).sum(1).tolist()}; in any sample {int(shows.any(0).sum())}; in all {int(shows.all(0).sum())}")
# what stands nearest at each named px's middle in the posed head
eyeP, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']; f = aim - eyeP; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); px = np.array(J['px'], int).reshape(-1, 2); near = {}
heads = [m for m in J['meshes'] if m.get('part')]; head = heads[0]; sign = None
for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int); dd = P - eyeP; z = dd @ f
    q = np.stack([W / 2 + (dd @ r) / z / t * (H / 2), H / 2 - (dd @ u) / z / t * (H / 2)], 1); a, b, c = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]
    area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    if m is head:
        part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1); kind = np.where(skin, 2, np.where((pt != 0).all(1), 0, -1))
        nr = skin & (np.abs(a - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[nr] > 0).sum() > (area[nr] < 0).sum() else -1
    else: kind = np.full(len(I), 1)
    ok = (area * sign > 1e-12) & (kind >= 0)
    for (x, y) in map(tuple, px):
        X, Y = x + .5, y + .5; w0 = ((b[:, 0] - X) * (c[:, 1] - Y) - (b[:, 1] - Y) * (c[:, 0] - X)) / np.where(ok, area, 1); w1 = ((c[:, 0] - X) * (a[:, 1] - Y) - (c[:, 1] - Y) * (a[:, 0] - X)) / np.where(ok, area, 1); w2 = 1 - w0 - w1
        for k in np.nonzero(ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]:
            zz = 1 / (w0[k] / z[I[k, 0]] + w1[k] / z[I[k, 1]] + w2[k] / z[I[k, 2]]); cur = near.get((x, y))
            if cur is None or zz < cur[0]: near[(x, y)] = (zz, ("the piece", "a teeth node", "the skin's front")[kind[k]])
groups = {}
for (x, y) in map(tuple, px):
    if not (x0 <= x <= x1 and y0 <= y <= y1): groups.setdefault("outside the box", []).append(-1); continue
    groups.setdefault(near.get((x, y), (0, "nothing"))[1], []).append(int(shows[:, y - y0, x - x0].sum()))
for g, v in groups.items(): print(f"{g} nearest at the px's middle: {len(v)} px; the piece shows in this many of the {n} samples, px by px: {sorted(v)}")
