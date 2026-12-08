import sys, numpy as np
from PIL import Image
from scipy import ndimage
tot=0
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=(np.minimum(r,b)>1.6*g+12)&(b>0.45*r); m[:, 780:]&= (np.arange(a.shape[0])[:,None]>500)   # the room's pink curtain stands at the right above the mouth
    lum=0.2126*r+0.7152*g+0.0722*b; dark=(lum<70)&~m; near=ndimage.binary_dilation(dark,structure=np.ones((3,3)),iterations=3)
    lab,n=ndimage.label(m,structure=np.ones((3,3))); isl=[]
    for i in range(1,n+1):
        c=lab==i
        if not (c&near).any(): y,x=np.nonzero(c); isl.append((int(c.sum()),(int(x.min()),int(y.min()),int(x.max()),int(y.max()))))
    tot+=sum(i[0] for i in isl)
    print(p.split('/')[-1].replace('sal_','').replace('tg.png',''),'| tooth and gum px',int(m.sum()),'| pieces',n,'| px in pieces with no dark of the opening within 3 px',sum(i[0] for i in isl),isl[:4])
print('sum of such px',tot)
