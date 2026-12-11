#!/usr/bin/env python3
# c115r.py <c115 log> <c114r.py> <c114 log> <c113 log> <c114.lowest> <c114.prog> <fit json> <c115.lowest> <c115.prog> <turn of the draw> [limit of print lines, default 40]
# The reader of the measuring draw c115 (B6464 (4)). At rest: it reads kept logs and small files, runs no test,
# draws nothing, writes no file, moves no number. c114r.py is run as it stands with its print kept back, for its
# px, its three carries L, C, G and its stand-ins; then the c115 log is read:
#   X1 the head line; X2 the first still taken again; X3 the turned still against the first;
#   the px set against c114's; the first still's Lum against c114's; X4 the outline's mean Lum with the normals turned;
#   X5 each px with the normals turned against the three carries: mean with sign, mean without sign, the largest;
#   whether a px moves along the line: the measured change of lit over paint on the change of sky share;
#   X6 the rows by their own rules from the page's own lines, c114 (the key's turn) beside c115 (the draw's turn);
#   X7 the clock, the disk, the memory.
# The print stops at the limit and says how many lines it left out.
import io, contextlib, re, sys
import numpy as np
L15, rpy, l14, l13, low14, prog14, fitp, low15, prog15 = sys.argv[1:10]
TURN = float(sys.argv[10]); LIM = int(sys.argv[11]) if len(sys.argv) > 11 else 40
G = {'__name__': 'c114r_kept_back'}; old = sys.argv; sys.argv = [rpy, l14, l13, low14, prog14, fitp, '400', '30', '20']
try:
    with contextlib.redirect_stdout(io.StringIO()):
        try: exec(compile(open(rpy).read(), rpy, 'exec'), G)
        except SystemExit: pass
finally: sys.argv = old
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1300] + (' ...[%d letters left out]' % (len(s) - 1300) if len(s) > 1300 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
keys, lit14, paint, onT, share_at, s0, b, carry, reads, band, deg, rows, tests = (G[k] for k in ('keys', 'lit', 'paint', 'onT', 'share_at', 's0', 'b', 'carry', 'reads', 'band', 'deg', 'rows', 'tests'))
a15 = open(L15, errors='replace').read().split('\n'); a14 = open(l14, errors='replace').read().split('\n')
r15, r14 = rows(a15), rows(a14)
red15 = [i + 1 for i, (m, _) in enumerate(r15) if m == '×']; red14 = [i + 1 for i, (m, _) in enumerate(r14) if m == '×']
moved = [i + 1 for i in range(min(len(r14), len(r15))) if r14[i][0] != r15[i][0]]
fore = [1, 5, 8, 9, 12, 13, 15]
out('THE ROWS\' STATES (forecast: 7 failed, 9 passed; reds by place 1, 5, 8, 9, 12, 13, 15): c115 "%s"; rows read %d; red by place %s; at the key\'s turn (c114) %s; rows whose state differs from c114\'s, by place: %s; RED AGAINST THE FORECAST, by place: %s; green against the forecast: %s -> %s' % (tests(a15), len(r15), red15, red14, moved if moved else 'none', [q for q in red15 if q not in fore] or 'none', [q for q in fore if q not in red15] or 'none', 'HELD' if red15 == fore and len(r15) == 16 else 'MISSED'))
tmo = [s.strip()[:200] for s in a15 if 'timed out' in s.lower()]
if tmo: out('A ROW FAILED BY TIME: %d lines; the first: %s' % (len(tmo), tmo[0]))
s15 = [s for s in a15 if '[mouthpage SCRATCH' in s]
fail = [s for s in s15 if 'the print failed' in s]
if fail: out('A PRINT FAILED: ' + fail[0][-300:])
head = [s for s in s15 if 'c115 head line: ' in s]
if not head: out('X1 MISSED: no c115 head line in the log; the block did not take the page\'s still again, or the page stopped. Nothing more is read.'); done()
h = head[0].split('c115 head line: ')[1].split('; each px:')[0]
out('X1 (forecast: the block takes the page\'s still a second and a third time; the head line is printed): the head line: %s -> %s' % (h[:900], 'HELD' if 'not taken' not in h else 'MISSED'))
m = re.search(r'(\d+) channel values of (\d+) differ from the first, the most by (\d+)', h)
if m: out('X2 (forecast: the first still comes back px for px, 0 channel values differ): %s of %s channel values differ, the most by %s -> %s' % (m.group(1), m.group(2), m.group(3), 'HELD' if m.group(1) == '0' else 'MISSED'))
m = re.search(r'(\d+) px differ inside the row\'s box and (\d+) outside it, the most by (\d+)', h)
if m: out('X3 (forecast: more than 2,000 px differ inside the row\'s box; outside it UNKNOWN): %s px inside, %s px outside, the most by %s in a channel -> %s' % (m.group(1), m.group(2), m.group(3), 'HELD' if int(m.group(1)) > 2000 else 'MISSED'))
p15 = {}
for s in s15:
    if 'c115 px: ' not in s: continue
    for tok in s.split('c115 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$', tok)
        if q: p15[(int(q.group(1)), int(q.group(2)))] = [int(q.group(k)) for k in range(3, 9)]
have = [k in p15 for k in keys]
out('THE PX: c115 prints %d outline px; of c114\'s %d px on a triangle, %d stand in c115 at the same place' % (len(p15), len(keys), sum(have)))
if not all(have): out('the px sets differ; the sums below are not made'); done()
P = np.array([p15[k] for k in keys], dtype=float); w = np.array([0.299, 0.587, 0.114])
lit0 = P[:, 0:3] @ w; Lm = P[:, 3:6] @ w
d0 = np.abs(lit0 - lit14)
out('THE FIRST STILL against c114\'s draw (the same film, the key\'s own turn), px by px in Lum by the readers\' weights: apart %.3f in the mean, %.3f at the most (c114 prints one place) -> %s' % (d0.mean(), d0.max(), 'the same draw' if d0.max() <= 0.06 else 'NOT the same'))
out('X4 (forecast: the outline\'s mean Lum with the normals turned 163.5 to 166.0): measured %.2f over %d px (first still %.2f); on teeth_upper alone %.2f over %d px (first still %.2f) -> %s' % (Lm.mean(), len(keys), lit0.mean(), Lm[onT].mean(), int(onT.sum()), lit0[onT].mean(), 'HELD' if 163.5 <= Lm.mean() <= 166.0 else 'MISSED'))
names = {'L': 'the line', 'C': 'the curve of ten lots', 'G': 'the line before the screen\'s curve'}
ok5 = True; rs = {}
for hw in ('L', 'C', 'G'):
    c = carry(TURN, hw); d = Lm - c; dT = d[onT]; rs[hw] = reads(c)
    out('X5 %s (%s), measured less carried, in Lum: all %d px: mean with sign %+.2f, mean without sign %.2f, the largest %.1f; teeth_upper\'s %d px: %+.2f, %.2f, %.1f; the px within 2 Lum: %.3f, within 5: %.3f' % (hw, names[hw], len(d), d.mean(), np.abs(d).mean(), np.abs(d).max(), len(dT), dT.mean(), np.abs(dT).mean(), np.abs(dT).max(), float((np.abs(d) <= 2).mean()), float((np.abs(d) <= 5).mean())))
    if not (np.abs(d).mean() < 3 and np.abs(d).max() < 20): ok5 = False
dn = Lm - lit0
out('X5 (forecast: mean without sign under 3 Lum by each way, the largest under 20) -> %s. Beside, the change itself, measured turned less first: mean with sign %+.2f, without sign %.2f, the largest %.1f; px on the head\'s draw (%d): the largest change %.1f' % ('HELD' if ok5 else 'MISSED', dn.mean(), np.abs(dn).mean(), np.abs(dn).max(), int((~onT).sum()), float(np.abs(dn[~onT]).max()) if (~onT).any() else 0.0))
st = share_at(TURN); ds = (st - s0)[onT]; dy = ((Lm - lit0) / np.maximum(paint, 1e-9))[onT]
k0 = float((dy * ds).sum() / (ds * ds).sum()); k1, c1 = np.polyfit(ds, dy, 1); rr = float(np.corrcoef(ds, dy)[0, 1])
out('DOES A PX MOVE ALONG THE LINE: over teeth_upper\'s px, the measured change of lit over paint on the change of sky share (mean change of share %+.4f, from %+.4f to %+.4f): slope through nothing %.3f; slope with a start %.3f, start %+.4f, r %.2f; the line L\'s slope across px at one turn is %.3f. Measured slope over L\'s: %.2f' % (ds.mean(), ds.min(), ds.max(), k0, k1, c1, rr, b, k0 / b))
order = np.argsort(s0[onT]); lots = np.array_split(order, 5); cs = {hw: (carry(TURN, hw) - lit14)[onT] for hw in 'LCG'}; dnT = dn[onT]
out('   by fifths of teeth_upper\'s px by share at the key\'s turn (share: measured change in Lum | carried by L, C, G): %s' % ' ; '.join('%.2f: %+.1f | %+.1f, %+.1f, %+.1f' % (s0[onT][l].mean(), dnT[l].mean(), cs['L'][l].mean(), cs['C'][l].mean(), cs['G'][l].mean()) for l in lots))
vm = reads(Lm)
out('THE READER\'S STAND-INS on the measured px beside the carries L, C, G: row 7 %.3f | %.3f, %.3f, %.3f; row 3 left %.3f | %.3f, %.3f, %.3f; row 3 right %.3f | %.3f, %.3f, %.3f; row 6 left %.3f | %.3f, %.3f, %.3f; row 6 right %.3f | %.3f, %.3f, %.3f; outline px at Lum 100 or under in the right tenth %d | %d, %d, %d' % tuple([vm[1]] + [rs[q][1] for q in 'LCG'] + [vm[2]] + [rs[q][2] for q in 'LCG'] + [vm[3]] + [rs[q][3] for q in 'LCG'] + [vm[4]] + [rs[q][4] for q in 'LCG'] + [vm[5]] + [rs[q][5] for q in 'LCG'] + [vm[7]] + [rs[q][7] for q in 'LCG']))
def pick(a, pat):
    for s in a:
        if '[mouthpage] film' not in s: continue
        q = re.search(pat, s)
        if q: return ', '.join(q.groups())
    return 'not in the log'
mark = lambda r, i: ('RED' if r[i - 1][0] == '×' else 'green') if len(r) >= i else '?'
pats = [(7, 'row 7, teeth over lip (bar 0.936 to 1.036): the teeth\'s mean Lum, the ratio', r"the upper teeth a mean Lum of ([\d.]+) over.*?([\d.]+) against the copy's 0\.986"),
        (8, 'row 8, lip\'s fall (1.18 within 0.05): band, box, ratio', r"at a mean Lum of ([\d.]+) over the box.*? at ([\d.]+): ([\d.]+) against the copy's 1\.18"),
        (12, 'row 12, taper (left 0.443, right 0.697, within 0.06): left px, right px, middle px, left, right', r"a tenth \d+ columns: left ([\d.]+) px, right ([\d.]+) px, middle ([\d.]+) px: ([\d.]+) and ([\d.]+)"),
        (3, 'row 3, ends\' light (no more than 0.84 left, 0.72 right): left, right', r"ends' light ([\d.]+) and ([\d.]+)"),
        (6, 'row 6, fall into the corners (bars 0.78 and 0.75): left, right', r"film fall into the corners.*?: ([\d.]+) and ([\d.]+) \(bars 0\.78 and 0\.75\)"),
        (13, 'row 13, corners: the row as lit\'s px, its x from, to; dark px left, right, mouth px, left, right', r"green over 0\.7 of red, (\d+) px\) stands on x (\d+) to (\d+).*?outward of its ends (\d+) and (\d+) px of a mouth of (\d+) px: ([\d.]+) and ([\d.]+)"),
        (1, 'row 1, dark over the tooth tops (bar 0): px, columns', r"dark over the tops (\d+) px in (\d+) columns")]
out('THE ROWS BY THEIR OWN RULES, from the page\'s own lines; the key\'s turn (c114) -> the draw\'s turn %s (c115):' % TURN)
for i, nm, pat in pats: out('   %s: %s [%s] -> %s [%s]' % (nm, pick(a14, pat), mark(r14, i), pick(a15, pat), mark(r15, i)))
m7 = re.search(r"([\d.]+) against the copy's 0\.986", '\n'.join(s for s in a15 if '[mouthpage] film teeth over lip' in s))
m12 = re.search(r"middle [\d.]+ px: ([\d.]+) and ([\d.]+)", '\n'.join(s for s in a15 if '[mouthpage] film taper' in s))
if m7 and m12:
    r7, r12 = float(m7.group(1)), float(m12.group(2))
    out('X6 (forecast: row 7 reads 1.020 to 1.031 and turns green; row 12 right 0.642 to 0.657; row 3 green; row 6 keeps green; row 13 keeps RED; row 8 keeps RED): row 7 %.3f %s, %s; row 12 right %.3f %s; rows 3, 6, 13, 8: %s, %s, %s, %s -> %s' % (r7, 'inside the forecast' if 1.020 <= r7 <= 1.031 else 'OUTSIDE the forecast', mark(r15, 7), r12, 'inside the forecast' if 0.642 <= r12 <= 0.657 else 'OUTSIDE the forecast', mark(r15, 3), mark(r15, 6), mark(r15, 13), mark(r15, 8), 'HELD' if 1.020 <= r7 <= 1.031 and 0.642 <= r12 <= 0.657 and [mark(r15, q) for q in (7, 3, 6, 13, 8)] == ['green', 'green', 'green', 'RED', 'RED'] else 'MISSED'))
else: out('X6: row 7\'s or row 12\'s line is not in the log -> MISSED')
low = open(low15).read().strip(); prog = open(prog15).read()
mems = [int(q) for q in re.findall(r'memory (\d+)', prog)]; cap = re.search(r'CAP ended after (\d+) s', prog); clocks = re.findall(r'(\d+:\d\d:\d\d [AP]M) memory', prog)
lowN = int(re.match(r'(\d+)', low).group(1)) if re.match(r'(\d+)', low) else -1
out('X7 (forecast: 640 to 780 s; lowest disk 3,150 MB or more; memory over 6,000 MB): the chain\'s clock reads %s to %s; the page\'s own run %s s; lowest disk %s; memory at the chain\'s reads %s -> %s' % (clocks[0] if clocks else '?', clocks[-1] if clocks else '?', cap.group(1) if cap else '?', low, mems, 'HELD' if cap and 640 <= int(cap.group(1)) <= 780 and lowN >= 3150 and mems and min(mems) > 6000 else 'MISSED'))
out('WHAT THIS IS NOT: one draw at one turn, with the normals turned in the page\'s memory by the reader\'s own sum. A make at that turn is not drawn; whether a made file\'s normals equal these is UNKNOWN. No value is named for placing.')
done()
