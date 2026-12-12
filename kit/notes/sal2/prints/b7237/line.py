# B7237: the thin line by the tie on each wing, rough: its px by what draws first there. Boxes taken by my eye from the mended still at 6 and 7 times.
import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
R='/dev/shm/b7223/R/'; F='/dev/shm/b7223/f/'
O=np.load(F+'own.npz'); tk=O['tk']; tan=O['tan']; tie=O['tie']
rd=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
tri=np.array(json.load(open(R+'page.rough.json'))['set']['tri']).reshape(-1,3)
a=np.load(F+'travel.committed.npy'); b=np.load(F+'travel.baked.npy')
KN=['none','wing\'s own','the 42','the 18','other tan','tie','other']
def kinds(own):
    k=np.zeros(own.shape,int); ok=own>=0; k[ok]=tk[own[ok]]; k[ok&(k==0)&tan[np.where(ok,own,0)]]=4; k[ok&(k==0)&tie[np.where(ok,own,0)]]=5; k[ok&(k==0)]=6; return k
def tanpx(im):
    r,g,bb=im[:,:,0],im[:,:,1],im[:,:,2]; pale=(r>=200)&(g>=150)&(bb>=110); return (r>=140)&(g>=80)&(g<=149)&(r-bb>=50)&~pale, pale
fl=rd(R+'S.t1090.rough.flat.png'); head=(np.abs(fl-np.array((248,24,16))).max(2)<=40)
for t,s,dy in ((1010,'/dev/shm/b7180/R/S.mid2.t1010.rough.png',5),(1090,'/dev/shm/b7180/R/S.mid3.t1090.rough.png',0)):
    ims={'standing':rd(s),'copy':rd('/dev/shm/b7210/R/S.t%d.rough.copy.png'%t),'mended':rd(R+'S.t%d.rough.mended.png'%t)}
    for side,(x0,x1) in (("picture's left",(619,629)),("picture's right",(649,659))):
        y0,y1=468+dy,498+dy; box=(slice(y0,y1),slice(x0,x1)); zb=(slice(y0-420,y1-420),slice(x0-560,x1-560))
        line=[]
        for nm in ('standing','copy','mended'):
            tn,pl=tanpx(ims[nm]); m=tn[box]; K=kinds(O['%d.%s'%(t,nm)])[zb]
            line.append('%s %d tan px %s'%(nm,m.sum(),{KN[i]:int((m&(K==i)).sum()) for i in range(7) if (m&(K==i)).sum()}))
        d=(ims['copy']!=ims['mended']).any(2)[box].sum()
        print('K7237 LINE tick %d %s wing, box x %d..%d y %d..%d: %s; px differing copy against mended in the box %d'%(t,side,x0,x1-1,y0,y1-1,'; '.join(line),d))
    if t==1090:
        tn,pl=tanpx(ims['mended']); c=(slice(434,557),slice(574,706)); print('K7237 LINE rough mended tick 1090 pale px in the cut %d; of them head by the flat still %d; the rest %d'%(pl[c].sum(),(pl&head)[c].sum(),(pl&~head)[c].sum()))
        Km=kinds(O['1090.mended']); ot=np.unique(O['1090.mended'][(Km==4)][:]); 
        zc=(slice(468-420,498-420),slice(619-560,659-560)); o=O['1090.mended'][zc]; ids=np.unique(o[(kinds(o)==4)])
        pts=np.unique(tri[ids].ravel()); la=np.linalg.norm(a[pts],axis=1)*1000; lb=np.linalg.norm(b[pts],axis=1)*1000
        print('K7237 LINE the other tan triangles first in the two boxes at tick 1090 (mended): %d triangles, %d points; their travel in the committed file %.1f to %.1f mm, in the baked %.1f to %.1f mm; points whose travel differs between the two files %d'%(len(ids),len(pts),la.min(),la.max(),lb.min(),lb.max(),(np.abs(a[pts]-b[pts]).max(1)>0).sum()))
        L=json.load(open(F+'list.json')); inl=set(sum([p['v'] for p in L['pieces']],[])); print('   of those points, in one of the 62 listed pieces: %d'%len([p for p in pts if p in inl]))
        # are they joined (by a shared point index) to a tie triangle?
        allt=np.arange(len(tri)); tanall=np.flatnonzero(tan&(tk==0)); print('   tan triangles in none of the 62 pieces, the whole mesh: %d'%len(tanall))
