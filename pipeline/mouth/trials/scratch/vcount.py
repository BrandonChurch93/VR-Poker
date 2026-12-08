import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
M='/tmp/mouth-proof/vin26/'
def paint(plain, painted):
    p=np.asarray(Image.open(plain).convert('RGB')).astype(float); a=np.asarray(Image.open(painted).convert('RGB')).astype(float)
    r,g,b=a[...,0],a[...,1],a[...,2]
    return (np.abs(a-p).sum(2)>40)&(r>1.3*g)&(b>1.3*g)
out={}
for tier,sfx in (('rough',''),('film','f')):
    for what,pl,pre in (('as built','on'+sfx,'on'),('with the piece','D'+sfx,'D')):
        for k in (80,92):
            f=f'vince_{tier}_seat_laugh_t{k}.png'
            try:
                up=paint(M+pl+'/'+f, M+pre+'1'+sfx+'/'+f); gm=paint(M+pl+'/'+f, M+pre+'4'+sfx+'/'+f)
            except FileNotFoundError as e:
                print(tier,what,k,'missing',e.filename); continue
            lab,n=ndimage.label(up,structure=np.ones((3,3)))
            sizes=ndimage.sum(up,lab,range(1,n+1)) if n else np.array([])
            main=int(sizes.max()) if n else 0
            isl=sorted([int(s) for s in sizes if s<main or False],reverse=True); 
            if n: isl=sorted([int(s) for i,s in enumerate(sizes) if i!=int(np.argmax(sizes))],reverse=True)
            ys,xs=np.nonzero(gm)
            row={'upperTeethPx':int(up.sum()),'mainRowPx':main,'islandsApart':len(isl),'islandsPx':int(sum(isl)),'islandsOver5px':[s for s in isl if s>5],'gumPx':int(gm.sum()),'gumBox':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,'gumPxBelowY640':int(gm[640:].sum())}
            out[f'{tier} {what} t{k}']=row; print(tier,what,k,json.dumps(row))
json.dump(out,open('/tmp/vin26/counts.json','w'),indent=1)
