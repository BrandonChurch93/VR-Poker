#!/usr/bin/env python3
# c156.py <film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit>
# B6781 F: by file and by sum. No draw, no make, no trace. Writes nothing. It meets nothing.
# It runs c125.py to the letter up to its part (3) (the file's read, the lay, the lamps of c112, the light sum, the three normals,
# the tool's own check G1 against the probe's print, row 1's skin px by the page's own ray with the page's two blocks first and
# turned). CONTROL FIRST: G1 must say HELD, else print and stop.
# Then it adds, one at a time, the terms of the head skin's patch in src/world/lights.ts at bcbbbe7c that read the normal
# (read by c157.py and c118.py; prints c157.patch.txt, c157.patch2.txt, c118.b6781.*.out), with the numbers of those lines AS READ,
# none of them named anew or changed:
#  WRAP (lines 890, 1511): each lamp that is not the sky lamp gives clamp((n.l + hw) / (1 + hw)^2, 0, 1) in place of max(0, n.l),
#       hw = 0.05 times the lamp's level; taken here at level 1, its most.
#  FELT (lines 157 to 169, 1489 to 1492, 1504, 1527): added light = skin colour * lamp colour * level * 0.140 *
#       hfShadow * hfFelt * hfDownCap * hfPitchCap * hfMouthOut, with
#       hfFelt = smoothstep(0.20, 0.64, n . the way to the point 0, 0.72, 0)
#       hfDownCap = 1 - 0.55 * smoothstep(-0.02, -0.85, n.y)
#       hfPitchCap = 1 - 0.85 * backPitch * smoothstep(-0.02, -0.42, the object normal's y), backPitch from the head's up and the place
#       hfMouthOut = smoothstep(0.75, 1.15, length((rest place - (0, -0.084, 0.010)) / (0.036, 0.012, 0.018)))
#       hfShadow = smoothstep(0.24, 0.015, the direct light's luma after the skin colour): NOT summed here, taken at 1, its most.
#       In the sum's unit the felt's most is pi * 0.140 * the lamp colour's luma * share, share = the four factors' product.
#       The lamp colour: the luma of the lamp of c112's list whose name ends in "lamp"; if none or more than one, 1.0, and said.
#  The lip knee (line 1424) acts only where the light's peak is over 0.550: it is printed as read, not summed.
# Prints: per px of the +x end (box x 256 and over) the page's Lum first > turned, the normal's y, the rest place, each factor
# stored > turned, the sum alone, with WRAP, with WRAP and FELT; then the score against the page at both ends, term by term.
import sys, re
import numpy as np
SRC5 = open('/tmp/l99/c125.py').read().split('\n')
b5 = [k for k, s in enumerate(SRC5) if s.startswith('# (3) the high end light by light')][0]
a5 = [k for k, s in enumerate(SRC5) if s.startswith('import sys')][0]
exec('\n'.join(SRC5[a5:b5]))
g1 = [s for s in lines if s.startswith('G1')]; g2 = [s for s in lines if s.startswith('G2')]; sc0 = [s for s in lines if s.startswith('THE SUM')]
lines.clear()
okc = bool(g1) and 'HELD' in g1[0] and 'NOT HELD' not in g1[0]
out('CONTROL, c125\'s own check: %s' % ((g1[0][-150:]) if g1 else 'no G1 line'))
out('CONTROL: %s' % ('HELD' if okc else 'FAILED; stopped here'))
if not okc: done()
out(g2[0][:260] if g2 else 'no G2 line')
def sstep(e0, e1, x):
    t = min(1.0, max(0.0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
cand = [Lp for Lp in lamps if Lp['name'].split('.')[-1].endswith('lamp')]
YL = cand[0]['c'] if len(cand) == 1 else 1.0
out('LAMPS of c112\'s list: %s. Taken as the felt\'s lamp colour: %s' % ('; '.join('L%d %s %s' % (Lp['k'], Lp['kind'].replace('Light', ''), Lp['name'].split('.')[-1]) for Lp in lamps),
    ('L%d, luma %.4f' % (cand[0]['k'], YL)) if len(cand) == 1 else '%d names end in lamp: 1.0 taken, the most' % len(cand)))
HW = 0.05
def light_wrap(G, n):
    E = 0.0
    for Lq in lamps:
        if Lq['kind'] == 'HemisphereLight': v = Lq['s'] * (Lq['ground'] + (Lq['c'] - Lq['ground']) * (0.5 + 0.5 * n[1]))
        else:
            l = Lq['at'] - G; d = np.linalg.norm(l); l = l / d; att = 1.0
            if Lq['decay']: att = 1 / max(d * d, 0.01) * (max(0.0, 1 - (d / Lq['reach']) ** 4) ** 2 if Lq['reach'] else 1)
            if Lq['kind'] == 'SpotLight':
                ca = float(-l @ ((Lq['aim'] - Lq['at']) / np.linalg.norm(Lq['aim'] - Lq['at']))); c0 = np.cos(np.radians(Lq['cone'])); c1 = np.cos(np.radians(Lq['cone']) * (1 - Lq['soft']))
                t = min(1.0, max(0.0, (ca - c0) / max(c1 - c0, 1e-9))); att *= t * t * (3 - 2 * t)
            v = Lq['s'] * Lq['c'] * att * min(1.0, max(0.0, (float(n @ l) + HW) / ((1 + HW) ** 2)))
        E += v
    return E
M3 = hd['M'][:3, :3]; hup = M3 @ np.array([0, 1.0, 0]); hup = hup / np.linalg.norm(hup)
MC = np.array([0.0, -0.084, 0.010]); MR = np.array([0.036, 0.012, 0.018]); FELT = np.array([0.0, 0.72, 0.0])
def felt(G, n, no, rest):
    tf = FELT - G; tf = tf / np.linalg.norm(tf); fe = sstep(0.20, 0.64, float(n @ tf)); dc = 1 - 0.55 * sstep(-0.02, -0.85, float(n[1]))
    oxz = np.array([G[0], G[2]]) + 1e-5; oxz = oxz / np.linalg.norm(oxz); bp = sstep(0.04, 0.34, float(np.array([hup[0], hup[2]]) @ oxz))
    pc = 1 - 0.85 * bp * sstep(-0.02, -0.42, float(no[1])); md = float(np.linalg.norm((rest - MC) / MR)); mo = sstep(0.75, 1.15, md)
    return dict(fe=fe, dc=dc, pc=pc, mo=mo, md=md, bp=bp, share=fe * dc * pc * mo)
res = []
for x, y, r in rows:
    f = front(x + 642 + 0.5, y + 0.5); z, nm, t, w = f; i = tri[t]
    rest = w[0] * P0[i[0]] + w[1] * P0[i[1]] + w[2] * P0[i[2]]
    def on(N):
        v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; return v / np.linalg.norm(v)
    F0 = felt(r['G'], r['n0'], on(N0), rest); F1 = felt(r['G'], r['n_turned'], on(NT), rest)
    W0 = light_wrap(r['G'], r['n0']); W1 = light_wrap(r['G'], r['n_turned'])
    K = np.pi * 0.140 * YL
    res.append(dict(x=x, y=y, p0=L('first', x, y), p1=L('turned', x, y), E0=r['E0'], E1=r['E_turned'], W0=W0, W1=W1, T0=W0 + K * F0['share'], T1=W1 + K * F1['share'],
                    Fo0=r['E0'] + K * F0['share'], Fo1=r['E_turned'] + K * F1['share'], F0=F0, F1=F1, rest=rest, ny0=float(r['n0'][1]), ny1=float(r['n_turned'][1])))
pred = lambda q, a, b: q['p0'] * (q[b] / q[a]) ** (1 / 2.2) if q[a] > 0 else float('nan')
out('THE HEAD\'S UP in the world: %.3f %.3f %.3f; backPitch at the px: %.3f to %.3f' % (hup[0], hup[1], hup[2], min(q['F0']['bp'] for q in res), max(q['F0']['bp'] for q in res)))
for q in res:
    if q['x'] < 256: continue
    out('+x END px %d,%d: the page %.0f > %.0f. Normal\'s y %.3f > %.3f. Rest place %.1f %.1f %.1f mm; in the mouth box at %.2f, hfMouthOut %.3f. hfFelt %.3f > %.3f. hfDownCap %.3f > %.3f. hfPitchCap %.3f > %.3f. Felt share %.4f > %.4f. Sum alone %.4f > %.4f (Lum %.0f). With WRAP %.4f > %.4f (Lum %.0f). With WRAP and FELT at its most %.4f > %.4f (Lum %.0f)' % (
        q['x'], q['y'], q['p0'], q['p1'], q['ny0'], q['ny1'], q['rest'][0] * 1000, q['rest'][1] * 1000, q['rest'][2] * 1000, q['F0']['md'], q['F0']['mo'], q['F0']['fe'], q['F1']['fe'], q['F0']['dc'], q['F1']['dc'],
        q['F0']['pc'], q['F1']['pc'], q['F0']['share'], q['F1']['share'], q['E0'], q['E1'], pred(q, 'E0', 'E1'), q['W0'], q['W1'], pred(q, 'W0', 'W1'), q['T0'], q['T1'], pred(q, 'T0', 'T1')))
def score(sel, a, b):
    mv = [q for q in sel if abs(q['p1'] - q['p0']) >= 3]; ok = sum(1 for q in mv if (q['p1'] > q['p0']) == (q[b] > q[a]))
    er = np.mean([abs(pred(q, a, b) - q['p1']) for q in sel]) if sel else float('nan')
    return '%d of %d px that move 3 Lum or more go the page\'s way; mean miss %.1f Lum over %d px' % (ok, len(mv), er, len(sel))
for nm_, sel in (('+x END', [q for q in res if q['x'] >= 256]), ('LOW END', [q for q in res if q['x'] <= 142])):
    out('%s, the sum alone: %s' % (nm_, score(sel, 'E0', 'E1')))
    out('%s, with WRAP: %s' % (nm_, score(sel, 'W0', 'W1')))
    out('%s, with FELT at its most: %s' % (nm_, score(sel, 'Fo0', 'Fo1')))
    out('%s, with WRAP and FELT at its most: %s' % (nm_, score(sel, 'T0', 'T1')))
    mv = [q for q in sel if abs(q['p1'] - q['p0']) >= 3]
    out('%s, the felt share by itself (stored > turned, the same way as the page): %d of %d; share not 0 on either normal at %d of %d px; hfMouthOut from %.3f to %.3f; mean share %.4f > %.4f' % (
        nm_, sum(1 for q in mv if (q['p1'] > q['p0']) == (q['F1']['share'] > q['F0']['share']) and q['F1']['share'] != q['F0']['share']), len(mv),
        sum(1 for q in sel if max(q['F0']['share'], q['F1']['share']) > 0), len(sel), min(q['F0']['mo'] for q in sel) if sel else 0, max(q['F0']['mo'] for q in sel) if sel else 0,
        np.mean([q['F0']['share'] for q in sel]) if sel else 0, np.mean([q['F1']['share'] for q in sel]) if sel else 0))
out('WHAT THIS CANNOT SAY: hfShadow (it needs the skin colour at the px after the grade; taken at 1, its most); the lamp\'s level in the still (taken at 1); any shadow map; the mirror light of the skin; what the page loaded. The px are the %d the page\'s own ray names skin (c112), not all 9 dark px of c141.' % len([q for q in res if q['x'] >= 256]))
out('This read meets nothing: a sum by file, not a draw. It moves no line of the NOT MET list.')
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base\'s; nothing drawn, nothing counted anew.')
done()
