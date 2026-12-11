# row_frames.py: no picture opened. From row_own.py's frame dumps (ROW_OWN_FRAME 400, 833, 1500: the right cuff on rough, the thirds
# where the cuff faces the eye): the mended measures of row_lit.py (along the row, each column over the cloth in its own column, away
# from the hem) and of row_across.py (across the row, by column), frame beside frame.
# Control: frame 400's lines must be row_lit.py's and row_across.py's own for "ours rough 400 right" (the same numbers).
import json, os, numpy as np
T = '/tmp/wp/thr2'
def stats(r):
    alu, acf, acrf, arx = (np.array(r[k]) for k in ('alu', 'acf', 'acrf', 'arx')); k = alu / acf; c = (arx - acrf) / (acf * r['cuff']); on = c > 0.5 * np.percentile(c, 90)
    t, lu = np.array(r['t']), np.array(r['lun']); W = r['W']; o = np.argsort(t); t, lu = t[o], lu[o]; k0 = int(np.argmin(np.abs(t))); fl = []
    for sgn in (1, -1):
        ii = np.where((sgn * t > 0) & (sgn * t <= 0.035 * W))[0]; i = ii[np.argmin(lu[ii])]; fl.append((float(lu[i]), abs(t[i]) / W))
    f = min(fl)
    return dict(px=len(alu), med=float(np.median(k)), p10=float(np.percentile(k, 10)), ratio=float(np.percentile(k, 10) / np.median(k)), dips=float((k < 0.85 * np.median(k)).mean()), share=float(on.mean()),
                c90=float(np.percentile(c, 90)), top=float(lu[k0]), flank=f[0], place=f[1])
for F in ('400', '833', '1500'):
    print('frame %s, the right cuff, rough' % F)
    for st in ('first', 'middle', 'last'):
        f = '%s/row_f%s_%s.json' % (T, F, st)
        R = [r for r in json.load(open(f)) if 'as laid' in r['tag']] if os.path.exists(f) else []
        if not R: print('   %-6s third: no row read (the cuff turns from the eye)' % st)
        for r in R:
            s = stats(r); print('   %-6s third, %-22s %3d px | along, by column: median %.2f, darkest tenth %.2f, that over the median %.2f, columns under 0.85 of the median %.2f, thread %.2f of the length, its red (90th) %.3f | across, by column: top %.2f, the darker flank %.2f at %.3f W off the top, over the top %.2f'
                                % (st, r['tag'][:22], s['px'], s['med'], s['p10'], s['ratio'], s['dips'], s['share'], s['c90'], s['top'], s['flank'], s['place'], s['flank'] / s['top']))
