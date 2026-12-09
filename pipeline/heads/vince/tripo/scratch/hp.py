# hp.py <before dir> <after dir> <tier> <view stem without tier> <out png> [cluster index in the BEFORE mask]: lit and mask crops, before on the left, after on the right
import sys, numpy as np
from PIL import Image
from scipy import ndimage
bd,ad,tier,stem,out=sys.argv[1:6]; k=int(sys.argv[6]) if len(sys.argv)>6 else 0
mb=np.array(Image.open(f'{bd}/{tier}.{stem}.mask.png').convert('RGB')); back=mb[:,:,0]==255
lab,n=ndimage.label(back,structure=np.ones((3,3))); sz=ndimage.sum(back,lab,range(1,n+1)); i=int(np.argsort(-sz)[k])+1
ys,xs=np.nonzero(lab==i); x,y=int(xs.mean()),int(ys.mean()); r=96; s=960/mb.shape[0]
x=min(max(x,r),mb.shape[1]-r); y=min(max(y,r),mb.shape[0]-r)
c=Image.new('RGB',(960*2+10,960),(255,255,255))
for j,d in enumerate((bd,ad)):
    m=Image.open(f'{d}/{tier}.{stem}.mask.png').convert('RGB'); l=Image.open(f'{d}/{tier}.{stem}.lit.png').convert('RGB')
    c.paste(l.crop((int((x-r)*s),int((y-r)*s),int((x+r)*s),int((y+r)*s))).resize((480,480),Image.LANCZOS),(j*970,0))
    c.paste(m.crop((x-r,y-r,x+r,y+r)).resize((480,480),Image.NEAREST),(j*970+480,0))
    c.paste(l.resize((480,480),Image.LANCZOS),(j*970,480)); c.paste(m.resize((480,480),Image.LANCZOS),(j*970+480,480))
c.save(out); print(out,'crop centre',x,y,'before patch',int(sz[i-1]))
