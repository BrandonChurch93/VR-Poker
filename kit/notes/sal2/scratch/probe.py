# SCRATCH B4129: from draw13's PROBE shots: where the wings stand before the face, how far (mm), and how much room the rest leaves behind the face
import sys, numpy as np
from PIL import Image
d,tier,base,thr=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4])
def Z(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); z=0.5+2.0*(a[...,0]+a[...,1]/255.0)/255.0; z[a[...,2]<128]=np.nan; return z
zw,zh,zr=Z(f'{d}/{tier}.zwing.png'),Z(f'{d}/{tier}.zhead.png'),Z(f'{d}/{tier}.zrest.png')
b=np.asarray(Image.open(f'{d}/{tier}.bind.png').convert('RGB')).astype(float)/255
bx=b[...,0]*0.5-0.25; by=b[...,1]*0.3+0.9; bz=b[...,2]*0.3
L=lambda f:np.asarray(Image.open(f).convert('L'))>128
hv=L(f'{base}/{tier}.head.png'); wing=L(f'{d}/{tier}.wing.png')
ha=np.asarray(Image.open(f'{d}/{tier}.headalone.png').convert('RGB')).astype(float); hy=ha[...,1]/255
red=wing&hv
print(f'{d} {tier}: wing px {int(wing.sum())}; of them visible head px as it stands {int(red.sum())}')
need=(zh-zw)*1000; room=(zr-zh)*1000
for nm,sel in (('left (image)',lambda X:X<wing.shape[1]/2),('right (image)',lambda X:X>=wing.shape[1]/2)):
    ys,xs=np.nonzero(red); k=sel(xs); ys,xs=ys[k],xs[k]
    if len(ys)==0: continue
    n_=need[ys,xs]; r_=room[ys,xs]
    q=lambda a:' / '.join(f'{v:.0f}' for v in np.nanpercentile(a,[5,25,50,75,95]))
    print(f' {nm}: {len(ys)} px; the face before the wing there? need = head depth - wing depth mm (5/25/50/75/95 pct): {q(n_)}; room = rest depth - head depth: {q(r_)}; no rest behind: {int(np.isnan(r_).sum())}')
    print(f'   bind x {q(bx[ys,xs]*1000)} mm; bind y {q(by[ys,xs]*1000)}; bind z {q(bz[ys,xs]*1000)}; head height {np.nanpercentile(hy[ys,xs],[5,50,95]).round(3)}')
    # by bind y bands
    for y0 in np.arange(0.94,1.08,0.02):
        kk=(by[ys,xs]>=y0)&(by[ys,xs]<y0+0.02)
        if kk.sum()<5: continue
        print(f'   bind y {y0:.2f}-{y0+0.02:.2f}: {int(kk.sum())} px; need median {np.nanmedian(n_[kk]):.0f} max {np.nanmax(n_[kk]):.0f}; room median {np.nanmedian(r_[kk]):.0f} min {np.nanmin(r_[kk]):.0f}; |bind x| {np.abs(bx[ys,xs][kk]).min()*1000:.0f}-{np.abs(bx[ys,xs][kk]).max()*1000:.0f}')
# the whole wing: room behind the wing (rest depth - wing depth) by bind y band
ys,xs=np.nonzero(wing&~np.isnan(zw))
beh=(zr-zw)[ys,xs]*1000
for y0 in np.arange(0.94,1.08,0.02):
    kk=(by[ys,xs]>=y0)&(by[ys,xs]<y0+0.02)&~np.isnan(beh)
    if kk.sum()<5: continue
    print(f' all wing px, bind y {y0:.2f}-{y0+0.02:.2f}: {int(kk.sum())} px; the rest behind the wing by mm 5/25/50 pct: {np.percentile(beh[kk],5):.0f} / {np.percentile(beh[kk],25):.0f} / {np.percentile(beh[kk],50):.0f}')
