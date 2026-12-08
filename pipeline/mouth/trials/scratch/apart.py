import sys, numpy as np
from PIL import Image
from scipy import ndimage
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    strong=(np.minimum(r,b)>1.6*g+12)&(b>0.45*r); strong[:, 780:]&=(np.arange(a.shape[0])[:,None]>500)
    lab,n=ndimage.label(strong,structure=np.ones((3,3))); sz=ndimage.sum(strong,lab,range(1,n+1)); main=lab==(int(np.argmax(sz))+1)
    # faint: a px whose blue stands 25 levels or more over the mean of its two side neighbours two px away while its green stands lower (a single painted sample over skin)
    side=(np.roll(a,2,1)+np.roll(a,-2,1))/2; faint=((a[...,2]-side[...,2])>25)&((side[...,1]-a[...,1])>8)&~strong
    d=ndimage.distance_transform_edt(~ndimage.binary_dilation(main,iterations=6)); faint&=d>0
    ys,xs=np.nonzero(faint)
    print(p.split('/')[-1],'| painted px in the mouth',int(sz.max()),'| single painted samples on the skin more than 6 px from the mouth:',len(ys),list(zip(xs.tolist(),ys.tolist()))[:12])
