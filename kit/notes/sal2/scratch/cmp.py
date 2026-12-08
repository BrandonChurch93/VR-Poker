import sys, numpy as np
from PIL import Image
import os
YM=int(os.environ.get('YMAX','100000'))
def L(f):
    a=(np.asarray(Image.open(f).convert('L'))>128).copy(); a[YM:]=False; return a
tier=sys.argv[1]; base=sys.argv[2]; thr=float(sys.argv[3]); ds=sys.argv[4:]
hv=L(f'{base}/{tier}.head.png')
for d in ds:
    w=L(f'{d}/{tier}.wing.png'); r=w&hv
    ha=np.asarray(Image.open(f'{d}/{tier}.headalone.png').convert('RGB')).astype(int); hn=L(f'{d}/{tier}.headnowing.png')
    f=w&hn&(ha[...,1]/255>=thr)
    print(d,tier,'wing px that are head px in view as it stands:',int(r.sum()),'of',int(w.sum()),'=',round(r.sum()/w.sum(),3),f'; over head px at or over height {thr}:',int(f.sum()),round(f.sum()/w.sum(),3))
if len(ds)<=3:
    box=(150,330,560,660) if Image.open(f'{ds[0]}/{tier}.still.png').size[0]==768 else None
    ims=[Image.open(f'{d}/{tier}.still.png').convert('RGB') for d in ds]
    if box: ims=[im.crop(box) for im in ims]
    w0,h0=ims[0].size
    W=Image.new('RGB',(w0*len(ims)+4*(len(ims)-1),h0),(40,40,40))
    for i,im in enumerate(ims): W.paste(im,(i*(w0+4),0))
    W.save('cmp_look.jpg',quality=88)
