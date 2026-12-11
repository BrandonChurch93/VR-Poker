# row_dips.py: no picture opened. From row_own.py's dumps (the three thirds; row_lit.py's measures: each column of a row's top line
# over the cloth in its own column, away from the hem). What ARE the dark columns along a row (luma under 0.85 of the row's median)?
#   thread's share   of the dark columns, how many read as thread by colour with the light out (row_lit.py's split: the row's
#                    reddest less the cloth's, over the cloth's luma, more than half the row's own 90th percentile)
#   colour kept      the median of that colour number in the dark columns over its median in the others (1.00 = as red as the rest
#                    of the row; 0 = the cloth's own colour)
#   luma             the dark columns' median luma over the cloth in the same column (under 1.00 = darker than the cloth beside)
# Control: the dark columns' share of the length must be row_lit.py's.
import json, numpy as np
import sys; T = sys.argv[1]; rows = []   # row_dips_d.py DIR: row_dips.py word for word, on the dumps kept in DIR
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    for r in json.load(open('%s/%s' % (T, f))):
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        alu, acf, acrf, arx = (np.array(r[k]) for k in ('alu', 'acf', 'acrf', 'arx')); k = alu / acf; c = (arx - acrf) / (acf * r['cuff']); on = c > 0.5 * np.percentile(c, 90); dk = k < 0.85 * np.median(k)
        if dk.sum() < 3: rows.append(dict(ours=ours, name=r['name'], st=st, n=int(dk.sum()), px=len(k), share=float(dk.mean()))); continue
        rows.append(dict(ours=ours, name=r['name'], st=st, n=int(dk.sum()), px=len(k), share=float(dk.mean()), thr=float(on[dk].mean()), kept=float(np.median(c[dk]) / np.median(c[~dk])), lum=float(np.median(k[dk])), under=float((k[dk] < 1.0).mean())))
def show(title, R):
    print(title); Q = [r for r in R if 'thr' in r]
    for r in R:
        if 'thr' in r: print('   %-34s %-6s %3d px, %2d dark columns (%.2f of the length) | of them thread by colour %.2f | colour kept %.2f | their luma over the cloth beside %.2f; under the cloth\'s %.2f of them' % (r['name'][:34], r['st'], r['px'], r['n'], r['share'], r['thr'], r['kept'], r['lum'], r['under']))
        else: print('   %-34s %-6s %3d px, %2d dark columns (%.2f of the length): too few to read' % (r['name'][:34], r['st'], r['px'], r['n'], r['share']))
    g = lambda k: '%.2f to %.2f (median %.2f)' % (min(r[k] for r in Q), max(r[k] for r in Q), float(np.median([r[k] for r in Q])))
    print('   in all (%d rows read of %d): thread by colour %s | colour kept %s | luma %s | under the cloth\'s %s; rows whose dark columns are thread by colour for 0.75 or more: %d; for 0.50 or less: %d'
          % (len(Q), len(R), g('thr'), g('kept'), g('lum'), g('under'), sum(r['thr'] >= 0.75 for r in Q), sum(r['thr'] <= 0.50 for r in Q)))
for k in ('H3', 'H4', 'H5'): show('the copies, ' + k, [r for r in rows if not r['ours'] and r['name'].startswith(k)])
show('the copies in all', [r for r in rows if not r['ours']])
for tier in ('rough', 'film'): show('ours, ' + tier, [r for r in rows if r['ours'] and tier in r['name']])
show('ours in all', [r for r in rows if r['ours']])
