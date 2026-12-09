import json,struct,numpy as np,sys
DT={5126:"<f4",5121:"u1",5123:"<u2",5125:"<u4"};W={"SCALAR":1,"VEC3":3,"VEC4":4,"VEC2":2}
raw=open(sys.argv[1],'rb').read(); jl=struct.unpack_from("<I",raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g["nodes"] if n.get("name")=="head"][0]; mesh=g["meshes"][head["mesh"]]; pr=mesh["primitives"][0]
def dense(i):
    ac=g["accessors"][i]; bv=g["bufferViews"][ac["bufferView"]]; o=b0+bv.get("byteOffset",0)+ac.get("byteOffset",0)
    return np.frombuffer(raw,DT[ac["componentType"]],ac["count"]*W[ac["type"]],o).reshape(-1,W[ac["type"]])
P=dense(pr["attributes"]["POSITION"]).astype(float); part=dense(pr["attributes"]["_PART"]).ravel().round().astype(int); n=len(P)
names=list(mesh["extras"]["targetNames"])
def tgt(nm):
    ac=g["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; J=np.zeros((n,3))
    if "sparse" in ac:
        sp=ac["sparse"]; bi=g["bufferViews"][sp["indices"]["bufferView"]]; bv=g["bufferViews"][sp["values"]["bufferView"]]
        ix=np.frombuffer(raw,DT[sp["indices"]["componentType"]],sp["count"],b0+bi.get("byteOffset",0)+sp["indices"].get("byteOffset",0)).astype(int)
        J[ix]=np.frombuffer(raw,"<f4",sp["count"]*3,b0+bv.get("byteOffset",0)+sp["values"].get("byteOffset",0)).reshape(-1,3)
    elif "bufferView" in ac: J=dense(pr["targets"][names.index(nm)]["POSITION"]).astype(float)
    return J
pre=json.load(open('pipeline/heads/vince/presets.json'))
lau=[v for k,v in pre.items() if isinstance(v,dict) and isinstance(v.get('laugh'),dict)][0]['laugh']
def pose(w):
    Q=P.copy()
    for k,v in w.items():
        if k in names: Q+=v*tgt(k)
    return Q
w=dict(lau); w['jawOpen']=0.5; Jw=tgt('jawOpen')
ex={**head.get('extras',{}),**mesh.get('extras',{})}
sb=np.zeros(n,bool); sb[np.array(ex["skinBehindTheLips"],int)]=True; sb&=part==0
tris=dense(pr["indices"]).reshape(-1,3).astype(int); key={}; grp=np.arange(n)
for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]
line=np.zeros(n,bool); line[mixed.ravel()]=True; line=line[grp]&sbg[grp]&(part==0)
li=np.nonzero(line)[0]; up=li[Jw[li,1]>-0.004]; lo=li[Jw[li,1]<-0.008]; mm=1000
def mid(ix,Q): m=ix[np.abs(P[ix,0])<0.004]; return Q[m,1]
for nm,W_ in (('rest',{}),('laugh preset (jaw %.2f)'%lau.get('jawOpen',0),lau),('laugh, jaw 0.5',w),('laugh, jaw 0.5, mouthLowerDown 0',{**w,'mouthLowerDownLeft':0,'mouthLowerDownRight':0}),('laugh, jaw 0.5, mouthUpperUp 0',{**w,'mouthUpperUpLeft':0,'mouthUpperUpRight':0}),('jaw 0.5 alone',{'jawOpen':0.5}),('mouthLowerDown 1 alone',{'mouthLowerDownLeft':1,'mouthLowerDownRight':1})):
    Q=pose(W_); u=mid(up,Q).min(); l=mid(lo,Q).max(); wd=Q[li,0].max()-Q[li,0].min()
    ut=Q[part==1]; lt=Q[part==2]; utm=ut[np.abs(ut[:,0])<0.006,1].min(); ltm=lt[np.abs(lt[:,0])<0.006,1].max()
    print('%-34s| upper lip edge %.1f, lower lip top %.1f, opening %.1f mm | line wide %.1f mm | depth/width %.3f | upper tips %.1f, lower tips %.1f, between rows %.1f | lower tips over lower lip %.1f | upper tips under upper lip %.1f'%(nm,u*mm,l*mm,(u-l)*mm,wd*mm,(u-l)/wd,utm*mm,ltm*mm,(utm-ltm)*mm,(ltm-l)*mm,(u-utm)*mm))

if len(sys.argv)>2:
    Q=pose(w); R=P
    # neighbours
    from collections import defaultdict
    nb=defaultdict(set)
    for t in G:
        for a in t:
            for b in t:
                if a!=b: nb[a].add(b)
    gl=np.unique(grp[li]); cx=Q[gl,0]
    print('line groups',len(gl),'x range in the laugh %.1f %.1f'%(cx.min()*mm,cx.max()*mm))
    # the corner: the line's points with the smallest x
    order=gl[np.argsort(Q[gl,0])]
    for side,sel in (('left (x<0)',order[:14]),('right (x>0)',order[-14:])):
        print(side)
        for i in sel:
            fr=[j for j in nb[i] if not sbg[j]]; bh=[j for j in nb[i] if sbg[j] and not line[j]]
            f=Q[fr].mean(0) if fr else np.full(3,np.nan); b=Q[bh].mean(0) if bh else np.full(3,np.nan)
            print('  line %5d laugh %s jawY %.1f | to front ring (n %d) d %s | to ring behind (n %d) d %s'%(i,np.round(Q[i]*mm,1),Jw[i,1]*mm,len(fr),np.round((f-Q[i])*mm,1),len(bh),np.round((b-Q[i])*mm,1)))
