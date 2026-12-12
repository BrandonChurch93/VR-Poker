import numpy as np, json
from PIL import Image
rd=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
R='/dev/shm/b7223/R/'
cut=np.zeros((960,1280),bool); cut[434:557,574:706]=True
def dif(n,a,b):
    d=(rd(a)!=rd(b)).any(2); ys,xs=np.nonzero(d)
    big=(np.abs(rd(a)-rd(b)).max(2)>=8)
    print('K7237 DIFF %s: px differing %d; inside the cut %d, outside %d; box %s; differing by 8 or more of 255: %d (inside %d)'%(n,d.sum(),(d&cut).sum(),(d&~cut).sum(),('x %d..%d y %d..%d'%(xs.min(),xs.max(),ys.min(),ys.max())) if len(xs) else 'none', big.sum(), (big&cut).sum()))
    return d
for t,s in ((1010,'/dev/shm/b7180/R/S.mid2.t1010.rough.png'),(1090,'/dev/shm/b7180/R/S.mid3.t1090.rough.png')):
    m=R+'S.t%d.rough.mended.png'%t
    dif('tick %d standing against mended'%t,s,m); dif('tick %d copy against mended'%t,'/dev/shm/b7210/R/S.t%d.rough.copy.png'%t,m)
dif('film lit tick 1090 against B7190\'s','/dev/shm/b7190/R/S.t1090.film.png',R+'S.t1090.film.lit.png')
