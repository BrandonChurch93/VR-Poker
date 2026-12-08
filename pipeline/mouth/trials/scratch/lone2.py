import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
# lone2.py <dir> <tier> <face,...> [dir without the piece]: the painted count (px where the whole piece's paint shows, in painted patches under 40 px:
# not the opening), with the cigar's box (x 570..700, y 560..640 at the seat's 26.3 degrees) and without it; and, with a dir of the same stills drawn
# without the piece, the seen count: of those px, the ones whose plain still differs by more than 12 levels (greatest channel) from the still without the piece
BOX=(570,560,700,640)
d,t=sys.argv[1:3]; faces=sys.argv[3].split(','); nd=sys.argv[4] if len(sys.argv)>4 else None
for f in faces:
    for e in ('seat','seatB','seatD','seatC'):
        pp=f'{d}/sal_{t}_{e}_{f}painted.png'; pl=f'{d}/sal_{t}_{e}_{f}plain.png'
        if not (os.path.exists(pp) and os.path.exists(pl)): print(f,e,'no still'); continue
        a=np.asarray(Image.open(pp).convert('RGB')).astype(float); b=np.asarray(Image.open(pl).convert('RGB')).astype(float)
        m=np.abs(a-b).sum(2)>12; lab,n=ndimage.label(m,structure=np.ones((3,3)))
        sz=ndimage.sum(m,lab,range(1,n+1)) if n else []
        small=np.isin(lab,[i+1 for i in range(n) if sz[i]<40])
        ys,xs=np.nonzero(small); inbox=(xs>=BOX[0])&(xs<=BOX[2])&(ys>=BOX[1])&(ys<=BOX[3])
        s=f'{f} {e}: painted {len(xs)} (outside the cigar box {int((~inbox).sum())})'
        if nd:
            c=np.asarray(Image.open(f'{nd}/sal_{t}_{e}_{f}nopiece.png').convert('RGB')).astype(float)
            seen=(np.abs(b-c).max(2)>12)&small; s+=f'; seen {int(seen.sum())}'
        print(s, [(int(x),int(y)) for x,y in zip(xs,ys)][:12])
