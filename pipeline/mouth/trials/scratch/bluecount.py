import sys, numpy as np
from PIL import Image
from scipy import ndimage
# bluecount.py <dir> : components of the body's blue; those touching the frame's lower edge are the jacket
import glob, os
for f in sorted(glob.glob(sys.argv[1]+'/*body.png')):
    p=np.asarray(Image.open(f).convert('RGB')).astype(int)
    bl=(p[...,2]>150)&(p[...,0]<80)&(p[...,1]<80)
    lab,n=ndimage.label(bl); out=[]
    for k in range(1,n+1):
        ys,xs=np.nonzero(lab==k)
        if ys.max()>=p.shape[0]-2 or xs.min()<=1 or xs.max()>=p.shape[1]-2: continue
        out.append((len(ys),int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())))
    out.sort(reverse=True); print(os.path.basename(f), 'total', sum(o[0] for o in out), out[:6])
