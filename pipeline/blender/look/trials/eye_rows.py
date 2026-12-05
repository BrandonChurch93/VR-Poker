"""The eye by row on several heads: the lids' edges over the ball's middle, the pupil's lower half, the look's stand-in point, the blink. A work file.
   python3 pipeline/blender/look/trials/eye_rows.py <tag,tag,...> <row,row,...>   (heads out/work/h10/<tag>/sal-head.film.glb; mixes from mixes.sh by letter)
   His left eye, file mm. Views: front (0,0,1) and the player's eye (0,0.139,0.990).
   up, low : the upper and the lower lid's edge over the ball's middle, in the 2 mm column through the middle.
   pu, pu_low: the share of the pupil (10 degrees about the ball's forward) seen; the share of its lower half seen.
   point   : the look's stand-in point, 0.57 file mm (0.67 room mm) over the ball's middle on the ball's front (the same point of the ball in both views): seen or hidden; then how far the upper edge is over it
             and how far it is over the lower edge (under 0: hidden by that lid).
   area    : the seen ball, mm2 (the blink row: what is left open)."""
import sys, subprocess, numpy as np
sys.path.insert(0, 'pipeline/blender/look/trials')
import undereye as UE
mx = {}
for l in open('pipeline/blender/look/trials/mixes.sh'):
    pass
env = subprocess.run(['bash', '-c', '. pipeline/blender/look/trials/mixes.sh; for k in %s; do echo "$k|${!k}"; done' % ' '.join(sys.argv[2].split(','))], capture_output=True, text=True).stdout
for l in env.strip().split('\n'):
    k, v = l.split('|'); mx[k] = v
PT = 0.00057
for vn, vw in (('front', [0, 0, 1]), ("player's eye", [0, 0.139, 0.990])):
    B = UE.basis(vw); print('VIEW: %s' % vn)
    print('  %-5s %-3s | %5s %6s %6s | %5s %6s | %-6s %6s %6s | %6s' % ('head', 'row', 'gap', 'up', 'low', 'pu', 'pu_low', 'point', 'up-pt', 'pt-low', 'area'))
    for tag in sys.argv[1].split(','):
        V, D, c, R, tris = UE.setup('out/work/h10/%s/sal-head.film.glb' % tag)
        for r in sys.argv[2].split(','):
            M = np.zeros_like(V)
            for q in [q for q in mx[r].split(',') if q]:
                k, w = q.split('='); M = M + float(w) * D[k]
            o = UE.eye_read(V + M, tris, c, R, B); seen = o['seen']; us, vs = o['us'], o['vs']
            area = seen.sum() * (UE.STEP * 1000) ** 2
            if o['gap'] == 0:
                print('  %-5s %-3s | %5.1f %6s %6s | %5.2f %6s | %-6s %6s %6s | %6.1f' % (tag, r, 0, '-', '-', o['pupil'], '-', 'hidden', '-', '-', area)); continue
            UU, VV = np.meshgrid(us, vs); d2 = UU ** 2 + VV ** 2; ball = np.sqrt(np.maximum(R * R - d2, 0))
            u, v, w = B; f = np.array([0, 0, 1.0]); pt = (UU[..., None] * u + VV[..., None] * v + ball[..., None] * w) / R
            ang = np.degrees(np.arccos(np.clip(pt @ f, -1, 1))); fv = f @ v
            lowhalf = (d2 < R * R) & (ang < 10) & (VV < fv * R)
            pl = (seen & lowhalf).sum() / max(lowhalf.sum(), 1)
            p3 = np.array([0, PT, np.sqrt(R * R - PT * PT)]); pu_, pv_ = p3 @ u, p3 @ v
            iu = np.argmin(np.abs(us - pu_)); iv = np.argmin(np.abs(vs - pv_)); ps = bool(seen[iv - 1:iv + 2, iu - 1:iu + 2].all())
            print('  %-5s %-3s | %5.1f %+6.1f %+6.1f | %5.2f %6.2f | %-6s %+6.1f %+6.1f | %6.1f' % (tag, r, o['gap'], o['up_mid'], o['low_mid'], o['pupil'], pl, 'seen' if ps else 'hidden', o['up_mid'] - pv_ * 1000, pv_ * 1000 - o['low_mid'], area))
