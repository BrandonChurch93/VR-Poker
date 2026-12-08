#!/usr/bin/env python3
# SCRATCH edge.py <mask.png> [x_from x_to]: the upper row's lower edge by column (the test's mask rule): box x, last tooth px's y of the box
import sys, numpy as np
from PIL import Image
M=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); T=(0.2126*M[...,0]+0.7152*M[...,1]+0.0722*M[...,2])>127; X0,Y0,X1,Y1=642,443,962,661
ys=np.where(T[Y0:Y1,X0:X1].any(1))[0]; yM=(Y0+ys[0]+Y0+ys[-1])>>1; a,b=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,320); out=[]
for x in range(X0,X1):
    t=np.where(T[Y0:Y1,x])[0]
    if not len(t) or Y0+t[0]>yM: continue
    top=Y0+t[0]; end=top
    while end+1<Y1 and T[end+1,x]: end+=1
    if a<=x-X0<=b: out.append('%d:%d'%(x-X0,end-Y0))
print(' '.join(out))
