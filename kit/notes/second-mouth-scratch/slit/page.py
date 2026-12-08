# SCRATCH page.py <still>...: the two page counts as a browser row would take them, on a 1600 x 900 close still (seat's eye, 26.3 degrees)
import sys,numpy as np
from PIL import Image
BX=(642+90,443+70,642+236,443+113)   # the upper row's box in the still
def read(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); lum=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    x0,y0,x1,y1=BX; tooth=np.zeros(lum.shape,bool); tooth[y0:y1,x0:x1]=(lum[y0:y1,x0:x1]>90)&(a[y0:y1,x0:x1,1]>0.75*a[y0:y1,x0:x1,0])
    cols=[x for x in range(x0,x1) if tooth[:,x].any()]; top={}; bot={}; dark=0; tallest=0; darkcols=0
    for x in cols:
        ys=np.nonzero(tooth[:,x])[0]; top[x]=ys[0]; bot[x]=ys[-1]; y=ys[0]-1; n=0
        while y>0 and lum[y,x]<70: n+=1; y-=1
        dark+=n; tallest=max(tallest,n); darkcols+=n>0
    xs=list(range(cols[0],cols[-1]+1)); tl=[]; 
    def env(d,x):
        v=[d[k] for k in range(x-6,x+7) if k in d]; return int(np.median(v))
    cm=np.array([lum[env(top,x):env(bot,x)+1,x].mean() for x in xs]); med=np.median(cm)
    inner=[k for k,x in enumerate(xs) if 6<=k<len(xs)-6]
    s8=[xs[k] for k in inner if cm[k]<0.8*med]; s7=[xs[k] for k in inner if cm[k]<0.7*med]
    return dict(toothPx=int(tooth.sum()),cols=(cols[0]-642,cols[-1]-642),dark=dark,tallest=tallest,slits08=len(s8),slits07=len(s7),at=[x-642 for x in s8],teethLum=round(float(lum[tooth].mean()),1))
for p in sys.argv[1:]:
    r=read(p); print('%-30s teeth %4d px x %d-%d lum %.1f | dark over the tops %3d px (tallest %d) | slit columns under 0.8: %2d, under 0.7: %2d %s'%(p.split('/')[-1][:30],r['toothPx'],r['cols'][0],r['cols'][1],r['teethLum'],r['dark'],r['tallest'],r['slits08'],r['slits07'],r['at']))
