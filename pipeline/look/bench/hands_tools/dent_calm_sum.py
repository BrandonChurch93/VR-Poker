# A SUM, not a build (the lead's B5894 (3b)): where the standing sleeve's ribs turn little, and what a dent does there.
#
# The sleeve is laid by rings_sum.py's sums (the standing files' own points to 0.00002 mm, the quads cut as the files
# cut them). A place is a point of the cloth by ring and strip, as the fold row takes its places. A place is calm when
# every edge the ribs' row reads at it (an edge that ends at it) turns the rib by CALM degrees or less with no dent; a
# place none of whose edges the ribs' row reads (film: the rings that gather in under the hem, v under 0.29) is counted
# apart. Calm places are joined to their eight neighbours, as the fold row joins a dent's; a piece's length is the
# longest reach between two of its points. The window is the fold row's: the half of the sleeve turned to the eyes
# (u 0.25 to 0.75), rings within 90 mm of the hem.
#
#   python3 calm_sum.py [CALM]
import sys
import numpy as np
sys.path.insert(0, '/tmp/wp/dent')
import rings_sum as RS
from forms import FILES, FORMS

CALM = float(sys.argv[1]) if len(sys.argv) > 1 else 20.0

def edge_turns(p, keyp, uv, tris, v_least):
    v = uv[tris][:, :, 1]; tris = tris[(v > v_least).all(axis=1) & (v < 1.0).all(axis=1)]
    e1, e2 = p[tris[:, 1]] - p[tris[:, 0]], p[tris[:, 2]] - p[tris[:, 0]]
    d1, d2 = uv[tris[:, 1]] - uv[tris[:, 0]], uv[tris[:, 2]] - uv[tris[:, 0]]
    det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; ok = np.abs(det) > 1e-12; safe = np.where(ok, det, 1.0)[:, None]
    rib = ((e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / safe) * 134.0 - ((-e1 * d2[:, 0:1] + e2 * d1[:, 0:1]) / safe) * 120.0
    rib /= np.maximum(np.linalg.norm(rib, axis=1), 1e-20)[:, None]
    edges = {}; keys = [tuple(np.round(q * 1e5).astype(int)) for q in keyp]
    for f, tri in enumerate(tris):
        for i in range(3): edges.setdefault(tuple(sorted((keys[tri[i]], keys[tri[(i + 1) % 3]]))), []).append(f)
    return {e: float(np.degrees(np.arccos(np.clip(abs(rib[fs[0]] @ rib[fs[1]]), -1, 1)))) for e, fs in edges.items() if len(fs) == 2 and ok[fs[0]] and ok[fs[1]]}, keys

for f in FILES:
    side, tier = f.split('-')[0], f.split('.')[1]; S = RS.S_OF[tier]
    P0, V, uf, last = RS.lay(side, tier, 1, FORMS['tip'], 0.0); p0, uv, tris = RS.mesh(P0, V, uf, last, 0)
    base, keys = edge_turns(p0, p0, uv, tris, RS.V_LEAST[tier])
    tab, _ = RS.ring_table(tier, 1)
    win_rings = [i for i, t in enumerate(tab) if i >= 1 and t[0] - 0.0508 <= 0.09]
    grid = {}                                   # position key -> (ring, strip)
    for i in range(P0.shape[0]):
        for s in range(S): grid[tuple(np.round(P0[i, s] * 1e5).astype(int))] = (i, s)
    worst = {}                                  # (ring, strip) -> the greatest turn of the edges that end at it
    for (ka, kb), t in base.items():
        for k in (ka, kb):
            g = grid[k]; worst[g] = max(worst.get(g, 0.0), t)
    strips = [s for s in range(S) if 0.25 <= s / float(S) <= 0.75]
    calm = np.zeros((P0.shape[0], S), bool); unread = 0; n_win = 0
    for i in win_rings:
        for s in strips:
            n_win += 1
            if (i, s) not in worst: unread += 1; calm[i, s] = True
            elif worst[(i, s)] <= CALM: calm[i, s] = True
    lab = -np.ones(calm.shape, int); pieces = []
    for i in win_rings:
        for s in strips:
            if calm[i, s] and lab[i, s] < 0:
                st = [(i, s)]; lab[i, s] = len(pieces); pts = []
                while st:
                    a, b = st.pop(); pts.append(P0[a, b])
                    for da in (-1, 0, 1):
                        for db in (-1, 0, 1):
                            a2, b2 = a + da, b + db
                            if a2 in win_rings and b2 in strips and calm[a2, b2] and lab[a2, b2] < 0: lab[a2, b2] = len(pieces); st.append((a2, b2))
                pts = np.array(pts); pieces.append((len(pts), float(np.max(np.linalg.norm(pts[:, None] - pts[None], axis=2)))))
    long = sorted([round(L * 1000) for n, L in pieces if L >= 0.03], reverse=True)
    read_calm = int(calm[win_rings][:, strips].sum()) - unread
    print('%s: window %d rings by %d strips = %d places; read by no edge of the ribs row %d; calm at %.0f degrees among the read %d of %d; pieces of 30 mm or longer %d %s; shorter %d' % (f, len(win_rings), len(strips), n_win, unread, CALM, read_calm, n_win - unread, len(long), long, len(pieces) - len(long)))
    # what a dent does on calm edges: the edges of the whole read sleeve that stand at CALM or under with no dent
    for name, dep in (('tip', 4.32), ('cosine_round7', 4.80), ('round6', 5.04), ('round8', 3.84), ('ease_film_ring', 6.00)):
        P1, _, _, _ = RS.lay(side, tier, 1, FORMS[name], dep / 1000); p1, _, _ = RS.mesh(P1, V, uf, last, 0)
        with_d, _ = edge_turns(p1, p0, uv, tris, RS.V_LEAST[tier])
        ce = [e for e, t in base.items() if t <= CALM]; over = [e for e in ce if with_d[e] > 34.0]; rise = max(with_d[e] - base[e] for e in ce)
        print('    %s at %.2f mm: edges at %.0f or under with no dent %d of %d; of them over 34 with the dent %d; the greatest rise %.1f degrees' % (name, dep, CALM, len(ce), len(base), len(over), rise))
