import sys; sys.path.insert(0,'.')
import numpy as np, glbio, json
# floor.py <fitted glb> <fit json> <tier> <faces...>: the hollow's floor (lowest wall hit by a ray straight down... read as the hollow's lowest and highest y on a vertical line) and back wall, head's frame, mm
path,fj,tier=sys.argv[1:4]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}
g,b=glbio.load(path); d=glbio.read_draw(g,b,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']; part=np.round(np.asarray(d['attrs']['_PART'])[:,0]).astype(int)
tw=F[(part[F]==5).all(1)]
def hits(P,o,dd):
    a,bb,c=P[tw[:,0]],P[tw[:,1]],P[tw[:,2]]; e1=bb-a; e2=c-a; h=np.cross(dd,e2); det=(e1*h).sum(1)
    with np.errstate(all='ignore'):
        f=1/det; s=o-a; u=f*(s*h).sum(1); q=np.cross(s,e1); v=f*(q@dd); t=f*(e2*q).sum(1)
    ok=(np.abs(det)>1e-16)&(u>=0)&(v>=0)&(u+v<=1)
    return np.sort(t[ok])
for nm in sys.argv[4:]:
    P=P0.copy()
    for k,w in ({} if nm=='rest' else fit['faces'][nm]).items():
        if k in names: P=P+w*np.asarray(T[names.index(k)],float)
    H=P[np.unique(tw)]*1000; print('==',nm,'hollow box mm x',H[:,0].min().round(1),H[:,0].max().round(1),'y',H[:,1].min().round(1),H[:,1].max().round(1),'z',H[:,2].min().round(1),H[:,2].max().round(1))
    ymid=-0.130
    for x in (0,30,-30):
        # the back wall: a ray going back from inside the mouth at the height of the floor's middle
        row=[]
        for y in (-140,-155,-170,-185):
            t=hits(P,np.array([x/1000,y/1000,0.2]),np.array([0,0,-1.0])); zs=0.2-t; row.append((y,[round(float(z)*1000,1) for z in zs]))
        print('  x',x,'wall and front z on a line going back at y:',row)
        for z in (-30,-45,-60,-75,-85):
            t=hits(P,np.array([x/1000,0.1,z/1000]),np.array([0,-1.0,0])); ys=0.1-t
            print('  x',x,'z',z,'hollow crossed at y:',[round(float(y)*1000,1) for y in ys])
    for y in (-150,-165,-180):
        for z in (-60,-80):
            t=hits(P,np.array([-0.3,y/1000,z/1000]),np.array([1.0,0,0])); xs=-0.3+t; print('  y',y,'z',z,'hollow crossed at x:',[round(float(x)*1000,1) for x in xs])
