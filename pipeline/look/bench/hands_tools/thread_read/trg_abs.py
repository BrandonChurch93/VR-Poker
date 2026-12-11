# trg_abs.py PRINT: from a print of hem_rows.py --rows, in steps of 255 and not over the cuff's own median: the cuff's median, the sleeve's,
# the rim, the least and the greatest by the rows (trg_tab.py's window), and the luma at 0.195 and 0.200 W in.
import re, sys
L = open(sys.argv[1]).read().splitlines()
for i, l in enumerate(L):
    if l.startswith('   rows:'):
        h = L[i - 1]; name = h.split(':')[0]; cuff = float(re.search(r'cuff lum ([\d.]+)', h).group(1)); sl = float(re.search(r'sleeve ([\d.]+)', h).group(1)); rim = float(re.search(r'rim ([\d.]+)', h).group(1)); l3 = float(re.search(r'last 3 px ([\d.]+)', h).group(1))
        w = [float(x) for x in re.findall(r'= ([\d.]+) W in', l)]; lu = [float(x) for x in L[i + 2].split()[1:]]; a, b = min(w) - 0.020, max(w) + 0.020; seg = [lu[k] for k in range(len(lu)) if a - 1e-9 <= k * 0.005 <= b + 1e-9]
        print('%-26s cuff %.1f | sleeve %.1f | cuff over sleeve %.3f | rim %.3f = %.1f | last 3 px %.3f = %.1f | least by the rows %.1f | greatest %.1f' % (name, cuff, sl, cuff / sl, rim, rim * cuff, l3, l3 * cuff, min(seg) * cuff, max(seg) * cuff))
