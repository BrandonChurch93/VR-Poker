# fold_scale.py: no picture opened, nothing drawn. By sums from the builder's own lines and the kept corners (rough, seed 1987, frame 833):
# how wide each thing on the right sleeve's body is beside what the fold tool's rule can see.
#   The tool (fold_way_b.py line 41): the folds' light and shade = luma smoothed at W/50 less luma smoothed at W/7 (Gaussian), W the
#   sleeve's width (the tool's own print of Dec 9: 211 px right). A wave of length L px keeps exp(-2 pi^2 (W/50)^2 / L^2) less
#   exp(-2 pi^2 (W/7)^2 / L^2) of its swing through that rule ("passes").
#   The mesh's folds (build_hands.py lines 2100 to 2103, the body; th = 2 pi u, sl_t = (v - 0.20) / 0.80):
#     gather  exp(-sl_t / 0.22) (sin(5 th + 0.5) 2.6 mm + cos(8 th - 0.3) 1.5 mm)
#     diag1   sin(2 th + 14 sl_t + 0.4) 4.6 mm (0.35 + 0.65 sl_t)
#     diag2   sin(3 th - 19 sl_t + 1.6) 3.2 mm (0.30 + 0.70 sl_t)
#     cross   cos(26 sl_t + 1.5 th) 2.6 mm (0.35 + 0.65 sin(pi sl_t))
#   The sleeve's size in the room: from the kept corners, each ring's length round (mm) and the rings' spacing along (mm per v).
#   px per mm: the px per whole v on the body inside the tool's outline (cell_seen.py: 885) over the mm per whole v.
import json, sys, numpy as np
sys.path.insert(0, '/tmp/wp/thr2'); import glb_tris
J = json.load(open('/tmp/wp/thr2/op_rough_833/corners.json'))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_rough.json')); key = 'right_hand'
g = glb_tris.read('/home/user/workspace/VR-Poker/public/models/hands/right-hand.rough.glb')[0][key][0]; n = g['n']; R = np.array(J[key]['rows'])[:n]; s = (np.array(D[key]['part']['v']).round() == 1)[:n]
us = (R[:, 1] - 0.575) / 0.4; vs = ((0.9791667 - R[:, 2]) / 0.6666667).round(3); P3 = R[:, 7:10] * 1000; hem0 = P3[s & (vs == 0.196)].mean(0); dist = np.linalg.norm(P3 - hem0, axis=1); body = s & (dist < 222)
rings = [v for v in np.unique(vs[body]) if 0.196 <= v <= 0.773 and v != 0.209]; per = []; cen = []   # 0.209 is the far piece's near ring, not a ring of the body
for v in rings:
    m = body & (vs == v); o = np.argsort(us[m]); Q = P3[m][o]; per.append(float(np.linalg.norm(np.diff(np.vstack([Q, Q[:1]]), axis=0), axis=1).sum())); cen.append(P3[m].mean(0))
cen = np.array(cen); along = float(np.linalg.norm(np.diff(cen, axis=0), axis=1).sum()); mm_v = along / (rings[-1] - rings[0]); round_mm = float(np.mean(per)); PXV = 885.0; W = 211.0; pxmm = PXV / mm_v
print('the right body inside the outline, in the room (rings v %.3f to %.3f, %d rings): %.0f mm along (%.0f mm per whole v; rings %.1f mm apart at the most), %.0f mm round (%.0f to %.0f), %d corners a ring (%.1f mm apart)'
      % (rings[0], rings[-1], len(rings), along, mm_v, float(np.linalg.norm(np.diff(cen, axis=0), axis=1).max()), round_mm, min(per), max(per), int((body & (vs == rings[3])).sum()), round_mm / max(1, int((body & (vs == rings[3])).sum()) - 1)))
print('in the still: %.0f px per whole v over %.0f mm per whole v = %.2f px per mm; the tool\'s W %.0f px = %.0f mm; its smoothings %.1f px and %.1f px (%.1f mm and %.1f mm)' % (PXV, mm_v, pxmm, W, W / pxmm, W / 50, W / 7, W / 50 / pxmm, W / 7 / pxmm))
T = lambda L: float(np.exp(-2 * np.pi ** 2 * (W / 50) ** 2 / L ** 2) - np.exp(-2 * np.pi ** 2 * (W / 7) ** 2 / L ** 2))
Ls = np.linspace(5, 2000, 20000); best = Ls[np.argmax([T(x) for x in Ls])]; half = Ls[np.array([T(x) for x in Ls]) >= 0.5]
print('the rule passes most at a wave %.0f px long (%.2f W; %.2f of its swing); half or more from %.0f to %.0f px (%.2f to %.2f W, %.0f to %.0f mm)' % (best, best / W, T(best), half.min(), half.max(), half.min() / W, half.max() / W, half.min() / pxmm, half.max() / pxmm))
slv = 0.80 * mm_v   # mm per unit of sl_t
def wave(name, kth, ksl, amp):
    kr = kth * 2 * np.pi / round_mm; ka = ksl / slv; k = np.hypot(kr, ka); L = 2 * np.pi / k
    crest = np.degrees(np.arctan2(abs(ka), abs(kr)))   # the crest lies across the wave's own way: a wave that runs round the arm alone has its crests along the arm (0 degrees)
    print('   %-34s crests %4.1f degrees off the arm\'s axis on the cloth | one wave %5.1f mm = %4.0f px = %.2f W across its crests | %s | the rule passes %.2f of it' % (name, crest, L, L * pxmm, L * pxmm / W, amp, T(L * pxmm)))
print('\nthe mesh\'s folds on the body, by the builder\'s lines (the sleeve\'s size MEASURED above; sl_t runs 0 to %.2f inside the outline):' % ((rings[-1] - 0.20) / 0.80))
t1 = (rings[-1] - 0.20) / 0.80
wave('gather, 5 round (by the cuff)', 5, 0, 'up to 2.6 mm, down to %.2f of that by the outline\'s end' % np.exp(-t1 / 0.22)); wave('gather, 8 round (by the cuff)', 8, 0, 'up to 1.5 mm, fading the same')
wave('diag1: 2 round, 14 along', 2, 14, '%.1f to %.1f mm' % (4.6 * 0.35, 4.6 * (0.35 + 0.65 * t1))); wave('diag2: 3 round, 19 along', 3, 19, '%.1f to %.1f mm' % (3.2 * 0.30, 3.2 * (0.30 + 0.70 * t1))); wave('cross: 1.5 round, 26 along', 1.5, 26, '0.9 to 2.6 mm')
print('\nthe pictures on the body, for the same rule:')
def cell(name, pr, pa):
    print('   %-34s one light-and-dark wave about %4.0f px round by %4.0f px along (%.2f W by %.2f W) | the rule passes %.2f of a wave round, %.2f of a wave along' % (name, 2 * pr, 2 * pa, 2 * pr / W, 2 * pa / W, T(2 * pr), T(2 * pa)))
cell('the colour field, 18 by 10 (0.7)', 36, 88); cell('its twin, 9 by 5 (0.3)', 72, 176); cell('8 by 20 (read at 9:32 AM)', 82, 44)
rib = PXV / 134.0; print('   %-34s one rib %.1f px along | the rule passes %.3f of it' % ('the twill\'s ribs, 134 to the picture', rib, T(rib)))
Lc = 50.0 * pxmm; print('   %-34s creases 50 mm apart = %.0f px = %.2f W | the rule passes %.2f (the probe of Dec 9, 61 degrees off the axis on the picture)' % ('the probe\'s creases (normal picture)', Lc, Lc / W, T(Lc)))
