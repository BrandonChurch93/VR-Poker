import sys, numpy as np
from PIL import Image
from scipy import ndimage
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=(np.minimum(r,b)>1.6*g+12)&(b>0.45*r)
    lab,n=ndimage.label(m,structure=np.ones((3,3)))
    if n==0: print(p.split('/')[-1],'painted px 0'); continue
    sz=ndimage.sum(m,lab,range(1,n+1)); k=int(np.argmax(sz))+1; main=lab==k
    d=ndimage.distance_transform_edt(~main); ys,xs=np.nonzero(main)
    out=[]
    for i in range(1,n+1):
        if i==k: continue
        c=lab==i; y,x=np.nonzero(c); out.append((int(c.sum()),round(float(d[c].min()),1),(int(x.min()),int(y.min()),int(x.max()),int(y.max()))))
    far=[o for o in out if o[1]>3]
    print(p.split('/')[-1],'painted px',int(m.sum()),'| largest piece',int(sz[k-1]),'box',(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())),'| px in pieces more than 3 px from it',sum(o[0] for o in far),far[:6],'| nearer pieces',len(out)-len(far),'px',sum(o[0] for o in out if o[1]<=3))
