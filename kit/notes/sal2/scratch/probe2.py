import sys, numpy as np
from PIL import Image
d,tier,base=sys.argv[1],sys.argv[2],sys.argv[3]
def Z(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); z=0.5+2.0*(a[...,0]+a[...,1]/255.0)/255.0; z[a[...,2]<128]=np.nan; return z
zw,zh,zr=Z(f'{d}/{tier}.zwing.png'),Z(f'{d}/{tier}.zhead.png'),Z(f'{d}/{tier}.zrest.png')
b=np.asarray(Image.open(f'{d}/{tier}.bind.png').convert('RGB')).astype(float)/255
bx=b[...,0]*0.5-0.25; by=b[...,1]*0.3+0.9
L=lambda f:np.asarray(Image.open(f).convert('L'))>128
hv=L(f'{base}/{tier}.head.png'); wing=L(f'{d}/{tier}.wing.png')&~np.isnan(zw)
red=wing&hv
need=(zh-zw)*1000; beh=(zr-zw)*1000
xb=np.arange(0.0,0.17,0.015); yb=np.arange(0.94,1.09,0.01)
for side,sg in (('bind x < 0',-1),('bind x > 0',1)):
    print(side,'rows bind y (top first), columns |bind x| from',xb[0],'step 0.015; cell = max need over red px / 5th pct of the rest behind the wing (mm); . = no px')
    print('        '+' '.join(f'{int(x*1000):>8d}' for x in xb[:-1]))
    for j in range(len(yb)-2,-1,-1):
        row=[]
        for i in range(len(xb)-1):
            k=wing&(by>=yb[j])&(by<yb[j+1])&(np.abs(bx)>=xb[i])&(np.abs(bx)<xb[i+1])&(np.sign(bx)==sg)
            if k.sum()<4: row.append('       .'); continue
            kr=k&red
            nd=f'{np.nanmax(need[kr]):.0f}' if kr.sum()>=3 else '-'
            bb=beh[k]; bb=bb[~np.isnan(bb)]
            rm=f'{np.percentile(bb,5):.0f}' if len(bb)>=3 else 'inf'
            row.append(f'{nd:>4}/{rm:<3}')
        print(f' {yb[j]:.2f}  '+' '.join(row))
