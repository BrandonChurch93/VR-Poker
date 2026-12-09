import numpy as np, sys
from PIL import Image
im=Image.open(sys.argv[1] if len(sys.argv)>1 else '/tmp/vh/tr/B_pair.png').convert('RGB'); W=im.size[0]//2
for nm,x0 in (('P2',0),('render',W)):
    A=np.asarray(im.crop((x0,0,x0+W,im.size[1]))).astype(float); H=A.shape[0]
    g=A[:40,:40].reshape(-1,3).mean(0); fg=(np.abs(A-g)>14).any(2)
    col=np.full(H,9999)
    for r in range(H):
        for x in np.where(fg[r])[0]:
            if fg[r,x:x+8].all(): col[r]=x; break
    rows=np.arange(int(H*0.5),int(H*0.75)); tr=rows[np.argmin(col[rows])]; tip=col[tr]
    best=tip; rr=tr
    for r in range(tr,0,-1):
        if col[r]>best and col[r]<9999: best=col[r]; rr=r
        elif col[r]<best-4: break
    near=[r for r in range(rr,rr+230) if col[r]<=tip+2]
    # bottom: first row under the tip where the outline has gone back by 40 px
    bot=next(r for r in range(tr,H) if col[r]>tip+40)
    print(nm,'root row',rr,'col',best,'| sticks out',best-tip,'px =',round((best-tip)/167,3),'PD | within 2 px of the front: rows',near[0],'to',near[-1],'=',near[-1]-near[0]+1,'px =',round((near[-1]-near[0]+1)/167,3),'PD, centre row',(near[0]+near[-1])/2,'| under side row',bot)
    print('   out at rows under root:',[(d,int(best-col[rr+d])) for d in range(0,230,10)])
