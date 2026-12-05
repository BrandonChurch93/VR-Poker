# the bag under the eye in a 3x eye picture: at the iris's middle column (and 60 px to each side), from the lower lid's edge
# down: the row where the skin is darkest (the crease) and its grey beside the lightest grey over it (the bag's crown)
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    g=np.asarray(Image.open(f).convert('L')).astype(float); out=[]
    for x0,x1 in ((0,480),(480,960)):
        sub=g[40:300,x0:x1]; dark=sub<80
        cx=int(np.argmax(np.convolve(dark.sum(0),np.ones(41),'same')))
        rows=np.where(dark[:,cx-6:cx+7].mean(1)>0.5)[0]; runs=np.split(rows,np.where(np.diff(rows)>1)[0]+1); r=max(runs,key=len)
        edge=r[-1]+40
        res=[]
        for dx in (-60,0,60):
            colm=g[edge+8:min(edge+125,g.shape[0]), x0+cx+dx-5:x0+cx+dx+6].mean(1)
            colm=np.convolve(colm,np.ones(5)/5,'same')[2:-2]
            k=int(np.argmin(colm[10:]))+10; top=colm[:k].max() if k>0 else colm[0]
            res.append('%+d: crease %d px under the edge (%.1f mm), grey %d, crown %d'%(dx,k+10,(k+10)/6,colm[k],top))
        out.append('; '.join(res))
    print(f.split('/')[-1]); print('   pictureLeft ',out[0]); print('   pictureRight',out[1])
