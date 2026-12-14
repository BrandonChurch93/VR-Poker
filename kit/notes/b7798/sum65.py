# 45.476's narrower measure (the paper joined to the union), by picture, weak: the bundles' paper colour against the two boxes at each seat, on today's still.
import math
import numpy as np
from PIL import Image,ImageDraw
B=Image.open('/tmp/b7838/top.today.png').convert('RGB'); sB=765/(3.2*math.tan(math.radians(24)))/1000; S=2.0; W,H=300,240
SEATS=[('Sal',((-0.276,-0.323,0),(-0.23,-0.26,14))),('left',((-0.395,0.026,90),(-0.35,0.088,105))),('right',((0.343,0.007,90),(0.388,0.07,104))),('player',((-0.32,0.298,0),(-0.27,0.344,15)))]
def pts(x,y,adeg):
    a=math.radians(adeg); ux,uy=math.cos(a),math.sin(a); vx,vy=-uy,ux; L,Wd=134*S/2,63*S/2
    return [(x+sx*L*ux+sy*Wd*vx,y+sx*L*uy+sy*Wd*vy) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
for name,wp in SEATS:
    mx=(wp[0][0]+wp[1][0])/2; mz=(wp[0][1]+wp[1][1])/2; cx=1360+mx*1000*sB; cy=765+mz*1000*sB; hw,hh=W/2*sB,H/2*sB
    b=B.crop((round(cx-hw),round(cy-hh),round(cx+hw),round(cy+hh))).resize((int(W*S),int(H*S)),Image.LANCZOS)
    a=np.asarray(b).astype(int); r,g,bl=a[...,0],a[...,1],a[...,2]
    paper=(r>195)&(g>180)&(bl>120)&(r-bl<110)&(g-bl>25)
    m=Image.new('L',b.size,0); d=ImageDraw.Draw(m)
    for (x,z,yaw) in wp: d.polygon(pts((x-mx)*1000*S+W*S/2,(z-mz)*1000*S+H*S/2,-yaw),fill=255)
    u=np.asarray(m)>0
    from scipy import ndimage
    lab,n=ndimage.label(paper); keep=np.unique(lab[u&paper]); j=np.isin(lab,keep[keep>0])
    ys,xs=np.nonzero(j); uy,ux=np.nonzero(u)
    off=math.hypot(xs.mean()-ux.mean(),ys.mean()-uy.mean())/S
    edge=j[0,:].any() or j[-1,:].any() or j[:,0].any() or j[:,-1].any()
    print(f"{name}: joined paper {j.sum()/S/S:.0f} mm2 in {len(keep[keep>0])} pieces; (4) {100*j.sum()/u.sum():.0f} in 100 of the union; (5) middles apart {off:.1f} mm ({(xs.mean()-ux.mean())/S:+.1f} across, {(ys.mean()-uy.mean())/S:+.1f} down); touches the window's edge: {edge}")
