"""line_dark_set.py <out json>   (run from the tree, PYTHONDONTWRITEBYTECODE=1)

Cuts the points of the ONE trial of scratch/line_dark.bars.txt (opened by the lead's B5471 (3)) exactly as the sum
scratch skin_paint/line_dark_sum.py (scratch/vince_head_second-tools, 1f7bf6d3) cut them, by running that file's own
lines up to its sets: on each tier the REST set (the points behind the lips that the line's row shows at rest from seat1
across film x 641..644 with the island's four points, rough the 11 middle columns) and the LAUGH set (the points behind
the lips in the first mouth's builder's three rest boxes). It writes the points with each one's stored COLOR_0, its kind
and the k of its tier. It writes no file of the head. The k are the lead's choice of rule (B5471 (3): the value of the
widest margin by the sum against all four lines), said with their margins in the json and in the mail before the make:
film 0.20, rough 0.45. Written 4:31:00 PM MT, Dec 9, 2026, after the bars (cf33d839)."""
import sys, io, json, contextlib, subprocess
SRC = open('/tmp/vh/linedark/line_dark_sum.py').read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index('import sys, io, json'):SRC.index("# the sum's own error")], ns)
K = {'film': 0.20, 'rough': 0.45}; CN = ns['CN']; out = {'what': 'the points and the k of the ONE trial of scratch/line_dark.bars.txt; COLOR_0 three colours times k, rounded as numpy rounds; nothing else is written',
  'marginsByTheSum': {'film': 'k 0.20: second line 8.6 against 20 (0.25: 10.7, 0.15: 11.3; 0.30: 15.3, 0.10: 18.6; over 20 at 0.35 and at 0.05), first line 0.689 against 0.582537, row y 366 at every step',
                      'rough': 'k 0.45: first line 0.567 against 0.51 (0.51 reached at 0.80), second line 1.6 against 12.8556 (the least of the steps; 0.50: 2.1, 0.40: 2.0), row y 365; at 0.20 the row moves to y 366 and the second line reads 57.1, five steps away',
                      'theSumsOwnError': 'on the second form of the upper lip red against its draw: greatest 8 (film) and 11 (rough) levels on a px; rough second line 12.5 by the sum against 10.7 by the draw'}}
for t in ('film', 'rough'):
    d = ns['D'][t]; R = d['R']; cls = R['cls']; Cb = d['Cb']
    out[t] = {'placedBlob': subprocess.run(['git', 'hash-object', 'public/assets/men/vince-head.%s.glb' % t], capture_output=True, text=True, check=True).stdout.strip(), 'k': K[t],
              'restSet': [int(p) for p in d['rest']], 'laughSet': [int(p) for p in d['lset']],
              'points': [{'n': int(p), 'stored': [int(v) for v in Cb[p]], 'kind': CN[int(cls[p])]} for p in d['allset']]}
json.dump(out, open(sys.argv[1], 'w'), indent=0)
for t in ('film', 'rough'): print(t, '| points', len(out[t]['points']), '| rest set', len(out[t]['restSet']), '| laugh set', len(out[t]['laughSet']), '| k', out[t]['k'], '| placed blob', out[t]['placedBlob'])
