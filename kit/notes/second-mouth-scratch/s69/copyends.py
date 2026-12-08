# SCRATCH copyends.py: the copy's upper row by columns: top, end, height, light; mask printed
import sys, numpy as np
from PIL import Image
im=np.asarray(Image.open('/tmp/don/f3copy.png').convert('RGB').crop((1640,440,1960,658))).astype(float); R,G,B=im[...,0],im[...,1],im[...,2]
L=0.2126*R+0.7152*G+0.0722*B; hi=im.max(axis=2); lo=im.min(axis=2); sat=(hi-lo)/(hi+1e-6)
thrL=float(sys.argv[1]); thrS=float(sys.argv[2])
t=(L>thrL)&(sat<thrS); m=np.zeros_like(t); m[50:84,70:250]=True; t&=m
cols=[]
for x in range(70,250):
    c=np.where(t[:,x])[0]
    if not len(c): continue
    top=c[0]; e=top
    while e+1<218 and t[e+1,x]: e+=1
    cols.append((x,top,e,L[top:e+1,x].mean()))
print('mask L>%g sat<%g: columns %d x %d-%d'%(thrL,thrS,len(cols),cols[0][0],cols[-1][0]))
n=len(cols); s=round(n/6); th=round(n/3)
def band(a,b):
    cc=cols[a:b]; px=sum(c[2]-c[1]+1 for c in cc); return px/len(cc), sum(c[3]*(c[2]-c[1]+1) for c in cc)/px
l=band(0,s); r=band(n-s,n); mid=band(th,n-th)
print('bands (a sixth = %d columns): height left %.1f right %.1f middle %.1f: %.2f %.2f | light %.0f %.0f %.0f: %.2f %.2f'%(s,l[0],r[0],mid[0],l[0]/mid[0],r[0]/mid[0],l[1],r[1],mid[1],l[1]/mid[1],r[1]/mid[1]))
def five(a): cc=cols[a:a+5]; return np.mean([c[3] for c in cc]), np.mean([c[2]-c[1]+1 for c in cc])
for nm,o,i in (('left',0,20),('right',n-5,n-25)):
    a=five(o); b=five(i); print('%s: outer 5 columns light %.0f height %.1f | the 5 that stand 20 in: light %.0f height %.1f | fall %.2f, height share %.2f'%(nm,a[0],a[1],b[0],b[1],a[0]/b[0],a[1]/b[1]))
print('left 26 cols  x:top-end/light:',' '.join('%d:%d-%d/%.0f'%c for c in cols[:26:2]))
print('right 26 cols x:top-end/light:',' '.join('%d:%d-%d/%.0f'%c for c in cols[-26::2]))
