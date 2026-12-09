import io, json, struct, sys, numpy as np
from PIL import Image
sys.path.insert(0,'.')
import lip_teeth_row as LT, at_still as A
CELL=0.25
def read(tier, pair='/dev/shm/vh/pairs/x'):
    f="%s/vince-head.%s.glb"%(pair,tier); g=LT.load(f); raw=open(f,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; G=json.loads(raw[20:20+jl]); b0=20+jl+8
    pr=G['meshes'][[n for n in G['nodes'] if n.get('name')=='head'][0]['mesh']]['primitives'][0]
    def acc(i):
        ac=G['accessors'][i]; bv=G['bufferViews'][ac['bufferView']]; w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[ac['type']]; dt={5126:'<f4',5121:'u1',5123:'<u2',5120:'i1',5122:'<i2'}[ac['componentType']]
        st=bv.get('byteStride') or np.dtype(dt).itemsize*w; o=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
        a=np.ndarray((ac['count'],w),dt,raw,o,(st,np.dtype(dt).itemsize)).astype(float)
        return a/{5121:255.0,5123:65535.0,5120:127.0,5122:32767.0}.get(ac['componentType'],1.0) if ac.get('normalized') else a
    at=pr['attributes']; UV=acc(at['TEXCOORD_0']); COL=acc(at['COLOR_0'])[:,:3]; NRM=acc(at['NORMAL']); mat=G['materials'][pr.get('material',0)]
    def picture(ti):
        im=G['images'][G['textures'][ti]['source']]; bv=G['bufferViews'][im['bufferView']]; return im['name'], np.asarray(Image.open(io.BytesIO(raw[b0+bv.get('byteOffset',0):b0+bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')).astype(float)
    pb=mat['pbrMetallicRoughness']
    return dict(g=g,G=G,UV=UV,COL=COL,NRM=NRM,mat=mat,CP=picture(pb['baseColorTexture']['index']),NP=picture(mat['normalTexture']['index']),RP=picture(pb['metallicRoughnessTexture']['index']),UV1=acc(at['TEXCOORD_1']) if 'TEXCOORD_1' in at else None,attrs=list(at.keys()))
def raster(Q, ts, x0,x1,y0,y1):
    w=int((x1-x0)/CELL); h=int((y1-y0)/CELL); X=(Q[:,0]-x0)/CELL; Y=(y1-Q[:,1])/CELL; Z=Q[:,2]; depth=np.full((h,w),-1e9); tid=np.full((h,w),-1); bw=np.zeros((h,w,3))
    for k,(a,b,c) in enumerate(ts):
        cx0=max(int(np.floor(min(X[a],X[b],X[c]))),0); cx1=min(int(np.ceil(max(X[a],X[b],X[c]))),w-1); cy0=max(int(np.floor(min(Y[a],Y[b],Y[c]))),0); cy1=min(int(np.ceil(max(Y[a],Y[b],Y[c]))),h-1)
        if cx0>cx1 or cy0>cy1: continue
        den=(Y[b]-Y[c])*(X[a]-X[c])+(X[c]-X[b])*(Y[a]-Y[c])
        if abs(den)<1e-12: continue
        gx,gy=np.meshgrid(np.arange(cx0,cx1+1)+0.5,np.arange(cy0,cy1+1)+0.5)
        la=((Y[b]-Y[c])*(gx-X[c])+(X[c]-X[b])*(gy-Y[c]))/den; lb=((Y[c]-Y[a])*(gx-X[c])+(X[a]-X[c])*(gy-Y[c]))/den; lc=1-la-lb
        z=la*Z[a]+lb*Z[b]+lc*Z[c]; sub=depth[cy0:cy1+1,cx0:cx1+1]; m=(la>=0)&(lb>=0)&(lc>=0)&(z>sub)
        sub[m]=z[m]; tid[cy0:cy1+1,cx0:cx1+1][m]=k; bw[cy0:cy1+1,cx0:cx1+1][m]=np.stack([la,lb,lc],-1)[m]
    return depth,tid,bw
def tex(I,uv):
    hh,ww=I.shape[:2]; x=np.clip(uv[...,0]*ww-0.5,0,ww-1.001); y=np.clip(uv[...,1]*hh-0.5,0,hh-1.001); xi=x.astype(int); yi=y.astype(int); fx=(x-xi)[...,None]; fy=(y-yi)[...,None]
    return (I[yi,xi]*(1-fx)+I[yi,xi+1]*fx)*(1-fy)+(I[yi+1,xi]*(1-fx)+I[yi+1,xi+1]*fx)*fy
if __name__=='__main__':
    for tier in ('film','rough'):
        d=read(tier); g=d['g']; part,tri=g['part'],g['tri']; pt=A.parts(g); Q=A.lay(g,{})*1000
        keep=np.isin(part[tri],[0,6,7]).all(1)&~pt['sb'][tri].any(1); ts=tri[keep]
        depth,tid,bw=raster(Q,ts,-140,140,-200,190); ok=tid>=0; tt=ts[tid.clip(0)]; mix=lambda V:(V[tt]*bw[...,None]).sum(2)
        uv=mix(d['UV']); C=tex(d['CP'][1],uv); C[~ok]=128; Image.fromarray(C.clip(0,255).astype('u1')).save('/tmp/vh/redp/%s.paint.png'%tier)
        R=tex(d['RP'][1],uv if d['UV1'] is None or 'texCoord' not in d['mat']['pbrMetallicRoughness']['metallicRoughnessTexture'] else mix(d['UV1'])); R[~ok]=128; Image.fromarray(R.clip(0,255).astype('u1')).save('/tmp/vh/redp/%s.rough.png'%tier)
        pk=part[tt][...,0]; np.save('/tmp/vh/redp/%s.part.npy'%tier, np.where(ok,pk,-1).astype('i1')); np.save('/tmp/vh/redp/%s.C.npy'%tier,C.astype('f4')); np.save('/tmp/vh/redp/%s.R.npy'%tier,R.astype('f4'))
        print(tier, d['attrs'], d['CP'][0], d['CP'][1].shape, d['RP'][0], d['RP'][1].shape, 'COLOR_0 range', d['COL'].min(0), d['COL'].max(0), 'rough pic channel means', d['RP'][1].reshape(-1,3).mean(0).round(1), 'max', d['RP'][1].reshape(-1,3).max(0), 'B over 0 share %.4f'%(d['RP'][1][...,2]>8).mean())
