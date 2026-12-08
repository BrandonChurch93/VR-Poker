import sys, json, struct, numpy as np
# dropbits.py <src glb> <dst glb> <bit> : the piece's triangles (any corner with _PART > 0) numbered in the file's order; those whose number has the bit set are taken out
src,dst,bit=sys.argv[1],sys.argv[2],int(sys.argv[3])
raw=bytearray(open(src,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; pr=g['meshes'][head['mesh']]['primitives'][0]
def arr(i):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
    dt={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[ac['componentType']]; w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[ac['type']]
    assert bv.get('byteStride',np.dtype(dt).itemsize*w)==np.dtype(dt).itemsize*w
    return off,dt,np.frombuffer(raw,dt,ac['count']*w,off).reshape(-1,w).copy()
_,_,part=arr(pr['attributes']['_PART']); part=part[:,0].round().astype(int)
off,dt,I=arr(pr['indices']); I=I.reshape(-1,3)
mine=np.nonzero((part[I]>0).any(1))[0]
if bit>=0:
    go=mine[((np.arange(len(mine))>>bit)&1)==1]; I[go]=I[go,:1]
    raw[off:off+I.nbytes]=I.astype(dt).tobytes(); open(dst,'wb').write(raw)
print(json.dumps({'pieceTriangles':int(len(mine))}))
if bit<0:
    np.save(dst,np.concatenate([mine[:,None],I[mine]],1))
