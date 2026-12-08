# hl.py <stem>: clusters of back-first pixels in <stem>.mask.png (1536) and crops of lit (960) and mask around the largest
import sys, numpy as np
from PIL import Image
from scipy import ndimage
st=sys.argv[1]; m=np.array(Image.open(st+'.mask.png').convert('RGB')); lit=Image.open(st+'.lit.png').convert('RGB')
red=m[:,:,0]>200; lab,n=ndimage.label(red,structure=np.ones((3,3)))
cl=[]
for i in range(1,n+1):
    ys,xs=np.nonzero(lab==i); thr=int((m[ys,xs,1]<100).sum()); cl.append((len(ys),thr,int(xs.mean()),int(ys.mean())))
cl.sort(reverse=True); print(st.split('/')[-1],'clusters (pixels, of them nothing behind, x, y):',cl[:8])
if len(sys.argv)>2 and cl:
    k=int(sys.argv[3]) if len(sys.argv)>3 else 0
    _,_,x,y=cl[k]; r=60; s=960/m.shape[0]
    a=Image.fromarray(m).crop((x-r,y-r,x+r,y+r)).resize((480,480),Image.NEAREST)
    b=lit.crop((int((x-r)*s),int((y-r)*s),int((x+r)*s),int((y+r)*s))).resize((480,480),Image.LANCZOS)
    c=Image.new('RGB',(960,480)); c.paste(b,(0,0)); c.paste(a,(480,0)); c.save(sys.argv[2])
