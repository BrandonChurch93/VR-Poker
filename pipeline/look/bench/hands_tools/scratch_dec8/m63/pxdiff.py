import sys, cv2, numpy as np
def pic(p, reg=(0.10,0.45,0.50,0.98)):
    im=cv2.imread(p); H,W=im.shape[:2]
    x0,y0,x1,y1=[round(v) for v in (reg[0]*W,reg[1]*H,reg[2]*W,reg[3]*H)]
    sub=im[y0:y1,x0:x1]; hsv=cv2.cvtColor(sub,cv2.COLOR_BGR2HSV)
    k=max(3,round(7*W/1360))|1
    m=cv2.morphologyEx(((hsv[...,2]>=165)&(hsv[...,1]<=55)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); kk=1+int(np.argmax(st[1:,4])); bx=st[kk].copy(); g=round(0.012*W); done={kk}; ch=True
    while ch:
        ch=False
        for i in range(1,n):
            if i in done: continue
            s=st[i]
            if s[4]>=0.03*st[kk,4] and s[0]<bx[0]+bx[2]+g and s[0]+s[2]>bx[0]-g and s[1]<bx[1]+bx[3]+g and s[1]+s[3]>bx[1]-g:
                done.add(i); X0=min(bx[0],s[0]); Y0=min(bx[1],s[1]); X1=max(bx[0]+bx[2],s[0]+s[2]); Y1=max(bx[1]+bx[3],s[1]+s[3]); bx[0],bx[1],bx[2],bx[3]=X0,Y0,X1-X0,Y1-Y0; ch=True
    fan=np.isin(lab,list(done)).astype(np.uint8)
    hull=cv2.convexHull(cv2.findNonZero(fan)); hm=np.zeros(fan.shape,np.uint8); cv2.fillConvexPoly(hm,hull,1)
    h,s,v=hsv[...,0].astype(int),hsv[...,1].astype(int),hsv[...,2].astype(int)
    skin=((h<=25)|(h>=172))&(s>=60)&(s<=190)&(v>=70)
    skin=cv2.morphologyEx(skin.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8))
    n2,lab2,st2,_=cv2.connectedComponentsWithStats(skin,8)
    best=0;bi=0
    for i in range(1,n2):
        a=int(((lab2==i)&(hm==1)).sum())
        if a>best: best=a;bi=i
    full=lambda a:(lambda z:(z.__setitem__((slice(y0,y1),slice(x0,x1)),a),z)[1])(np.zeros((H,W),np.uint8))
    return im, full(hm), full(((lab2==bi)&(hm==1)).astype(np.uint8)), full(fan)
def run(name, still, pgm, out):
    im,hullP,handP,fanP=pic(still); H,W=im.shape[:2]
    m=cv2.resize(cv2.imread(pgm,0),(W,H),interpolation=cv2.INTER_NEAREST)
    cards=(m==120).astype(np.uint8); hand=(m==240).astype(np.uint8)
    hullC=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(hullC,cv2.convexHull(cv2.findNonZero(cards)),1)
    handC=hand&hullC
    a=int(handC.sum()); b=int(handP.sum())
    onlyC=handC&(1-handP); onlyP=handP&(1-handC)
    # of the count's own: outside the picture's hull, or inside it but not skin by the colour rule
    c_out=int((onlyC&(1-hullP)).sum()); c_in=int((onlyC&hullP).sum())
    p_out=int((onlyP&(1-hullC)).sum()); p_in=int((onlyP&hullC).sum())
    p_in_hand=int((onlyP&hullC&hand).sum())
    print(f"{name}: px of the still ({W} x {H}). hull: count {int(hullC.sum())}, picture {int(hullP.sum())}; in the count's hull only {int((hullC&(1-hullP)).sum())}, in the picture's only {int((hullP&(1-hullC)).sum())}. hand in hull: count {a} ({a/hullC.sum():.3f}), picture {b} ({b/hullP.sum():.3f}); in both {int((handC&handP).sum())}; in the count only {int(onlyC.sum())} (outside the picture's hull {c_out}, inside it but not skin by the colour rule {c_in}); in the picture only {int(onlyP.sum())} (outside the count's hull {p_out}, inside it {p_in})")
    o=im.copy(); o[onlyC==1]=(0,255,255); o[onlyP==1]=(255,0,255)
    ys,xs=np.nonzero(hullC|hullP); y0,y1,x0,x1=max(0,ys.min()-20),min(H,ys.max()+20),max(0,xs.min()-20),min(W,xs.max()+20)
    c=o[y0:y1,x0:x1]; f=900/c.shape[1]; cv2.imwrite(out,cv2.resize(c,None,fx=f,fy=f,interpolation=cv2.INTER_NEAREST))
run("the hold, film (still of d1971df5)", '/tmp/wp/hp/t_steps/light/fan_film.png','dbgh_70694.pgm','pxdiff_hold.png')
run("the turned plate, film (still of be08d1d0)", '/tmp/wp/hp/t_steps/s5/fan_film.png','dbgc_70694.pgm','pxdiff_trial.png')
