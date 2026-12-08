# SCRATCH B3714 (4): V1's copy by boxes set by hand on a 4x grid (its collar is not maskable by colour).
import numpy as np
from PIL import Image, ImageDraw
def L(a): return 0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2]
im=Image.open('/tmp/k/thirteen/copy/v1.png').convert('RGB'); a=np.asarray(im).astype(float)
B={'his right (picture left)':((1264,640,1276,662),(1270,690,1286,722)),'his left (picture right)':((1446,645,1460,665),(1440,690,1456,722))}
x0,y0,x1,y1=1230,590,1490,770
c=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*4,(y1-y0)*4),Image.LANCZOS); d=ImageDraw.Draw(c)
T=[];M=[]
for side,(t,m) in B.items():
    lt=L(a[t[1]:t[3],t[0]:t[2]]); lm=L(a[m[1]:m[3],m[0]:m[2]])
    print(f'V1 {side}: beside the jaw box {t}: {lt.size} px Lum {lt.mean():.1f} (min {lt.min():.0f}, max {lt.max():.0f}), rgb {a[t[1]:t[3],t[0]:t[2]].reshape(-1,3).mean(0).round(0)}; front box {m}: {lm.size} px Lum {lm.mean():.1f} (min {lm.min():.0f}, max {lm.max():.0f}), rgb {a[m[1]:m[3],m[0]:m[2]].reshape(-1,3).mean(0).round(0)}; ratio {lt.mean()/lm.mean():.3f}')
    T+=list(lt.ravel()); M+=list(lm.ravel())
    for bx,col in ((t,(255,0,0)),(m,(0,255,0))): d.rectangle([(bx[0]-x0)*4,(bx[1]-y0)*4,(bx[2]-x0)*4,(bx[3]-y0)*4],outline=col,width=2)
print(f'V1 both wings: ratio {np.mean(T)/np.mean(M):.3f}')
c.save('/tmp/k/thirteen/lum/v1_boxes.jpg',quality=85)
