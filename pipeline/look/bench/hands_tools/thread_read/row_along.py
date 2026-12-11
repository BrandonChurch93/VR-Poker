# row_along.py: no picture opened. From row_own.py's profiles (row_prof.json): each row read ALONG its top line, column by column (1 px
# steps), with no median along it: the luma over the cuff's median and the red less blue at the 10th, 50th and 90th of 100 columns; the share
# of the row's length that reads as thread (red less blue over the half way between its 10th and 90th, as tests/hands.cuff-stitch.test.ts
# parts stitches from gaps); the share that reads pale (luma 1.15 of the cuff's or more); and the stitch's repeat (the first lag, past the
# first dip, at which the red less blue along the row is likest itself; 0 where there is none), in px and as a share of the twin rows' gap.
import json, numpy as np
D = json.load(open('/tmp/wp/thr2/row_prof.json'))
def along(r):
    lu, rb = np.array(r['alu']), np.array(r['arb']); q = np.percentile(lu, [10, 50, 90]); p = np.percentile(rb, [10, 50, 90]); mid = (p[0] + p[2]) / 2; on = rb > mid
    z = rb - rb.mean(); ac = [1.0] + [float(np.dot(z[:-k], z[k:]) / (np.linalg.norm(z[:-k]) * np.linalg.norm(z[k:]) + 1e-9)) for k in range(1, min(40, len(z) // 2))]
    lo = next((i for i in range(1, len(ac) - 1) if ac[i] <= ac[i - 1] and ac[i] < ac[i + 1]), None); k = next((i for i in range(lo + 1, len(ac) - 1) if ac[i] >= ac[i - 1] and ac[i] > ac[i + 1]), 0) if lo else 0; ac = [ac[k]] if k else [0.0]
    mx = np.array(r['amx']); r['mxq'] = np.percentile(mx, [10, 50, 90]); r['mxgap'] = float(np.median(mx[~on])) if (~on).any() else float('nan')
    return q, p, on.mean(), (lu >= 1.15).mean(), k, (max(ac) if ac else 0), float(np.median(lu[on])) if on.any() else float('nan'), float(np.median(lu[~on])) if (~on).any() else float('nan')
for gname, pick in (('the copies, at the top', lambda r: not r['name'].startswith('ours') and 'at its top' in r['tag']), ('ours on the own line, as laid', lambda r: r['name'].startswith('ours') and 'as laid' in r['tag'])):
    R = [(r, along(r)) for r in D if pick(r)]; print(gname)
    for r, (q, p, on, pale, k, likeness, lon, loff) in R:
        print('   %-26s %-20s %3d px | luma over the cuff: 10th %.2f, 50th %.2f, 90th %.2f | red less blue: %+4.0f, %+4.0f, %+4.0f | reads as thread %.2f of the length, pale %.2f | luma on the thread %.2f, in the gaps %.2f | repeat %d px = %.2f of the gap (likeness %.2f)' % (r['name'][:26], r['tag'][:20], len(r['alu']), q[0], q[1], q[2], p[0], p[1], p[2], on, pale, lon, loff, k, k / r['gap_px'], likeness))
    mq = [v for jj in range(3) for v in (min(r['mxq'][jj] for r, _ in R), max(r['mxq'][jj] for r, _ in R))] + [min(r['mxgap'] for r, _ in R), max(r['mxgap'] for r, _ in R)]
    print('   the palest luma within 0.0075 W of the top line, column by column: 10th %.2f to %.2f, 50th %.2f to %.2f, 90th %.2f to %.2f; in the gaps %.2f to %.2f' % tuple(mq))
    A = np.array([[q[0], q[1], q[2], on, pale, lon, loff, k / r['gap_px']] for r, (q, p, on, pale, k, likeness, lon, loff) in R]); f = lambda j: '%.2f to %.2f' % (A[:, j].min(), A[:, j].max())
    print('   in all: luma 10th %s, 50th %s, 90th %s | thread %s of the length, pale %s | luma on the thread %s, in the gaps %s | repeat %s of the gap' % (f(0), f(1), f(2), f(3), f(4), f(5), f(6), f(7)))
