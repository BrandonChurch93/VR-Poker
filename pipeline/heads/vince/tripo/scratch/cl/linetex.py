"""scratch: the head's own paint by distance from the line (rest), upper and lower lip, middle third and sides."""
import sys, io, json, struct, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2}
src=sys.argv[1]; raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]; ex={**head.get('extras',{}),**mesh.get('extras',{})}
def dense(i):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]
    return np.frombuffer(raw,DT[ac['componentType']],ac['count']*W[ac['type']],b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,W[ac['type']])
P=dense(pr['attributes']['POSITION']).astype(float); part=dense(pr['attributes']['_PART']).ravel().round().astype(int); tris=dense(pr['indices']).reshape(-1,3).astype(int); UV=dense(pr['attributes']['TEXCOORD_0']).astype(float); n=len(P)
names=list(mesh['extras']['targetNames']); ac=g['accessors'][pr['targets'][names.index('jawOpen')]['POSITION']]; sp=ac['sparse']; bi=g['bufferViews'][sp['indices']['bufferView']]; bv=g['bufferViews'][sp['values']['bufferView']]
ix=np.frombuffer(raw,DT[sp['indices']['componentType']],sp['count'],b0+bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int); val=np.frombuffer(raw,'<f4',sp['count']*3,b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,3); J=np.zeros((n,3)); J[ix]=val
sb=np.zeros(n,bool); sb[np.array(ex['skinBehindTheLips'],int)]=True; sb&=part==0
key={}; grp=np.arange(n)
for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; lineg=np.zeros(n,bool); lineg[mixed.ravel()]=True; lineg&=sbg; line=lineg[grp]&(part==0)
mat=g['materials'][pr['material']]; ti=mat['pbrMetallicRoughness']['baseColorTexture']['index']; imj=g['images'][g['textures'][ti]['source']]; bvi=g['bufferViews'][imj['bufferView']]
im=Image.open(io.BytesIO(raw[b0+bvi.get('byteOffset',0):b0+bvi.get('byteOffset',0)+bvi['byteLength']])); print('image',imj.get('mimeType'),im.size,im.mode,bvi['byteLength'],'B'); A=np.asarray(im.convert('RGB')).astype(float)
front=(part==0)&~sb; tr=cKDTree(P[line]); d,j=tr.query(P); up_line=J[np.nonzero(line)[0],1]>-0.004
tx=np.clip((UV[:,0]*im.size[0]).astype(int),0,im.size[0]-1); ty=np.clip((UV[:,1]*im.size[1]).astype(int),0,im.size[1]-1); col=A[ty,tx]
for nm,upm in (('upper lip',True),('lower lip',False)):
    for xn,xm in (('within 12 mm of the middle',np.abs(P[:,0])<0.012),('12 to 30 mm',(np.abs(P[:,0])>=0.012)&(np.abs(P[:,0])<0.030))):
        print(nm,xn)
        lm=line&((J[:,1]>-0.004)==upm)&xm
        if lm.any(): print('   the line\'s own points: %4d points, paint median %s, Lum %.0f'%(lm.sum(),np.round(np.median(col[lm],0)).astype(int),np.median(col[lm]@[0.2126,0.7152,0.0722])))
        for a,b in ((0,0.5),(0.5,1),(1,1.5),(1.5,2),(2,3),(3,4),(4,6),(6,9)):
            m=front&(up_line[j]==upm)&xm&(d>=a*1e-3)&(d<b*1e-3)&(d>1e-7)
            if m.any(): print('   skin before the line %.1f to %.1f mm from it: %4d points, paint median %s, Lum %.0f, least Lum %.0f'%(a,b,m.sum(),np.round(np.median(col[m],0)).astype(int),np.median(col[m]@[0.2126,0.7152,0.0722]),(col[m]@[0.2126,0.7152,0.0722]).min()))
print('--- by texels inside the triangles (40 places a triangle), film image')
rng=np.random.default_rng(1); T=tris[(front[tris]|line[tris]).all(1)&(d[tris].min(1)<0.009)]; w=rng.dirichlet([1,1,1],size=(len(T),40))
uv=np.einsum('tsk,tkc->tsc',w,UV[T]); dd=np.einsum('tsk,tk->ts',w,d[T]); xx=np.einsum('tsk,tk->ts',w,np.abs(P[T,0])); upt=np.repeat(up_line[j][T].mean(1)[:,None]>0.5,40,1)
tx=np.clip((uv[...,0]*im.size[0]).astype(int),0,im.size[0]-1); ty=np.clip((uv[...,1]*im.size[1]).astype(int),0,im.size[1]-1); cc=A[ty,tx]; LL=cc@[0.2126,0.7152,0.0722]
for nm,upm in (('upper lip',True),('lower lip',False)):
    for xn,xm in (('within 12 mm of the middle',xx<0.012),('12 to 30 mm',(xx>=0.012)&(xx<0.030))):
        print(nm,xn)
        for a,b in ((0,0.25),(0.25,0.5),(0.5,1),(1,1.5),(1.5,2),(2,3),(3,4),(4,6)):
            m=(upt==upm)&xm&(dd>=a*1e-3)&(dd<b*1e-3)
            if m.any(): print('   %.2f to %.2f mm from the line: %5d places, paint median %s, Lum median %.0f, tenth part %.0f, least %.0f, share under Lum 60 %.2f'%(a,b,m.sum(),np.round(np.median(cc[m],0)).astype(int),np.median(LL[m]),np.percentile(LL[m],10),LL[m].min(),(LL[m]<60).mean()))
