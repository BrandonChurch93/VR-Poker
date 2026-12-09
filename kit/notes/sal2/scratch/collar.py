# SCRATCH B3902: the collar points' outline from the seat: px that step by more than 1 px.
# The pale shape (shirt: collar and front) is masked by colour inside a box; the tie's middle column splits it in two points.
# outer edge x(y): the outermost pale px of each row; lower edge y(x): the lowest pale px of each column.
# "first": |v[i+1]-v[i]| > 1; "second": |v[i+1]-2v[i]+v[i-1]| > 1 (a step off the line of its two neighbours).
import sys
from PIL import Image
import numpy as np
def measure(path, box, tieX, name, scale=1.0, save=None, thr=None):
    im=Image.open(path).convert('RGB').crop(box)
    if scale!=1.0: im=im.resize((round(im.size[0]*scale),round(im.size[1]*scale)),Image.LANCZOS); tieX=round((tieX-box[0])*scale)
    else: tieX=tieX-box[0]
    a=np.asarray(im).astype(int); R,G,B=a[...,0],a[...,1],a[...,2]
    m=thr(R,G,B)
    if save: Image.fromarray((m*255).astype('uint8')).resize((im.size[0]*4,im.size[1]*4),Image.NEAREST).save(save)
    out=[]
    for side,sl in (('his right (picture left)',slice(0,tieX)),('his left (picture right)',slice(tieX,m.shape[1]))):
        mm=m[:,sl]; rows=np.where(mm.any(axis=1))[0]; cols=np.where(mm.any(axis=0))[0]
        if len(rows)<3 or len(cols)<3: out.append(f'{side}: no pale px'); continue
        left=side.startswith('his right')
        xo=np.array([ (np.where(mm[y])[0].min() if left else np.where(mm[y])[0].max()) for y in rows])
        yl=np.array([ np.where(mm[:,x])[0].max() for x in cols])
        f=lambda v:(int((np.abs(np.diff(v))>1).sum()), int((np.abs(v[2:]-2*v[1:-1]+v[:-2])>1).sum()))
        fo,so=f(xo); fl,s2=f(yl)
        out.append(f'{side}: {int(mm.sum())} pale px, {len(cols)} wide x {len(rows)} tall; outer edge {len(rows)} rows: first {fo}, second {so}; lower edge {len(cols)} columns: first {fl}, second {s2}')
    print(name); [print('   '+o) for o in out]
ours=lambda R,G,B:(R>205)&(G>175)&(B>125)&(G-B<95)
if __name__=='__main__':
    for t in ('film','rough'):
        measure(f'strip/flat/{t}.lit.png',(585,425,705,500),643,f'ours {t}, tick 600, be543c54, 1280x960 from the seat',save=f'ctrial/collar_mask_{t}.png',thr=ours)
