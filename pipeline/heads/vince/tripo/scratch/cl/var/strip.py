import sys, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import whose_px as W
from PIL import Image
def read(work, t, lumLit, lumDark, up=40, x0=None):
    A=np.asarray(Image.open('%s/lit/vince_%s_cam13.3.png'%(work,t)).convert('RGB')).astype(float); P=np.asarray(Image.open('%s/paint/vince_%s_cam13.3.png'%(work,t)).convert('RGB')).astype(int)
    L=0.2126*A[...,0]+0.7152*A[...,1]+0.0722*A[...,2]; k=W.classes(P); skin=W.NAMES.index('theHeadsSkinBeforeTheLine'); mouth=[W.NAMES.index(n) for n in ('upperTeeth','lowerTeeth','tongue','gums','theMouthsLining')]
    blue=W.NAMES.index('theHeadsSkinBehindTheLips')
    # the opening's columns: any column that holds blue or a mouth part; walk down from the first dark px of the head's own under the lit lip
    op=np.isin(k,mouth)|(k==blue); cols=np.nonzero(op.any(0))[0]; n=0; by={}; cc=[]
    for x in cols:
        ys=np.nonzero(op[:,x])[0]; top=ys.min()
        # go up from the opening's top to find the lit lip (skin, Lum>lumLit); the dark underside lies between
        y=top
        while y>0 and not (k[y,x]==skin and L[y,x]>lumLit) and top-y<up: y-=1
        y0=y+1  # first px under the lit lip
        # walk down: dark run first, then count lit px of the head's own (not a mouth part) until a mouth part or 2 dark px after lit
        y=y0; seen_dark=False; c=0
        while y<A.shape[0] and y-y0<up:
            if np.isin(k[y,x],mouth): break
            if L[y,x]<=lumDark: 
                if c: break
                seen_dark=True
            elif seen_dark and L[y,x]>lumLit:
                c+=1; nm=W.NAMES[k[y,x]] if k[y,x]>=0 else 'mixed'; by[nm]=by.get(nm,0)+1
            y+=1
        if c: n+=c; cc.append(int(x))
    return n, len(cc), (min(cc),max(cc)) if cc else None, by
if __name__=='__main__':
    for ll,ld in ((60,40),(50,40),(70,40),(80,40),(60,30),(60,25)):
        print(ll,ld, read(sys.argv[1], sys.argv[2], ll, ld))
