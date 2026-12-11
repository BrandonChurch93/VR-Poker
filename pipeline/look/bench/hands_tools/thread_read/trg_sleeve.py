# trg_sleeve.py PRINT ...: a table from a table (hem_rows.py --rows prints; no picture opened): each cuff's numbers over the SLEEVE's
# median and not over the cuff's own: the cuff's body, the rim, the last 3 px, the least and the greatest by the rows.
import re, sys
out = {}
for f in sys.argv[1:]:
    L = open(f).read().splitlines()
    for i, l in enumerate(L):
        if l.startswith('   rows:'):
            h = L[i - 1]; name = h.split(':')[0]; g = lambda p: float(re.search(p, h).group(1)); cuff, sl, rim, l3 = g(r'cuff lum ([\d.]+)'), g(r'sleeve ([\d.]+)'), g(r'rim ([\d.]+)'), g(r'last 3 px ([\d.]+)')
            w = [float(x) for x in re.findall(r'= ([\d.]+) W in', l)]; lu = [float(x) for x in L[i + 2].split()[1:]]; a, b = min(w) - 0.020, max(w) + 0.020; seg = [lu[k] for k in range(len(lu)) if a - 1e-9 <= k * 0.005 <= b + 1e-9]
            r = (cuff / sl, rim * cuff / sl, l3 * cuff / sl, min(seg) * cuff / sl, max(seg) * cuff / sl); out[name] = r
            print('%-30s over the sleeve: cuff %.3f | rim %.3f | last 3 px %.3f | least by the rows %.3f | greatest %.3f' % ((name[:30],) + r))
for nm, sel in (('the copies', [v for k, v in out.items() if not k.startswith('ours')]), ('ours', [v for k, v in out.items() if k.startswith('ours')])):
    if sel: print('%-30s over the sleeve: cuff %.3f to %.3f | rim %.3f to %.3f | last 3 px %.3f to %.3f | least by the rows %.3f to %.3f | greatest %.3f to %.3f (%d cuffs)' % ((nm,) + tuple(x for j in range(5) for x in (min(v[j] for v in sel), max(v[j] for v in sel))) + (len(sel),)))
