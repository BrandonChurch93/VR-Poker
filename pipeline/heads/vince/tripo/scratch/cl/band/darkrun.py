import sys, os, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
from PIL import Image
import far_band_row as FB
W=FB.W; K=FB.K
def rd(work,t):
    A=np.asarray(Image.open(os.path.join(work,'lit/vince_%s_cam13.3.png'%t)).convert('RGB')).astype(float); P=np.asarray(Image.open(os.path.join(work,'paint/vince_%s_cam13.3.png'%t)).convert('RGB')).astype(int)
    L=0.2126*A[...,0]+0.7152*A[...,1]+0.0722*A[...,2]; k=W.classes(P); up=W.NAMES.index('upperTeeth'); heads=[W.NAMES.index(n) for n in FB.HEADS]
    cols=np.nonzero((k==up).any(0))[0]; n=0; dark=0; dcols=0; lums=[]; byd={}
    for x in cols:
        ys=np.nonzero(k[:,x]==up)[0]; t0=int(ys.min()); y=t0-1; run=[]
        while y>=0 and t0-y<=K['upMostPx'] and not (k[y,x]==0 and L[y,x]>K['seamLumOver']): run.append(y); y-=1
        if t0-y>K['upMostPx']: continue
        h=[yy for yy in run if k[yy,x] in heads]; d=[yy for yy in h if L[yy,x]<=K['seamLumOver']]; n+=len(h); dark+=len(d); dcols+=1 if d else 0; lums+=[L[yy,x] for yy in h]
        for yy in d: byd[W.NAMES[k[yy,x]]]=byd.get(W.NAMES[k[yy,x]],0)+1
    return n,dark,dcols,len(cols),(np.percentile(lums,[25,50,75]).round(0).tolist() if lums else None),byd
for nm,w in [a.split('=') for a in sys.argv[1:]]:
    for t in ('film','rough'):
        n,d,dc,c,q,byd=rd(w,t); print('%s %s: the run\'s px of the head\'s own %d; of them at or under Lum %g: %d px in %d of %d columns %s; Lum of the run quartiles %s'%(nm,t,n,K['seamLumOver'],d,dc,c,byd,q))
