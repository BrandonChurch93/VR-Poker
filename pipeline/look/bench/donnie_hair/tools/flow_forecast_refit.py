#!/usr/bin/env python3
"""The strand count's forecasts, row by row over the whole hair (Donnie, after SB2's corner was read), and a TRIAL that re-fits them. Trial copies only; nothing bound.

  READ   python3 -B flow_forecast_refit.py --head head.glb --json out.json
  TRIAL  python3 -B flow_forecast_refit.py --head head.glb --refit trial.glb --json out.json [--lamC 0.3] [--lamN 0.002] [--zone x0,x1,y0,y1,z0,z1] [--noNormal] [--onlyOff deg] [--turnDeg d --turnZone x0,x1,y0,y1,z0,z1 --soft mm]

THE DRAW (src/faces/strand-tile.ts lines 10, 11): at a px of a three-point row the count is c = mix(c_i - G_i . P_i) + mix(G_i) . P = the mix, by the px's place,
of each point's own straight forecast f_i(P) = c_i + G_i . (P - P_i) (c_i = `_FLOW`, G_i = `_FLOWG`). Where the three forecasts agree at P the count's slope in
the row is the mixed G (THE FILE'S WAY); where they disagree it is the mixed G plus sum(slope of weight_i x f_i(P)) (THE WAY AS DRAWN).
READ, over every all-hair row (all three points `_PART` = --hair): at the row's middle the angle between the file's way and the way as drawn (in the row's own
plane), the drawn rate over the file's rate, and the three forecasts' widest disagreement in mm of count; over every edge shared by two all-hair rows, at its
middle, THE BREAK of the drawn way from one row to the other (the two rows laid flat about the edge). Told by area (rows) and by length (edges), whole and by
three zones of the row's middle in the file's frame (metres, x to his left, y up, z forward): back (z under -0.20), sides (|x| over 0.07, y under 0.085, not back),
top and front (the rest).
TRIAL: every hair point (or those inside --zone, mm) takes a change dc of its count and, unless --noNormal, a part a x N added to its G along its own stored
normal (N x G, the file's way AT the point, is not changed by it). Least squares: at each all-hair row's middle the three forecasts agree (2 lines a row), at
each shared edge's middle the forecasts of its two points and of the two rows' third points agree (3 lines an edge), points at one place keep one count; against
--lamC x dc and --lamN x a (the cost of a change: dc of 1 mm costs as a disagreement of lamC mm; a of 1 as lamN metres). No point, row, normal, texel or
unwrapping changes; only `_FLOW` and `_FLOWG` of hair points. --onlyOff deg (fg3): only the points of all-hair rows whose drawn way stands over deg off the
file's way at the row's middle (as read BEFORE) are let free; every other hair point is held as it is. --turnDeg d (row FT's trial): BEFORE the fit the slope G of
every hair point inside --turnZone (mm) is turned d degrees about the point's own stored normal (the strand's way N x G turns with it, the rate keeps), the turn
falling smoothly to nothing over --soft mm outside the zone; the BEFORE reading of --onlyOff is then made on the turned slopes, and the turned points are let free. Told: the same READ before and after, and the changes' sizes.
"""
import sys, os, json, argparse, hashlib
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import lsqr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
def lines_angle(a, b): return np.degrees(np.arccos(np.clip(np.abs((a * b).sum(-1)) / np.maximum(np.linalg.norm(a, axis=-1) * np.linalg.norm(b, axis=-1), 1e-20), 0, 1)))

def geometry(P, Th):
    A, Bq, C = P[Th[:, 0]], P[Th[:, 1]], P[Th[:, 2]]; nn = np.cross(Bq - A, C - A); area2 = np.linalg.norm(nn, axis=1); n = nn / np.maximum(area2, 1e-20)[:, None]
    gw = np.stack([np.cross(n, C - Bq), np.cross(n, A - C), np.cross(n, Bq - A)], 1) / np.maximum(area2, 1e-20)[:, None, None]      # the slope of each point's weight, in the row's plane
    return n, area2 / 2, gw, (A + Bq + C) / 3

def slope_at(P, Th, n, gw, c, G, Q, w):
    """the file's slope and the drawn slope in each row's plane at the places Q (one a row), w the mixing weights there"""
    f = c[Th] + (G[Th] * (Q[:, None, :] - P[Th])).sum(2); gm = (G[Th] * w[:, :, None]).sum(1); gm = gm - (gm * n).sum(1)[:, None] * n
    return gm, gm + (gw * f[:, :, None]).sum(1), f

def read(P, Th, c, G, zone_of):
    n, area, gw, mid = geometry(P, Th); w = np.full((len(Th), 3), 1 / 3); gf, gd, f = slope_at(P, Th, n, gw, c, G, mid, w); ang = lines_angle(gf, gd); ratio = np.linalg.norm(gd, axis=1) / np.maximum(np.linalg.norm(gf, axis=1), 1e-20); dis = (f.max(1) - f.min(1)) * 1000
    ed = {}
    for t in range(len(Th)):
        for i in range(3): ed.setdefault(tuple(sorted((int(Th[t, i]), int(Th[t, (i + 1) % 3])))), []).append((t, i))
    pairs = [(k, v) for k, v in ed.items() if len(v) == 2]; brk = np.zeros(len(pairs)); ln = np.zeros(len(pairs)); emid = np.zeros((len(pairs), 3))
    for s, ((p, q), ((t1, i1), (t2, i2))) in enumerate(pairs):
        Pm = (P[p] + P[q]) / 2; e = unit(P[q] - P[p]); th = []
        for t, i in ((t1, i1), (t2, i2)):
            ww = np.zeros(3); ww[i] = 0.5; ww[(i + 1) % 3] = 0.5; _, gdd, _ = slope_at(P, Th[t:t + 1], n[t:t + 1], gw[t:t + 1], c, G, Pm[None], ww[None]); gdd = gdd[0]; th.append(np.degrees(np.arctan2(gdd @ np.cross(n[t], e), gdd @ e)))
        d = abs(th[0] - th[1]) % 180; brk[s] = min(d, 180 - d); ln[s] = np.linalg.norm(P[q] - P[p]); emid[s] = Pm
    def told(m, me):
        a = area[m]; aw = a / max(a.sum(), 1e-20); l = ln[me]; lw = l / max(l.sum(), 1e-20)
        return {'rows': int(m.sum()), 'areaCm2': round(float(a.sum() * 1e4), 1), 'wayOffTheFilesWayDeg_meanByArea': round(float((ang[m] * aw).sum()), 2), 'shareOfAreaOver5Deg': round(float(aw[ang[m] > 5].sum()), 4), 'over10Deg': round(float(aw[ang[m] > 10].sum()), 4), 'over20Deg': round(float(aw[ang[m] > 20].sum()), 4),
                'drawnRateOverFilesRate_meanByArea': round(float((ratio[m] * aw).sum()), 4), 'itsSpread': round(float(np.sqrt((((ratio[m] - (ratio[m] * aw).sum()) ** 2) * aw).sum())), 4), 'forecastsDisagree_mm_meanByArea': round(float((dis[m] * aw).sum()), 3), 'most_mm': round(float(dis[m].max()), 3) if m.any() else None,
                'sharedEdges': int(me.sum()), 'breakDeg_meanByLength': round(float((brk[me] * lw).sum()), 2), 'shareOfLengthOver10Deg': round(float(lw[brk[me] > 10].sum()), 4), 'breakOver20Deg': round(float(lw[brk[me] > 20].sum()), 4)}
    z = zone_of(mid); ze = zone_of(emid); out = {'whole': told(np.ones(len(Th), bool), np.ones(len(pairs), bool))}
    for k, name in enumerate(('back', 'sides', 'topAndFront')): out[name] = told(z == k, ze == k)
    return out, pairs

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--refit'); ap.add_argument('--lamC', type=float, default=0.3); ap.add_argument('--lamN', type=float, default=0.002)
    ap.add_argument('--zone'); ap.add_argument('--noNormal', action='store_true'); ap.add_argument('--onlyOff', type=float); ap.add_argument('--turnDeg', type=float); ap.add_argument('--turnZone'); ap.add_argument('--soft', type=float, default=0.0); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P']; N = unit(M['N']); part = M['part'].ravel()
    if '_FLOWG' not in pr['attributes']: print('STOP: the head carries no point row _FLOWG'); sys.exit(2)
    c = g.acc(J, B, pr['attributes']['_FLOW']).astype(np.float64).ravel(); G = g.acc(J, B, pr['attributes']['_FLOWG']).astype(np.float64); Th = T[(part[T] == a.hair).all(1)]; hp = np.unique(Th)
    zone_of = lambda Q: np.where(Q[:, 2] < -0.20, 0, np.where((np.abs(Q[:, 0]) > 0.07) & (Q[:, 1] < 0.085), 1, 2))
    before, pairs = read(P, Th, c, G, zone_of); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/flow_forecast_refit.py', 'head': a.head, 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'allHairRows': int(len(Th)), 'hairPoints': int(len(hp)), 'before': before}
    for k, v in before.items(): print('BEFORE', k, v)
    if a.refit:
        free = np.ones(len(hp), bool); turned = np.zeros(len(P), bool)
        if a.turnDeg is not None:
            z = [float(v) / 1000 for v in a.turnZone.split(',')]; Q = P[hp]; lo = np.array([z[0], z[2], z[4]]); hi = np.array([z[1], z[3], z[5]]); dist = np.linalg.norm(np.maximum(np.maximum(lo - Q, Q - hi), 0), axis=1)
            w = np.ones(len(hp)) if a.soft <= 0 else np.clip(1 - dist / (a.soft / 1000), 0, 1); w = w * w * (3 - 2 * w) if a.soft > 0 else (dist <= 0).astype(float); th = np.radians(a.turnDeg) * w; n = N[hp]; v = G[hp]
            G = G.copy(); G[hp] = v * np.cos(th)[:, None] + np.cross(n, v) * np.sin(th)[:, None] + n * ((n * v).sum(1) * (1 - np.cos(th)))[:, None]; turned[hp[w > 0]] = True
            out['turn'] = {'deg': a.turnDeg, 'zoneMm': a.turnZone, 'softMm': a.soft, 'pointsTurned': int((w > 0).sum()), 'pointsTurnedInFull': int((w >= 1).sum())}; mid0, pairs0 = read(P, Th, c, G, zone_of); out['afterTheTurnBeforeTheFit'] = mid0
        if a.zone: z = [float(v) / 1000 for v in a.zone.split(',')]; Q = P[hp]; free = (Q[:, 0] >= z[0]) & (Q[:, 0] <= z[1]) & (Q[:, 1] >= z[2]) & (Q[:, 1] <= z[3]) & (Q[:, 2] >= z[4]) & (Q[:, 2] <= z[5])
        if a.onlyOff is not None:
            n_, _, gw_, mid_ = geometry(P, Th); gf_, gd_, _ = slope_at(P, Th, n_, gw_, c, G, mid_, np.full((len(Th), 3), 1 / 3)); off = lines_angle(gf_, gd_) > a.onlyOff; fp = np.zeros(len(P), bool); fp[np.unique(Th[off])] = True; free &= (fp[hp] | turned[hp]); out['rowsOverTheAngle'] = int(off.sum())
        nh = len(hp); ix = -np.ones(len(P), int); ix[hp] = np.arange(nh); nv = nh * (1 if a.noNormal else 2); R, Cc, V, rhs = [], [], [], []; r = 0
        def line(terms, Q):      # sum over (sign, point) of sign x f_point(Q) = 0
            nonlocal r; b = 0.0
            for s, i in terms:
                d = Q - P[i]; b -= s * (c[i] + G[i] @ d); R.append(r); Cc.append(ix[i]); V.append(s)
                if not a.noNormal: R.append(r); Cc.append(nh + ix[i]); V.append(s * (N[i] @ d))
            rhs.append(b); r += 1
        mid = P[Th].mean(1)
        for t in range(len(Th)): i, j, k = [int(v) for v in Th[t]]; line([(1, i), (-1, j)], mid[t]); line([(1, j), (-1, k)], mid[t])
        for (p, q), ((t1, i1), (t2, i2)) in pairs: Pm = (P[p] + P[q]) / 2; r1 = int(Th[t1, (i1 + 2) % 3]); r2 = int(Th[t2, (i2 + 2) % 3]); line([(1, p), (-1, q)], Pm); line([(1, p), (-1, r1)], Pm); line([(1, p), (-1, r2)], Pm)
        place = {}
        for i in hp: place.setdefault(tuple(np.round(P[i], 6)), []).append(int(i))
        ties = 0
        for v in place.values():
            for j in v[1:]:
                if abs(c[v[0]] - c[j]) < 1e-7: R += [r, r]; Cc += [ix[v[0]], ix[j]]; V += [10.0, -10.0]; rhs.append(0.0); r += 1; ties += 1
        for q in range(nh): R.append(r); Cc.append(q); V.append(a.lamC if free[q] else 1e4); rhs.append(0.0); r += 1
        if not a.noNormal:
            for q in range(nh): R.append(r); Cc.append(nh + q); V.append(a.lamN if free[q] else 1e4); rhs.append(0.0); r += 1
        Am = sp.csr_matrix((V, (R, Cc)), shape=(r, nv)); x = lsqr(Am, np.array(rhs), atol=1e-12, btol=1e-12, iter_lim=20000)[0]; dc = x[:nh]; al = x[nh:] if not a.noNormal else np.zeros(nh)
        c2 = c.copy(); G2 = G.copy(); c2[hp] += dc; G2[hp] += al[:, None] * N[hp]; shift = min(0.0, float(c2[hp].min())); after, _ = read(P, Th, c2, G2, zone_of)
        g.put(J, B, pr['attributes']['_FLOW'], c2.astype(np.float32)); g.put(J, B, pr['attributes']['_FLOWG'], G2.astype(np.float32)); g.save(a.refit, J, B)
        out.update({'trial': a.refit, 'trialSha256': hashlib.sha256(open(a.refit, 'rb').read()).hexdigest(), 'lamC': a.lamC, 'lamN': a.lamN, 'zoneMm': a.zone, 'noNormal': a.noNormal, 'onlyOffDeg': a.onlyOff, 'linesOfTheFit': int(r), 'placesTied': ties, 'pointsFree': int(free.sum()),
                    'changeOfCount_mm': {'meanAbs': round(float(np.abs(dc).mean() * 1000), 3), 'most': round(float(np.abs(dc).max() * 1000), 3), 'pointsOver1mm': int((np.abs(dc) > 0.001).sum()), 'leastCountAfter': round(float(c2[hp].min()), 5)},
                    'normalPartAdded': {'meanAbs': round(float(np.abs(al).mean()), 3), 'most': round(float(np.abs(al).max()), 3), 'pointsOver0.5': int((np.abs(al) > 0.5).sum())}, 'after': after})
        for k, v in after.items(): print('AFTER ', k, v)
        print({k: out[k] for k in ('trialSha256', 'linesOfTheFit', 'placesTied', 'pointsFree', 'changeOfCount_mm', 'normalPartAdded')})
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
