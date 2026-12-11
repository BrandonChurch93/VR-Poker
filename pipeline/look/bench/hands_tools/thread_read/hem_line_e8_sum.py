# hem_line_e8_sum.py: the print t_hem_line_e8.txt (proj_view.py's sum, ring by ring, on the standing corners op_ and the eighth way's op9a2_)
# drawn into one table, and beside it each ring's own move in the room between the two (from the same held corners). No still opened.
import re, json, numpy as np
T = '/tmp/wp/thr2'; rows = {}; cur = None
for l in open('/tmp/wp/e8r/t_hem_line_e8.txt'):
    if l.startswith('## '): cur = l.split()[1:]; continue
    m = re.match(r'(\w+) (\w+?)_\w+: the ring at v ([\d.]+): (\d+) corners, widths ([\d.]+) and ([\d.]+) mm, off its plane by ([\d.]+) mm at most \| the eye is (\d+) mm away \| the eye\'s way meets the ring\'s plane at ([\d.]+)', l)
    if m: key = (m.group(1), m.group(2), m.group(3), cur[0]); rows[key] = dict(n=int(m.group(4)), w=(float(m.group(5)), float(m.group(6))), off=float(m.group(7)), ang=float(m.group(9))); last = key; continue
    m = re.search(r'its corners facing the eye: (\d+) of (\d+), a line (\d+) px end to end that rises ([\d.]+) px', l)
    if m: rows[last].update(fac=int(m.group(1)), L=int(m.group(3)), rise=float(m.group(4))); continue
    m = re.search(r'deep rises ([\d.]+) px by that angle alone', l)
    if m: rows[last]['alone'] = float(m.group(1)); continue
    if l.strip() and not l.startswith('   ') and cur: print('NOT PARSED:', cur, l[:150])
def mv(tier, side, v):
    D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); out = []
    key = side + ('_hand' if tier == 'rough' else '_denim_cuff'); m = D[key]
    A = np.array(json.load(open(f'{T}/op_{tier}/corners.json'))['meshes'][key]['rows']); B = np.array(json.load(open(f'{T}/op9a2_{tier}/corners.json'))['meshes'][key]['rows'])
    s = np.ones(len(A), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    vs = (1 - A[:, 2]) if tier == 'film' else (0.9798 - A[:, 2]) / 0.67; q = np.where(s & (np.abs(vs.round(4) - v) < 0.00015))[0]
    d = 1000 * np.linalg.norm(B[q, 7:10] - A[q, 7:10], axis=1); p = np.hypot(B[q, 3] - A[q, 3], B[q, 4] - A[q, 4]); see = A[q, 6] > 0
    return d.max(), np.median(d), p.max(), (p[see].max() if see.any() else 0.0)
for tier in ('rough', 'film'):
    for side in ('left', 'right'):
        print('== %s %s | v | off its plane mm: stands, tip | angle: stands, tip | facing line rises px: stands, tip (less) | by the angle alone px: stands, tip | the form holds px: stands, tip | the ring moves in the room mm: most, median | as seen px: most, most of the facing' % (tier, side))
        for v in sorted({k[2] for k in rows if k[0] == tier and k[1] == side}):
            a = rows.get((tier, side, v, 'op')); b = rows.get((tier, side, v, 'op9a2'))
            if not a or not b or 'rise' not in a or 'rise' not in b: print('   %s: no one seen line (%s | %s)' % (v, a, b)); continue
            m = mv(tier, side, float(v))
            print('   %s | %.2f, %.2f | %.1f, %.1f | %.1f, %.1f (%+.1f) | %.1f, %.1f | %.1f, %.1f | %.2f, %.2f | %.2f, %.2f' % (v, a['off'], b['off'], a['ang'], b['ang'], a['rise'], b['rise'], b['rise'] - a['rise'], a['alone'], b['alone'], a['rise'] - a['alone'], b['rise'] - b['alone'], m[0], m[1], m[2], m[3]))
