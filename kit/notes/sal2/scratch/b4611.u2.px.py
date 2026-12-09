# B4421 / B4395 (3): px over 8 between U and A away from the collar; the collar's tone and spread; new against old stills.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
N='/tmp/k/thirteen/u2'; O='/tmp/k/thirteen/wing'
def still(d,kind,tier,cam): return np.asarray(Image.open(f'{d}/{kind}_{tier}_{cam}/{tier}.still.png').convert('RGB')).astype(np.int32)
def crop(a,cam): return a[300:700,130:570] if cam=='close' else a[280:560,480:800]
def collar(a):
    R,G,B=a[...,0],a[...,1],a[...,2]; L=0.2126*R+0.7152*G+0.0722*B
    return (G>=0.715*R)&(R>=185)&(L>=150)&(B>=0.5*R)&(B<0.93*G)
def tone(a):
    R,G,B=a[...,0],a[...,1],a[...,2]
    m=(R>=150)&(G>=0.74*R)&(B>=0.5*R)&(R-B>=40)
    lab,n=ndi.label(m); 
    if n==0: return 'none'
    sizes=ndi.sum(m,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>=300])
    L=(0.2126*R+0.7152*G+0.0722*B)[keep]
    return f'{keep.sum()} px, mean {a[keep].mean(0).round(0).astype(int).tolist()}, lum spread {L.std():.1f}'
def over8(a,b): return np.abs(a-b).max(-1)>8
def away(d,*cells):
    m=np.zeros(d.shape,bool)
    for c in cells: m|=collar(c)
    near=ndi.binary_dilation(m,structure=np.ones((3,3),bool),iterations=8)
    far=d&~near; lab,n=ndi.label(far); out=[]
    if n:
        sl=ndi.find_objects(lab); sizes=ndi.sum(far,lab,range(1,n+1))
        for i in np.argsort(-sizes)[:5]:
            s=sl[i]; out.append(f'{int(sizes[i])} px x{s[1].start}-{s[1].stop-1} y{s[0].start}-{s[0].stop-1}')
    return int(far.sum()), out
for tier in ['rough','film']:
    for cam in ['close','seat']:
        try: A=still(N,'A',tier,cam); U=still(N,'U',tier,cam)
        except FileNotFoundError as e: print(tier,cam,'not drawn yet'); continue
        Ac,Uc=crop(A,cam),crop(U,cam)
        d=over8(Ac,Uc); f,pieces=away(d,Ac,Uc)
        dw=over8(A,U); fw,pw=away(dw,A,U)
        print(f'{tier} {cam}: NEW U against NEW A: cell {Ac.shape[1]}x{Ac.shape[0]}: {int(d.sum())} px over 8, away from the collar {f} {pieces}; whole still {A.shape[1]}x{A.shape[0]}: {int(dw.sum())} over 8, away {fw} {pw}')
        print(f'   collar tone in the cell: A {tone(Ac)} | U {tone(Uc)}')
        try:
            Ao=still(O,'A',tier,cam); Uo=still(O,'U',tier,cam)
            print(f'   new A against old A (whole still): {int(over8(A,Ao).sum())} px over 8, {int((np.abs(A-Ao).max(-1)>0).sum())} differ at all; new U against old U: {int(over8(U,Uo).sum())} over 8, in the cell {int(over8(Uc,crop(Uo,cam)).sum())}')
            do=over8(crop(Ao,cam),crop(Uo,cam)); fo,po=away(do,crop(Ao,cam),crop(Uo,cam))
            print(f'   OLD U against OLD A in the cell: {int(do.sum())} over 8, away from the collar {fo} {po}; old U collar tone {tone(crop(Uo,cam))}')
        except FileNotFoundError: pass
