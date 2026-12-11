# rg_read.py TIER: why the thread's r/g rises as the row darkens. thread_colour_bars.py's own boxes and its own choice of px (red less blue in
# the top 3 in 100 of the box), on the kept stills of frame 400. No draw. For each still and cuff: the tool's median levels and r/g (control: the
# recorded numbers); r/g by the MEAN of the same px; the reddest 1 in 100; the px taken AS IT STANDS read on this still (median and mean);
# the fall of each channel from as it stands, in levels and as a share; how many of the px taken are the same px as taken as it stands.
import sys, numpy as np
from PIL import Image
t = sys.argv[1]; T = '/tmp/wp/thr2'
ST = [('as it stands', '%s/ofr7_%s/as_it_stands.png'), ('fifth way 0.08', '%s/ofr6_%s/g008.png'), ('half 0.00232', '%s/ofr5_%s/h232.png'), ('half 0.00212', '%s/ofr5_%s/h212.png'), ('sixth way', '%s/ofr7_%s/c008.png'), ('seventh way', '%s/ofr8_%s/d008.png')]
BOX = (('left', (1045, 1132, 1105, 1172)), ('right', (1715, 1130, 1765, 1168)))
for sd, (x0, y0, x1, y1) in BOX:
    base = None
    for nm, f in ST:
        p = np.asarray(Image.open(f % (T, t)).convert('RGB')).astype(float)[y0:y1, x0:x1].reshape(-1, 3); rb = p[:, 0] - p[:, 2]
        m = rb >= np.quantile(rb, 0.97); m1 = rb >= np.quantile(rb, 0.99); med = np.median(p[m], 0); mean = p[m].mean(0); med1 = np.median(p[m1], 0); c = np.median(p, 0)
        if base is None: base = (m, med, mean)
        bm = base[0]; bmed = np.median(p[bm], 0); bmean = p[bm].mean(0); fall = base[1] - med; fm = base[2] - mean
        print('%s %s, %s: %d px taken | median %d, %d, %d r/g %.3f | mean %.1f, %.1f, %.1f r/g %.3f | the reddest 1 in 100: median r/g %.3f | the px taken as it stands, read here: median r/g %.3f, mean r/g %.3f; '
              'of the px taken here %d are those | fall from as it stands, median: %d, %d, %d levels; mean: %.1f, %.1f, %.1f levels = %.3f, %.3f, %.3f of each | the box\'s cloth %d, %d, %d'
              % (t, sd, nm, m.sum(), *med, med[0] / med[1], *mean, mean[0] / mean[1], med1[0] / med1[1], bmed[0] / bmed[1], bmean[0] / bmean[1], (m & bm).sum(), *fall, *fm, *(fm / base[2]), *c))
