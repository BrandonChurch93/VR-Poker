# SCRATCH page3.py <still>...: the page's two counts with no second still to lean on (as a browser row must take them)
import sys,numpy as np
from PIL import Image
BX=(732,513,878,556); R=int(sys.argv[1]); SH=float(sys.argv[2])
def read(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); lum=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    x0,y0,x1,y1=BX; tooth=np.zeros(lum.shape,bool); tooth[y0:y1,x0:x1]=(lum[y0:y1,x0:x1]>90)&(a[y0:y1,x0:x1,1]>0.75*a[y0:y1,x0:x1,0])
    top={}; bot={}
    for x in range(x0,x1):
        ys=np.nonzero(tooth[:,x])[0]
        if len(ys)>=3:
            e=ys[0]
            while tooth[e+1,x]: e+=1
            top[x]=ys[0]; bot[x]=e
    xs=sorted(top); a0,a1=xs[0],xs[-1]
    dark=0; tallest=0
    for x in xs:
        y=top[x]-1; k=0
        while y>0 and lum[y,x]<70: k+=1; y-=1
        dark+=k; tallest=max(tallest,k)
    cm={}
    for x in range(a0,a1+1):
        nb=[k for k in range(x-R,x+R+1) if k in top and k!=x]
        if len(nb)<2 or not (any(k<x for k in nb) and any(k>x for k in nb)): continue
        t=max(top[k] for k in nb); b=min(bot[k] for k in nb)
        if b-t<2: continue
        cm[x]=lum[t:b+1,x].mean()
    med=np.median(list(cm.values())); s=[x for x in cm if a0+6<=x<=a1-6 and cm[x]<SH*med]
    sl=[]
    for x in s:
        if sl and x-sl[-1][1]<=1: sl[-1][1]=x
        else: sl.append([x,x])
    return len(xs),a0-642,a1-642,dark,tallest,len(s),' '.join('%d+%d'%(u-642,v-u+1) for u,v in sl),len(cm)
for p in sys.argv[3:]:
    r=read(p); print('%-28s cols %3d x %d-%d | dark over tops %3d px (tallest %d) | slit columns %2d of %d (%s)'%((p.split('/')[-1][:28],)+r[:6]+(r[7],r[6])))
