import sys, numpy as np
from PIL import Image
from scipy import ndimage
# dotcount.py <painted still> <plain still> : px where paint shows, more than 6 px from the mouth's painted region
def count(pp, pl, say=True):
    a=np.asarray(Image.open(pp).convert('RGB')).astype(float); b=np.asarray(Image.open(pl).convert('RGB')).astype(float)
    m=np.abs(a-b).sum(2)>12; lab,n=ndimage.label(m,structure=np.ones((3,3)))
    if not n: return 0,[]
    sz=ndimage.sum(m,lab,range(1,n+1)); main=lab==(int(np.argmax(sz))+1); far=m&~ndimage.binary_dilation(main,iterations=6)
    ys,xs=np.nonzero(far); return len(ys),[(int(x),int(y)) for x,y in zip(xs,ys)]
if __name__=='__main__':
    n,w=count(sys.argv[1],sys.argv[2]); print(sys.argv[1].split('/')[-1],n,w[:20])
