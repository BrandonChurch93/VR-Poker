# rows_weight.py: from t_thr_place.txt (thr_place.py's print, steps of 0.005 W from the hem's edge to 0.20 W in: red less blue "rb" and
# luma over the tool's cuff "lu"), per cuff: which steps are thread (red less blue past halfway from the cloth's to the row's peak), how much
# of the bar's band for the cuff (0.06 to 0.18 W in) is thread, the luma there, and the band's median with the thread's steps left out.
# No picture is opened: this is a table of numbers already printed.
import sys, re, numpy as np
L = open(sys.argv[1]).read().splitlines(); x = np.arange(0.0, 0.2001, 0.005); out = []
print('cuff | thread steps in the band, of 25 | luma of thread steps over the tool\'s cuff, least to most | cloth steps in the band, median | the tool\'s cuff over the cloth alone | rim over the tool\'s cuff | rim over the cloth alone')
for i, l in enumerate(L):
    if not l.startswith('   rb '): continue
    name = L[i - 2].split(':')[0]; rim = float(re.search(r'rim ([0-9.]+)', L[i - 2]).group(1))
    rb = np.array([float(v) for v in l.split()[1:]]); lu = np.array([float(v) for v in L[i + 1].split()[1:]]); n = min(len(rb), len(lu)); rb, lu, xx = rb[:n], lu[:n], x[:n]
    base = np.median(rb[xx >= 0.04]); pk = rb[xx >= 0.035].max(); th = rb > base + (pk - base) / 2
    band = (xx >= 0.06) & (xx <= 0.18); tb = band & th; cb = band & ~th
    allm = np.median(lu[band]); cl = np.median(lu[cb])
    tl = '%.2f to %.2f' % (lu[tb].min(), lu[tb].max()) if tb.sum() else 'none'
    print('%s | %d of %d | %s | %.3f | %.3f | %.3f | %.3f' % (name, tb.sum(), band.sum(), tl, cl / allm, allm / cl, rim, rim * allm / cl)); out.append((name, tb.sum(), allm / cl))
