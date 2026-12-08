import cv2, numpy as np, sys
idm=cv2.imread('/tmp/wp/hp/t_parts/id/brow_seat.png').astype(np.float32)
M=(idm[...,2]>240)&(idm[...,0]>230)&(idm[...,1]>140)&(idm[...,1]<190)
plain=cv2.imread('/tmp/wp/hp/t_line/rough/brow_seat.png').astype(np.float32)
skin=M&(plain[...,2]>plain[...,0]*1.15)
Y,X=np.indices(M.shape)
cloth=M&~skin&(X>=680)&(Y>=190)
cl=cv2.erode(cloth.astype(np.uint8),np.ones((3,3),np.uint8))>0
ax=np.array([1360-700,765-250],float); ax/=np.linalg.norm(ax); ac=np.array([-ax[1],ax[0]])
for name,p in (('before','/tmp/wp/hp/t_line/rough/brow_seat.png'),('after','/tmp/wp/hp/t_ribs/rough/brow_seat.png')):
    im=cv2.imread(p).astype(np.float32)
    lum=0.2126*im[...,2]+0.7152*im[...,1]+0.0722*im[...,0]
    mx=im.max(axis=2); mn=im.min(axis=2); sat=np.where(mx>0,(mx-mn)/np.maximum(mx,1),0)
    hp=lum-cv2.GaussianBlur(lum,(0,0),12)
    inner=cv2.erode(cl.astype(np.uint8),np.ones((61,61),np.uint8))>0
    out=[]
    for d,nm in ((ax,'along the arm'),(ac,'across it')):
        res=[]
        for lag in range(1,61):
            dx,dy=int(round(d[0]*lag)),int(round(d[1]*lag))
            sh=np.roll(np.roll(hp,-dy,axis=0),-dx,axis=1)
            c=(hp[inner]*sh[inner]).mean()/(hp[inner]**2).mean()
            res.append(c)
        half=next((i+1 for i,c in enumerate(res) if c<0.5),None)
        out.append(f"{nm}: the fine pattern's likeness to itself falls under 0.5 at {half} px")
    print(f"{name}: cloth px {int(cl.sum())}; mean Lum {lum[cl].mean():.1f}; px over Lum 110: {int((lum[cl]>110).sum())}; mean saturation {sat[cl].mean():.2f}; fine pattern's spread (sd of Lum less its 12 px blur) {hp[inner].std():.2f}; "+"; ".join(out))
    ys,xs=np.nonzero(cl&(lum>110)); 
    if len(xs): print(f"   over Lum 110: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}")
