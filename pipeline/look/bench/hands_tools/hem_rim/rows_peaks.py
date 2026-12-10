# rows_peaks.py: from thr_place.py's / hem_rows.py's prints, per cuff the rows' places (W in) and the luma over the tool's cuff at each row's peak of red less blue
import sys, re
for f in sys.argv[1:]:
    L = open(f).read().splitlines()
    for i, l in enumerate(L):
        if l.startswith('   rows:'):
            r = re.findall(r'= ([0-9.]+) W in, red less blue ([+-][0-9]+) \(cloth ([+-][0-9]+)\), luma over the cuff ([0-9.]+)', l)
            print('%s | %s' % (L[i - 1].split(':')[0], '; '.join('%s W in, luma %s, red less blue %s over cloth %s, %s the band' % (a, d, b, c, 'in' if 0.06 <= float(a) <= 0.18 else 'out of') for a, b, c, d in r)))
