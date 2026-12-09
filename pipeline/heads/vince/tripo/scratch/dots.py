# dots.py <png> ...: pixels lighter than the median of their 5x5 by more than 0.10 (sRGB luma 0..1), within the box of the head
import sys, numpy as np
from PIL import Image
from scipy.ndimage import median_filter
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB')).astype(float) / 255
    y = a @ [0.2126, 0.7152, 0.0722]
    d = y - median_filter(y, 5)
    m = d > 0.10
    box = m[:, :]
    print(f.split('/')[-1], 'all', int(m.sum()), 'jaw+neck box (225..465, 600..840)', int(m[600:840, 225:465].sum()), 'ear box (40..280, 270..510)', int(m[270:510, 40:280].sum()), 'eye box (440..700,240..400)', int(m[240:400, 440:700].sum()))
