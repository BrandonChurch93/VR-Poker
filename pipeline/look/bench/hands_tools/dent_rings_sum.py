# A SUM, not a build (the lead's B5894 (3a)): the sleeve's cloth laid again by build_hands.py's own sums with more
# rings where the dents lie, and the ribs' row read on it (rib_turn.py's sums, the test's v ranges).
#
# The sleeve's rings and strips are laid in the cuff's own frame as build_denim_cuff lays them (the oval, the left
# cuff's lift over the watch, the gathers, the wrinkles, the dent's form), then carried into the file's frame by a
# map fitted on the standing file's own sleeve points; the fit's worst miss is printed (CHECK). At 1 times the rings
# the sum is read against the tests' own rows. Nothing is written to the tree; no bar is called MET on this.
#
#   python3 rings_sum.py CHECK | python3 rings_sum.py FORM DEPTH_MM [FORM DEPTH_MM ...]
import math, sys
import numpy as np
sys.path.insert(0, '/tmp/wp/dent')
import forms as FM
from forms import FILES, FSF, CUFF_LEN, SPAN, FAR_SPAN, GATHER_IN, PLACKET_TURN, smooth01, FORMS, dent, read, SC

SEAM_CLOSE_U = 0.08
UNDER_RX, UNDER_RZ = 0.0456 - 0.0022, 0.0320 - 0.0022
S_OF = {'film': 56, 'rough': 28}; R_OF = {'film': (30, 16), 'rough': (14, 1)}

def ring_table(tier, mult):
    """(|dy|, rx, rz, v_uv, sl_t, far weight or None) for the sleeve's rings from the one under the hem up, the rings of the dents' part `mult` times as many."""
    R, RF = R_OF[tier]
    out = [(0.0555, UNDER_RX, UNDER_RZ, 0.204, 0.005, None)]
    n = R * mult
    for k in range(1, n + 1):
        u = k / float(n); v = 0.206 + u * 0.794
        out.append((0.0555 + u * SPAN, UNDER_RX + (0.0560 - UNDER_RX) * u ** 0.85, UNDER_RZ + (0.0420 - UNDER_RZ) * u ** 0.85, v, max(0.0, (v - 0.20) / 0.80), None))
    nf = RF * (mult if tier == 'film' else 1)          # the rough tier's far part holds no fold: one ring, as it is
    for k in range(1, nf + 1):
        u = k / float(nf)
        out.append((0.0555 + SPAN + u * FAR_SPAN, 0.0560, 0.0420, FSF + (1.0 - FSF) * u, 1.0 + FAR_SPAN * u / SPAN, 1.0 if tier == 'film' else 0.0))
    return out, n   # n: the index of the first part's last ring

def lay(side, tier, mult, form, depth):
    S = S_OF[tier]; tab, last = ring_table(tier, mult)
    th_p = (-math.radians(32.0) + PLACKET_TURN) if side == 'left' else (math.pi + math.radians(32.0) - PLACKET_TURN)
    uf = np.arange(S + 1) / float(S); th = (uf - 0.5) * 2.0 * math.pi + th_p; cx, cz = np.cos(th), np.sin(th)
    a = (math.pi - th) if side == 'right' else th
    P = np.zeros((len(tab), S + 1, 3)); V = np.zeros(len(tab))
    close = smooth01(uf / SEAM_CLOSE_U) * smooth01((1.0 - uf) / SEAM_CLOSE_U)
    for i, (dy, rx, rz, v, sl, farw) in enumerate(tab):
        y = np.full(S + 1, -0.001 - dy); radx = np.full(S + 1, rx); radz = np.full(S + 1, rz)
        if side == 'left':
            dw = np.where(cz > 0, np.abs(cz) ** 1.6, 0.0)
            y -= 0.0215 * dw * max(0.0, 1.0 - dy / 0.085)
            keep = 1.0 - float(smooth01((dy - CUFF_LEN - 0.0075) / GATHER_IN))
            radz += 0.0044 * dw * keep; radx += 0.0018 * dw * keep
        d = dent(a, np.full(S + 1, sl), form, depth, tier) if depth > 0 else np.zeros(S + 1)
        if farw is not None:
            diag1 = np.sin(th * 2.0 + sl * 14.0 + 0.4) * 0.0046
            diag2 = np.sin(th * 3.0 - sl * 19.0 + 1.6) * 0.0032
            cross = np.cos(sl * 26.0 + th * 1.5) * 0.0026 * 0.35 * close
            fold = (diag1 + diag2 + cross + d) * farw
        else:
            gather = math.exp(-sl / 0.22) * (np.sin(th * 5.0 + 0.5) * 0.0026 + np.cos(th * 8.0 - 0.3) * 0.0015)
            diag1 = np.sin(th * 2.0 + sl * 14.0 + 0.4) * 0.0046 * (0.35 + 0.65 * sl)
            diag2 = np.sin(th * 3.0 - sl * 19.0 + 1.6) * 0.0032 * (0.30 + 0.70 * sl)
            cross = np.cos(sl * 26.0 + th * 1.5) * 0.0026 * (0.35 + 0.65 * math.sin(sl * math.pi)) * close
            g = float(smooth01((dy - CUFF_LEN - 0.0075) / GATHER_IN))
            dyh = -CUFF_LEN - 0.0045
            hem = np.sin(th * 3.0 + dyh * 28.0 + 0.6) * 0.0009 + np.cos(th * 5.0 - dyh * 18.0) * 0.0005
            st1 = (uf - 0.462) / 0.012; st2 = 1.0 - (uf - 0.532) / 0.016
            hem = hem + np.where((uf >= 0.462) & (uf < 0.474), st1 * st1 * (3.0 - 2.0 * st1) * 0.0028, 0.0) \
                      + np.where((uf >= 0.474) & (uf <= 0.532), 0.0028, 0.0) \
                      + np.where((uf > 0.532) & (uf <= 0.548), st2 * st2 * (3.0 - 2.0 * st2) * 0.0028, 0.0)
            fold = (gather + diag1 + diag2 + cross + d) * g + hem * (1.0 - g)
        P[i, :, 0] = cx * (radx + fold); P[i, :, 1] = y; P[i, :, 2] = cz * (radz + fold) - 0.002
        P[i, S] = P[i, 0]; V[i] = v
    return P, V, uf, last

def mesh(P, V, uf, last, diag):
    """Points, picture places and triangles as the file holds them: the first part's last ring a second time at the strip's start for the faces above it."""
    nR, S1, _ = P.shape; S = S1 - 1
    pts = P.reshape(-1, 3); uv = np.stack([np.tile(uf, nR), np.repeat(V, S1)], axis=1)
    again = len(pts); pts = np.concatenate([pts, P[last]]); uv = np.concatenate([uv, np.stack([uf, np.full(S1, FSF)], axis=1)])
    tris = []
    for i in range(nR - 1):
        A = (again if i == last else i * S1); B = (i + 1) * S1
        for s in range(S):
            q = [A + s, A + s + 1, B + s + 1, B + s]
            tris += ([[q[0], q[1], q[2]], [q[0], q[2], q[3]]] if diag == 0 else [[q[0], q[1], q[3]], [q[1], q[2], q[3]]])
    return pts, uv, np.array(tris)

def turns(p, uv, tris, v_least, v_most=1.0):
    v = uv[tris][:, :, 1]; tris = tris[(v > v_least).all(axis=1) & (v < v_most).all(axis=1)]
    e1, e2 = p[tris[:, 1]] - p[tris[:, 0]], p[tris[:, 2]] - p[tris[:, 0]]
    d1, d2 = uv[tris[:, 1]] - uv[tris[:, 0]], uv[tris[:, 2]] - uv[tris[:, 0]]
    det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; ok = np.abs(det) > 1e-12; safe = np.where(ok, det, 1.0)[:, None]
    along_u = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / safe; along_v = (-e1 * d2[:, 0:1] + e2 * d1[:, 0:1]) / safe
    rib = along_u * 134.0 - along_v * 120.0; rib /= np.maximum(np.linalg.norm(rib, axis=1), 1e-20)[:, None]
    edges = {}; keys = [tuple(np.round(q * 1e5).astype(int)) for q in p]
    for f, tri in enumerate(tris):
        for i in range(3): edges.setdefault(tuple(sorted((keys[tri[i]], keys[tri[(i + 1) % 3]]))), []).append(f)
    pairs = [fs for fs in edges.values() if len(fs) == 2 and ok[fs[0]] and ok[fs[1]]]
    turn = np.array([np.degrees(np.arccos(np.clip(abs(rib[x] @ rib[y]), -1, 1))) for x, y in pairs])
    return len(tris), turn

V_LEAST = {'rough': 0.21, 'film': 0.29}

def row(mult, form, depth, diag):
    out = []
    for f in FILES:
        side, tier = f.split('-')[0], f.split('.')[1]
        P, V, uf, last = lay(side, tier, mult, form, depth); p, uv, tris = mesh(P, V, uf, last, diag)
        n, t = turns(p, uv, tris, V_LEAST[tier]); out.append(((t > 34.0).sum(), t.max(), n))
    return out

if __name__ == '__main__':
    if sys.argv[1] == 'CHECK':
        for f in FILES:
            side, tier = f.split('-')[0], f.split('.')[1]; S = S_OF[tier]
            name = side + '_denim_cuff_mesh' if tier == 'film' else side + '_hand_mesh'
            j, b = read('/tmp/wp/dent/old/' + f); m = SC.meshes(j, b)[name]
            Pf = m['attrs']['POSITION'].astype(np.float64); uvf = m['attrs']['TEXCOORD_0'].astype(np.float64)
            c = np.arange(len(Pf)) if tier == 'film' else np.where(np.round(m['attrs']['_PART'][:, 0]) == 1)[0]
            if tier == 'film': u, v = uvf[c, 0], 1.0 - uvf[c, 1]
            else: u, v = (uvf[c, 0] - 0.575) / 0.4, (0.9791666667 - uvf[c, 1]) * 1.5
            P, V, uf, last = lay(side, tier, 1, FORMS['tip'], 0.0); tab, _ = ring_table(tier, 1)
            src, dst = [], []
            for i in range(len(c)):
                best = None
                for k, t in enumerate(tab):
                    vv = t[3]
                    for cand in ([vv, FSF] if k == last else [vv]):
                        if abs(v[i] - cand) < 1.5e-4 and abs(Pf[c[i], 2] - 0.001 - t[0]) < 0.04:
                            if best is None or abs(Pf[c[i], 2] - 0.001 - t[0]) < abs(Pf[c[i], 2] - 0.001 - tab[best][0]): best = k
                if best is not None: src.append(P[best, int(round(u[i] * S))]); dst.append(Pf[c[i]])
            src, dst = np.array(src), np.array(dst); X = np.concatenate([src, np.ones((len(src), 1))], axis=1)
            A = np.linalg.lstsq(X, dst, rcond=None)[0]; miss = np.abs(X @ A - dst).max()
            print(f, 'sleeve points matched', len(src), 'of', len(c), 'worst miss mm %.5f' % (miss * 1000), 'map', np.round(A[:3], 3).tolist())
        for diag in (0, 1):
            for dep in (0.0, 0.0048):
                print('diagonal', diag, 'tip form %.2f mm, rings x1:' % (dep * 1000), ['%d (%.1f) of %d faces' % x for x in row(1, FORMS['tip'], dep, diag)])
        sys.exit(0)
    diag = int(sys.argv[1]); args = sys.argv[2:]
    for k in range(0, len(args), 2):
        name, dep = args[k], float(args[k + 1]) / 1000
        for mult in (1, 2, 3):
            r = row(mult, FORMS[name], dep, diag)
            print('%s | %.2f | x%d | %s | sum %d' % (name, dep * 1000, mult, ', '.join('%d (%.1f)' % (x[0], x[1]) for x in r), sum(x[0] for x in r)), flush=True)
