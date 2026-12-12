import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
R='/dev/shm/b7223/R/'; F='/dev/shm/b7223/f/'
O=np.load(F+'own.npz'); tk=O['tk']; tan=O['tan']; tie=O['tie']; tc=O['tc']
X0,Y0=560,420
rd=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
tri=np.array(json.load(open(R+'page.rough.json'))['set']['tri']).reshape(-1,3)
used=np.zeros(7601,bool); used[tri.ravel()]=True
a=np.load(F+'travel.committed.npy'); b=np.load(F+'travel.baked.npy'); still=(np.abs(a).max(1)>0)&(np.abs(b).max(1)==0)
print('K7237 MK the 22 points that go still: %d; in a triangle of the page\'s list: %d'%(still.sum(),(still&used).sum()))
flat=rd(R+'S.t1090.rough.flat.png'); pal={'head':(255,0,0),'eye':(255,128,0),'cigar':(255,255,255),'sal_jacket':(255,0,255),'sal_body':(0,255,255),'other':(64,64,64)}
def part(fl):
    names=list(pal); d=np.stack([np.abs(fl-np.array(pal[n])).sum(2) for n in names],2); return np.array(names)[d.argmin(2)], d.min(2)
pt,pd=part(flat[420:570,560:720])
print('K7237 MK rough flat still, x 560..719 y 420..569, px by part:',{n:int((pt==n).sum()) for n in pal},'; px farther than 60 from every flat colour:',int((pd>60).sum()))
def kinds(own):
    k=np.zeros(own.shape,int); ok=own>=0; k[ok]=tk[own[ok]]; k[ok&(k==0)&tan[np.where(ok,own,0)]]=4; k[ok&(k==0)&tie[np.where(ok,own,0)]]=5; k[ok&(k==0)]=6; return k   # 0 none,1 wing own,2 the 42,3 the 18,4 other tan,5 tie,6 other
KN=['none','wing\'s own','the 42','the 18','other tan','tie','other']
for t,s in ((1010,'/dev/shm/b7180/R/S.mid2.t1010.rough.png'),(1090,'/dev/shm/b7180/R/S.mid3.t1090.rough.png')):
    m=rd(R+'S.t%d.rough.mended.png'%t); c=rd('/dev/shm/b7210/R/S.t%d.rough.copy.png'%t); st=rd(s)
    for nm,(p,q,ka,kb) in (('copy against mended',(c,m,'copy','mended')),('standing against mended',(st,m,'standing','mended'))):
        d=(p!=q).any(2)[420:570,560:720]; n=d.sum()
        A=kinds(O['%d.%s'%(t,ka)]); B=kinds(O['%d.%s'%(t,kb)])
        near18=ndi.binary_dilation((A==3)|(B==3),iterations=2); near42=ndi.binary_dilation((A==2)|(B==2),iterations=2); near60=near18|near42
        print('K7237 MK tick %d %s: %d px differ; within 2 px of the 18 under either travel %d (%.0f %%); within 2 px of the 42 %d; of the 60 %d (%.0f %%); of neither %d'%(t,nm,n,(d&near18).sum(),100*(d&near18).sum()/n,(d&near42).sum(),(d&near60).sum(),100*(d&near60).sum()/n,(d&~near60).sum()))
        print('   by what draws first there: under %s %s; under %s %s'%(ka,{KN[i]:int((d&(A==i)).sum()) for i in range(7) if (d&(A==i)).sum()},kb,{KN[i]:int((d&(B==i)).sum()) for i in range(7) if (d&(B==i)).sum()}))
        lab,nl=ndi.label(d,structure=np.ones((3,3)))
        for i in range(1,nl+1):
            ys,xs=np.nonzero(lab==i)
            if len(xs)>=6: print('   a joined group of %d px: x %d..%d y %d..%d; first there under %s: %s; under %s: %s'%(len(xs),xs.min()+X0,xs.max()+X0,ys.min()+Y0,ys.max()+Y0,ka,{KN[k]:int(((lab==i)&(A==k)).sum()) for k in range(7) if ((lab==i)&(A==k)).sum()},kb,{KN[k]:int(((lab==i)&(B==k)).sum()) for k in range(7) if ((lab==i)&(B==k)).sum()}))
# the picture for my eye: tick 1090 and 1010, x 596..684, y 440..512 at 6 times: standing | copy | mended | kinds under copy | kinds under mended | corner colour under mended
KC=np.array([(0,0,0),(255,255,255),(0,200,0),(255,0,0),(200,140,60),(60,60,255),(110,110,110)])
def srgb(x): return np.clip(np.where(x<=0.0031308,12.92*x,1.055*np.power(np.maximum(x,1e-9),1/2.4)-0.055),0,1)
for t,s in ((1010,'/dev/shm/b7180/R/S.mid2.t1010.rough.png'),(1090,'/dev/shm/b7180/R/S.mid3.t1090.rough.png')):
    x0,x1,y0,y1=596,684,440,512; cut=(slice(y0,y1),slice(x0,x1)); zc=(slice(y0-420,y1-420),slice(x0-560,x1-560))
    pan=[rd(s)[cut],rd('/dev/shm/b7210/R/S.t%d.rough.copy.png'%t)[cut],rd(R+'S.t%d.rough.mended.png'%t)[cut],KC[kinds(O['%d.copy'%t])[zc]],KC[kinds(O['%d.mended'%t])[zc]]]
    om=O['%d.mended'%t][zc]; alb=np.zeros(om.shape+(3,)); alb[om>=0]=srgb(tc[om[om>=0]])*255; pan.append(alb)
    if t==1090: pan.append(flat[cut])
    row=np.concatenate([np.pad(p.astype(np.uint8),((0,0),(0,2),(0,0)),constant_values=128) for p in pan],1)
    Image.fromarray(row).resize((row.shape[1]*6,row.shape[0]*6),Image.NEAREST).save(F+'eye.t%d.png'%t)
    print('K7237 MK picture',F+'eye.t%d.png'%t,row.shape)
