# SCRATCH page2.py <still>...: the two page counts as a browser row would take them, on a 1600 x 900 close still (seat's eye, 26.3 degrees)
import sys,numpy as np
from PIL import Image
BX=(642+90,443+70,642+236,443+113); REACH=4; TALL=5
def read(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); lum=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    x0,y0,x1,y1=BX; tooth=np.zeros(lum.shape,bool); tooth[y0:y1,x0:x1]=(lum[y0:y1,x0:x1]>90)&(a[y0:y1,x0:x1,1]>0.75*a[y0:y1,x0:x1,0])
    n=tooth.sum(0); good=[x for x in range(x0,x1) if n[x]>=3]
    # the row: the longest stretch of columns with 3 or more tooth px, gaps of up to 6 columns bridged
    runs=[]; 
    for x in good:
        if runs and x-runs[-1][1]<=7: runs[-1][1]=x
        else: runs.append([x,x])
    a0,a1=max(runs,key=lambda r:r[1]-r[0])
    dark=0; tallest=0
    for x in range(a0,a1+1):
        ys=np.nonzero(tooth[:,x])[0]
        if not len(ys): continue
        y=ys[0]-1; k=0
        while y>0 and lum[y,x]<70: k+=1; y-=1
        dark+=k; tallest=max(tallest,k)
    left=np.zeros_like(tooth); right=np.zeros_like(tooth)
    for d in range(1,REACH+1): left[:,d:]|=tooth[:,:-d]; right[:,:-d]|=tooth[:,d:]
    gap=(~tooth)&left&right; gap[:, :a0]=False; gap[:, a1+1:]=False
    slitcols=[]; px=0
    for x in range(a0,a1+1):
        best=0; k=0
        for y in range(y0,y1):
            k=k+1 if gap[y,x] else 0; best=max(best,k)
        if best>=TALL: slitcols.append(x-642); px+=int(gap[y0:y1,x].sum())
    sl=[]
    for x in slitcols:
        if sl and x-sl[-1][1]<=1: sl[-1][1]=x
        else: sl.append([x,x])
    return dict(toothPx=int(tooth[:,a0:a1+1].sum()),cols=(a0-642,a1-642),dark=dark,tallest=tallest,slits=len(sl),slitCols=len(slitcols),at=' '.join('%d+%d'%(s,e-s+1) for s,e in sl),lum=float(lum[tooth].mean()))
for p in sys.argv[1:]:
    r=read(p); print('%-30s teeth %4d px x %d-%d lum %.0f | dark over the tops %3d px (tallest %d) | slits %d (%d columns: %s)'%(p.split('/')[-1][:30],r['toothPx'],r['cols'][0],r['cols'][1],r['lum'],r['dark'],r['tallest'],r['slits'],r['slitCols'],r['at']))
