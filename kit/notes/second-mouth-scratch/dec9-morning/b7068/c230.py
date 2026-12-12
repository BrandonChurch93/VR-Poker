# c230.py <print limit> <label>  -- B7068 (4), by file, after the one start: what the second copy draws at the hold.
#  Reads my kept answers: <label>.second.json (the second copy: of mouthSmileLeft's stored NORMAL the 65 rows on the hollow's
#  points nought, the 380 on the skin kept) and, of the start of 8:39 AM, c224p.trial.json and c224p.copy.json (the first copy:
#  all 445 rows nought). Per patch: the check's number (dark px of the piece in the box), wording one, the second limit's
#  count, the hollow by column; the px that differ from the first copy and from the trial, by part; the px the trial lifted
#  over Lum 40, one by one; and of the px that differed trial against first copy, which answer the second copy gives.
# It is a read. It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, os
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}
nm = lambda k: NAMES.get(k, 'part %d' % k)
out = []; P = out.append
P('c230.py: label %s. Dark is Lum under %d. The second copy against the first copy 561730da and the trial 6a754a5a (both read at 8:39 AM), the film tier, the hold.' % (label, DARK))
fs = {'second': '%s/%s.second.json' % (D, label), 'trial': D + '/c224p.trial.json', 'copy': D + '/c224p.copy.json'}
miss = [f for f in fs.values() if not os.path.exists(f)]
if miss:
    P('NO FILE: %s. NOT READ.' % ' '.join(miss))
else:
    J = {k: json.load(open(f)) for k, f in fs.items()}
    for k in ('second', 'trial', 'copy'):
        P('%s: %s; tier %s; read in %s ms; loop points %s; shapes set %s' % (k, str(J[k].get('head'))[:90], J[k].get('tier'), J[k].get('ms'), J[k]['hold'].get('loopPoints'), str(J[k]['hold'].get('shapesSet'))[:40]))
    for n in range(2):
        pit = {k: J[k]['hold']['pits'][n] for k in fs}; pa = {k: J[k]['hold']['c218']['patches'][n] for k in fs}
        g = lambda k: (pa[k]['X0'], pa[k]['X1'], pa[k]['Y0'], pa[k]['Y1'], tuple(pit[k]['box']), pa[k]['cx'])
        side = pit['second']['side']
        if not (g('second') == g('trial') == g('copy')):
            P('%s: the patches, boxes or columns of the three do not stand at the same px (second %s; trial %s): NOT READ' % (side, str(g('second'))[:80], str(g('trial'))[:80])); continue
        X0, X1, Y0, Y1 = pa['second']['X0'], pa['second']['X1'], pa['second']['Y0'], pa['second']['Y1']; w = X1 - X0 + 1
        x0, y0, x1, y1 = pit['second']['box']; cx = pa['second']['cx']; s = 1 if n == 0 else -1
        xy = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]; N = len(xy)
        K = {k: [int(v) for v in pa[k]['k'][:N]] for k in fs}; Lm = {k: pa[k]['L'][:N] for k in fs}
        S, T, C = 'second', 'trial', 'copy'
        inbox = [i for i in range(N) if x0 <= xy[i][0] <= x1 and y0 <= xy[i][1] <= y1]
        def cnt(k, sel):
            v = [i for i in sel if K[k][i] in PIECE]; d = [i for i in v if Lm[k][i] < DARK * 10]
            return len(v), len(d), sum(1 for i in d if K[k][i] == 1), d
        P('%s: point %s at px %s; its column %d; box x %d to %d, y %d to %d; patch x %d to %d, y %d to %d (%d px)' % (side, pit[S].get('point'), ', '.join(str(v) for v in pit[S]['at'][:2]), cx, x0, x1, y0, y1, X0, X1, Y0, Y1, N))
        P('   THE CHECK\'S NUMBER, dark px of the piece in the box: the second copy %d (the tool\'s own count %s); the trial %d; the first copy %d. Px of the piece in the box: %d, %d, %d' % (
            cnt(S, inbox)[1], pit[S].get('darkPiece'), cnt(T, inbox)[1], cnt(C, inbox)[1], cnt(S, inbox)[0], cnt(T, inbox)[0], cnt(C, inbox)[0]))
        outw = [i for i in range(N) if (xy[i][0] - cx) * s > 0]; outbox = [i for i in inbox if (xy[i][0] - cx) * s > 0]
        a3 = cnt(S, outw)
        P('   WORDING ONE on the second copy, outward of the point\'s column, px of the piece / dark / of the dark, hollow: in the box %d / %d / %d; on all rows of the patch %d / %d / %d%s' % (
            cnt(S, outbox)[:3] + a3[:3] + (('; those px: ' + ' '.join('%d,%d' % xy[i] for i in a3[3][:10])) if a3[3] else '',)))
        hg = [i for i in inbox if K[S][i] in (1, 2)]
        P('   THE SECOND LIMIT\'S COUNT on the second copy, hollow or gums in the box, dark or not: %d, of them dark %d%s' % (len(hg), sum(1 for i in hg if Lm[S][i] < DARK * 10), '' if n == 0 else '; the limit asks the right corner alone'))
        cols = range(x1, x0 - 1, -1) if s > 0 else range(x0, x1 + 1)
        P('   BY COLUMN of the box from the outermost inward, hollow px on the second copy: %s' % ' '.join('%d:%d' % (x, sum(1 for i in inbox if xy[i][0] == x and K[S][i] == 1)) for x in cols))
        for o, on in ((C, 'the first copy'), (T, 'the trial')):
            dif = [i for i in range(N) if K[S][i] != K[o][i] or Lm[S][i] != Lm[o][i]]
            by = {}
            for i in dif: by.setdefault(K[S][i], []).append((Lm[S][i] - Lm[o][i]) / 10.0)
            P('   PX OF THE PATCH THAT DIFFER, the second copy against %s: %d (part differs %d)%s%s' % (on, len(dif), sum(1 for i in dif if K[S][i] != K[o][i]),
                '; columns %d to %d, rows %d to %d' % (min(xy[i][0] for i in dif), max(xy[i][0] for i in dif), min(xy[i][1] for i in dif), max(xy[i][1] for i in dif)) if dif else '',
                ''.join('; %s %d (Lum from %.1f to %.1f over)' % (nm(k), len(v), min(v), max(v)) for k, v in sorted(by.items()))))
        lifted = [i for i in inbox if K[T][i] == 1 and Lm[C][i] < DARK * 10 <= Lm[T][i]]
        P('   THE PX THE TRIAL LIFTED over Lum %d in the box (hollow, dark on the first copy, not dark on the trial): %d; of them under %d on the second copy: %d; at the first copy\'s very Lum: %d; hollow on the second copy: %d' % (
            DARK, len(lifted), DARK, sum(1 for i in lifted if Lm[S][i] < DARK * 10), sum(1 for i in lifted if Lm[S][i] == Lm[C][i]), sum(1 for i in lifted if K[S][i] == 1)))
        if lifted: P('      x,y: Lum on the first copy / the trial / the second copy: %s' % '; '.join('%d,%d: %.1f / %.1f / %.1f' % (xy[i][0], xy[i][1], Lm[C][i] / 10.0, Lm[T][i] / 10.0, Lm[S][i] / 10.0) for i in lifted[:12]))
        td = [i for i in range(N) if K[T][i] != K[C][i] or Lm[T][i] != Lm[C][i]]
        P('   OF THE %d PX THAT DIFFERED, trial against first copy, by their part on the trial; on the second copy the same as the first copy / the same as the trial / as neither:' % len(td))
        for p_ in sorted(set(K[T][i] for i in td)):
            sub = [i for i in td if K[T][i] == p_]
            eC = [i for i in sub if K[S][i] == K[C][i] and Lm[S][i] == Lm[C][i]]; eT = [i for i in sub if K[S][i] == K[T][i] and Lm[S][i] == Lm[T][i]]
            line = '      %s %d: %d / %d / %d' % (nm(p_), len(sub), len(eC), len(eT), len(sub) - len(eC) - len(eT))
            if p_ != 7 and len(sub) <= 4: line += '; ' + '; '.join('%d,%d: %.1f / %.1f / %.1f (%s on the second)' % (xy[i][0], xy[i][1], Lm[C][i] / 10.0, Lm[T][i] / 10.0, Lm[S][i] / 10.0, nm(K[S][i])) for i in sub)
            P(line)
        same = [i for i in range(N) if K[T][i] == K[C][i] and Lm[T][i] == Lm[C][i]]
        P('   THE CONTROL: of the %d px the same on trial and first copy, the same on the second copy too: %d; not the same: %d' % (len(same), sum(1 for i in same if K[S][i] == K[C][i] and Lm[S][i] == Lm[C][i]), sum(1 for i in same if not (K[S][i] == K[C][i] and Lm[S][i] == Lm[C][i]))))
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c230py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:330])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
