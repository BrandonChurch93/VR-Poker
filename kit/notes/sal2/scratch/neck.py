import sys, numpy as np
from PIL import Image
import os
YM=int(os.environ.get('YMAX','100000'))
def L(f):
    a=(np.asarray(Image.open(f).convert('L'))>128).copy(); a[YM:]=False; return a
for a in sys.argv[1:]:
    d,tier=a.split(':')
    w=L(f'{d}/{tier}.wing.png'); hn=L(f'{d}/{tier}.headnowing.png')
    ha=np.asarray(Image.open(f'{d}/{tier}.headalone.png').convert('RGB')).astype(float); hy=ha[...,1]/255
    k=w&hn; v=hy[k]
    print(d,tier,'wing px',int(w.sum()),'; head px under them (wings not drawn)',int(k.sum()),round(k.sum()/w.sum(),3),'; head-file height of those: min %.3f, 1%% %.3f, 50%% %.3f, 99%% %.3f, max %.3f'%(v.min(),*np.percentile(v,[1,50,99]),v.max()))
    for t in (0.42,0.43,0.436,0.44,0.45): print('    at or over',t,':',int((v>=t).sum()),round((v>=t).sum()/w.sum(),4))
