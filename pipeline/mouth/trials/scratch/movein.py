import sys, json, struct, numpy as np
src,dst,mm=sys.argv[1],sys.argv[2],float(sys.argv[3])
raw=bytearray(open(src,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; at=g['meshes'][head['mesh']]['primitives'][0]['attributes']
def view(i,dt,w):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
    st=bv.get('byteStride',0) or np.dtype(dt).itemsize*w
    return off,st,ac['count']
off,st,n=view(at['POSITION'],'<f4',3)
P=np.array([struct.unpack_from('<3f',raw,off+i*st) for i in range(n)],float)
ac=g['accessors'][at['_PART']]; bv=g['bufferViews'][ac['bufferView']]; po=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
ct={5126:('<f',4),5121:('<B',1),5123:('<H',2)}[ac['componentType']]; ps=bv.get('byteStride',0) or ct[1]
part=np.array([struct.unpack_from(ct[0],raw,po+i*ps)[0] for i in range(n)]).round().astype(int)
mid=P[part==5].mean(0); moved=[]
for c in ([-45.6,-73.6,25.0],[48.5,-78.1,27.3]):
    c=np.array(c)/1000; m=np.nonzero((np.linalg.norm(P-c,axis=1)<0.0006)&(part>0))[0]
    for i in m:
        d=mid-P[i]; d/=np.linalg.norm(d); q=P[i]+d*mm/1000; struct.pack_into('<3f',raw,off+i*st,*q); moved.append((int(i),int(part[i])))
open(dst,'wb').write(raw); print('moved',moved,'toward',np.round(mid*1000,1),'by mm',mm)
