# rings_tiers.py: by file read, no draw. The right sleeve's body on each tier, from the page's kept corners (dump_TIER.json: position,
# normal, uv, part) and the .glb's own corner count:
#   the rings along the body (20 to 200 mm from the hem's ring along the arm), how far apart they stand, how many corners round;
#   the folds the mesh itself carries there: each corner's distance from the line through the rings' middles, less its ring's mean
#   (mm rms, and its greatest swing); its slopes along the arm and round it (degrees rms); the way of its bands off the arm's axis on
#   the cloth, by the sums of its slopes (as the fold tool reads a way), and how one-wayed they are;
#   the same from the file's normals: each normal's tilt along the arm off its ring's mean (degrees rms).
# Set beside: one whole wave of each of the builder's folds along the arm, in rings (build_hands.py lines 2100 to 2103).
import sys, json, numpy as np
sys.path.insert(0, '/tmp/wp/thr2'); import glb_tris
M = '/home/user/workspace/VR-Poker/public/models/hands/'
for tier, f, key, vhem in (('rough', 'right-hand.rough.glb', 'right_hand', 0.196), ('film', 'right-hand.film.glb', 'right_denim_cuff', None)):
    n = glb_tris.read(M + f)[0][key][0]['n']; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))[key]
    P = np.array(D['position']['v']).reshape(-1, 3)[:n] * 1000; N = np.array(D['normal']['v']).reshape(-1, 3)[:n]; UV = np.array(D['uv']['v']).reshape(-1, 2)[:n]
    s = (np.array(D['part']['v']).round()[:n] == 1) if D.get('part') else np.ones(n, bool)   # film's cuff mesh carries no part mark
    if tier == 'rough': u = (UV[:, 0] - 0.575) / 0.4; v = ((0.9791667 - UV[:, 1]) / 0.6666667).round(3)
    else: u = UV[:, 0].copy(); v = UV[:, 1].round(3)   # film: the file's own v as it lies
    vals = np.unique(v[s]); cen = {x: P[s & (v == x)].mean(0) for x in vals}; cnt = {x: int((s & (v == x)).sum()) for x in vals}
    full = [x for x in vals if cnt[x] == max(set(cnt.values()), key=list(cnt.values()).count)]
    C = np.array([cen[x] for x in full])
    # the arm's axis: the main line through the rings' middles; the hem's ring: rough by its v, film the ring where the 3.8 mm rows end
    ax = np.linalg.svd(C - C.mean(0))[2][0]; pos = (C - C.mean(0)) @ ax
    if vhem is None:
        o = np.argsort(pos); gaps = np.diff(pos[o]); cuffend = None
        # film: the cuff's rows stand 3.8 mm apart, the body's 7.6; the hem is where the run of small gaps meets the body
        hem_i = [i for i in range(len(gaps) - 1) if gaps[i] < 5 and 6.5 < gaps[i + 1] < 9]
        if not hem_i: hem_i = [i for i in range(1, len(gaps)) if gaps[i] < 5 and 6.5 < gaps[i - 1] < 9]; hp = pos[o][hem_i[0]]; sign = -1.0
        else: hp = pos[o][hem_i[-1] + 1]; sign = 1.0
    else: hp = pos[full.index(vhem)]; sign = 1.0 if np.median(pos) > hp else -1.0
    dist = (pos - hp) * sign; body = [(dist[i], full[i]) for i in range(len(full)) if 20 <= dist[i] <= 200]; body.sort()
    gaps = np.diff([b[0] for b in body])
    print('%s: %d corners in the file; the body 20 to 200 mm up the arm from the hem: %d rings, %.1f mm apart (%.1f to %.1f), %d corners round' % (tier, n, len(body), np.median(gaps), gaps.min(), gaps.max(), cnt[body[0][1]]))
    # the grid: rings by corners round (the seam's corner stands twice: u 0 and u 1; one is left out)
    R = []; T = []; arcs = []
    for dd, x in body:
        m = np.where(s & (v == x))[0]; m = m[np.argsort(u[m])]; uu = u[m]; keep = np.concatenate([[True], np.diff(uu) > 1e-5]); m = m[keep]
        if abs((u[m][-1] - u[m][0]) - 1.0) < 1e-3: m = m[:-1]
        q = P[m] - cen[x]; q = q - np.outer(q @ ax, ax); r = np.linalg.norm(q, axis=1); rad = q / r[:, None]
        R.append(r - r.mean()); arcs.append(2 * np.pi * r.mean() / len(m))
        na = N[m] @ ax * sign; T.append(np.degrees(np.arcsin(np.clip(na, -1, 1))))
    k = min(len(r) for r in R); R = np.array([r[:k] for r in R]); T = np.array([t[:k] for t in T]); arc = float(np.mean(arcs)); ds = float(np.median(gaps))
    oval = R.mean(0); R0 = R; R = R - oval   # the sleeve's own shape round (the same on every ring: it is no fold) is taken off
    gs = np.gradient(R, ds, axis=0); ga = (np.roll(R, -1, axis=1) - np.roll(R, 1, axis=1)) / (2 * arc)
    jss, jsa, jaa = (gs * gs).sum(), (gs * ga).sum(), (ga * ga).sum(); th = 0.5 * np.arctan2(2 * jsa, jss - jaa)   # the way of the strongest slope, off the axis
    way = 90.0 - abs(np.degrees(th)) if abs(np.degrees(th)) <= 90 else abs(np.degrees(th)) - 90.0; coh = float(np.hypot(jss - jaa, 2 * jsa) / (jss + jaa))
    print('   the sleeve\'s own shape round, the same on every ring: %.2f mm rms (from %.1f to %+.1f), taken off' % (oval.std(), oval.min(), oval.max()))
    print('   the mesh\'s own folds there: %.2f mm rms in and out (from %.1f to %+.1f); slopes %.1f degrees rms along the arm, %.1f round it; their bands lie %.1f degrees off the arm\'s axis on the cloth, one-wayed %.2f; %d corners %.1f mm apart round'
          % (R.std(), R.min(), R.max(), np.degrees(np.arctan(gs)).std(), np.degrees(np.arctan(ga)).std(), way, coh, k, arc))
    print('   the file\'s normals there: tilt along the arm %.1f degrees rms about each ring\'s mean' % float(np.sqrt(((T - T.mean(1, keepdims=True)) ** 2).mean())))
    mmv = 291.0
    print('   one whole wave of each built fold along the arm (291 mm per whole v, MEASURED at frame 833 on rough): ' + '; '.join('%s %.0f mm = %.1f rings' % (nm, 2 * np.pi / kk * 0.8 * mmv, 2 * np.pi / kk * 0.8 * mmv / ds) for nm, kk in (('diag1', 14), ('diag2', 19), ('cross', 26))))
