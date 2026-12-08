# lip_edge.py ROUGH.png FILM.png [out.png]: the mouth's opening and its lower edge (the lower lip's inner edge) in two stills of one camera (neck_probe.mjs's laugh, 1280x720): px of the opening, the gap between the two lower edges column by column, the longest straight run of each
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
def edge(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); lum=a@np.array([0.2126,0.7152,0.0722]); r,g,b=a[...,0],a[...,1],a[...,2]
    teeth=(r>150)&(g>0.72*r)&(b>0.45*r); dark=(lum<22)|((r<120)&(g<0.45*r)&(lum<60)&False)
    box=np.zeros(lum.shape,bool); box[425:545,480:640]=True; inside=(dark|teeth)&box
    inside=ndi.binary_closing(inside,iterations=2)&box; lab,n=ndi.label(inside); tl=np.unique(lab[teeth&box&inside]); tl=tl[tl>0]
    sizes=ndi.sum(inside,lab,tl); M=lab==tl[int(np.argmax(sizes))]; M=ndi.binary_fill_holes(M)
    lo={}
    for x in np.unique(np.nonzero(M)[1]): lo[int(x)]=int(np.nonzero(M[:,x])[0].max())
    return a.astype(np.uint8),M,lo
A,MA,la=edge(sys.argv[1]); B,MB,lb=edge(sys.argv[2])
xs=sorted(set(la)&set(lb)); d=np.array([la[x]-lb[x] for x in xs]); j=int(np.argmax(np.abs(d)))
print('opening px rough',int(MA.sum()),'film',int(MB.sum()),'| columns both',len(xs),'(rough',min(la),'to',max(la),'film',min(lb),'to',max(lb),')')
print('lower edge, rough minus film, still px: middle',float(np.median(d)),'most',int(d[j]),'at x',xs[j],'| mean of the absolute',round(float(np.abs(d).mean()),2),'| columns over 1 px',int((np.abs(d)>1).sum()),'over 2 px',int((np.abs(d)>2).sum()),'| most at 3x',3*abs(int(d[j])),'px')
def runs(lo):
    xs=sorted(lo); y=np.array([lo[x] for x in xs],float); best=(0,0,0); i=0
    while i<len(xs)-2:                      # the longest run that stays within 0.75 px of one straight line
        k=i+2
        while k<len(xs):
            c=np.polyfit(xs[i:k+1],y[i:k+1],1)
            if np.abs(np.polyval(c,xs[i:k+1])-y[i:k+1]).max()>0.75: break
            k+=1
        L=np.hypot(xs[k-1]-xs[i],y[k-1]-y[i])
        if L>best[0]: best=(round(float(L),1),xs[i],xs[k-1])
        i+=1
    return best
print('longest straight run of the lower edge (within 0.75 px): rough',runs(la),'film',runs(lb))
if len(sys.argv)>3:
    ims=[]
    for a,lo in ((A,la),(B,lb)):
        a2=a.copy()
        for x,y in lo.items(): a2[y,x]=(0,255,0)
        ims.append(Image.fromarray(a2[425:545,480:640]).resize((960,720),Image.NEAREST))
    W=Image.new('RGB',(1926,720),(255,255,255)); W.paste(ims[0],(0,0)); W.paste(ims[1],(966,0)); W.save(sys.argv[3])
