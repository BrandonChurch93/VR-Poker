# paintpts.py <glb> <out glb> '{"point": [r,g,b], ...}': paints the named points of the head's draw one colour each (COLOR_0), nothing else;
# to say by a still which px a point's triangles draw.
import sys, json, struct, numpy as np
src,dst=sys.argv[1:3]; spec=json.loads(sys.argv[3])
raw=bytearray(open(src,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; at=g['meshes'][head['mesh']]['primitives'][0]['attributes']
ac=g['accessors'][at['COLOR_0']]; bv=g['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
ct=ac['componentType']; w={'VEC3':3,'VEC4':4}[ac['type']]; dt={5121:'u1',5123:'<u2',5126:'<f4'}[ct]; one={5121:255,5123:65535,5126:1.0}[ct]
st=bv.get('byteStride',np.dtype(dt).itemsize*w); assert st==np.dtype(dt).itemsize*w
C=np.frombuffer(raw,dt,ac['count']*w,off).reshape(-1,w).copy()
for k,c in spec.items(): C[int(k),:3]=np.array(c)*one
raw[off:off+C.nbytes]=C.tobytes(); open(dst,'wb').write(raw); print('painted',len(spec),'points; colour type',dt,w)
