import sys, io, json, struct, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2}
for src in sys.argv[1:]:
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]; ex={**head.get('extras',{}),**mesh.get('extras',{})}
    def dense(i):
        ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]
        return np.frombuffer(raw,DT[ac['componentType']],ac['count']*W[ac['type']],b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,W[ac['type']])
    P=dense(pr['attributes']['POSITION']).astype(float); part=dense(pr['attributes']['_PART']).ravel().round().astype(int); n=len(P); tris=dense(pr['indices']).reshape(-1,3).astype(int); UV=dense(pr['attributes']['TEXCOORD_0']).astype(float); UV1=dense(pr['attributes']['TEXCOORD_1']).astype(float) if 'TEXCOORD_1' in pr['attributes'] else UV
    names=list(mesh['extras']['targetNames']); ac=g['accessors'][pr['targets'][names.index('jawOpen')]['POSITION']]; sp=ac['sparse']; bi=g['bufferViews'][sp['indices']['bufferView']]; bv=g['bufferViews'][sp['values']['bufferView']]
    ix=np.frombuffer(raw,DT[sp['indices']['componentType']],sp['count'],b0+bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int); val=np.frombuffer(raw,'<f4',sp['count']*3,b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,3); J=np.zeros((n,3)); J[ix]=val
    sb=np.zeros(n,bool); sb[np.array(ex['skinBehindTheLips'],int)]=True; sb&=part==0
    key={}; grp=np.arange(n)
    for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
    sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; lineg=np.zeros(n,bool); lineg[mixed.ravel()]=True; lineg&=sbg; line=lineg[grp]&(part==0)
    front=(part==0)&~sb; li=np.nonzero(line)[0]; d,j=cKDTree(P[li]).query(P); up=J[li[j],1]>-0.004
    mat=g['materials'][pr['material']]; print(src.split('/')[-1], json.dumps({k:v for k,v in mat.items()})[:300]); print('  textures',[(t.get('source'),g['images'][t['source']].get('mimeType'),g['bufferViews'][g['images'][t['source']]['bufferView']]['byteLength']) for t in g['textures']],'samplers',g.get('samplers'))
    def img(ti):
        imj=g['images'][g['textures'][ti]['source']]; bvi=g['bufferViews'][imj['bufferView']]; return Image.open(io.BytesIO(raw[b0+bvi.get('byteOffset',0):b0+bvi.get('byteOffset',0)+bvi['byteLength']]))
    MR=img(mat['pbrMetallicRoughness']['metallicRoughnessTexture']['index']); NM=img(mat['normalTexture']['index']); print('  MR image',MR.size,MR.mode,'normal image',NM.size,NM.mode)
    MRa=np.asarray(MR.convert('RGB')).astype(float); NMa=np.asarray(NM.convert('RGB')).astype(float); uvm=UV1 if mat['pbrMetallicRoughness']['metallicRoughnessTexture'].get('texCoord') else UV
    rng=np.random.default_rng(1); T=tris[(front[tris]|line[tris]).all(1)&(d[tris].min(1)<0.02)&(np.abs(P[tris,0]).max(1)<0.03)]; w=rng.dirichlet([1,1,1],size=(len(T),30))
    dd=np.einsum('tsk,tk->ts',w,d[T]); upt=np.repeat(up[T].mean(1)[:,None]>0.5,30,1)
    def samp(Aimg,uvs):
        uv=np.einsum('tsk,tkc->tsc',w,uvs[T]); tx=np.clip((uv[...,0]*Aimg.shape[1]).astype(int),0,Aimg.shape[1]-1); ty=np.clip((uv[...,1]*Aimg.shape[0]).astype(int),0,Aimg.shape[0]-1); return Aimg[ty,tx]
    m_=samp(MRa,uvm); n_=samp(NMa,UV)
    for nm,upm in (('upper lip',True),('lower lip',False)):
        for a,b in ((0,1),(1,2),(2,4),(4,6),(6,10),(10,20)):
            m=(upt==upm)&(dd>=a*1e-3)&(dd<b*1e-3)
            if m.any(): print('   %s %2d to %2d mm before the line: %5d places | MR texel median R %.0f G(rough) %.0f B(metal) %.0f, greatest B %.0f | normal texel median %s'%(nm,a,b,m.sum(),*np.median(m_[m],0),m_[m][:,2].max(),np.round(np.median(n_[m],0)).astype(int)))
