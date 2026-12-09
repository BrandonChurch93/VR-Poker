# scratch: the height of the step's points over the upper line's own points on the seat's picture, under each shape of the laugh alone and all together (base c)
import sys, json, numpy as np, struct
exec(open('/tmp/vh/cl/bypart.py').read().split("a,b=sys.argv[1:3]")[0])
def extras(src):
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; return {**head.get('extras',{}),**mesh.get('extras',{})}
laugh=dict(json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json'))['faces']['laugh']); laugh['jawOpen']=0.5
ya,pa=np.radians([-17.8,4.2]); v=np.array([np.sin(ya)*np.cos(pa),np.sin(pa),np.cos(ya)*np.cos(pa)]); r=np.cross([0,1,0],v); r/=np.linalg.norm(r); u=np.cross(v,r)
for tier in ('film','rough'):
    f='/tmp/vh/fl/sh/m3/vince-head.%s.glb'%tier; at,T,tri,_,_=load(f); ex=extras(f); P=at['POSITION']; part=at['_PART'].ravel().round().astype(int); tri=tri.reshape(-1,3).astype(int); n=len(P)
    Tp=load('/tmp/vh/fl/sh/p/vince-head.%s.glb'%tier)[1]; mv=(Tp['jawOpen']!=T['jawOpen']).any(1); big=np.linalg.norm(Tp['jawOpen']-T['jawOpen'],axis=1)>0.008   # the points the step brings down by more than 4 mm at the laugh
    sb=np.zeros(n,bool); sb[np.array(ex['skinBehindTheLips'],int)]=True; sb&=part==0
    key={}; grp=np.arange(n)
    for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
    sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); ts=tri[(part[tri]==0).all(1)]; G=grp[ts]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]
    line=np.zeros(n,bool); line[mixed.ravel()]=True; line&=sbg; UL=np.nonzero(line&(T['jawOpen'][:,1]>=-0.008))[0]
    def h(Q):
        sx=Q@r; sv=Q@u; o=np.argsort(sx[UL]); return (sv-np.interp(sx,sx[UL][o],sv[UL][o]))[big]
    print(tier,'points the step brings down by more than 4 mm at the laugh:',int(big.sum()),'of',int(mv.sum()))
    h0=h(P); print('   rest: mean height over the upper line %.2f mm (least %.2f, greatest %.2f)'%(h0.mean()*1e3,h0.min()*1e3,h0.max()*1e3))
    for k,w in laugh.items():
        if k in T:
            d=h(P+w*T[k])-h0
            if abs(d).max()>2e-4: print('   %-22s at %.2f alone: mean change %+.2f mm (greatest %+.2f)'%(k,w,d.mean()*1e3,d[np.argmax(abs(d))]*1e3))
    Q=P.copy()
    for k,w in laugh.items():
        if k in T: Q=Q+w*T[k]
    d=h(Q); print('   the laugh whole: mean height %.2f mm (least %.2f, greatest %.2f)'%(d.mean()*1e3,d.min()*1e3,d.max()*1e3))
