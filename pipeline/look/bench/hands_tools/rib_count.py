"""The cloth's ribs counted across a stretch of a picture.

  python3 rib_count.py "FILE|name|x0,y0,x1,y1|ax,ay;bx,by" ...

The box is a patch of plain cloth (no stitch row, no edge). Its luma, less a 6 px blur and under a Hann window, is
Fourier-transformed; the strongest wave with a period of 2.5 to 12 px is the ribs (its period and the way it runs are
printed). The ribs crossed between the points a and b are |wave . (b - a)|: the count a reader makes along that line.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, box, seg = a.split('|'); x0, y0, x1, y1 = [int(v) for v in box.split(',')]
    (ax, ay), (bx, by) = [[float(v) for v in q.split(',')] for q in seg.split(';')]
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1] @ [0.2126, 0.7152, 0.0722]
    d = (L - ndi.gaussian_filter(L, 6.0)) * np.outer(np.hanning(L.shape[0]), np.hanning(L.shape[1]))
    N = 512; F = np.abs(np.fft.fftshift(np.fft.fft2(d, s=(N, N)))) ** 2
    fy, fx = np.meshgrid(np.fft.fftshift(np.fft.fftfreq(N)), np.fft.fftshift(np.fft.fftfreq(N)), indexing='ij')
    fr = np.hypot(fx, fy); ok = (fr >= 1 / 12.0) & (fr <= 1 / 2.5) & (fx >= 0)
    i = np.argmax(np.where(ok, F, 0)); kx, ky = fx.flat[i], fy.flat[i]
    share = F[(np.hypot(fx - kx, fy - ky) < 0.02) | (np.hypot(fx + kx, fy + ky) < 0.02)].sum() / F[(fr >= 1 / 12.0) & (fr <= 1 / 2.5)].sum()
    n = abs(kx * (bx - ax) + ky * (by - ay)); ln = np.hypot(bx - ax, by - ay)
    print(f'{name}: ribs every {1 / np.hypot(kx, ky):.2f} px, the wave runs at {np.degrees(np.arctan2(ky, kx)):.0f} deg, it holds {share:.2f} of the fine detail; the line is {ln:.0f} px and crosses {n:.1f} ribs (sd of the fine luma {d.std() / np.hanning(8).mean() if False else (L - ndi.gaussian_filter(L, 6.0)).std():.1f})')
