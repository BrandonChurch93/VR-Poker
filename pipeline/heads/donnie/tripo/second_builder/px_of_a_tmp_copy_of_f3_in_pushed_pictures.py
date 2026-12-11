#!/usr/bin/env python3
"""px_of_a_tmp_copy_of_f3_in_pushed_pictures.py LIST.txt F3COPY.png (second builder; B6164 (5)). LIST.txt: lines of FILE, tab, COMMIT, tab, PATH, each FILE a copy made by git show outside the tree; F3COPY.png: the copy under /tmp, never the approved folder.
For for each picture of the list, 8 by 8 blocks on a grid of 8 px that hold at least 32 colours
are looked for in the copy of F3, px for px (RGB the same), at 1 to 1 and with every px drawn N by N (N 2, 3, 4, 7: the block is the picture
sampled each N px). Prints, per picture, blocks tried and blocks found. Reads copies alone; writes nothing."""
import sys, numpy as np
from PIL import Image
F = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.int32); key = (F[:, :, 0] << 16) | (F[:, :, 1] << 8) | F[:, :, 2]; H, W = key.shape
order = np.argsort(key, axis=None, kind='stable'); sk = key.ravel()[order]
def find(block):  # block: 8 by 8 of keys
    lo = np.searchsorted(sk, block[0, 0], 'left'); hi = np.searchsorted(sk, block[0, 0], 'right')
    if hi - lo == 0 or hi - lo > 20000: return hi - lo == 0 and False or None
    for idx in order[lo:hi]:
        y, x = divmod(int(idx), W)
        if y + 8 <= H and x + 8 <= W and np.array_equal(key[y:y + 8, x:x + 8], block): return True
    return False
for line in open(sys.argv[1]):
    fn, c, p = line.rstrip('\n').split('\t'); A = np.asarray(Image.open(fn).convert('RGB')).astype(np.int32); k = (A[:, :, 0] << 16) | (A[:, :, 1] << 8) | A[:, :, 2]; res = []
    for N in (1, 2, 3, 4, 7):
        kk = k[::N, ::N]; tried = found = skipped = 0
        for y in range(0, kk.shape[0] - 8, 8):
            for x in range(0, kk.shape[1] - 8, 8):
                b = kk[y:y + 8, x:x + 8]
                if len(np.unique(b)) < 32: continue
                r = find(b)
                if r is None: skipped += 1; continue
                tried += 1; found += bool(r)
        res.append('x%d %d of %d' % (N, found, tried))
    print(c[:9], '%dx%d' % (A.shape[1], A.shape[0]), ' | '.join(res), p.split('/')[-1][:70], flush=True)
