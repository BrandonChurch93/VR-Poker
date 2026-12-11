# thr_flank.py: a table from thr_seg.py's print (no picture opened), the middle stretches alone: for each twin row found (the top of red
# less blue), the luma at the top and the least luma within 0.020 W on the hem's side and on the far side, with how far from the top it lies.
import re
L = open('/tmp/wp/thr2/t_thr_seg_rows.txt').read().splitlines()
for i, l in enumerate(L):
    if 'px of edge' in l and ', middle' in l:
        name = l.split(':')[0]; w = sorted(set(float(x) for x in re.findall(r'= ([\d.]+) W in', L[i + 1]))); lu = [float(x) for x in L[i + 3].split()[1:]]; rb = [float(x) for x in L[i + 2].split()[1:]]
        for r in (min(w), max(w)):
            k = round(r / 0.005); k = max(range(max(0, k - 1), min(len(rb), k + 2)), key=lambda j: rb[j]); a = range(max(0, k - 4), k); b = range(k + 1, min(len(lu), k + 5))
            ja = min(a, key=lambda j: lu[j]); jb = min(b, key=lambda j: lu[j]) if len(b) else None
            print('%-34s row at %.3f W: top %.2f, red less blue %+d | hem side least %.2f at %.3f W off | far side least %s' % (name[:34], k * 0.005, lu[k], rb[k], lu[ja], (k - ja) * 0.005, ('%.2f at %.3f W off' % (lu[jb], (jb - k) * 0.005)) if jb is not None else 'off the print'))
