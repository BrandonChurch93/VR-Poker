# SCRATCH page4.py R SHARE LUMLOW SAT <still>...: the page's slit count, the row's outline taken from the still itself by its paint's greyness
import sys,numpy as np
from PIL import Image
BX=(732,513,878,556); R=int(sys.argv[1]); SH=float(sys.argv[2]); LL=float(sys.argv[3]); SA=float(sys.argv[4])
def read(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); lum=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    sat=(a.max(2)-a.min(2))/(a.max(2)+1e-6)
    x0,y0,x1,y1=BX; tooth=np.zeros(lum.shape,bool); tooth[y0:y1,x0:x1]=(lum[y0:y1,x0:x1]>LL)&(sat[y0:y1,x0:x1]<SA)
    top={}; bot={}
    for x in range(x0,x1):
        ys=np.nonzero(tooth[:,x])[0]
        if len(ys)>=3:
            # the longest run
            best=(0,0,0); s=ys[0]; pr=ys[0]
            for y in list(ys[1:])+[10**6]:
                if y!=pr+1:
                    if pr-s+1>best[0]: best=(pr-s+1,s,pr)
                    s=y
                pr=y
            if best[0]>=3: top[x]=best[1]; bot[x]=best[2]
    xs=sorted(top); a0,a1=xs[0],xs[-1]; cm={}
    for x in range(a0,a1+1):
        nb=[k for k in range(x-R,x+R+1) if k in top]
        if len(nb)<3: continue
        t=int(np.median([top[k] for k in nb])); b=int(np.median([bot[k] for k in nb]))
        if b-t<2: continue
        cm[x]=lum[t:b+1,x].mean()
    med=np.median(list(cm.values())); s=[x for x in cm if a0+6<=x<=a1-6 and cm[x]<SH*med]
    sl=[]
    for x in s:
        if sl and x-sl[-1][1]<=1: sl[-1][1]=x
        else: sl.append([x,x])
    return len(xs),a0-642,a1-642,len(s),len(cm),' '.join('%d+%d'%(u-642,v-u+1) for u,v in sl)
for p in sys.argv[5:]:
    r=read(p); print('%-28s cols %3d x %d-%d | slit columns %2d of %d (%s)'%((p.split('/')[-1][:28],)+r))
