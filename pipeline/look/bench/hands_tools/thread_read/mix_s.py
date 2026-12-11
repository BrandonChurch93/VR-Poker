# mix_s.py "AS_IT_STANDS.png|FED.png|name|x,y;...|W" ...: section 32's read, on paper, no draw. Mixed stills: each px s x fed + (1 - s) x as it stands,
# rounded to a whole level, for the shares in SS (default 0.1,0.25,0.5,0.75,1), each read by lay_parts.py's copy of the tool's lay: by the tool as it
# stands, the kept lay, the one rule. Mixed stills are written to /tmp/wp/thr2/mixs/, removed as soon as each is read, and never pushed.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = open('/tmp/wp/thr2/lay_parts.py').read(); exec(src[:src.index('for a in sys.argv[1:]:')])
os.makedirs('/tmp/wp/thr2/mixs', exist_ok=True); SS = [float(v) for v in os.environ.get('SS', '0.1,0.25,0.5,0.75,1').split(',')]
for ci, a in enumerate(sys.argv[1:]):
    fa, ff, name, pts, W = a.split('|'); W = float(W); A = lay(fa, pts, W)
    IA = np.asarray(Image.open(fa).convert('RGB')).astype(float); IF = np.asarray(Image.open(ff).convert('RGB')).astype(float)
    _, am, ac, ar, _ = read(A, A['slides'] + A['zg']); _, ams, _, _, _ = read(A, A['slides'] + A['zs'])
    print('%s: as it stands by the tool %.1f steps, by the one rule %.1f; the standing zero between the lines %+.3f px (on the grid %+.2f)' % (name, am, ams, A['zs'], A['zg']))
    for s in SS:
        M = np.clip(np.floor(s * IF + (1 - s) * IA + 0.5), 0, 255).astype(np.uint8); fm = '/tmp/wp/thr2/mixs/c%d.png' % ci; Image.fromarray(M).save(fm); F = lay(fm, pts, W); os.remove(fm)
        ds = F['slides'] - A['slides']; _, vt, vc, rt, _ = read(F, F['slides'] + F['zg']); _, vk, _, _, _ = read(F, A['slides'] + A['zg']); _, vs, _, _, _ = read(F, F['slides'] + F['zs'])
        print('   s %.2f: by the tool %.1f (%+.1f; rim %+.1f) | kept lay %.1f (%+.1f) | one rule %.1f (%+.1f against the one rule) | the zero on the grid %+.2f px, between the lines %+.3f | slides mean %+.3f px | cuff %.1f (as it stands %.1f)'
              % (s, vt, vt - am, rt - ar, vk, vk - am, vs, vs - ams, F['zg'] - A['zg'], F['zs'] - A['zs'], ds.mean(), vc, ac))
