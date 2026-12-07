import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
# python3 pipeline/look/bench/hands_tools/twill_measure.py "FILE|name|x0,y0,x1,y1" ... : the twill's ribs in a box of cloth in a picture (px; the box wholly on the cloth, away from stitch lines).
# The luma's spectrum under a Hann window; of its fine part (finer than 16.7 px a cycle) the strongest place: the ribs' pitch in px and which way their normal
# points, and the share of the fine part's energy within 0.03 cycles a px of that place and its mirror (the twill share: 1 is nothing but one even set of ribs).
# Beside it the weave's strength as weave_measure.py reads it with the blur given as --sigma px (default 7): the fine part's sd over the smooth part's median.
SIG = float(sys.argv[sys.argv.index('--sigma') + 1]) if '--sigma' in sys.argv else 7.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    p = a.split('|'); f, name = p[0], p[1]; x0, y0, x1, y1 = [int(v) for v in p[2].split(',')]
    c = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1] @ [0.2126, 0.7152, 0.0722]
    sm = ndi.gaussian_filter(c, SIG); fine = (c - sm).std() / np.median(sm)
    d = c - c.mean(); F = np.abs(np.fft.fftshift(np.fft.fft2(d * np.outer(np.hanning(d.shape[0]), np.hanning(d.shape[1]))))) ** 2
    FX, FY = np.meshgrid(np.fft.fftshift(np.fft.fftfreq(d.shape[1])), np.fft.fftshift(np.fft.fftfreq(d.shape[0]))); R = np.hypot(FX, FY)
    F2 = F * (R > 0.06); i = np.unravel_index(np.argmax(F2), F.shape)
    near = (np.hypot(FX - FX[i], FY - FY[i]) < 0.03) | (np.hypot(FX + FX[i], FY + FY[i]) < 0.03)
    print('%-9s ribs %.2f px apart, normal at %4.0f deg, twill share %.2f, weave %.3f (median lum %.0f)' % (name, 1 / R[i], np.degrees(np.arctan2(FY[i], FX[i])), F2[near].sum() / F2.sum(), fine, np.median(sm)))
