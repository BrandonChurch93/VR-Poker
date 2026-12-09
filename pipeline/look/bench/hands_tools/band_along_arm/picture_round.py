#!/usr/bin/env python3
"""The sleeve's colour picture read round the arm: on the sleeve's rows (v 0.21 to 1) of the denim's own sheet, luma
smoothed at the fold tool's scales (the sheet's width / 50 less the width / 7, over the latter, wrapped round u), then:
its rms in %; the rms of its mean along the arm at each place round it (the band the picture itself holds); the share
of its change that lies along the arm (v).   python3 picture_round.py name=denim_color.png ..."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
for arg in sys.argv[1:]:
    name, f = arg.split('=')
    d = np.asarray(Image.open(f).convert('RGB')).astype(float); n = d.shape[0]
    lum = 0.2126 * d[..., 0] + 0.7152 * d[..., 1] + 0.0722 * d[..., 2]; v = 1 - np.arange(n) / n; rows = v >= 0.21; L = lum[rows]
    sm = lambda s: ndimage.gaussian_filter(L, s, mode=('nearest', 'wrap'))
    wide = sm(n / 7); fold = (sm(n / 50) - wide) / wide
    gy, gx = np.gradient(fold); along = (gy ** 2).sum() / ((gx ** 2).sum() + (gy ** 2).sum())
    band = fold.mean(0)
    print('%s: light and shade %.1f %% rms; the band round the arm alone %.1f %% rms (lowest %.1f %% at u %.2f, highest %.1f %% at u %.2f); share of the change along the arm %.2f'
          % (name, 100 * np.sqrt((fold ** 2).mean()), 100 * np.sqrt((band ** 2).mean()), 100 * band.min(), band.argmin() / n, 100 * band.max(), band.argmax() / n, along))
