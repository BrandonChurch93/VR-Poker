# kind map -> png: kind.py <file.WxH.kind> [crop x0 y0 x1 y1]
import sys, numpy as np, re
from PIL import Image
f=sys.argv[1]; W,H=map(int,re.search(r'\.(\d+)x(\d+)\.kind$',f).groups())
a=np.fromfile(f,dtype=np.uint8).reshape(H,W)
pal=np.array([[40,40,48],[245,225,180],[150,105,90],[225,160,130],[70,60,75],[255,0,0]],dtype=np.uint8)
im=Image.fromarray(pal[a])
if len(sys.argv)>2: im=im.crop(tuple(map(int,sys.argv[2:6])))
else:
    ys,xs=np.nonzero(a==1)
    if len(xs): im=im.crop((max(0,xs.min()-60),max(0,ys.min()-140),min(W,xs.max()+60),min(H,ys.max()+20)))
im=im.resize((im.size[0]*2,im.size[1]*2),Image.NEAREST); im.save(f.replace('.kind','.png')); print(f.replace('.kind','.png'),im.size)
