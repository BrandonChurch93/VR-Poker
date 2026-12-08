import sys, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import whose_px as W
from PIL import Image
from scipy.ndimage import binary_dilation
def read(work, t, lumLit=45, lumDark=40, under=12, left=80, mark=None, lit='lit/vince_%s_cam13.3.png', paint='paint/vince_%s_cam13.3.png'):
    A=np.asarray(Image.open(('%s/'+lit)%(work,t)).convert('RGB')).astype(float); P=np.asarray(Image.open(('%s/'+paint)%(work,t)).convert('RGB')).astype(int)
    L=0.2126*A[...,0]+0.7152*A[...,1]+0.0722*A[...,2]; k=W.classes(P); skin=W.NAMES.index('theHeadsSkinBeforeTheLine'); mouth=[W.NAMES.index(n) for n in ('upperTeeth','lowerTeeth','tongue','theMouthsLining')]
    upk=W.NAMES.index('upperTeeth'); ys,xs=np.nonzero(k==upk); X0,X1,Y0,Y1=xs.min()-left,xs.max(),ys.min()-40,ys.max()+10
    near=binary_dilation(np.isin(k,mouth), iterations=1)          # a mixed px that touches a mouth part is that part's edge
    n=0; by={}; cc=[]; M=np.zeros(L.shape,bool)
    for x in range(X0,X1+1):
        y=Y0
        while y<=Y1 and not (L[y,x]<=lumDark and k[y,x] not in mouth): y+=1
        if y>Y1 or not (k[Y0:y,x]==skin).any(): continue
        yd=y; c=0
        while y<=Y1 and y-yd<=under+40:
            if k[y,x] in mouth or (k[y,x]<0 and near[y,x]): break
            if L[y,x]<=lumDark:
                if c: break
                yd2=y
            elif L[y,x]>lumLit:
                if y-yd2>under: break
                c+=1; nm=W.NAMES[k[y,x]] if k[y,x]>=0 else 'mixed'; by[nm]=by.get(nm,0)+1; M[y,x]=True
            y+=1
        if c: n+=c; cc.append(x)
    if mark:
        im=A.copy(); im[M]=(0,255,0); Image.fromarray(im.astype(np.uint8)).crop((X0,Y0,X1+10,Y1)).resize(((X1+10-X0)*5,(Y1-Y0)*5),Image.NEAREST).save(mark)
    return n, len(cc), (int(min(cc)),int(max(cc))) if cc else None, by
if __name__=='__main__':
    print(read('/dev/shm/vh/work/a623004f/far_s','film',mark='/tmp/vh/strip_mark.png'))
    for ll in (40,50,60): print(ll, read('/dev/shm/vh/work/a623004f/far_s','film',ll))
    print('rough', read('/dev/shm/vh/work/a623004f/far_s','rough',mark='/tmp/vh/strip_mark_r.png'))
