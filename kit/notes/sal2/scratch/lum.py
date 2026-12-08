# SCRATCH B3714 (4): Lum (0.299 r + 0.587 g + 0.114 b, as the collar file's) of the still over the id draw's classes.
import sys, numpy as np
from PIL import Image
d=sys.argv[1]
def L(a): return 0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2]
for tier in ('rough','film'):
    for t in (0,58,124):
        try:
            s=np.asarray(Image.open(f'{d}/{tier}.t{t}.still.png').convert('RGB')).astype(float)
            i=np.asarray(Image.open(f'{d}/{tier}.t{t}.id.png').convert('RGB')).astype(int)
        except FileNotFoundError: continue
        r,g,b=i[...,0],i[...,1],i[...,2]
        red=(r>240)&(g<15)&(b<15); blue=(b>240)&(r<15)&(g<15); yel=(r>240)&(g>240)&(b<15); cy=(g>240)&(b>240)&(r<15)
        lum=L(s)
        def st(m):
            if m.sum()==0: return 'none'
            ys,xs=np.nonzero(m); v=lum[m]
            return f'{int(m.sum())} px, box {xs.min()},{ys.min()}-{xs.max()},{ys.max()}, Lum mean {v.mean():.1f} median {np.median(v):.1f}'
        # by side of the picture's middle of the red+blue px
        out=[f'{tier} tick {t}: place 2 (level, 1.05 m or over): {st(red)} | wing standing: {st(blue)} | level under 1.05: {st(yel)} | other cream standing: {st(cy)}']
        if red.sum() and blue.sum():
            out.append(f'   RATIO place 2 over wing standing: mean {lum[red].mean()/lum[blue].mean():.3f}, median {np.median(lum[red])/np.median(lum[blue]):.3f}')
            xm=np.nonzero(red|blue)[1]; mid=(xm.min()+xm.max())//2
            X=np.arange(lum.shape[1])[None,:].repeat(lum.shape[0],0)
            for nm,side in (('picture left (his right)',X<mid),('picture right (his left)',X>=mid)):
                a,bm=red&side,blue&side
                if a.sum() and bm.sum(): out.append(f'   {nm}: place 2 {int(a.sum())} px Lum {lum[a].mean():.1f}; wing {int(bm.sum())} px Lum {lum[bm].mean():.1f}; ratio {lum[a].mean()/lum[bm].mean():.3f}')
                else: out.append(f'   {nm}: place 2 {int(a.sum())} px; wing {int(bm.sum())} px')
        print('\n'.join(out))
