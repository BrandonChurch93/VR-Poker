#!/usr/bin/env python3
"""rimline.py <pose.json> <row log> <tier> <tick>: B3880 (1), a trial of "the lips' line" before it goes into the row. The line = the edges of the mouth's piece whose two
ends lie, at rest, on points of the skin (the sewn rim), carried to px by the pose. For each joined piece of the row's dots: its px count, whether it holds a teeth colour
(within 48 a channel of 255,0,0 or 0,255,0) and how far its px lie from the line (least and most). Judges nothing."""
import sys, json, base64, re, numpy as np
J = json.load(open(sys.argv[1])); tier, tick = sys.argv[3], sys.argv[4]
s = [s for s in J['pose'] if s['name'] == 'head'][0]; dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
I = dec(s['index'], np.uint32).reshape(-1, 3); part = dec(s['part'], np.float32).round().astype(int); P = dec(s['world'], np.float32).reshape(-1, 3).astype(float); R = dec(s['rest'], np.float32).reshape(-1, 3)
skin = {R[i].tobytes() for i in np.where(part == 0)[0]}; rim = np.array([part[i] != 0 and R[i].tobytes() in skin for i in range(len(part))])
E = set()
for t in I[(part[I] != 0).all(1)]:
    for a, b in ((0, 1), (1, 2), (2, 0)):
        if rim[t[a]] and rim[t[b]]: E.add((min(t[a], t[b]), max(t[a], t[b])))
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def proj(P): d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
segs = [proj(P[[a, b]]) for a, b in E]; X = np.concatenate(segs)
print(f"rim points {int(rim.sum())}, parts {np.unique(part[rim]).tolist()}, rim edges {len(E)}, in px x {X[:,0].min():.1f} to {X[:,0].max():.1f}, y {X[:,1].min():.1f} to {X[:,1].max():.1f}")
def dist(p):
    q = np.array(p, float) + 0.5; best = 1e9
    for A, B in segs:
        d = B - A; L = d @ d; k = 0 if L == 0 else min(1, max(0, (q - A) @ d / L)); best = min(best, np.linalg.norm(A + d * k - q))
    return best
L = [l for l in open(sys.argv[2]) if l.startswith(f'[fardots] {tier}') and f'tick {tick}, line' in l][0]
D = {(int(a), int(b)): (int(c), int(e), int(g)) for a, b, c, e, g in re.findall(r'(\d+),(\d+) \((\d+),(\d+),(\d+) against', L)}
seen = set()
for p in sorted(D):
    if p in seen: continue
    st = [p]; seen.add(p); comp = []
    while st:
        x, y = st.pop(); comp.append((x, y))
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if q in D and q not in seen: seen.add(q); st.append(q)
    teeth = any(max(abs(c[0] - 255), c[1], c[2]) <= 48 or max(c[0], abs(c[1] - 255), c[2]) <= 48 for c in (D[q] for q in comp)); ds = [dist(q) for q in comp]
    print(f"piece of {len(comp)} px at x {min(q[0] for q in comp)} to {max(q[0] for q in comp)}, y {min(q[1] for q in comp)} to {max(q[1] for q in comp)}: teeth colour {teeth}; from the line {min(ds):.2f} to {max(ds):.2f} px")
