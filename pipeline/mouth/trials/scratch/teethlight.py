import sys, json, struct, numpy as np, argparse
ap=argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--part',type=int,default=1); ap.add_argument('--up',type=float,default=0.0); ap.add_argument('--gain',type=float,default=1.0)
a=ap.parse_args()
raw=bytearray(open(a.src,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; at=g['meshes'][head['mesh']]['primitives'][0]['attributes']
def view(i,dt,w):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
    assert bv.get('byteStride',np.dtype(dt).itemsize*w)==np.dtype(dt).itemsize*w
    return off, ac['count']
off,n=view(at['_PART'],'<f4',1); part=np.frombuffer(raw,'<f4',n,off).round().astype(int); rows=part==a.part
if a.up:
    off,n=view(at['NORMAL'],'<f4',3); N=np.frombuffer(raw,'<f4',n*3,off).reshape(-1,3).copy()
    t=np.radians(a.up); c,s=np.cos(t),np.sin(t)
    # turn about the x axis so that a normal looking to the front (+z) looks up (+y) by the angle
    y=N[rows,1]*c+N[rows,2]*s; z=-N[rows,1]*s+N[rows,2]*c; N[rows,1]=y; N[rows,2]=z
    raw[off:off+N.nbytes]=N.astype('<f4').tobytes()
if a.gain!=1.0:
    off,n=view(at['COLOR_0'],'u1',4); C=np.frombuffer(raw,'u1',n*4,off).reshape(-1,4).copy()
    C[rows,:3]=np.clip(np.round(C[rows,:3].astype(float)*a.gain),0,255).astype('u1'); raw[off:off+C.nbytes]=C.tobytes()
    print('part',a.part,'colour mean now',C[rows,:3].mean(0).round(1),'at 255:',int((C[rows,:3]==255).any(1).sum()),'of',int(rows.sum()))
open(a.dst,'wb').write(raw); print('written',a.dst)
