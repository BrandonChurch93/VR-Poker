# trg_sum.py: by a sum from build_hands.py's own lines (no picture): the trough's greatest value beside a row and what the colour is
# multiplied by there at each depth, in linear light and in the picture's steps (a grey of 0.05 linear taken for the cloth).
import numpy as np
H, T = 0.00232, 0.0044; dv = np.linspace(0, 0.02, 20001); band = np.exp(-(dv / H) ** 4); tr = np.exp(-(dv / T) ** 2) * (1 - band) * 0.55
k = tr.argmax(); s = lambda x: np.where(x <= 0.0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - 0.055)
print("the trough's greatest %.3f at %.4f of v from the row's middle; over half of that from %.4f to %.4f of v" % (tr[k], dv[k], dv[tr >= tr[k] / 2][0], dv[tr >= tr[k] / 2][-1]))
for d in (0.35, 0.60, 0.90, 1.20): print("depth %.2f: colour times %.3f linear, %.3f in the picture's steps" % (d, 1 - d * tr[k], s(0.05 * (1 - d * tr[k])) / s(0.05)))
for d in (0.35, 1.20): print("depth %.2f: midway between the twin rows (0.0128 of v from each) colour times %.4f linear" % (d, 1 - d * np.interp(0.01285, dv, tr)))
