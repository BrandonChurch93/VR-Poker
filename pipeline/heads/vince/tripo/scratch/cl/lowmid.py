"""scratch: the lower lip's middle on the seat's picture with the laugh laid: by distance before the line, the picture height and the paint."""
import sys, io, json, struct, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2}
src=sys.argv[1]; raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]; ex={**head.get('extras',{}),**mesh.get('extras',{})}
def dense(i):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]
    return np.frombuffer(raw,DT[ac['componentType']],ac['count']*W[ac['type']],b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,W[ac['type']])
P=dense(pr['attributes']['POSITION']).astype(float); N=dense(pr['attributes']['NORMAL']).astype(float); part=dense(pr['attributes']['_PART']).ravel().round().astype(int); n=len(P); tris=dense(pr['indices']).reshape(-1,3).astype(int); UV=dense(pr['attributes']['TEXCOORD_0']).astype(float)
names=list(mesh['extras']['targetNames'])
def moves(nm):
    ac=g['accessors'][pr['targets'][names.index(nm)]['POSITION']]; out=np.zeros((n,3))
    if 'bufferView' in ac: out=dense(pr['targets'][names.index(nm)]['POSITION']).astype(float).copy()
    if 'sparse' in ac:
        sp=ac['sparse']; bi=g['bufferViews'][sp['indices']['bufferView']]; bv=g['bufferViews'][sp['values']['bufferView']]
        ix=np.frombuffer(raw,DT[sp['indices']['componentType']],sp['count'],b0+bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int); out[ix]=np.frombuffer(raw,'<f4',sp['count']*3,b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,3)
    return out
J=moves('jawOpen'); laugh=dict(json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json'))['faces']['laugh']); laugh['jawOpen']=0.5; Q=P.copy()
for k,w in laugh.items():
    if k in names: Q+=w*(J if k=='jawOpen' else moves(k))
sb=np.zeros(n,bool); sb[np.array(ex['skinBehindTheLips'],int)]=True; sb&=part==0
key={}; grp=np.arange(n)
for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; lineg=np.zeros(n,bool); lineg[mixed.ravel()]=True; lineg&=sbg; line=lineg[grp]&(part==0)
low=J[:,1]<-0.008; li=np.nonzero(line&low)[0]; d,j=cKDTree(P[li]).query(P)
ya,pa=np.radians([-17.8,4.2]); v=np.array([np.sin(ya)*np.cos(pa),np.sin(pa),np.cos(ya)*np.cos(pa)]); r=np.cross([0,1,0],v); r/=np.linalg.norm(r); u=np.cross(v,r)
mat=g['materials'][pr['material']]; imj=g['images'][g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bvi=g['bufferViews'][imj['bufferView']]; im=Image.open(io.BytesIO(raw[b0+bvi.get('byteOffset',0):b0+bvi.get('byteOffset',0)+bvi['byteLength']])).convert('RGB'); A=np.asarray(im).astype(float)
tx=np.clip((UV[:,0]*im.size[0]).astype(int),0,im.size[0]-1); ty=np.clip((UV[:,1]*im.size[1]).astype(int),0,im.size[1]-1); col=A[ty,tx]
mid=(part==0)&low&(np.abs(P[:,0])<float(sys.argv[2]) if len(sys.argv)>2 else 0.004)&(P[:,2]>0.02)&(d<0.012)
O=np.array([0,-0.1,0.04]); idx=np.nonzero(mid)[0]; idx=idx[np.argsort(-(Q[idx]@u))]
print('points of the lower jaw\'s skin within %.0f mm of the middle, top of the seat\'s picture first; px per mm 2.6065'%(1e3*float(sys.argv[2])))
print('   kind      x mm   mm from the line (rest)  rest y  rest z | laid y   laid z | picture px y  toward eye mm | rest facing y, z | paint')
for i in idx[:int(sys.argv[3]) if len(sys.argv)>3 else 60]:
    kind='LINE' if line[i] else ('behind' if sb[i] else 'before')
    print('   %-7s %6.2f   %6.2f   %8.2f %7.2f | %7.2f %7.2f | %8.1f   %6.2f | %+.2f %+.2f | %s Lum %.0f'%(kind,P[i,0]*1e3,d[i]*1e3,P[i,1]*1e3,P[i,2]*1e3,Q[i,1]*1e3,Q[i,2]*1e3,-((Q[i]-O)@u)*2606.52+463.67,(Q[i]@v)*1e3,N[i,1],N[i,2],np.round(col[i]).astype(int),col[i]@[0.2126,0.7152,0.0722]))
