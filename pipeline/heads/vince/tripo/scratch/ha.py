# ha.py <dir> <tier>: from the mask pictures of holes.mjs: per view the pixels where a back is the first hit (all / with nothing of the head behind),
# the patches they make, and the pixels of the room enclosed by the head's outline in patches under 400 pixels
import sys, json, glob, os, numpy as np
from PIL import Image
from scipy import ndimage
d,tier=sys.argv[1],sys.argv[2]; rows=[]
for f in sorted(glob.glob(f'{d}/{tier}.*.mask.png')):
    m=np.array(Image.open(f).convert('RGB')).astype(int); nm=os.path.basename(f)[len(tier)+1:-9]
    head=~((m[:,:,0]==40)&(m[:,:,1]==40)); back=m[:,:,0]==255; thr=back&(m[:,:,1]==0)
    lab,n=ndimage.label(back,structure=np.ones((3,3))); sizes=ndimage.sum(back,lab,range(1,n+1)) if n else []
    edge=ndimage.binary_dilation(~head,structure=np.ones((3,3)))
    onedge=[bool(edge[lab==i].any()) for i in range(1,n+1)]
    singles_on_outline=sum(1 for s,e in zip(sizes,onedge) if s<=2 and e); patches=[(int(s),int(thr[lab==i+1].sum())) for i,s in enumerate(sizes) if s>2]
    lab2,n2=ndimage.label(~head); enclosed=0; encl=[]
    if n2:
        border=set(np.unique(np.r_[lab2[0],lab2[-1],lab2[:,0],lab2[:,-1]]))
        sz=ndimage.sum(~head,lab2,range(1,n2+1))
        for i,s in enumerate(sz):
            if (i+1) not in border and s<400:
                enclosed+=int(s); ys,xs=np.nonzero(lab2==i+1); encl.append((int(s),int(xs.mean()),int(ys.mean())))
    face,place=nm.split('.',1)
    rows.append(dict(face=face,place=place,headPixels=int(head.sum()),backFirst=int(back.sum()),nothingBehind=int(thr.sum()),singlesOnTheOutline=singles_on_outline,patchesOver2=patches,roomEnclosed=enclosed,enclosedAt=encl[:6]))
for r in rows: print(r['face'][:6].ljust(6), r['place'][:38].ljust(38), r['backFirst'], r['nothingBehind'], 'singles on outline',r['singlesOnTheOutline'],'patches',r['patchesOver2'],'enclosed',r['roomEnclosed'],r['enclosedAt'][:3])
print('TOTAL views',len(rows),'backFirst',sum(r['backFirst'] for r in rows),'nothingBehind',sum(r['nothingBehind'] for r in rows),'singlesOnOutline',sum(r['singlesOnTheOutline'] for r in rows),'enclosed room',sum(r['roomEnclosed'] for r in rows),'views with 0 back and 0 enclosed',sum(1 for r in rows if r['backFirst']==0 and r['roomEnclosed']==0))
json.dump(rows,open(f'{d}/{tier}.analysis.json','w'),indent=1)
