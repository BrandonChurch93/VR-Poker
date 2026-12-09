#!/usr/bin/env python3
"""shellthrough.py <fitted head.glb> <recipe.json> <part> <shell> [faces...]: a print (B4775 (1)): where one shell of a row of the piece stands in
sight in front of the skin, in the head's own frame, for whole faces of the recipe (default laugh, laughGame, laughNow). Each triangle of the shell is
laid with a grid of sample places; a place is IN SIGHT FROM THE FRONT when rays from it toward the front (0, 0, 1) and toward 4 degrees up and 4 degrees
down of it all cross no triangle of the skin and the hollow (parts 0 and 5). The places in sight are joined into pieces (neighbours within 1.5 grid
steps of the longest edge); the piece that holds the shell's lowest place is the tooth seen in the opening; every other piece is a place where the shell stands in sight
apart from it. For each such piece: its count, its box (mm), how far its places stand from the nearest skin triangle (mm), and the shell's points whose
triangles hold it. The rays are the head's front, not the seat's eye: what the seat sees is the stills', not this print's. No file is written."""
import sys, json, struct, numpy as np
sys.path.insert(0, '/tmp/vtool/pipeline/mouth')
from flesh import odd_along, tri_dist  # noqa: E402
from scipy.spatial import cKDTree
src, recipe, part_n, shell_n = sys.argv[1], json.load(open(sys.argv[2])), int(sys.argv[3]), int(sys.argv[4]); SCAN = '--scan' in sys.argv; faces = [a for a in sys.argv[5:] if a != '--scan'] or ['laugh', 'laughGame', 'laughNow']
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; names = mesh['extras']['targetNames']
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; WD = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def raw_view(bvi, off, dt, n, w): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, dt, n * w, b0 + bv.get('byteOffset', 0) + off).reshape(-1, w)
def acc(i):
    a = g['accessors'][i]; w = WD[a['type']]
    out = np.array(raw_view(a['bufferView'], a.get('byteOffset', 0), DT[a['componentType']], a['count'], w), float) if 'bufferView' in a else np.zeros((a['count'], w))
    if 'sparse' in a:
        s = a['sparse']; idx = raw_view(s['indices']['bufferView'], s['indices'].get('byteOffset', 0), DT[s['indices']['componentType']], s['count'], 1).ravel()
        out[idx] = raw_view(s['values']['bufferView'], s['values'].get('byteOffset', 0), DT[a['componentType']], s['count'], w)
    return out
P0 = acc(pr['attributes']['POSITION']); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); F = acc(pr['indices']).ravel().astype(int).reshape(-1, 3)
rows = np.nonzero(part == part_n)[0]; par = {int(i): int(i) for i in rows}
def f(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
tf = F[(part[F] == part_n).all(1)]
for a, b, c in tf: ra = f(int(a)); par[f(int(b))] = ra; par[f(int(c))] = ra
comp = {}
for i in rows: comp.setdefault(f(int(i)), []).append(int(i))
shell = sorted(comp.values(), key=lambda v: P0[v, 0].mean())[shell_n]; st = tf[np.isin(tf[:, 0], shell)]; soft = F[np.isin(part[F[:, 0]], (0, 5))]
print(f"{src}: part {part_n}, shell {shell_n}: {len(shell)} points (rows {min(shell)} to {max(shell)}), {len(st)} triangles; skin and hollow triangles {len(soft)}")
N = 24; bary = np.array([(i / N, j / N, 1 - i / N - j / N) for i in range(N + 1) for j in range(N + 1 - i)])
for face in faces:
    P = P0.copy()
    for k, w in recipe['faces'][face].items():
        if k in names: P += w * acc(pr['targets'][names.index(k)]['POSITION'])
    S = (bary[None, :, :, None] * P[st][:, None, :, :]).sum(2).reshape(-1, 3); tri_of = np.repeat(np.arange(len(st)), len(bary))
    step = max(max(np.linalg.norm(P[t[i]] - P[t[(i + 1) % 3]]) for i in range(3)) for t in st) / N
    print(f"  face {face}: {len(S)} sample places, grid step at most {step * 1000:.2f} mm")
    # own count: number of soft triangles crossed toward the front
    def count_along(pts, d):
        d = np.asarray(d, float); d /= np.linalg.norm(d); a = np.array([1.0, 0, 0]); u = np.cross(d, a); u /= np.linalg.norm(u); v = np.cross(d, u)
        T = P[soft]; tu, tv, tw = T @ u, T @ v, T @ d; pu, pv, pw = pts @ u, pts @ v, pts @ d
        near = (tu.max(1) >= pu.min()) & (tu.min(1) <= pu.max()) & (tv.max(1) >= pv.min()) & (tv.min(1) <= pv.max()) & (tw.max(1) >= pw.min()); tu, tv, tw = tu[near], tv[near], tw[near]
        ax, ay, bx, by, cx, cy = tu[:, 0], tv[:, 0], tu[:, 1], tv[:, 1], tu[:, 2], tv[:, 2]; area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); ok = np.abs(area) > 1e-18; out = np.zeros(len(pts), int)
        for s in range(0, len(pts), 256):
            px, py, pz = pu[s:s + 256, None], pv[s:s + 256, None], pw[s:s + 256, None]
            with np.errstate(divide='ignore', invalid='ignore'):
                w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area; w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area; w2 = 1 - w0 - w1
                z = w0 * tw[:, 0] + w1 * tw[:, 1] + w2 * tw[:, 2]
            out[s:s + 256] = (ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z > pz + 1e-7)).sum(1)
        return out
    c0, c1, c2 = (count_along(S, d) for d in ((0, 0, 1), (0, 0.07, 1), (0, -0.07, 1))); seen = (c0 == 0) & (c1 == 0) & (c2 == 0)
    print(f"    crossings toward the front (0, 0, 1): none {int((c0 == 0).sum())}, one {int((c0 == 1).sum())}, two {int((c0 == 2).sum())}, more {int((c0 > 2).sum())}; in sight by all three rays: {int(seen.sum())}")
    for lab, mk in (('one crossing (in the flesh)', c0 == 1), ('three crossings', c0 == 3), ('four or more', c0 >= 4)):
        if mk.any():
            q = S[mk]; cen_ = P[soft].mean(1); _, near_ = cKDTree(cen_).query(q, k=24); dd = np.full(len(q), np.inf)
            for j in range(near_.shape[1]): t = soft[near_[:, j]]; dd = np.minimum(dd, tri_dist(q, P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]))
            print(f"    {lab}: {int(mk.sum())} places; x {q[:, 0].min() * 1000:.2f} to {q[:, 0].max() * 1000:.2f}, y {q[:, 1].min() * 1000:.2f} to {q[:, 1].max() * 1000:.2f}, z {q[:, 2].min() * 1000:.2f} to {q[:, 2].max() * 1000:.2f} mm; from the nearest skin or hollow triangle {dd.min() * 1000:.2f} to {dd.max() * 1000:.2f} mm; on triangles of points {sorted(set(st[tri_of[mk]].reshape(-1).tolist()))}")
    if SCAN:
        # the same for single rays toward eyes that stand to the side of and over or under the head's front: where is any place in sight apart from the tooth?
        found = []
        for yaw in range(-40, 41, 5):
            for pit in range(-30, 31, 5):
                yr, pr_ = np.radians(yaw), np.radians(pit); d = (np.sin(yr) * np.cos(pr_), np.sin(pr_), np.cos(yr) * np.cos(pr_)); sn = count_along(S, d) == 0; ii = np.nonzero(sn)[0]
                if not len(ii): continue
                tr = cKDTree(S[ii]); prs = tr.query_pairs(step * 1.5, output_type='ndarray'); pq = np.arange(len(ii))
                def fq(x):
                    while pq[x] != x: pq[x] = pq[pq[x]]; x = pq[x]
                    return x
                for a_, b_ in prs: pq[fq(b_)] = fq(a_)
                rt = np.array([fq(i) for i in range(len(ii))]); lw = rt[np.argmin(S[ii, 1])]
                for r in set(rt.tolist()) - {lw}:
                    q = S[ii[rt == r]]; found.append((yaw, pit, len(q), q[:, 0].min() * 1000, q[:, 0].max() * 1000, q[:, 1].min() * 1000, q[:, 1].max() * 1000))
        print(f"    scan of single rays, the eye from 40 degrees to one side to 40 to the other and from 30 under to 30 over, by 5 degrees (221 eyes): eyes with a piece in sight apart from the tooth: {len(set((f[0], f[1]) for f in found))}")
        for f_ in found: print(f"      eye {f_[0]} degrees to the side (+x), {f_[1]} up: {f_[2]} places, x {f_[3]:.2f} to {f_[4]:.2f}, y {f_[5]:.2f} to {f_[6]:.2f} mm")
    idx = np.nonzero(seen)[0]
    if not len(idx): continue
    tree = cKDTree(S[idx]); pairs = tree.query_pairs(step * 1.5, output_type='ndarray'); pp = np.arange(len(idx))
    def ff(x):
        while pp[x] != x: pp[x] = pp[pp[x]]; x = pp[x]
        return x
    for a, b in pairs: ra, rb = ff(a), ff(b); pp[rb] = ra
    root = np.array([ff(i) for i in range(len(idx))]); low = root[np.argmin(S[idx, 1])]
    cen = P[soft].mean(1); kt = cKDTree(cen)
    for r in sorted(set(root.tolist()), key=lambda r: -int((root == r).sum())):
        m = idx[root == r]; q = S[m]; _, near = kt.query(q, k=24); dist = np.full(len(q), np.inf)
        for j in range(near.shape[1]): t = soft[near[:, j]]; dist = np.minimum(dist, tri_dist(q, P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]))
        pts_rows = sorted(set(st[tri_of[m]].reshape(-1).tolist()))
        print(f"    {'the piece with the lowest place' if r == low else 'a piece APART'}: {len(m)} places; x {q[:, 0].min() * 1000:.2f} to {q[:, 0].max() * 1000:.2f}, y {q[:, 1].min() * 1000:.2f} to {q[:, 1].max() * 1000:.2f}, z {q[:, 2].min() * 1000:.2f} to {q[:, 2].max() * 1000:.2f} mm; from the nearest skin or hollow triangle {dist.min() * 1000:.2f} to {dist.max() * 1000:.2f} mm; on triangles of points {pts_rows}")
