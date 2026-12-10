"""SCRATCH td2_read.py (B5889 (3)): bars (a) and (b) of trial td2 from the stills of td2.sh (td1_read.py with the 12 more frames).  python3 td2_read.py <out dir>
(a) px that differ at all between <one_*> and <two_*> in each frame; where any, the box and the count. The check: two again against two.
(b) from <still>.draws.json: the meshes under donnie_head_mount the renderer drew, pass by pass."""
import sys, json, os, glob
import numpy as np
from PIL import Image
O = sys.argv[1]; im = lambda n: np.asarray(Image.open(os.path.join(O, n + '.png')).convert('RGB')).astype(np.int16)
HEADFILE = {'eyeball_L', 'eyeball_R', 'hair', 'head', 'teeth', 'teeth_upper', 'teeth_lower'}
red = 0
def cmp(a, b):
    A, B = im(a), im(b)
    if A.shape != B.shape: return 'sizes differ %s %s' % (A.shape, B.shape), 1
    d = (A != B).any(2); n = int(d.sum())
    if not n: return '0 px', 0
    ys, xs = np.nonzero(d); return '%d px (x %d to %d, y %d to %d; largest step on a channel %d)' % (n, xs.min(), xs.max(), ys.min(), ys.max(), int(np.abs(A - B).max())), n
print('(a) px that differ at all, the one-draw pair against the pair as it stands:')
for t in ('rough', 'film'):
    for f in ('rest_close', 'rest_seat', 'peak_close', 'peak_seat', 'speech_close', 'speech_seat', 'hold_close', 'hold_seat', 'jaw1_close', 'jaw1_seat', 'spoken_close', 'spoken_seat'):
        if not os.path.exists(os.path.join(O, 'one_%s_%s.png' % (t, f))): print('  %s %s: NOT DRAWN' % (t, f)); red += 1; continue
        s, n = cmp('two_%s_%s' % (t, f), 'one_%s_%s' % (t, f)); red += n > 0; print('  %s %s: %s  %s' % (t, f, s, 'GREEN' if n == 0 else 'RED'))
    if os.path.exists(os.path.join(O, 'twoagain_%s_peak_close.png' % t)):
        s, n = cmp('two_%s_peak_close' % t, 'twoagain_%s_peak_close' % t); print('  check, %s peak close, the pair as it stands drawn twice: %s' % (t, s))
print('(b) draws under donnie_head_mount in a pass, by the renderer:')
for t in ('rough', 'film'):
    for p in ('two', 'one'):
        seen = {}
        for f in sorted(glob.glob(os.path.join(O, '%s_%s_*.png.draws.json' % (p, t)))):
            d = json.load(open(f)); passes = d['passes']
            sig = '; '.join('pass %d: %d draws, of his head file %d (%s)%s' % (i + 1, len(v), sum(1 for x in v if x in HEADFILE), ', '.join(v), '' if len(set(v)) == len(v) else ' SOME TWICE') for i, (k, v) in enumerate(sorted(passes.items(), key=lambda q: int(q[0]))))
            um = ', '.join('%s%s' % (m['name'], '' if m['visible'] else ' (not seen)') for m in d['underMount'])
            seen.setdefault((len(passes), sig, um, len(d['errors'])), []).append(os.path.basename(f).split('.png')[0])
        for (np_, sig, um, er), fs in seen.items():
            print('  %s %s, %d stills (%s): %d passes held a draw of his; %s | under the mount: %s | page errors %d' % (p, t, len(fs), ', '.join(x.split('_', 2)[2] for x in fs), np_, sig[:900], um, er))
print('bar (a): %s' % ('GREEN' if red == 0 else 'RED in %d frames' % red))
