#!/usr/bin/env python3
# c242.py <print limit> <label>  -- B7128 (1): the read by file of the ONE start's answer. No make, no start, no page.
#  Reads my kept answers: <label>.second.json (the standing film 1b847a62: the picture as the page sets it, and one picture
#  for each casting light with that light's shadow.intensity alone at 0), c218p.film.json (the standing film as it stands,
#  read at 6:44 AM) and c239p.second.json (all shadows off, read at 11:42 AM). It prints the lights as the tool listed them,
#  the read-back after each picture, and per picture and per corner: the check's number (dark px of the piece in the box),
#  the box's hollow px, the px that differ from the picture as the page sets it, and how many of the px that rose with all
#  shadows off rise under this light alone.
# It is a read. It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, os, math
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}
nm = lambda k: NAMES.get(k, 'part %d' % k)
out = []; P = out.append
P('c242.py: label %s. Dark is Lum under %d. The standing film 1b847a62, the film tier, the hold: one picture for each casting light with its shadow.intensity alone at 0, beside the picture as the page sets it.' % (label, DARK))
fs = {'new': '%s/%s.second.json' % (D, label), 'film': D + '/c218p.film.json', 'off': D + '/c239p.second.json'}
miss = [f for f in fs.values() if not os.path.exists(f)]
def rngs(v): return ('Lum %.1f to %.1f, mean %.1f' % (min(v) / 10.0, max(v) / 10.0, sum(v) / len(v) / 10.0)) if v else 'none'
if miss:
    P('NO FILE: %s. NOT READ.' % ' '.join(miss))
else:
    try:
        J = {k: json.load(open(f)) for k, f in fs.items()}
        H = J['new']['hold']; C = H.get('c241')
        P('new: %s; tier %s; read in %s ms; loop points %s; shapes set %s' % (str(J['new'].get('head'))[:90], J['new'].get('tier'), J['new'].get('ms'), H.get('loopPoints'), str(H.get('shapesSet'))[:40]))
        if not C: P('THE LIGHTS AND THEIR PICTURES: NOT IN THE ANSWER. NOT READ.')
        else:
            mt = C['mount']; al = C['all']; pics = C['pics']
            P('THE LIGHTS with a shadow, as the tool listed them after the first picture: %d; casting %d. donnie_head_mount stands at %s. Pictures taken: %d' % (len(al), sum(1 for l in al if l[3]), ', '.join('%.3f' % v for v in mt), len(pics)))
            def desc(i):
                l = al[i]; p = l[6]; d = math.sqrt(sum((p[j] - mt[j]) ** 2 for j in range(3)))
                return 'light %d: %s, name "%s", parent "%s", %s, shadow.intensity %s, strength %s, at %s; %.3f from the mount, %.3f above it' % (
                    i, l[0], l[1], l[2], 'CASTS' if l[3] else 'casts none', l[4], l[5], ', '.join('%.3f' % v for v in p), d, p[1] - mt[1])
            for i in range(len(al)): P('   ' + desc(i))
            P('AT THE END every light read back: shadow.intensity as at the first picture on %d of %d; casting as at the first picture on %d of %d' % (
                sum(1 for i, e in enumerate(C['end']) if e[1] == al[i][4]), len(al), sum(1 for i, e in enumerate(C['end']) if e[0] == al[i][3]), len(al)))
            for q, pc in enumerate(pics):
                zero = [i for i, e in enumerate(pc['after']) if e[1] == 0]
                P('PICTURE %d: light %d alone set to 0 (it was %s). READ-BACK after the picture: lights at shadow.intensity 0: %s; lights casting: %d of %d' % (q + 1, pc['index'], pc['was'], ' '.join(str(i) for i in zero) or 'none', sum(1 for e in pc['after'] if e[0]), len(pc['after'])))
            for n in range(2):
                pit = H['pits'][n]; pa = H['c218']['patches'][n]; pf = J['film']['hold']['c218']['patches'][n]; po = J['off']['hold']['c218']['patches'][n]
                side = pit['side']; X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; x0, y0, x1, y1 = pit['box']
                g = lambda p_: (p_['X0'], p_['X1'], p_['Y0'], p_['Y1'])
                if not (g(pa) == g(pf) == g(po)) or any(g(pc['patches'][n]) != g(pa) for pc in pics):
                    P('%s: the patches do not stand at the same px in all answers: NOT READ' % side); continue
                xy = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]; N = len(xy)
                K = [int(v) for v in pa['k'][:N]]; L0 = pa['L'][:N]; Kf = [int(v) for v in pf['k'][:N]]; Lf = pf['L'][:N]; Lo = po['L'][:N]
                inbox = [i for i in range(N) if x0 <= xy[i][0] <= x1 and y0 <= xy[i][1] <= y1]
                num = lambda Lx: sum(1 for i in inbox if K[i] in PIECE and Lx[i] < DARK * 10)
                hol = [i for i in inbox if K[i] == 1]
                P('%s: point %s at px %s; box x %d to %d, y %d to %d; patch x %d to %d, y %d to %d (%d px)' % (side, pit.get('point'), ', '.join(str(v) for v in pit['at'][:2]), x0, x1, y0, y1, X0, X1, Y0, Y1, N))
                P('   THE PICTURE AS THE PAGE SETS IT: the check\'s number %d (the tool\'s own count %s); the box\'s hollow px %d (%s). THE CONTROL against the standing answer of 6:44 AM: px of the patch that differ in part or Lum: %d of %d' % (
                    num(L0), pit.get('darkPiece'), len(hol), rngs([L0[i] for i in hol]), sum(1 for i in range(N) if K[i] != Kf[i] or L0[i] != Lf[i]), N))
                rose = [i for i in hol if L0[i] < DARK * 10 <= Lo[i]]
                P('   ALL SHADOWS OFF (11:42 AM): the check\'s number %d; hollow px of the box that rose to Lum %d or over: %d' % (num(Lo), DARK, len(rose)))
                for q, pc in enumerate(pics):
                    Lq = pc['patches'][n]['L'][:N]
                    dif = [i for i in range(N) if Lq[i] != L0[i]]; difb = [i for i in inbox if Lq[i] != L0[i]]
                    by = {}
                    for i in dif: by[K[i]] = by.get(K[i], 0) + 1
                    up = [i for i in hol if L0[i] < DARK * 10 <= Lq[i]]
                    P('   PICTURE %d, light %d alone at 0: THE CHECK\'S NUMBER %d; the box\'s hollow px %s; rose to Lum %d or over: %d (%s); of the %d that rose with all shadows off: %d rise here, %d at their all-off Lum' % (
                        q + 1, pc['index'], num(Lq), rngs([Lq[i] for i in hol]), DARK, len(up), rngs([Lq[i] for i in up]), len(rose), sum(1 for i in rose if Lq[i] >= DARK * 10), sum(1 for i in rose if Lq[i] == Lo[i])))
                    P('      px that differ from the picture as the page sets it: in the box %d of %d; in the patch %d of %d%s%s' % (len(difb), len(inbox), len(dif), N,
                        ''.join('; %s %d' % (nm(k), v) for k, v in sorted(by.items())), ('; Lum by %.1f to %.1f' % (min((Lq[i] - L0[i]) / 10.0 for i in dif), max((Lq[i] - L0[i]) / 10.0 for i in dif))) if dif else ''))
                P('   THE CHECK\'S NUMBER BY LIGHT, %s: as the page sets it %d; %s; all shadows off %d' % (side, num(L0), '; '.join('light %d alone off %d' % (pc['index'], num(pc['patches'][n]['L'][:N])) for pc in pics), num(Lo)))
    except Exception as e:
        P('NOT READ: the answers are not shaped as the tool expects (%s: %s)' % (type(e).__name__, str(e)[:120]))
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c242py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:400])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
