# zero_at.py "STILL.png|name|x,y;...|W" ...: section 34's read, on paper, no draw. Where the hem's zero of one still lies between the lines of the
# tool's 0.5 px grid (lay_parts.py's copy of the tool's lay; neither tool's file is touched), and how far above a line.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = open('/tmp/wp/thr2/lay_parts.py').read(); exec(src[:src.index('for a in sys.argv[1:]:')])
for a in sys.argv[1:]:
    f, name, pts, W = a.split('|'); A = lay(f, pts, float(W)); zs = A['zs']; up = zs - np.floor(zs / 0.5) * 0.5
    print('%-32s the zero on the grid %+.2f px, between the lines %+.3f px: %.3f above a line, %.3f under the next; %d columns' % (name + ':', A['zg'], zs, up, 0.5 - up, len(A['slides'])))
