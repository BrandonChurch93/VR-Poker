import sys, numpy as np
from PIL import Image
from scipy import ndimage
# dlone.py <dir> <prefix> <views,comma> <faces...>: px where the piece's paint shows (painted still against plain still, more than 12 levels),
# in patches: the patches of 40 px or more are the opening; the smaller ones stand apart from it
d,pre,views=sys.argv[1:4]
for f in sys.argv[4:]:
    for e in views.split(','):
        try:
            a=np.asarray(Image.open(f'{d}/{pre}_{e}_{f}painted.png').convert('RGB')).astype(float); b=np.asarray(Image.open(f'{d}/{pre}_{e}_{f}plain.png').convert('RGB')).astype(float)
        except FileNotFoundError: print(f,e,'not drawn'); continue
        m=np.abs(a-b).sum(2)>12; lab,n=ndimage.label(m,structure=np.ones((3,3)))
        big=[];small=[]
        for k in range(1,n+1):
            ys,xs=np.nonzero(lab==k); (big if len(ys)>=40 else small).append((len(ys),int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())))
        big.sort(reverse=True)
        print(f,e,'opening patches',big[:4],'| apart: px',sum(s[0] for s in small),small[:8])
