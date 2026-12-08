# SCRATCH node_cols.py <glb> <node name>: POSITION and COLOR_0 of the node's mesh primitives (numpy)
import json, struct, sys, numpy as np
def read(p, node):
    b=open(p,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin0=b[20+jl+8:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        dt={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[a['componentType']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
        if st and st!=np.dtype(dt).itemsize*n:
            raw=np.frombuffer(bin0,dtype='u1',count=st*a['count'],offset=off).reshape(a['count'],st)[:,:np.dtype(dt).itemsize*n].copy(); arr=raw.view(dt).reshape(a['count'],n)
        else: arr=np.frombuffer(bin0,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
        arr=arr.astype(float)
        if a.get('normalized'): arr/= {5123:65535.0,5121:255.0}[a['componentType']]
        return arr
    out=[]
    for nd in j['nodes']:
        if nd.get('name')==node and 'mesh' in nd:
            for pr in j['meshes'][nd['mesh']]['primitives']:
                out.append((acc(pr['attributes']['POSITION']), acc(pr['attributes']['COLOR_0']) if 'COLOR_0' in pr['attributes'] else None))
    return out, [n.get('name') for n in j['nodes'] if 'mesh' in n]
if __name__=='__main__':
    o,names=read(sys.argv[1], sys.argv[2]); print(names)
    for P,C in o: print(P.shape, None if C is None else C.shape, P.min(0).round(4), P.max(0).round(4))
