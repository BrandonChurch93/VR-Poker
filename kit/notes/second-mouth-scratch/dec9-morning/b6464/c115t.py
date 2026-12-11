#!/usr/bin/env python3
# c115t.py (c114t.py with the turns in the two last lines printed with their half, B6464 (2); the sums are c114t.py to the letter) <c114r.py> <c114 log> <c113 log> <c114.lowest> <c114.prog> <fit json> <turns, commas> [limit, default 30]
# B6459 (3): one table on paper from the kept logs alone. No draw, no make, no file written, no number moved.
# c114r.py is run as it stands with its print kept back (its sums: the carry of each px's stored normal to a turn,
# and the three ways L, C, G of carrying the px's Lum), and for each turn asked the table gives:
#   row 7 by the three ways (bar 0.936 to 1.036);
#   row 12 right by the count's stand-in: the outline px at Lum 100 or under (page's weights by the means' ratio) in
#     the right tenth of the columns, against the count at the key's own turn; each px more is taken off the row as
#     lit's right tenth (its mean height and columns and the middle's height read from the log's own taper line):
#     (right - more / columns) / middle; the row's line is 0.697 - 0.06 = 0.637;
#   row 3 left by the three ways (a stand-in by the readers' weights; the test's rule: green at 0.84 or under).
# Then it says which turns hold row 7 inside its bar with row 12 right over 0.637 and row 3 left at 0.84 or under,
# by every way. The turns are places on a table; none is named for placing.
# The print stops at the limit and says how many lines it left out.
import io, contextlib, re, sys
rpy, l14, l13, low, prog, fitp, turns = sys.argv[1:8]
LIM = int(sys.argv[8]) if len(sys.argv) > 8 else 30
T = [float(q) for q in turns.split(',')]
G = {'__name__': 'c114r_kept_back'}; old = sys.argv; sys.argv = [rpy, l14, l13, low, prog, fitp, '400', '30', '20']
try:
    with contextlib.redirect_stdout(io.StringIO()):
        try: exec(compile(open(rpy).read(), rpy, 'exec'), G)
        except SystemExit: pass
finally: sys.argv = old
lines = []
def out(s): lines.append(s)
carry, reads, ci, nc, tenth, PW, deg = (G[k] for k in ('carry', 'reads', 'ci', 'nc', 'tenth', 'PW', 'deg'))
tp = [s for s in open(l14, errors='replace').read().split('\n') if '[mouthpage] film taper on' in s]
m = re.search(r'a tenth (\d+) columns: left ([\d.]+) px, right ([\d.]+) px, middle ([\d.]+) px: ([\d.]+) and ([\d.]+)', tp[0]) if tp else None
if not m: print('no taper line in the log; no table'); print('(0 lines left out of 1; limit %d)' % LIM); sys.exit(0)
tk, rightPx, midPx, rightNow = int(m.group(1)), float(m.group(3)), float(m.group(4)), float(m.group(6))
LINE12 = 0.697 - 0.06
base = reads(carry(deg, 'L')); n0 = base[7]
out('c114r.py run as it stands, its print kept back. The key reads %.1f degrees. The log\'s taper line: a tenth %d columns, right %.1f px, middle %.1f px, right over middle %.3f (the row\'s own); row 12 right\'s line %.3f. Outline px at Lum 100 or under in the right tenth at the key\'s turn: %d. Checks at the key\'s turn: row 7 %.3f, row 3 left %.3f.' % (deg, tk, rightPx, midPx, rightNow, LINE12, n0, base[1], base[2]))
out('turn: row 7 by L, C, G | row 12 right by the count\'s stand-in by L, C, G (px more in the right tenth) | row 3 left by L, C, G | does the turn hold all three by every way')
holds = []
for t in T:
    v = {h: reads(carry(t, h)) for h in ('L', 'C', 'G')}
    r7 = [v[h][1] for h in 'LCG']; more = [v[h][7] - n0 for h in 'LCG']; r12 = [(rightPx - q / tk) / midPx for q in more]; r3 = [v[h][2] for h in 'LCG']
    ok7 = all(0.936 <= q <= 1.036 for q in r7); ok12 = all(q > LINE12 for q in r12); ok3 = all(q <= 0.84 for q in r3)
    if ok7 and ok12 and ok3: holds.append(t)
    out('%4.1f: %.3f, %.3f, %.3f %s | %.3f, %.3f, %.3f (%d, %d, %d) %s | %.3f, %.3f, %.3f %s | %s' % (t, r7[0], r7[1], r7[2], 'all inside' if ok7 else ('all outside' if all(not (0.936 <= q <= 1.036) for q in r7) else 'NOT by every way'), r12[0], r12[1], r12[2], more[0], more[1], more[2], 'all over' if ok12 else ('all at or under' if all(q <= LINE12 for q in r12) else 'NOT by every way'), r3[0], r3[1], r3[2], 'all at 0.84 or under' if ok3 else ('all over 0.84' if all(q > 0.84 for q in r3) else 'NOT by every way'), 'YES' if ok7 and ok12 and ok3 else 'no'))
out('Turns of the table that hold row 7 inside its bar, row 12 right over %.3f and row 3 left at 0.84 or under (the test\'s rule: green at or under its bar), by every way: %s.' % (LINE12, ', '.join('%g' % t for t in holds) if holds else 'NONE'))
out('The least edge at each such turn (row 7 under 1.036, row 12 right over %.3f, row 3 left under 0.84): %s' % (LINE12, '; '.join('%g: %.3f, %.3f, %.3f' % (t, 1.036 - max(reads(carry(t, h))[1] for h in 'LCG'), min((rightPx - (reads(carry(t, h))[7] - n0) / tk) / midPx for h in 'LCG') - LINE12, 0.84 - max(reads(carry(t, h))[2] for h in 'LCG')) for t in holds) if holds else 'none'))
out('WHAT THE TABLE IS NOT: a forecast by stand-ins from one draw at one turn, not a measure. Row 12 right\'s stand-in counts px by Lum alone, without the green rule and the join, and holds the middle at its height. Row 3 left is by the readers\' weights. Rows 1, 5, 9, 13 are not carried.')
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
for s in lines[:LIM]: print(s[:1000] + (' ...[%d letters left out]' % (len(s) - 1000) if len(s) > 1000 else ''))
print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM))
