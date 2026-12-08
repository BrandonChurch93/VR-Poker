# SCRATCH copytenth.py: the copy's upper row (connected region round its middle tooth, green over 0.70 red, Lum over the cut): height of the left tenth and the
# right tenth of its columns over the middle tenth; the end columns' heights
import sys, numpy as np
from PIL import Image
from scipy import ndimage
im=np.asarray(Image.open('/tmp/don/f3copy.png').convert('RGB').crop((1640,440,1960,658))).astype(float); R,G,B=im[...,0],im[...,1],im[...,2]
L=0.2126*R+0.7152*G+0.0722*B
for thr in (90,100,110,120):
    t=(L>thr)&(G>0.70*R); m=np.zeros_like(t); m[45:90,60:260]=True; t&=m
    lab,_=ndimage.label(t); t=lab==lab[66,155]
    h=[int(t[:,x].sum()) for x in range(60,260) if t[:,x].any()]; n=len(h); k=max(1,round(n*0.1)); a=(n-k)//2
    l=np.mean(h[:k]); r=np.mean(h[-k:]); mid=np.mean(h[a:a+k])
    print('Lum>%d: %d columns, a tenth %d: left %.1f px, right %.1f px, middle %.1f px: %.3f and %.3f; end columns %d and %d px'%(thr,n,k,l,r,mid,l/mid,r/mid,h[0],h[-1]))
