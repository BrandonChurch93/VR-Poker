import sys, json; sys.path.insert(0,'pipeline/mouth')
import glbio, numpy as np
def table():
    T={}
    for d in (25,30):
        n=json.load(open(f'/tmp/don/neck.rough.{d}.json'))['neck']['frontByYMm']
        for y,row in n:
            for x,z in row:
                T[(y,x)]=max(T.get((y,x),-1e9),z)
    ys=sorted({k[0] for k in T}); xs=sorted({k[1] for k in T})
    Z=np.array([[T.get((y,x),np.nan) for x in xs] for y in ys])
    return np.array(ys,float),np.array(xs,float),Z
ys,xs,Z=table()
def front(x,y):
    x=np.clip(np.abs(x),xs[0],xs[-1]); y=np.clip(y,ys[0],ys[-1])
    i=np.clip(np.searchsorted(ys,y)-1,0,len(ys)-2); j=np.clip(np.searchsorted(xs,x)-1,0,len(xs)-2)
    ty=(y-ys[i])/(ys[i+1]-ys[i]); tx=(x-xs[j])/(xs[j+1]-xs[j])
    return (1-ty)*((1-tx)*Z[i,j]+tx*Z[i,j+1])+ty*((1-tx)*Z[i+1,j]+tx*Z[i+1,j+1])
if __name__=='__main__':
    glb=sys.argv[1]
    g,b=glbio.load(glb); D=glbio.read_draw(g,b,'head'); P=D['attrs']['POSITION'].astype(float); part=np.round(D['attrs']['_PART'][:,0]).astype(int)
    names=D['names']; S={n:np.array(t,float) for n,t in zip(names,D['targets'])}
    faces=json.load(open('/tmp/wtF/pipeline/mouth/fit/donnie.json'))['faces']
    print('table ys',ys[:8],'xs',xs); print(np.round(Z[:8],1))
    pc=np.isin(part,(1,2,3,4,5))
    for fn in sys.argv[2].split(','):
        X=P.copy()
        for k,v in faces[fn].items():
            if k in S: X=X+v*S[k]
        c=X[:,2]*1000-front(X[:,0]*1000,X[:,1]*1000)
        out=[]
        for p_ in (1,2,3,4,5):
            m=part==p_; cc=c[m]; out.append(f"part {p_}: least {cc.min():.1f} mm, under 3 mm {int((cc<3).sum())}, under 0 {int((cc<0).sum())}")
        print(fn,'|',' ; '.join(out))
