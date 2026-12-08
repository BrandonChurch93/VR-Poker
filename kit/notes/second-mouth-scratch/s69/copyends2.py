# SCRATCH copyends2.py Lthr: the copy's upper row = the connected region round its middle tooth with green over red above 0.70 and Lum over Lthr
import sys, numpy as np
from PIL import Image
from scipy import ndimage
im=np.asarray(Image.open('/tmp/don/f3copy.png').convert('RGB').crop((1640,440,1960,658))).astype(float); R,G,B=im[...,0],im[...,1],im[...,2]
L=0.2126*R+0.7152*G+0.0722*B; thr=float(sys.argv[1]); gr=float(sys.argv[2]) if len(sys.argv)>2 else 0.70
t=(L>thr)&(G>gr*R); m=np.zeros_like(t); m[45:90,60:260]=True; t&=m
lab,_=ndimage.label(t); t=lab==lab[66,155]
cols=[]
for x in range(60,260):
    c=np.where(t[:,x])[0]
    if len(c): cols.append((x,c[0],c[-1],L[c[0]:c[-1]+1,x][t[c[0]:c[-1]+1,x]].mean(),int(t[:,x].sum())))
n=len(cols); s=round(n/6); th=round(n/3)
print('Lum>%g, G>%.2f R: columns %d x %d-%d'%(thr,gr,n,cols[0][0],cols[-1][0]))
def band(a,b):
    cc=cols[a:b]; px=sum(c[4] for c in cc); return px/len(cc), sum(c[3]*c[4] for c in cc)/px
l=band(0,s); r=band(n-s,n); mid=band(th,n-th)
print(' bands (a sixth = %d columns): height left %.1f right %.1f middle %.1f: %.2f %.2f | light %.0f %.0f %.0f: %.2f %.2f'%(s,l[0],r[0],mid[0],l[0]/mid[0],r[0]/mid[0],l[1],r[1],mid[1],l[1]/mid[1],r[1]/mid[1]))
def five(a): cc=cols[a:a+5]; return np.mean([c[3] for c in cc]), np.mean([c[4] for c in cc])
for nm,o,i in (('left',0,20),('right',n-5,n-25)):
    a=five(o); b=five(i); print(' %s: outer 5 columns light %.0f height %.1f | the 5 columns 20 px in: light %.0f height %.1f | light %.2f, height %.2f of them'%(nm,a[0],a[1],b[0],b[1],a[0]/b[0],a[1]/b[1]))
if len(sys.argv)>3:
    print(' left  x:h/light:',' '.join('%d:%d/%.0f'%(c[0],c[4],c[3]) for c in cols[:26:2]))
    print(' right x:h/light:',' '.join('%d:%d/%.0f'%(c[0],c[4],c[3]) for c in cols[-26::2]))
e=max(1,round(n*0.08)); l8=band(0,e); r8=band(n-e,n)
print(' outer 8%% (%d columns) height left %.1f right %.1f over the middle third %.1f: %.2f %.2f | light %.2f %.2f'%(e,l8[0],r8[0],mid[0],l8[0]/mid[0],r8[0]/mid[0],l8[1]/mid[1],r8[1]/mid[1]))
px=sum(c[4] for c in cols); print(' whole row: mean Lum %.0f over %d px; middle third %.0f'%(sum(c[3]*c[4] for c in cols)/px,px,mid[1]))
