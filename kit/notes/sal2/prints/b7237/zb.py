# B7237: where each piece of rough sal_body draws: the page's px and depth of all 7,601 points (page.rough.json), the page's triangle list, nearest first.
# Three travels: standing (committed), copy (B7210: the 42 with the wing, the 18 with the knot), mended (all 60 with the wing). Reads only.
import json, struct, numpy as np
from PIL import Image
R='/dev/shm/b7223/R/'; F='/dev/shm/b7223/f/'
def glb(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); m=struct.unpack('<I',b[20+n:24+n])[0]; return j,b[28+n:28+n+m]
CT={5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(j,bn,k):
    a=j['accessors'][k]; c=NC[a['type']]; f,sz=CT[a['componentType']]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or sz*c
    if st==sz*c: arr=np.frombuffer(bn,dtype='<'+f,count=a['count']*c,offset=o).reshape(a['count'],c).astype(float)
    else: arr=np.array([np.frombuffer(bn,dtype='<'+f,count=c,offset=o+i*st) for i in range(a['count'])]).astype(float)
    if a.get('normalized'): arr/= {5121:255.0,5123:65535.0}[a['componentType']]
    return arr
j,bn=glb('/dev/shm/b7223/men/sal-body.rough.glb')
m=[x for x in j['meshes'] if x['name']=='sal_body'][0]['primitives'][0]
col=acc(j,bn,m['attributes']['COLOR_0'])[:,:3]; idxf=acc(j,bn,m['indices']).astype(int).reshape(-1,3)
P=json.load(open(R+'page.rough.json')); tri=np.array(P['set']['tri']).reshape(-1,3)
print('K7237 ZB the page\'s triangle list: %d triangles; the file\'s %d; the same list: %s; draw range %s, groups %s; points %d'%(len(tri),len(idxf),tri.shape==idxf.shape and bool((tri==idxf).all()),P['set']['range'],P['set']['groups'],P['set']['n']))
L=json.load(open(F+'list.json')); kind=np.zeros(len(col),int)  # 0 other, 1 wing's own, 2 near (the 42), 3 far (the 18)
for p in L['pieces']:
    kind[p['v']]={'wing':1,'near':2,'far':3}[p['kind']]
tk=np.where((kind[tri]==kind[tri][:,:1]).all(1),kind[tri][:,0],0)   # a triangle's kind when its three corners share it
tc=col[tri].mean(1)
tan=(np.abs(tc-np.array([0.700,0.452,0.310])).max(1)<0.03); tie=(tc[:,0]>=0.24)&(tc[:,0]<=0.41)&(tc[:,1]/tc[:,0]>0.31)&(tc[:,1]/tc[:,0]<0.35)&(tc[:,2]/tc[:,0]>0.58)&(tc[:,2]/tc[:,0]<0.69)
print('K7237 ZB triangles by kind: wing\'s own %d, the 42 %d, the 18 %d; tan by corner colour %d; tie by corner colour %d'%((tk==1).sum(),(tk==2).sum(),(tk==3).sum(),tan.sum(),tie.sum()))
X0,X1,Y0,Y1=560,720,420,570
def raster(px,py,d):
    own=-np.ones((Y1-Y0,X1-X0),int); zb=np.full((Y1-Y0,X1-X0),1e9)
    for t,(a,b,c) in enumerate(tri):
        xs=px[[a,b,c]]; ys=py[[a,b,c]]
        if xs.max()<X0 or xs.min()>X1 or ys.max()<Y0 or ys.min()>Y1: continue
        x0=max(int(np.floor(xs.min())),X0); x1=min(int(np.ceil(xs.max())),X1-1); y0=max(int(np.floor(ys.min())),Y0); y1=min(int(np.ceil(ys.max())),Y1-1)
        if x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+0.5,np.arange(y0,y1+1)+0.5)
        den=(ys[1]-ys[2])*(xs[0]-xs[2])+(xs[2]-xs[1])*(ys[0]-ys[2])
        if abs(den)<1e-9: continue
        w0=((ys[1]-ys[2])*(gx-xs[2])+(xs[2]-xs[1])*(gy-ys[2]))/den; w1=((ys[2]-ys[0])*(gx-xs[2])+(xs[0]-xs[2])*(gy-ys[2]))/den; w2=1-w0-w1
        ins=(w0>=0)&(w1>=0)&(w2>=0); z=w0*d[a]+w1*d[b]+w2*d[c]
        sub=zb[y0-Y0:y1-Y0+1,x0-X0:x1-X0+1]; so=own[y0-Y0:y1-Y0+1,x0-X0:x1-X0+1]; hit=ins&(z<sub); sub[hit]=z[hit]; so[hit]=t
    return own
out={}
for k in P['kept']:
    r=np.array(k['listed']['rows']); i=r[:,0].astype(int); assert (i==np.arange(len(i))).all()
    mx,my,md,sx,sy,sd=r[:,1],r[:,2],r[:,3],r[:,4],r[:,5],r[:,6]
    cx,cy,cd=sx.copy(),sy.copy(),sd.copy(); nr=kind==2; cx[nr]=mx[nr]; cy[nr]=my[nr]; cd[nr]=md[nr]
    mv=np.hypot(mx-sx,my-sy)
    print('K7237 ZB tick %d: px a point moves from the committed travel to the mended: the 42\'s points %.1f to %.1f px (mean %.1f); the 18\'s %.1f to %.1f (mean %.1f); the wing\'s own %.2f at most; every other point %.2f at most (the 22 that go still among them)'%(k['tick'],mv[kind==2].min(),mv[kind==2].max(),mv[kind==2].mean(),mv[kind==3].min(),mv[kind==3].max(),mv[kind==3].mean(),mv[kind==1].max(),mv[kind==0].max()))
    for nm,(a,b,c) in (('standing',(sx,sy,sd)),('copy',(cx,cy,cd)),('mended',(mx,my,md))):
        out['%d.%s'%(k['tick'],nm)]=raster(a,b,c)
np.savez(F+'own.npz',tk=tk,tan=tan,tie=tie,tc=tc,**out)
print('K7237 ZB written',F+'own.npz',sorted(out))
