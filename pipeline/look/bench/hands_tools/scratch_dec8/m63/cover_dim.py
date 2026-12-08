import sys, cv2, numpy as np
def cover(p, dbg=None, reg=(0.10,0.45,0.50,0.98)):
    im=cv2.imread(p); H,W=im.shape[:2]
    x0,y0,x1,y1=[round(v) for v in (reg[0]*W,reg[1]*H,reg[2]*W,reg[3]*H)]
    sub=im[y0:y1,x0:x1]; hsv=cv2.cvtColor(sub,cv2.COLOR_BGR2HSV)
    k=max(3,round(7*W/1360))|1
    m=cv2.morphologyEx(((hsv[...,2]>=120)&(hsv[...,1]<=75)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); kk=1+int(np.argmax(st[1:,4])); bx=st[kk].copy(); g=round(0.012*W); done={kk}; ch=True
    while ch:
        ch=False
        for i in range(1,n):
            if i in done: continue
            s=st[i]
            if s[4]>=0.03*st[kk,4] and s[0]<bx[0]+bx[2]+g and s[0]+s[2]>bx[0]-g and s[1]<bx[1]+bx[3]+g and s[1]+s[3]>bx[1]-g:
                done.add(i); X0=min(bx[0],s[0]); Y0=min(bx[1],s[1]); X1=max(bx[0]+bx[2],s[0]+s[2]); Y1=max(bx[1]+bx[3],s[1]+s[3]); bx[0],bx[1],bx[2],bx[3]=X0,Y0,X1-X0,Y1-Y0; ch=True
    fan=np.isin(lab,list(done)).astype(np.uint8)
    pts=cv2.findNonZero(fan); hull=cv2.convexHull(pts); hm=np.zeros(fan.shape,np.uint8); cv2.fillConvexPoly(hm,hull,1)
    # skin: hue 0..25 (OpenCV 0..179), saturation 60..200, not the pips (saturation over 200 or V under 60 black)
    h,s,v=hsv[...,0].astype(int),hsv[...,1].astype(int),hsv[...,2].astype(int)
    skin=((h<=25)|(h>=172))&(s>=60)&(s<=190)&(v>=70)
    skin=cv2.morphologyEx(skin.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8))
    # the hand: the largest skin piece touching the hull
    n2,lab2,st2,_=cv2.connectedComponentsWithStats(skin,8)
    best=0;bi=0
    for i in range(1,n2):
        a=int(((lab2==i)&(hm==1)).sum())
        if a>best: best=a;bi=i
    hand=(lab2==bi)
    inside=int((hand&(hm==1)).sum()); hullA=int(hm.sum()); fanA=int(fan.sum())
    white=sub[fan==1].astype(float); handpx=sub[hand].astype(float)
    lum=lambda a:(0.0722*a[:,0]+0.7152*a[:,1]+0.2126*a[:,2])
    if dbg:
        o=sub.copy(); o[hand&(hm==1)]=(0,255,255); cv2.polylines(o,[hull],True,(255,0,0),2); cv2.imwrite(dbg,o)
    return f"hand px inside the fan's hull {inside} of {hullA}: {inside/hullA:.3f}; over the hull less the hand... white {fanA}; hand/(white+hand in hull) {inside/(fanA+inside):.3f}; hand's median Lum {np.median(lum(handpx)):.0f}, cards' white median {np.median(lum(white)):.0f}, ratio {np.median(lum(handpx))/np.median(lum(white)):.2f}"
for p in sys.argv[1:]:
    print(p.split('/')[-2]+'/'+p.split('/')[-1][:10],'|',cover(p,'/tmp/wp/m63/cov_'+p.split('/')[-2]+'_'+p.split('/')[-1][:9]+'.jpg'))
