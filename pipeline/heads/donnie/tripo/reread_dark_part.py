#!/usr/bin/env python3
"""reread_dark_part.py: dark_part_of_each_eye.py again on one tier's seven still pairs, laid into dark_part_of_each_eye_on_the_page.json (B3437 (2)).

    python3 -B reread_dark_part.py --tier rough --stills DIR --marks DIR2 [--write]

DIR holds reread_eye_stills.sh's stills (n26/wb26, n26gl/wb26gl, n17/wb17, n13gl/wb13gl .TIER.png), the laugh's (n26/wb26, n13/wb13
.TIER.laugh.png, on gl) and ring_still.mjs's own close still on gl (nclose/wbclose .TIER.png); DIR2 holds wb.TIER.json, pupil_mark.py's
report of the whole-ball counting copy. Each key's entry is the tool's report as it writes it; the tier's headSha256 is the reports' one
head file. A key whose stills are not there yet is said and left as it stands, and then nothing is written. Says per key how many
values differ from the json as it stood. It draws nothing and judges nothing."""
import argparse, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--marks', required=True); ap.add_argument('--write', action='store_true'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, 'dark_part_of_each_eye_on_the_page.json'); J = json.load(open(P)); T = a.tier
PAIRS = {'rest_26.3_ss': ('n26.%s', 'wb26.%s'), 'rest_26.3_gl': ('n26gl.%s', 'wb26gl.%s'), 'rest_17_ss': ('n17.%s', 'wb17.%s'), 'rest_13.3_gl': ('n13gl.%s', 'wb13gl.%s'),
         'laugh_26.3_gl': ('n26.%s.laugh', 'wb26.%s.laugh'), 'laugh_13.3_gl': ('n13.%s.laugh', 'wb13.%s.laugh'), 'rest_close_gl': ('nclose.%s', 'wbclose.%s')}
def leaves(x, p=''):
    if isinstance(x, dict): return {q: v for k in x for q, v in leaves(x[k], p + '/' + k).items()}
    if isinstance(x, list): return {q: v for i, y in enumerate(x) for q, v in leaves(y, p + '/%d' % i).items()}
    return {p: x}
e = J['tiers'][T]; n = {}; missing = []
if set(k for k in e if k != 'headSha256') != set(PAIRS): sys.exit('the json holds keys this tool does not fill: %s' % sorted(set(e) ^ set(PAIRS) ^ {'headSha256'}))
for k, (nm, mk) in PAIRS.items():
    s, m = (os.path.join(a.stills, x % T + '.png') for x in (nm, mk))
    if not (os.path.exists(s) and os.path.exists(m)): missing.append(k); continue
    o = tempfile.mktemp(suffix='.json'); r = subprocess.run([sys.executable, '-B', os.path.join(H, 'dark_part_of_each_eye.py'), s, m, '--mark-report', os.path.join(a.marks, 'wb.%s.json' % T), '--report', o], capture_output=True, text=True)
    if r.returncode or not os.path.exists(o): sys.exit('%s: dark_part_of_each_eye.py stopped: %s' % (k, (r.stderr or r.stdout).strip().split('\n')[-1][:300]))
    n[k] = json.load(open(o)); os.remove(o); x, y = leaves(e[k]), leaves(n[k]); d = [q for q in sorted(set(x) | set(y)) if x.get(q, '-') != y.get(q, '-')]
    print(T, k, '%d values differ from the json as it stood (%d only in one)' % (len(d), sum(1 for q in d if (q in x) != (q in y))), '; '.join('%s %s' % (g['eye'] if 'eye' in g else i, json.dumps({w: g[w] for w in list(g)[1:7]})) for i, g in enumerate(n[k].get('eyesFromThePicturesLeft', [])))[:900])
if missing: print(T, 'no stills yet for', missing, '- nothing written'); sys.exit(0 if not a.write else 1)
sh = {v['headSha256'] for v in n.values()}
if len(sh) != 1: sys.exit('the reports are not of one head file')
n['headSha256'] = sh.pop(); J['tiers'][T] = {k: n[k] for k in e}
if a.write: json.dump(J, open(P, 'w'), indent=1); print('written')
