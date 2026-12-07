import sys, os, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/blender/hands')
from swap_sheets import read
import swap_cloth as SC
# python3 mesh_dents.py DIR [depth_mm] [len_mm] : the slanting dents of the sleeve's cloth, read off built hand files (DIR holds <side>-hand.<tier>.glb).
# By ring and strip (the sheet's v and u), the cloth's distance from the arm's line; the ring's own smooth run is taken off (its first three turns round the arm)
# and then what runs straight along the arm (the mean of the rings within 16.5 mm up and down), so that what is left slants. A dent: joined places depth_mm or more
# under (default 0.3), on the half of the sleeve turned to the eyes (u 0.25 to 0.75) within 90 mm of the hem; counted at len_mm or longer (default 30).
# MAP=<file name> prints that file's map (# 1 mm or more under, + depth or more under).
DEPTH = float(sys.argv[2]) / 1000 if len(sys.argv) > 2 else 0.0003; LEN = float(sys.argv[3]) / 1000 if len(sys.argv) > 3 else 0.030
for file in sorted(os.listdir(sys.argv[1])):
    if not file.endswith('.glb'): continue
    side, level = file.split('-')[0], file.split('.')[-2]
    j, b = read(os.path.join(sys.argv[1], file)); M = SC.meshes(j, b); m = M[f'{side}_denim_cuff_mesh' if level == 'film' else f'{side}_hand_mesh']
    P = m['attrs']['POSITION'].astype(float); uv = m['attrs']['TEXCOORD_0'].astype(float)
    c = np.arange(len(P)) if level == 'film' else np.where(np.round(m['attrs']['_PART'][:, 0]) == 1)[0]
    P = P[c]; uv = uv[c]; u = (uv[:, 0] - uv[:, 0].min()) / np.ptp(uv[:, 0]); v = (uv[:, 1].max() - uv[:, 1]) / np.ptp(uv[:, 1])
    S = 56 if level == 'film' else 28; rings = 30 if level == 'film' else 14
    # which axis is the arm's line: the one the cloth is longest along
    ax = int(np.argmax(np.ptp(P, axis=0))); o = [i for i in range(3) if i != ax]; r = np.hypot(P[:, o[0]], P[:, o[1]]); z = P[:, ax]
    hem = z[(v > 0.185) & (v < 0.193)].mean(); far = z[np.argmax(np.abs(z - hem))]; sgn = np.sign(far - hem); d = (z - hem) * sgn
    R = np.full((rings + 1, S), np.nan); D = np.full((rings + 1, S), np.nan); Q = np.zeros((rings + 1, S, 3))
    kf = (v - 0.206) / 0.794 * rings; k = np.round(kf).astype(int); s = np.round(u * S).astype(int) % S
    for i in np.where((np.abs(kf - k) < 0.02) & (k >= 1) & (k <= rings))[0]:
        if np.isnan(D[k[i], s[i]]) or d[i] < D[k[i], s[i]]: D[k[i], s[i]] = d[i]; R[k[i], s[i]] = r[i]; Q[k[i], s[i]] = P[i]
    assert not np.isnan(R[1:]).any(), (file, int(np.isnan(R[1:]).sum()))
    F = np.fft.rfft(R[1:], axis=1); F[:, :4] = 0; rel = np.zeros_like(R); rel[1:] = np.fft.irfft(F, n=S, axis=1)
    if not os.environ.get('NOSL'):
        dm = np.array([np.nan] + [float(np.mean(D[q])) for q in range(1, rings + 1)]); r2 = rel.copy()
        for kk in range(1, rings + 1):
            nb = [q for q in range(1, rings + 1) if abs(dm[q] - dm[kk]) <= 0.0165]; r2[kk] = rel[kk] - rel[nb].mean(0)
        rel = r2
    win = np.zeros_like(R, bool); win[1:] = (D[1:] <= 0.090 + 1e-9)
    half = np.zeros(S, bool); half[int(S * 0.25):int(S * 0.75) + 1] = True; cell = (rel <= -DEPTH) & win & half[None, :]
    # joined cells (8 neighbours), the longest reach between two of a piece's points
    lab = -np.ones(R.shape, int); n = 0; out = []
    for a0 in zip(*np.nonzero(cell)):
        if lab[a0] >= 0: continue
        st = [a0]; lab[a0] = n; pts = []
        while st:
            kk, ss = st.pop(); pts.append(Q[kk, ss])
            for dk in (-1, 0, 1):
                for ds in (-1, 0, 1):
                    k2, s2 = kk + dk, ss + ds
                    if 0 <= k2 <= rings and 0 <= s2 < S and cell[k2, s2] and lab[k2, s2] < 0: lab[k2, s2] = n; st.append((k2, s2))
        pts = np.array(pts); L = float(np.max(np.linalg.norm(pts[:, None] - pts[None], axis=2))); out.append(L); n += 1
    long = sorted([round(x * 1000) for x in out if x >= LEN], reverse=True)
    print(file, 'rings within 90 mm', int(win[:, 0].sum()), 'relief mm least %.2f most %.2f sd %.2f' % (rel[win].min() * 1000, rel[win].max() * 1000, rel[win].std() * 1000), 'dents %d mm or longer:' % round(LEN * 1000), len(long), long, 'shorter', len(out) - len(long))
    if os.environ.get('MAP') and file == os.environ['MAP']:
        for kk in range(1, rings + 1):
            if not win[kk, 0] and kk > 14: break
            print('%3d mm ' % round(np.nanmean(D[kk]) * 1000) + ''.join(('#' if x <= -0.0010 else '+' if x <= -DEPTH else '.' if x < DEPTH else ' ') for x in rel[kk, int(S * 0.25):int(S * 0.75) + 1]))
