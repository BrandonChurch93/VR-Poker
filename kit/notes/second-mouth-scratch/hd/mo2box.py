# mo2box.py <still> <name>: px under brightness 45 and under 30 in mo2's box on s51 (x 148-208, y 103-109 of the seat cell 617,475,937,693), rough seat stills only
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[475:693, 617:937] @ np.array([0.2126, 0.7152, 0.0722]); b = a[103:110, 148:209]
print('%s: in mo2\'s box, px under 45: %d of %d; under 30: %d; lowest %d' % (sys.argv[2], (b < 45).sum(), b.size, (b < 30).sum(), b.min()))
