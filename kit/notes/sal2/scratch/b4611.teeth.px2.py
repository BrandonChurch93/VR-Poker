# B4547: U and V fitted in the still's own pose (Up, Vp; draw22, PRE=1) against A (u2/A, no form) and against the 8:16-8:29 PM U and V.
import sys, numpy as np
sys.argv=['x']
from PIL import Image
from scipy import ndimage as ndi
exec(open('/tmp/k/thirteen/u2/px.py').read().split("for tier in ['rough','film']:")[0])
T='/tmp/k/thirteen/teeth'
def wingtone(d,kind,tier,cam):
    a=still(d,kind,tier,cam); w=np.asarray(Image.open(f'{d}/{kind}_{tier}_{cam}/{tier}.wing.png').convert('RGB')).max(-1)>127
    R,G,B=a[...,0],a[...,1],a[...,2]; L=0.2126*R+0.7152*G+0.0722*B
    k=w&collar(a); Lk=np.where(k,L,np.nan)
    st=np.nanmean(np.abs(np.diff(Lk,axis=1)))
    return f'{int(k.sum())} px {a[k].mean(0).round(0).astype(int).tolist()} spread {L[k].std():.1f} step {st:.2f}'
for tier in ['rough','film']:
    for cam in ['close','seat']:
        A=still(N,'A',tier,cam); out=[]
        for kind,old in [('Up','U'),('Vp','Uf')]:
            U=still(T,kind,tier,cam); Ac,Uc=crop(A,cam),crop(U,cam)
            d=over8(Ac,Uc); f,p=away(d,Ac,Uc); dw=over8(A,U); fw,pw=away(dw,A,U)
            Uo=still(N,old,tier,cam)
            print(f'{tier} {cam} {kind}: against A: cell {int(d.sum())} px over 8, away from the collar {f} {p}; whole still away {fw} {pw}; against the 8:2x PM {old}: cell {int(over8(Uc,crop(Uo,cam)).sum())} px over 8; wing tone {wingtone(T,kind,tier,cam)}')
        print(f'   A wing tone {wingtone(N,"A",tier,cam)}')
