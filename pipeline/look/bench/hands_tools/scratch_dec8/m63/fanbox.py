import sys, cv2, numpy as np
def box(p):
    im=cv2.imread(p); H,W=im.shape[:2]; reg=(0.10,0.45,0.50,0.98)
    x0,y0,x1,y1=[round(v) for v in (reg[0]*W,reg[1]*H,reg[2]*W,reg[3]*H)]
    hsv=cv2.cvtColor(im[y0:y1,x0:x1],cv2.COLOR_BGR2HSV)
    m=cv2.morphologyEx(((hsv[...,2]>=165)&(hsv[...,1]<=55)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); k=1+int(np.argmax(st[1:,4])); bx=st[k].copy(); g=round(0.012*W); done={k}; ch=True
    while ch:
        ch=False
        for i in range(1,n):
            if i in done: continue
            s=st[i]
            if s[4]>=0.03*st[k,4] and s[0]<bx[0]+bx[2]+g and s[0]+s[2]>bx[0]-g and s[1]<bx[1]+bx[3]+g and s[1]+s[3]>bx[1]-g:
                done.add(i); X0=min(bx[0],s[0]); Y0=min(bx[1],s[1]); X1=max(bx[0]+bx[2],s[0]+s[2]); Y1=max(bx[1]+bx[3],s[1]+s[3]); bx[0],bx[1],bx[2],bx[3]=X0,Y0,X1-X0,Y1-Y0; ch=True
    X0,Y0,X1,Y1=x0+bx[0],y0+bx[1],x0+bx[0]+bx[2],y0+bx[1]+bx[3]
    return f"x {X0/W:.3f} to {X1/W:.3f}, y {Y0/H:.3f} to {Y1/H:.3f}; wide {(X1-X0)/W:.3f}, high {(Y1-Y0)/H:.3f}; middle ({(X0+X1)/2/W:.3f}, {(Y0+Y1)/2/H:.3f}); wide/high px {(X1-X0)/(Y1-Y0):.2f}"
for p in sys.argv[1:]: print(p.split('/')[-2], '|', box(p))
