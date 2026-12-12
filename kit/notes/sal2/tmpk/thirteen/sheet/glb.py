import json, struct, numpy as np
CT={5120:('i1',1),5121:('u1',1),5122:('i2',2),5123:('u2',2),5125:('u4',4),5126:('f4',4)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(path):
    b=open(path,'rb').read()
    jl=struct.unpack_from('<I',b,12)[0]
    j=json.loads(b[20:20+jl])
    binstart=20+jl+8
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
        dt,sz=CT[a['componentType']]; nc=NC[a['type']]
        off=binstart+bv.get('byteOffset',0)+a.get('byteOffset',0)
        stride=bv.get('byteStride',sz*nc)
        if stride==sz*nc:
            arr=np.frombuffer(b,dtype='<'+dt,count=a['count']*nc,offset=off).reshape(a['count'],nc)
        else:
            arr=np.stack([np.frombuffer(b,dtype='<'+dt,count=nc,offset=off+k*stride) for k in range(a['count'])])
        if a.get('normalized'):
            arr=arr.astype('f4')/ (255 if dt=='u1' else 65535 if dt=='u2' else 1)
        return arr
    out={}
    for m in j['meshes']:
        p=m['primitives'][0]; at=p['attributes']
        d={'pos':acc(at['POSITION']).astype('f8'),'idx':acc(p['indices']).reshape(-1,3) if 'indices' in p else None}
        if 'COLOR_0' in at: d['col']=acc(at['COLOR_0']).astype('f8')
        out[m.get('name','?')]=d
    return j,out
