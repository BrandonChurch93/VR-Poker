"""scratch (stand-in eye, not the page): the lower lip's middle columns of the laugh's still: per picture row, the rest distance before the line and the head's own texel there."""
import sys, io, json, struct, numpy as np
sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa')
from PIL import Image
from scipy.spatial import cKDTree
import cam
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2}
def load(src):
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]
    def dense(i):
        ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]
        return np.frombuffer(raw,DT[ac['componentType']],ac['count']*W[ac['type']],b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,W[ac['type']])
    UV=dense(pr['attributes']['TEXCOORD_0']).astype(float); mat=g['materials'][pr['material']]; imj=g['images'][g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bvi=g['bufferViews'][imj['bufferView']]
    im=np.asarray(Image.open(io.BytesIO(raw[b0+bvi.get('byteOffset',0):b0+bvi.get('byteOffset',0)+bvi['byteLength']])).convert('RGB')).astype(float); return UV, im
def rows(glb, Qover=None, label=''):
    P,Q,part,tris,sb=cam.posed(glb); UV,im=load(glb)
    if Qover is not None: Q=Qover(P,Q)
    n=len(P); sbm=np.zeros(n,bool); sbm[sb]=True
    key={}; grp=np.arange(n)
    for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
    sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sbm&(part==0)); G=grp[tris[(part[tris]==0).all(1)]]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; lineg=np.zeros(n,bool); lineg[mixed.ravel()]=True; lineg&=sbg; line=lineg[grp]&(part==0)
    lowl=line&(P[:,1]<-0.1065)&(np.abs(P[:,0])<0.03)
    d,_=cKDTree(P[lowl]).query(P); p=json.load(open('/tmp/vh/fit/cam.json'))['p']; box=(600,540,680,620)
    near=(np.abs(P[:,0])<0.04)&(P[:,2]>0.0)&(P[:,1]<-0.07)&(P[:,1]>-0.15)
    attr=np.c_[UV,d,sbg[grp].astype(float),part.astype(float)]
    who,out,T=cam.raster(Q,tris,attr,p,box,near)
    H=im.shape[0]; Wd=im.shape[1]; res=[]
    for y in range(out.shape[0]):
        m=(who[y]>=0)&(out[y,:,4]<0.5)&(out[y,:,3]<0.5)&(np.arange(out.shape[1])+box[0]>=621)&(np.arange(out.shape[1])+box[0]<659)&(out[y,:,2]<0.012)
        if m.sum()<10: continue
        uv=out[y][m]; c=im[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*Wd).astype(int),0,Wd-1)]; lum=c@[0.2126,0.7152,0.0722]
        res.append((y+box[1],int(m.sum()),np.median(uv[:,2])*1e3,np.median(c,axis=0).astype(int),np.median(lum),int((lum<125).sum())))
    print(label,'rows of the lip\'s skin before the line in columns 621 to 659 (stand-in):')
    for r in res[:16]: print('   y %d: %2d px, middle distance before the line %.2f mm, texel middle %s Lum %.0f, px with a texel under Lum 125: %d'%r)
    print('   px with a texel under Lum 125 in all rows:',sum(r[5] for r in res),'; rows whose middle texel is under Lum 125:',sum(1 for r in res if r[4]<125))
    return P,Q,part,tris,d,sbg[grp],line
if __name__=='__main__': rows(sys.argv[1],None,sys.argv[1].split('/')[-2])
