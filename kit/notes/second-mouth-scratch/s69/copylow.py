# SCRATCH copylow.py Lthr [gr]: the copy's upper row by copyends2's outline; its lower edge's longest level run and low points by the test's own rule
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
    if len(c):
        top=c[0]; end=top
        while end+1<t.shape[0] and t[end+1,x]: end+=1
        cols.append((x,top,end))
i=0; run=0; lows=[]; n=len(cols)
while i<n:
    j=i
    while j+1<n and cols[j+1][0]==cols[j][0]+1 and cols[j+1][2]==cols[i][2]: j+=1
    if j-i+1>run: run=j-i+1; rx=cols[i][0]; ry=cols[i][2]
    if i>0 and j+1<n and cols[i-1][2]<cols[i][2] and cols[j+1][2]<cols[i][2]: lows.append((cols[i][0],cols[j][0],cols[i][2]))
    i=j+1
print('Lum>%g G>%.2fR: %d columns x %d-%d; level run %d px from x %d at y %d; low points %d:'%(thr,gr,n,cols[0][0],cols[-1][0],run,rx,ry,len(lows)),' '.join('%d-%d@%d'%l for l in lows))
print(' edge y by x:',' '.join(str(c[2]) for c in cols))
