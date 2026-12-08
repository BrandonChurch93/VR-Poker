# SCRATCH: the reader of tests/world.donnie.mouthbox.test.ts (laugh branch) carried to a 1600 x 900 still of the same eye, aim and angle (its px scaled by 1.25); NOT the row itself
import sys,numpy as np
from PIL import Image
S=1.25
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); lum=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    bw=0; bxc=int(660*S); bmy=int(415*S)
    for y in range(int(385*S),int(445*S)):
        xs=[x for x in range(int(560*S),int(770*S)) if lum[y,x]<75]
        if len(xs)>20*S and xs[-1]-xs[0]+1>bw: bw=xs[-1]-xs[0]+1; bxc=(xs[0]+xs[-1])//2; bmy=y
    h=int(2*S); col=lambda y: lum[y,bxc-h:bxc+h+1].mean(); rg=lambda y:(a[y,bxc-h:bxc+h+1,0]-a[y,bxc-h:bxc+h+1,1]).mean()
    mb=bmy
    while mb<int(470*S) and col(mb)<85: mb+=1
    lastBlack=-1
    for yy in range(mb+int(10*S),int(520*S)):
        if col(yy)<35: lastBlack=yy
    ll0=lastBlack+1 if lastBlack>=0 else mb; ll1=ll0
    while ll1<ll0+int(35*S) and rg(ll1)>42: ll1+=1
    n=max(1,ll1-ll0); llLum=np.mean([col(y) for y in range(ll0,ll0+n)]); skin=np.mean([col(y) for y in range(ll1+int(2*S),ll1+int(12*S))])
    print(p.split('/')[-1],'column x',bxc,'moustache foot y',mb,'last black row',lastBlack,'"lower lip" rows',ll0,'to',ll1-1,'(%d)'%n,'lum %.1f skin %.1f ratio %.3f'%(llLum,skin,llLum/max(1,skin)))
    print('  the column, y lum R-G from the foot:',' '.join('%d:%d/%d'%(y,col(y),rg(y)) for y in range(mb,min(899,ll1+16),3)))
    # the same column read on: past the last row of lower teeth (pale, R-G no more than 42) below the reader's own run, the lip's own run and the skin under it
    y=ll1; lastTooth=-1
    for yy in range(ll0,min(899,ll0+int(80*S))):
        if rg(yy)<=42 and col(yy)>150: lastTooth=yy
        elif lastTooth>=0 and yy-lastTooth>6: break
    if lastTooth>=0:
        l0=lastTooth+1; l1=l0
        while l1<l0+int(60*S) and rg(l1)>42: l1+=1
        lipLum=np.mean([col(y) for y in range(l0,max(l1,l0+1))]); sk=np.mean([col(y) for y in range(l1+int(2*S),l1+int(12*S))])
        print('  read on: lower teeth end at y',lastTooth,'; the lip',l0,'to',l1-1,'(%d rows) lum %.1f; skin under it %.1f; ratio %.3f'%(l1-l0,lipLum,sk,lipLum/max(1,sk)))
