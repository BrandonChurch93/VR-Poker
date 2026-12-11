#!/usr/bin/env python3
# c125.py <film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit>
# B6573 (3): by file and by sum, no draw, no make. Writes nothing. See c125.words.txt.
# It runs c123.py's own first part (the file's read, the lay through the printed matrices, the front triangle at a px,
# row 1's px, c112's print) and c123.py's lamps and light sum, both to the letter out of /tmp/l99/c123.py (on the branch
# as b6534/c123.py), with the log of c124 in c120's place (its eye line is the page's own camera).
# Then: (1) the probe's own three normals made anew from the file by the probe's rule (one rest place to 1 micrometre,
# one normal, all parts; faces weighed by size; turned = the stored normal turned by rest1 > moved1), CHECKED against the
# probe's own print (places, faces, the three mean angles, points turned over 1 degree);
# (2) the sum's score against the page: at each skin px of row 1, for each arm, does the sum say lighter or darker as the
# page's block does; (3) the high end's 7 skin px light by light, stored against turned; (4) the new dark columns of
# turned: what the test's rule reads there on the first still and on turned, and what the lay and the sum say of the new px.
import sys, re
import numpy as np
SRC = open('/tmp/l99/c123.py').read().split('\n')
a = [k for k, s in enumerate(SRC) if s.startswith('import sys')][0]; b = [k for k, s in enumerate(SRC) if s.startswith('# his +x')][0]
exec('\n'.join(SRC[a:b]))
a = [k for k, s in enumerate(SRC) if s.startswith('ang = lambda')][0]; b = [k for k, s in enumerate(SRC) if s.startswith('rows = []; lampsum')][0]
hd = D['head']
exec('\n'.join(s for s in SRC[a:b] if not s.startswith('NM = ')))
NM = np.linalg.inv(hd['M'][:3, :3]).T
lines.clear()
P0, P1, tri = hd['P0'], hd['P1'], hd['tri']
key = {}; grp = np.zeros(len(P0), dtype=int)
for i, p in enumerate(P0): grp[i] = key.setdefault('%.6f,%.6f,%.6f' % tuple(p), len(key))
def smooth(P):
    fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); acc3 = np.zeros((len(key), 3))
    for k in range(3): np.add.at(acc3, grp[tri[:, k]], fn)
    n = acc3[grp]; l = np.linalg.norm(n, axis=1, keepdims=True); return n / np.where(l > 0, l, 1)
N0 = hd['N'] / np.maximum(np.linalg.norm(hd['N'], axis=1, keepdims=True), 1e-30); SR = smooth(P0); SM = smooth(P1)
def turn(a, b, v):
    ax = np.cross(a, b); s = np.linalg.norm(ax); c = float(a @ b)
    if s < 1e-12: return v
    ax = ax / s; return v * c + np.cross(ax, v) * s + ax * float(ax @ v) * (1 - c)
NT = np.array([turn(SR[i], SM[i], N0[i]) for i in range(len(N0))])
dg = lambda A, B: np.degrees(np.arccos(np.clip(np.sum(A * B, axis=1), -1, 1)))
said = [s for s in pr if s.startswith('p1 head: ')]
mine = 'places %d; triangles %d; against rest1 %.2f, against moved1 %.2f, against turned %.2f degrees; points turned over 1 degree %d' % (len(key), len(tri), dg(N0, SR).mean(), dg(N0, SM).mean(), dg(N0, NT).mean(), int(np.sum(dg(N0, NT) > 1)))
q = re.search(r'places (\d+); triangles (\d+);.*against rest1 ([\d.]+), against moved1 ([\d.]+), against turned ([\d.]+) degrees; points turned over 1 degree (\d+)', said[0]) if said else None
same = bool(q) and int(q.group(1)) == len(key) and int(q.group(2)) == len(tri) and abs(float(q.group(3)) - dg(N0, SR).mean()) < 0.02 and abs(float(q.group(4)) - dg(N0, SM).mean()) < 0.02 and abs(float(q.group(5)) - dg(N0, NT).mean()) < 0.02 and abs(int(q.group(6)) - int(np.sum(dg(N0, NT) > 1))) <= 12
out('G1, THE TOOL\'S OWN CHECK, the probe\'s three normals made anew from the file: mine: %s; the probe\'s print: %s. %s' % (mine, ('places %s; triangles %s; rest1 %s, moved1 %s, turned %s; over 1 degree %s' % q.groups()) if q else 'not found', 'HELD' if same else 'MISSED: I lean on no sum below'))
# the blocks of c124
X0, X1, Y0, Y1 = 774, 905, 518, 558; BW, BH = X1 - X0 + 1, Y1 - Y0 + 1; blk = {}
for s in pr:
    m = re.match(r'^p1 block (\w+): ([0-9a-f]+)$', s)
    if m and len(m.group(2)) == BW * BH * 6:
        h = m.group(2); blk[m.group(1)] = np.array([int(h[k:k + 2], 16) for k in range(0, len(h), 2)], dtype=float).reshape(BH, BW, 3) @ W709
if 'first' not in blk or 'turned' not in blk: out('no blocks in the log'); done()
L = lambda nm, bx, y: float(blk[nm][y - Y0, bx + 642 - X0])
ARMS = (('rest1', SR), ('moved1', SM), ('turned', NT))
def at_px(bx, y):
    f = front(bx + 642 + 0.5, y + 0.5)
    if f is None: return None
    z, nm, t, w = f
    if nm != 'head': return dict(nm=nm, what=nm)
    i = tri[t]; pt = int(i[int(np.argmax(w))]); G = w[0] * hd['W'][i[0]] + w[1] * hd['W'][i[1]] + w[2] * hd['W'][i[2]]
    def nrm(N):
        n = NM @ (w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]); return n / np.linalg.norm(n)
    r = dict(nm=nm, what='head ' + PN.get(int(hd['part'][pt]), '?'), G=G, pts=[int(v) for v in i], n0=nrm(N0)); r['E0'], r['by0'] = light(G, r['n0'], 'A')
    for an, N in ARMS: r['n_' + an] = nrm(N); r['E_' + an], r['by_' + an] = light(G, r['n_' + an], 'A')
    return r
# (2) the sum's score against the page
skinpx = [(x, y) for x, y, inside in rowpx if (x, y) in c112 and c112[(x, y)]['draw'] == 'head' and 'skin' in c112[(x, y)]['part']]
out('G2, row 1\'s skin px by the page\'s own ray (c112): %d (26 said in Mail 489); low end %d, high end %d' % (len(skinpx), sum(1 for p in skinpx if p[0] <= 142), sum(1 for p in skinpx if p[0] >= 256)))
sc = {}; rows = []
for x, y in skinpx:
    r = at_px(x, y)
    if r is None or r['nm'] != 'head': sc.setdefault('no head triangle in the lay', []).append((x, y)); continue
    rows.append((x, y, r))
    for an, N in ARMS:
        dp = L(an, x, y) - L('first', x, y); ds = r['E_' + an] - r['E0']; e = 'low' if x <= 142 else 'high'
        k = (an, e); v = sc.setdefault(k, [0, 0, 0]); v[0] += 1
        if abs(dp) < 3: v[2] += 1
        elif (dp > 0) == (ds > 0): v[1] += 1
out('THE SUM\'S SCORE AGAINST THE PAGE (px where the page moves 3 Lum or more: does the sum say the same way; G3 forecast: turned low end 15 or more of 16 to 19, high end 3 or fewer of 7): %s; px with no head triangle at the middle in the lay: %s' % ('; '.join('%s %s end: the same way on %d of %d (page still on %d of %d px)' % (k[0], k[1], v[1], v[0] - v[2], v[2], v[0]) for k, v in sorted((kv for kv in sc.items() if isinstance(kv[0], tuple)))), sc.get('no head triangle in the lay', [])))
# (3) the high end light by light
nm_of = {Lp['k']: Lp['name'].split('.')[-1] for Lp in lamps}
def lamps_said(r, an):
    ks = sorted(k for k in r['by0'] if max(r['by0'][k], r['by_' + an][k]) > 0.0005)
    return ', '.join('L%d %s %.4f>%.4f' % (k, nm_of[k], r['by0'][k], r['by_' + an][k]) for k in ks) or 'no lamp reaches it either way'
up = np.array([0, 1.0, 0])
for x, y, r in rows:
    if x < 256: continue
    lv = [(Lp['at'] - r['G']) / np.linalg.norm(Lp['at'] - r['G']) for Lp in lamps if Lp['k'] == 5][0]
    out('HIGH END px %d,%d (%s, points %s): the page: Lum %.0f first > %.0f turned (rest1 %.0f, moved1 %.0f). Stored normal to turned: %.1f degrees. Angle with straight up: stored %.1f, turned %.1f. Angle with the way to L5 man-fill-donnie: stored %.1f, turned %.1f. Angle with the way to the eye: stored %.1f, turned %.1f. LIGHT BY LIGHT, stored>turned: %s. Sum %.4f>%.4f; by a 2.2 curve the sum would put the px at %.0f Lum' % (
        x, y, r['what'], r['pts'], L('first', x, y), L('turned', x, y), L('rest1', x, y), L('moved1', x, y), ang(r['n0'], r['n_turned']), ang(r['n0'], up), ang(r['n_turned'], up), ang(r['n0'], lv), ang(r['n_turned'], lv), ang(r['n0'], EYE - r['G']), ang(r['n_turned'], EYE - r['G']),
        lamps_said(r, 'turned'), r['E0'], r['E_turned'], L('first', x, y) * (r['E_turned'] / r['E0']) ** (1 / 2.2) if r['E0'] > 0 else float('nan')))
lo = [r for x, y, r in rows if x <= 142]
if lo: out('LOW END, the %d skin px in the mean, for a like read: stored to turned %.1f degrees; angle with straight up stored %.1f, turned %.1f; sum %.4f>%.4f; lamps in the mean, stored>turned: %s' % (len(lo), np.mean([ang(r['n0'], r['n_turned']) for r in lo]), np.mean([ang(r['n0'], up) for r in lo]), np.mean([ang(r['n_turned'], up) for r in lo]), np.mean([r['E0'] for r in lo]), np.mean([r['E_turned'] for r in lo]),
    ', '.join('L%d %.4f>%.4f' % (k, np.mean([r['by0'][k] for r in lo]), np.mean([r['by_turned'][k] for r in lo])) for k in sorted(nm_of) if max(np.mean([r['by0'][k] for r in lo]), np.mean([r['by_turned'][k] for r in lo])) > 0.0005)))
# (4) the new dark columns
run = {}
for bx, ys in ol.items():
    top = min(ys); end = top
    while end + 1 in ys: end += 1
    run[bx] = (top, end)
def row1(nm):
    res = {}
    for bx in sorted(run):
        top, end = run[bx]
        if end > Y1 or not (0 <= bx + 642 - X0 < BW): continue
        frm = end + 1
        for y in range(top, end + 1):
            if L(nm, bx, y) >= 90: frm = y; break
        y = frm - 1; px = []
        while y >= Y0 and L(nm, bx, y) < 70: px.append(y); y -= 1
        res[bx] = (frm, px)
    return res
r0 = row1('first'); rT = row1('turned'); new = [bx for bx in sorted(rT) if rT[bx][1] and not r0[bx][1]]; gone = [bx for bx in sorted(rT) if r0[bx][1] and not rT[bx][1]]
out('G4, row 1 by the rule: first %d px in %d columns; turned %d px in %d columns; columns dark on turned alone: %s (146, 164, 165, 255 said); columns that leave the dark: %s' % (sum(len(v[1]) for v in r0.values()), sum(1 for v in r0.values() if v[1]), sum(len(v[1]) for v in rT.values()), sum(1 for v in rT.values() if v[1]), new, gone))
for bx in new:
    top, end = run[bx]; f0, _ = r0[bx]; fT, pT = rT[bx]
    col = ' '.join('y %d: %.0f>%.0f' % (y, L('first', bx, y), L('turned', bx, y)) for y in range(top - 3, max(f0, fT) + 2))
    what = []
    for y in pT:
        r = at_px(bx, y)
        if r is None: what.append('y %d: nothing in the lay' % y)
        elif r['nm'] != 'head': what.append('y %d: %s in front at the middle (no normal of the head there)' % (y, r['what']))
        else: what.append('y %d: %s, points %s; stored to turned %.1f degrees; up-angle %.1f>%.1f; sum %.4f>%.4f (%s)' % (y, r['what'], r['pts'], ang(r['n0'], r['n_turned']), ang(r['n0'], up), ang(r['n_turned'], up), r['E0'], r['E_turned'], lamps_said(r, 'turned')))
    out('NEW COLUMN box x %d: the outline\'s run y %d to %d; the first px at Lum 90 or over: y %d on the first still, y %d on turned; the dark px on turned: y %s; Lum first>turned down the column: %s. By the lay: %s' % (bx, top, end, f0, fT, pT, col, ' | '.join(what)))
# (5) ADDED after the first run (see c125.words2.txt): the seam. How many of a px's three points stand at a place shared with a
# point of ANOTHER _PART (there the one-place rule mixes the inside's faces into the skin's normal), and the same turn made
# within a _PART only (points at one place are one within their own part), with its sum.
part = hd['part']; mix = {}
for i in range(len(P0)): mix.setdefault(int(grp[i]), set()).add(int(part[i]))
shared = np.array([len(mix[int(grp[i])]) > 1 for i in range(len(P0))])
key2 = {}; grp2 = np.zeros(len(P0), dtype=int)
for i, p in enumerate(P0): grp2[i] = key2.setdefault('%d;%.6f,%.6f,%.6f' % ((int(part[i]),) + tuple(p)), len(key2))
def smooth2(P):
    fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); acc3 = np.zeros((len(key2), 3))
    for k in range(3): np.add.at(acc3, grp2[tri[:, k]], fn)
    n = acc3[grp2]; l = np.linalg.norm(n, axis=1, keepdims=True); return n / np.where(l > 0, l, 1)
SR2 = smooth2(P0); SM2 = smooth2(P1); NT2 = np.array([turn(SR2[i], SM2[i], N0[i]) for i in range(len(N0))])
out('THE SEAM: skin points (part 0) %d; of them at a place shared with a point of another part: %d. The stored normal against the rule at rest: one place for all parts %.2f degrees in the mean over the shared skin points, within a part %.2f; over the other skin points %.2f and %.2f' % (int(np.sum(part == 0)), int(np.sum(shared & (part == 0))), dg(N0, SR)[shared & (part == 0)].mean(), dg(N0, SR2)[shared & (part == 0)].mean(), dg(N0, SR)[~shared & (part == 0)].mean(), dg(N0, SR2)[~shared & (part == 0)].mean()))
def seam_said(bx, y):
    f = front(bx + 642 + 0.5, y + 0.5); z, nm, t, w = f; i = tri[t]; G = w[0] * hd['W'][i[0]] + w[1] * hd['W'][i[1]] + w[2] * hd['W'][i[2]]
    def nrm(N):
        n = NM @ (w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]); return n / np.linalg.norm(n)
    n0 = nrm(N0); nA = nrm(NT); nB = nrm(NT2); E0, _ = light(G, n0, 'A'); EA, _ = light(G, nA, 'A'); EB, _ = light(G, nB, 'A')
    return '%d,%d: page %.0f>%.0f; points at a shared place %d of 3; one place for all parts: turn %.1f, up-angle %.1f>%.1f, sum %.4f>%.4f; within a part: turn %.1f, up-angle %.1f>%.1f, sum %.4f>%.4f' % (bx, y, L('first', bx, y), L('turned', bx, y), int(sum(shared[q] for q in i)), ang(n0, nA), ang(n0, up), ang(nA, up), E0, EA, ang(n0, nB), ang(n0, up), ang(nB, up), E0, EB), int(sum(shared[q] for q in i)), EA - E0, EB - E0
ss = [seam_said(x, y) for x, y, r in rows if x >= 256] + [seam_said(bx, rT[bx][1][0]) for bx in new if at_px(bx, rT[bx][1][0]) and at_px(bx, rT[bx][1][0])['nm'] == 'head']
out('THE SEAM AT THE 7 HIGH-END PX AND THE NEW COLUMNS\' PX: %s' % ' | '.join(s[0] for s in ss))
out('THE SEAM, counted: of these %d px, %d hold a point at a shared place; the sum says darker with the one-place turn on %d and with the within-a-part turn on %d' % (len(ss), sum(1 for s in ss if s[1]), sum(1 for s in ss if s[2] < 0), sum(1 for s in ss if s[3] < 0)))
sl = [seam_said(x, y) for x, y, r in rows if x <= 142]
out('THE SEAM AT THE LOW END, for a like read: of %d px, %d hold a point at a shared place; the sum says lighter with the one-place turn on %d and with the within-a-part turn on %d' % (len(sl), sum(1 for s in sl if s[1]), sum(1 for s in sl if s[2] > 0), sum(1 for s in sl if s[3] > 0)))
# (6) ADDED before the third run (c125.words3.txt): L5 man-fill-donnie at these px: degrees off its axis, the share its cone
# lets through by my sum, and what it would give with the stored and the turned normal if the cone let all of it through.
L5 = [Lp for Lp in lamps if Lp['k'] == 5][0]
def l5(G, n):
    l = L5['at'] - G; l = l / np.linalg.norm(l); ax = (L5['aim'] - L5['at']) / np.linalg.norm(L5['aim'] - L5['at']); ca = float(-l @ ax)
    c0 = np.cos(np.radians(L5['cone'])); c1 = np.cos(np.radians(L5['cone']) * (1 - L5['soft'])); t = min(1.0, max(0.0, (ca - c0) / max(c1 - c0, 1e-9)))
    return float(np.degrees(np.arccos(min(1.0, ca)))), t * t * (3 - 2 * t), L5['s'] * L5['c'] * max(0.0, float(n @ l))
hi6 = [(x, y, r) + l5(r['G'], r['n0']) + (l5(r['G'], r['n_turned'])[2],) for x, y, r in rows if x >= 256]; lo6 = [l5(r['G'], r['n0']) + (l5(r['G'], r['n_turned'])[2],) for x, y, r in rows if x <= 142]
out('L5 man-fill-donnie (cone %.1f degrees, softness %.2f) AT THE HIGH END, px: degrees off its axis; the share its cone lets through; its light with the whole cone, stored>turned; the page first>turned: %s' % (L5['cone'], L5['soft'], ' | '.join('%d,%d: %.2f; %.4f; %.4f>%.4f; %.0f>%.0f' % (h[0], h[1], h[3], h[4], h[5], h[6], L('first', h[0], h[1]), L('turned', h[0], h[1])) for h in hi6)))
if lo6: out('L5 AT THE LOW END, the %d skin px in the mean: %.2f degrees off its axis; the share its cone lets through %.4f; its light with the whole cone, stored>turned: %.4f>%.4f' % (len(lo6), np.mean([h[0] for h in lo6]), np.mean([h[1] for h in lo6]), np.mean([h[2] for h in lo6]), np.mean([h[3] for h in lo6])))
# the px right over the tooth tops, all columns
d1 = {bx: L('turned', bx, run[bx][0] - 1) - L('first', bx, run[bx][0] - 1) for bx in run if run[bx][0] - 1 >= Y0}
bands = (('box x 132 to 142', 132, 142), ('143 to 199', 143, 199), ('200 to 255', 200, 255), ('256 to 263', 256, 263))
out('THE PX RIGHT OVER THE TOOTH TOPS, turned against the first, by band: %s' % '; '.join('%s: %d columns, mean %+.1f Lum, lighter on %d, darker on %d' % (nm, len([v for k, v in d1.items() if a <= k <= b]), np.mean([v for k, v in d1.items() if a <= k <= b]), sum(1 for k, v in d1.items() if a <= k <= b and v >= 1), sum(1 for k, v in d1.items() if a <= k <= b and v <= -1)) for nm, a, b in bands))
done()
