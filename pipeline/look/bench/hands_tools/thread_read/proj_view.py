# proj_view.py TIER: no picture opened. From proj.mjs's corners.json (corners placed in the room and in the still at frame 400): how the seat
# sees the hem's ring. The ring at v 0.1920: its middle, its own plane (least squares), its two widths in that plane; the eye's way to it and
# the angle between that way and the ring's plane (0 degrees: the ring is seen edge on, a straight line; 90: seen whole, down the arm);
# px per mm across the cuff at the ring's middle; and what the hem's seen line then is: the ring's far or near half, and its rise in px.
import json, sys, numpy as np
tier = sys.argv[1]; J = json.load(open('/tmp/wp/thr2/op_%s/corners.json' % (tier if len(sys.argv) < 3 else tier + '_' + sys.argv[2])))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
for key in sorted(J):
    R = np.array(J[key]['rows']); eye = np.array(J[key]['eye']); m = D[key]; s = np.ones(len(R), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    vs = (1 - R[:, 2]) if tier == 'film' else (0.9798 - R[:, 2]) / 0.67; q = np.where(s & (np.abs(vs.round(4) - 0.1920) < 0.00015))[0]; q = q[np.argsort(R[q, 1])]; q = q[np.concatenate(([True], np.diff(R[q, 1]) > 1e-4))]
    Pw = R[q, 7:10] * 1000; c = Pw.mean(0); u_, sv, vt = np.linalg.svd(Pw - c); axis = vt[2]; a1, a2 = (Pw - c) @ vt[0], (Pw - c) @ vt[1]; way = c - eye * 1000; dist = np.linalg.norm(way); way = way / dist
    ang = np.degrees(np.arcsin(abs(float(np.dot(way, axis))))); q8 = np.where(s & (np.abs(vs.round(4) - 0.1860) < 0.00015))[0]; hand = R[q8, 7:10].mean(0) * 1000 - c; toward = float(np.dot(hand, way))
    xy = R[q, 3:5]; fac = R[q, 6]; seen = fac > 0; wpx = xy[:, 0].max() - xy[:, 0].min(); ctr = xy.mean(0); far = R[q, 5]
    if seen.all() or not seen.any(): print('%s %s: the ring at v 0.1920: %d of %d corners face the eye: no one seen line; the eye is %.0f mm away and its way meets the ring\'s plane at %.1f degrees' % (tier, key, int(seen.sum()), len(q), dist, ang)); continue
    k0 = [i for i in range(len(q)) if seen[i] and not seen[i - 1]][0]; o = np.roll(np.arange(len(q)), -k0); xy, fac, seen = xy[o], fac[o], seen[o]; run = int(np.argmin(seen)) if not seen.all() else len(q); seen = np.arange(len(q)) < run
    ch = xy[seen]; d = ch[-1] - ch[0]; L = np.linalg.norm(d); rise = np.abs((ch[:, 0] - ch[0, 0]) * d[1] - (ch[:, 1] - ch[0, 1]) * d[0]) / L
    print('%s %s: the ring at v 0.1920: %d corners, widths %.1f and %.1f mm, off its plane by %.2f mm at most | the eye is %.0f mm away | the eye\'s way meets the ring\'s plane at %.1f degrees (0 is edge on) | the hand lies %s the ring as seen (%.0f mm along the eye\'s way)' % (tier, key, len(q), a1.max() - a1.min(), a2.max() - a2.min(), np.abs((Pw - c) @ axis).max(), dist, ang, 'beyond' if toward > 0 else 'this side of', toward))
    print('   in the still: the ring is %.0f px wide (%.2f px per mm of its wider width); its corners facing the eye: %d of %d, a line %.0f px end to end that rises %.1f px at the most (%.3f of its length)' % (wpx, wpx / (a1.max() - a1.min()), int(seen.sum()), len(q), L, rise.max(), rise.max() / L))
    print('   had the ring been seen edge on, its line would rise 0 px; seen at %.1f degrees a ring %.1f mm deep rises %.1f px by that angle alone' % (ang, a2.max() - a2.min(), 0.5 * (a2.max() - a2.min()) * np.sin(np.radians(ang)) * wpx / (a1.max() - a1.min())))
