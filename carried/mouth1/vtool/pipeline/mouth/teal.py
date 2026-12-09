# teal.py <dir of stills>: counts in each still the px of the paint (0,1,1) laid by paintpts.py on skin points (G > R + 30 and B > R + 30).
import sys, glob
from PIL import Image
import numpy as np
tot=0
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(int); m=(a[...,1]>a[...,0]+30)&(a[...,2]>a[...,0]+30)
    ys,xs=np.nonzero(m); tot+=int(m.sum()); print(f.split('/')[-1].replace('vince_rough_','').replace('hidden.png',''),int(m.sum()),(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if m.any() else None)
print('sum',tot)
