#!/usr/bin/env python3
# c253.py <print limit> <label> (c244.py through c253.sed; B7169 (1): the picture in white beside c245p, by px)  -- B7128 (1), the one-light form: the read by file of the answer of that start (c240.py through c244.sed). No make, no start, no page.
#  Reads my kept answers: <label>.second.json (so named by the page tool; it is the standing film's with shadows off by my
#  read tool: shadow.intensity 0 on every light, receiveShadow false on the draws of his head) and c218p.film.json (the
#  standing film 1b847a62 as it stands, read at 6:44 AM). First the read-back of the switch after the picture. Per patch: the check's number (dark px of the piece in the
#  box) on both; the box's hollow px and their Lum on both; what became of the standing film's dark hollow px; wording one;
#  the second limit's count; the hollow by column; the px of the patch and of the box that differ, by part.
# It is a read. It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, os
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}
nm = lambda k: NAMES.get(k, 'part %d' % k)
out = []; P = out.append
P('c253.py: label %s. Dark is Lum under %d. The standing film 1b847a62 with the shadow of that light off AND the draw head in a plain white material by my read tool (the lines below call this picture "shadows off") against c245p, the standing film with the shadow of that light off alone (the lines below call c245p "the standing film"), the film tier, the hold.' % (label, DARK))
fs = {'off': '%s/%s.second.json' % (D, label), 'film': D + '/c245p.second.json'}
miss = [f for f in fs.values() if not os.path.exists(f)]
def rngs(v): return ('Lum %.1f to %.1f, mean %.1f' % (min(v) / 10.0, max(v) / 10.0, sum(v) / len(v) / 10.0)) if v else 'none'
if miss:
    P('NO FILE: %s. NOT READ.' % ' '.join(miss))
else:
    try:
        J = {k: json.load(open(f)) for k, f in fs.items()}
        for k in ('off', 'film'):
            P('%s: %s; tier %s; read in %s ms; loop points %s; shapes set %s' % (k, str(J[k].get('head'))[:90], J[k].get('tier'), J[k].get('ms'), J[k]['hold'].get('loopPoints'), str(J[k]['hold'].get('shapesSet'))[:40]))
        rb = J['off']['hold'].get('c243')
        if not rb: P('THE READ-BACK: NOT IN THE ANSWER. The switch is not shown to have held.')
        else:
            bf = rb.get('before', []); af = rb.get('after', []); pk = rb.get('pick'); mt = rb.get('mount') or [0, 0, 0]
            P('THE LIGHTS before the switch: %d with a shadow (%s); castShadow true on %d. His head mount at %s.' % (len(bf), ', '.join('%s %d' % (t, sum(1 for l in bf if l[0] == t)) for t in sorted(set(l[0] for l in bf))), sum(1 for l in bf if l[3]), str(mt)))
            for i, l in enumerate(bf):
                P('   light %d%s: %s, name "%s", under "%s", castShadow %s, shadow.intensity %s, strength %s, at %s, %.3f from the mount' % (i, ' (THE ONE SWITCHED)' if i == pk else '', l[0], str(l[1])[:40], str(l[2])[:40], l[3], l[4], l[5], str(l[6]), sum((p - q) ** 2 for p, q in zip(l[6], mt)) ** 0.5))
            P('THE PICK: light %s; a casting spot light above the mount was there: %s; its shadow.intensity was %s.' % (pk, rb.get('above'), rb.get('was')))
            P('THE MATERIAL of the draw head: was %s (a list: %s); after the picture the white one stands on it: %s, its type %s' % ((rb.get('mat') or [None] * 4)[0], (rb.get('mat') or [None] * 4)[3], (rb.get('mat') or [None] * 4)[1], (rb.get('mat') or [None] * 4)[2]))
            P('THE READ-BACK after the picture: shadow.intensity 0 on %d of %d (light %s); the rest as before on %d of %d; castShadow as before on %d of %d' % (
                sum(1 for q in af if q[1] == 0), len(af), ', '.join(str(i) for i, q in enumerate(af) if q[1] == 0),
                sum(1 for i, q in enumerate(af) if i != pk and i < len(bf) and q[1] == bf[i][4]), len(af) - 1,
                sum(1 for i, q in enumerate(af) if i < len(bf) and q[0] == bf[i][3]), len(af)))
        for n in range(2):
            pit = {k: J[k]['hold']['pits'][n] for k in fs}; pa = {k: J[k]['hold']['c218']['patches'][n] for k in fs}
            g = lambda k: (pa[k]['X0'], pa[k]['X1'], pa[k]['Y0'], pa[k]['Y1'], tuple(pit[k]['box']), pa[k]['cx'])
            S, F = 'off', 'film'; side = pit[S]['side']
            if g(S) != g(F):
                P('%s: the patches, boxes or columns of the two do not stand at the same px (third %s; standing film %s): NOT READ' % (side, str(g(S))[:90], str(g(F))[:90])); continue
            X0, X1, Y0, Y1 = pa[S]['X0'], pa[S]['X1'], pa[S]['Y0'], pa[S]['Y1']
            x0, y0, x1, y1 = pit[S]['box']; cx = pa[S]['cx']; s = 1 if n == 0 else -1
            xy = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]; N = len(xy)
            K = {k: [int(v) for v in pa[k]['k'][:N]] for k in fs}; Lm = {k: pa[k]['L'][:N] for k in fs}
            inbox = [i for i in range(N) if x0 <= xy[i][0] <= x1 and y0 <= xy[i][1] <= y1]
            def cnt(k, sel):
                v = [i for i in sel if K[k][i] in PIECE]; d = [i for i in v if Lm[k][i] < DARK * 10]
                return len(v), len(d), sum(1 for i in d if K[k][i] == 1), d
            P('%s: point %s at px %s (standing film: %s at %s); its column %d; box x %d to %d, y %d to %d; patch x %d to %d, y %d to %d (%d px)' % (
                side, pit[S].get('point'), ', '.join(str(v) for v in pit[S]['at'][:2]), pit[F].get('point'), ', '.join(str(v) for v in pit[F]['at'][:2]), cx, x0, x1, y0, y1, X0, X1, Y0, Y1, N))
            cS, cF = cnt(S, inbox), cnt(F, inbox)
            P('   THE CHECK\'S NUMBER, dark px of the piece in the box: shadows off %d (the tool\'s own count %s); the standing film %d (its tool\'s own count %s). Px of the piece in the box: %d and %d' % (
                cS[1], pit[S].get('darkPiece'), cF[1], pit[F].get('darkPiece'), cS[0], cF[0]))
            hS = [i for i in inbox if K[S][i] == 1]; hF = [i for i in inbox if K[F][i] == 1]
            P('   BY PX, the hollow px of the box that are dark on c245p (x,y: Lum on c245p to Lum in white): %s' % ('; '.join('%d,%d: %.1f to %.1f%s' % (xy[i][0], xy[i][1], Lm[F][i] / 10.0, Lm[S][i] / 10.0, '' if K[S][i] == 1 else ' (now %s)' % nm(K[S][i])) for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10) or 'none'))
            P('   OF THOSE: stay under 40 in white %d; at 40 or over in white %d' % (sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10 and Lm[S][i] < DARK * 10), sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10 and Lm[S][i] >= DARK * 10)))
            P('   IN WHITE: hollow px of the box %d, under 40: %d, %s. The skin px of the box in white: %s; on c245p: %s. The hollow px of the box on c245p that are not dark, in white: %s' % (len(hS), sum(1 for i in hS if Lm[S][i] < DARK * 10), rngs([Lm[S][i] for i in hS]), rngs([Lm[S][i] for i in inbox if K[S][i] == 7]), rngs([Lm[F][i] for i in inbox if K[F][i] == 7]), rngs([Lm[S][i] for i in inbox if K[F][i] == 1 and Lm[F][i] >= DARK * 10])))
            P('   THE BOX\'S HOLLOW PX: shadows off %d (%s; at Lum %d or over: %d); the standing film %d (%s; at Lum %d or over: %d)' % (
                len(hS), rngs([Lm[S][i] for i in hS]), DARK, sum(1 for i in hS if Lm[S][i] >= DARK * 10), len(hF), rngs([Lm[F][i] for i in hF]), DARK, sum(1 for i in hF if Lm[F][i] >= DARK * 10)))
            dF = [i for i in hF if Lm[F][i] < DARK * 10]
            st = [i for i in dF if K[S][i] == 1 and Lm[S][i] < DARK * 10]; up = [i for i in dF if K[S][i] == 1 and Lm[S][i] >= DARK * 10]; ot = [i for i in dF if K[S][i] != 1]
            P('   OF THE STANDING FILM\'S %d DARK HOLLOW PX in the box, on shadows off: hollow and dark still %d (%s; at the standing film\'s very Lum %d; their Lum moved by %.1f to %.1f); hollow and at Lum %d or over %d (%s); another part %d (%s)' % (
                len(dF), len(st), rngs([Lm[S][i] for i in st]), sum(1 for i in st if Lm[S][i] == Lm[F][i]),
                min([(Lm[S][i] - Lm[F][i]) / 10.0 for i in st] or [0]), max([(Lm[S][i] - Lm[F][i]) / 10.0 for i in st] or [0]), DARK, len(up), rngs([Lm[S][i] for i in up]),
                len(ot), ', '.join('%s %d' % (nm(p_), sum(1 for i in ot if K[S][i] == p_)) for p_ in sorted(set(K[S][i] for i in ot))) or 'none'))
            byd = {}
            for i in cS[3]: byd.setdefault(K[S][i], []).append(Lm[S][i])
            P('   THE DARK PX OF THE PIECE in the box on shadows off, by part: %s' % ('; '.join('%s %d (%s)' % (nm(k), len(v), rngs(v)) for k, v in sorted(byd.items())) or 'none'))
            outw = [i for i in range(N) if (xy[i][0] - cx) * s > 0]; outbox = [i for i in inbox if (xy[i][0] - cx) * s > 0]
            a3 = cnt(S, outw)
            P('   WORDING ONE on shadows off, outward of the point\'s column, px of the piece / dark / of the dark, hollow: in the box %d / %d / %d; on all rows of the patch %d / %d / %d%s' % (
                cnt(S, outbox)[:3] + a3[:3] + (('; those px: ' + ' '.join('%d,%d' % xy[i] for i in a3[3][:10])) if a3[3] else '',)))
            hg = [i for i in inbox if K[S][i] in (1, 2)]
            P('   THE SECOND LIMIT\'S COUNT on shadows off, hollow or gums in the box, dark or not: %d, of them dark %d%s' % (len(hg), sum(1 for i in hg if Lm[S][i] < DARK * 10), '' if n == 0 else '; the limit asks the right corner alone'))
            cols = range(x1, x0 - 1, -1) if s > 0 else range(x0, x1 + 1)
            P('   BY COLUMN of the box from the outermost inward, hollow px (dark of them) on shadows off: %s' % ' '.join('%d:%d(%d)' % (x, sum(1 for i in inbox if xy[i][0] == x and K[S][i] == 1), sum(1 for i in inbox if xy[i][0] == x and K[S][i] == 1 and Lm[S][i] < DARK * 10)) for x in cols))
            for sel, sn in ((list(range(N)), 'THE PATCH'), (inbox, 'THE BOX')):
                dif = [i for i in sel if K[S][i] != K[F][i] or Lm[S][i] != Lm[F][i]]
                by = {}
                for i in dif: by.setdefault(K[S][i], []).append((Lm[S][i] - Lm[F][i]) / 10.0)
                P('   PX OF %s THAT DIFFER, shadows off against the standing film: %d of %d (part differs %d)%s%s' % (sn, len(dif), len(sel), sum(1 for i in dif if K[S][i] != K[F][i]),
                    '; columns %d to %d, rows %d to %d' % (min(xy[i][0] for i in dif), max(xy[i][0] for i in dif), min(xy[i][1] for i in dif), max(xy[i][1] for i in dif)) if dif else '',
                    ''.join('; %s %d (Lum by %.1f to %.1f, mean %.1f)' % (nm(k), len(v), min(v), max(v), sum(v) / len(v)) for k, v in sorted(by.items()))))
            P('   THE CONTROL: skin px of the patch on the standing film %d; of them the same part and Lum on shadows off %d; not the same %d' % (
                sum(1 for i in range(N) if K[F][i] == 7), sum(1 for i in range(N) if K[F][i] == 7 and K[S][i] == 7 and Lm[S][i] == Lm[F][i]), sum(1 for i in range(N) if K[F][i] == 7 and not (K[S][i] == 7 and Lm[S][i] == Lm[F][i]))))
    except Exception as e:
        P('NOT READ: the answers are not shaped as the tool expects (%s: %s)' % (type(e).__name__, str(e)[:120]))
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c253py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:360])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
