# rowsdiff.py A B: the rows (and columns) of picture B that differ from A, and both files' bytes
import sys, os, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d = (a != b).any(2); r = np.nonzero(d.any(1))[0]; c = np.nonzero(d.any(0))[0]
print('%s: %d texels differ, rows %d to %d, columns %d to %d; bytes %d against %d' % (sys.argv[2], d.sum(), r.min(), r.max(), c.min(), c.max(), os.path.getsize(sys.argv[2]), os.path.getsize(sys.argv[1])))
