# SCRATCH B3714 (4): the copies of P1 and V1 (never the approved files): the collar's cream beside the jaw (the top fifth of each wing's rows)
# over the wing's front (rows 40 to 80 percent of its height). Cream by colour: (r-g)/r < 0.13, b < g, Lum >= 110.
import numpy as np
from PIL import Image
def L(a): return 0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2]
W={'P1':('/tmp/k/thirteen/copy/p1.png',{'his right (picture left)':(396,420,446,556),'his left (picture right)':(588,420,634,560)}),
   'V1':('/tmp/k/thirteen/copy/v1.png',{'his right (picture left)':(1256,612,1302,738),'his left (picture right)':(1424,612,1472,740)})}
for nm,(f,boxes) in W.items():
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)
    tot=[[],[]]
    for side,(x0,y0,x1,y1) in boxes.items():
        c=a[y0:y1,x0:x1]; r,g,b=c[...,0],c[...,1],c[...,2]; lum=L(c)
        cream=((r-g)/np.maximum(r,1)<0.13)&(b<g)&(lum>=110)
        h=y1-y0; top=np.zeros_like(cream); top[:int(h*0.2)]=True; mid=np.zeros_like(cream); mid[int(h*0.4):int(h*0.8)]=True
        t,m=cream&top,cream&mid
        print(f'{nm} {side}: box {x0},{y0}-{x1},{y1}; cream {int(cream.sum())} px; beside the jaw {int(t.sum())} px Lum {lum[t].mean():.1f}; front {int(m.sum())} px Lum {lum[m].mean():.1f}; ratio {lum[t].mean()/lum[m].mean():.3f}')
        tot[0]+=list(lum[t]); tot[1]+=list(lum[m])
        Image.fromarray((np.dstack([np.where(t,255,c[...,0]),np.where(m,255,c[...,1]),c[...,2]])).astype('uint8')).resize(((x1-x0)*4,(y1-y0)*4),Image.NEAREST).save(f'/tmp/k/thirteen/lum/{nm}_{side[:9].replace(" ","_")}.png')
    print(f'{nm} both wings: ratio {np.mean(tot[0])/np.mean(tot[1]):.3f} ({len(tot[0])} over {len(tot[1])} px)')
