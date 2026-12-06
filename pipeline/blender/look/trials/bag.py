"""The skin under the lower lid by row on several heads: the bag's top, the fall behind it, the bulge of the ramp. A work file (head_builder_ten).
   python3 pipeline/blender/look/trials/bag.py <tag,...> <row,...>     His left eye, from the player's eye, file mm; the strip 3 mm each side of the ball's middle.
   top   : the most the skin's front stands in front of the lower lid's edge within 30 mm under it, and where (mm under the lid).
   fall  : how far the front falls back behind that top within the next 12 mm (the groove or the fold under it).
   bulge : between the lid and the top, the most the front stands in front of the straight line from the lid's edge to the top, and where
           (0 = a straight or hollow ramp; over 0 = a round form of its own under the lid)."""
import sys, subprocess, numpy as np
sys.path.insert(0, 'pipeline/blender/look/trials'); import undereye as UE
env = subprocess.run(['bash', '-c', '. pipeline/blender/look/trials/mixes.sh; for k in %s; do echo "$k|${!k}"; done' % ' '.join(sys.argv[2].split(','))], capture_output=True, text=True).stdout
mx = dict(l.split('|') for l in env.strip().split('\n')); B = UE.basis([0, 0.139, 0.990])
print('  %-5s %-3s | %-14s | %5s | %-12s' % ('head', 'row', 'top mm @ under', 'fall', 'bulge @ under'))
for tag in sys.argv[1].split(','):
    V, D, c, R, tris = UE.setup('out/work/h10/%s/sal-head.film.glb' % tag)
    for r in sys.argv[2].split(','):
        M = np.zeros_like(V)
        for q in [q for q in mx[r].split(',') if q]:
            k, w = q.split('='); M = M + float(w) * D[k]
        z = UE.eye_read(V + M, tris, c, R, B)['z']; z = z - z[0]; t = int(np.argmax(z[:31])); fall = z[t] - z[t:t + 13].min()
        k = np.arange(t + 1); over = z[:t + 1] - z[t] * k / max(t, 1); b = int(np.argmax(over))
        print('  %-5s %-3s | %5.1f @ %2d     | %5.1f | %4.1f @ %2d' % (tag, r, z[t], t, fall, over[b], b))
