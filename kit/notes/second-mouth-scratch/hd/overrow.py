# overrow.py <png> <box> <name> <x from> <x to>: px under lum 60 in the 12 px rows straight over the upper row's top, by column (scratch).
# The upper row's top in a column is the first of 6 tooth px in a run (lum over 140, channels within 75) between cell rows 45 and 95.
import sys, numpy as np
from PIL import Image
W=np.array([0.2126,0.7152,0.0722]); x0,y0,x1,y1=map(int,sys.argv[2].split(',')); c=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1,x0:x1]
lum=c@W; tooth=(lum>140)&(c.max(2)-c.min(2)<75); n=[]; px=[]
for x in range(int(sys.argv[4]),int(sys.argv[5])):
    top=None
    for y in range(45,90):
        if tooth[y:y+6,x].all(): top=y; break
    if top is None: continue
    k=[v for v in range(top-12,top) if lum[v,x]<60]; n.append(len(k)); px+=[c[v,x] for v in k]
md=np.median(np.array(px),0) if px else np.zeros(3)
print('%s: %d columns with an upper row; columns with dark px over it: %d; dark px rows (median over all columns) %d; %d px, RGB %d %d %d, lum %.1f'%(sys.argv[3],len(n),sum(1 for v in n if v),int(np.median(n)) if n else 0,len(px),*md,md@W))
