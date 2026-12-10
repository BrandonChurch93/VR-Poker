"""SCRATCH t2_lowlip.py (B5905 (6), a read, no bar): by files alone, how much of Donnie's lower teeth stands over his lower lip's skin with jawOpen at 0.6 and nothing else posed
(the laugh's peak holds other shapes too; this read leaves them out and says so). Head-file mm, in the band |x| < 8 mm. Lower lip's skin here: skin points (_PART 0, or every point of a
head's own file) in front (z > 10 mm) whose jawOpen step in y is under -10 mm a whole jawOpen, i.e. points that go down with the jaw; its top = the largest y of them when posed.
  python3 -B t2_lowlip.py <glbio dir> <label=glb> ..."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
for a in sys.argv[2:]:
    lab, p = a.split('=', 1); g, b = glbio.load(p); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P = A['POSITION'].astype(float)
    part = np.round(A['_PART'][:, 0]).astype(int) if '_PART' in A else np.zeros(len(P), int); J = D['targets'][D['names'].index('jawOpen')].reshape(-1, 3)
    out = []
    for w in (0.0, 0.6):
        Q = P + w * J; m = (part == 0) & (np.abs(P[:, 0]) < 0.008) & (P[:, 2] > 0.010) & (J[:, 1] < -0.010) & (P[:, 1] > -0.115); lip = Q[m, 1].max() * 1000; k = np.nonzero(m)[0][np.argmax(Q[m, 1])]
        s = 'jawOpen %.1f: lower lip\'s skin top y %+.2f (z %+.1f, %d points)' % (w, lip, Q[k, 2] * 1000, int(m.sum()))
        try:
            T = glbio.read_draw(g, b, 'teeth_lower'); TP = T['attrs']['POSITION'].astype(float); TJ = T['targets'][T['names'].index('jawOpen')].reshape(-1, 3) if 'jawOpen' in T['names'] else 0
            TQ = TP + w * TJ; tm = np.abs(TP[:, 0]) < 0.008; top = TQ[tm, 1].max() * 1000; s += '; lower teeth\'s top y %+.2f; the teeth stand over the lip\'s top by %.2f mm' % (top, top - lip)
            U = glbio.read_draw(g, b, 'teeth_upper'); UP = U['attrs']['POSITION'].astype(float); um = np.abs(UP[:, 0]) < 0.008; s += '; upper teeth y %+.2f to %+.2f (%.2f tall)' % (UP[um, 1].min() * 1000, UP[um, 1].max() * 1000, (UP[um, 1].max() - UP[um, 1].min()) * 1000)
        except Exception as e: s += '; no teeth draws in this file'
        out.append(s)
    print('%s:\n   %s' % (lab, '\n   '.join(out)))
