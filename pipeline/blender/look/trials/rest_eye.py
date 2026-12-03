"""The rest eye of several heads as numbers, for the trials toward F1's rest panel. A work file (head_builder_eleven).
   python3 pipeline/blender/look/trials/rest_eye.py <tag,tag,...> [row]   (heads out/work/h10/<tag>/sal-head.film.glb; row R of mixes.sh unless named)
   His left eye, file mm, two views: front (0,0,1) and the player's eye (0,0.139,0.990).
   gap, width : the opening at the ball's middle column and from corner to corner; "1 to N" is width over gap.
   iris       : how far the iris's middle stands toward the nose from the middle of the opening (corner to corner).
   pouch      : how far the skin under the lower lid stands in front of the straight line from the lid's edge to the groove under it,
                and where (mm under the lid's edge); groove: where the groove is (mm under the edge) and how sharp its bend is.
   hood       : over the upper lid's edge, in the 6 mm strip through the middle: how far the skin's front stands in front of the edge
                at 2, 4, 6, 8 and 10 mm above it, and the deepest step back between the edge and that fold's crest (a crease over a lid band)."""
import sys, subprocess, numpy as np
sys.path.insert(0, 'pipeline/blender/look/trials')
import undereye as UE
row = sys.argv[2] if len(sys.argv) > 2 else 'R'
mix = subprocess.run(['bash', '-c', '. pipeline/blender/look/trials/mixes.sh; echo "${%s}"' % row], capture_output=True, text=True).stdout.strip()
for vn, vw in (('front', [0, 0, 1]), ("player's eye", [0, 0.139, 0.990])):
    B = UE.basis(vw); print('VIEW: %s, row %s' % (vn, row))
    print('  %-5s | %5s %5s %6s | %5s | %-22s | %-24s | %s' % ('head', 'gap', 'width', '1 to N', 'iris', 'pouch', 'groove', 'hood: front of the edge at 2/4/6/8/10 mm over it; crease'))
    for tag in sys.argv[1].split(','):
        V, D, c, R, tris = UE.setup('out/work/h10/%s/sal-head.film.glb' % tag)
        M = np.zeros_like(V)
        for q in [q for q in mix.split(',') if q]:
            k, w = q.split('='); M = M + float(w) * D[k]
        o = UE.eye_read(V + M, tris, c, R, B); seen, us, vs, Z = o['seen'], o['us'], o['vs'], o['Z']
        cols = np.where(seen.any(0))[0]; mid = (us[cols[0]] + us[cols[-1]]) / 2 * 1000      # his left eye: +u is away from the nose
        strip = np.abs(us) < 0.003; i0 = int(np.argmin(np.abs(vs - o['up_mid'] / 1000))); st = max(1, int(round(0.001 / (vs[1] - vs[0]))))
        i0 = next(i for i in range(i0, len(vs)) if Z[i, strip].max() > -0.4)      # the first row over the edge where the strip meets skin
        z = np.array([Z[min(i0 + st * k, len(vs) - 1), strip].max() for k in range(13)]) * 1000; z = z - z[0]
        crest = int(np.argmax(z[:11])); run = np.maximum.accumulate(z[:crest + 1]); dip = float((run - z[:crest + 1]).max()) if crest else 0.0
        print('  %-5s | %5.1f %5.1f %6.2f | %+5.1f | %4.1f mm at %2d mm under  | at %2d mm under, bend %4.1f | %s; crease %.1f mm' % (
            tag, o['gap'], o['width'], o['width'] / o['gap'], mid, o['pouch'], o['pouch_at'], o['groove'], o['bend'],
            ' / '.join('%+.1f' % z[k] for k in (2, 4, 6, 8, 10)), dip))
