import json, struct, numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read()
    off=12; js=None; bin_=b''
    while off<len(b):
        l,t=struct.unpack('<II',b[off:off+8]); d=b[off+8:off+8+l]; off+=8+l
        if t==0x4E4F534A: js=json.loads(d)
        else: bin_=d
    return js,bin_
def acc(g,bin_,i):
    a=g['accessors'][i]; dt=np.dtype(CT[a['componentType']]); n=NC[a['type']]; cnt=a['count']
    if 'bufferView' in a:
        bv=g['bufferViews'][a['bufferView']]; o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
        if st and st!=dt.itemsize*n:
            raw=np.frombuffer(bin_,dtype=np.uint8,count=st*(cnt-1)+dt.itemsize*n,offset=o)
            arr=np.stack([np.frombuffer(raw[i*st:i*st+dt.itemsize*n].tobytes(),dtype=dt) for i in range(cnt)])
        else:
            arr=np.frombuffer(bin_,dtype=dt,count=cnt*n,offset=o).reshape(cnt,n).copy()
    else:
        arr=np.zeros((cnt,n),dtype=dt)
    if 'sparse' in a:
        s=a['sparse']; bi=g['bufferViews'][s['indices']['bufferView']]
        idx=np.frombuffer(bin_,dtype=CT[s['indices']['componentType']],count=s['count'],offset=bi.get('byteOffset',0)+s['indices'].get('byteOffset',0))
        bvv=g['bufferViews'][s['values']['bufferView']]
        val=np.frombuffer(bin_,dtype=dt,count=s['count']*n,offset=bvv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,n)
        arr[idx]=val
    return arr
def head(g,bin_):
    hn=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][hn['mesh']]; pr=m['primitives'][0]
    d={k:acc(g,bin_,v) for k,v in pr['attributes'].items()}
    d['idx']=acc(g,bin_,pr['indices']).reshape(-1,3).astype(np.int64)
    d['names']=m['extras']['targetNames']
    d['targets']=[{k:acc(g,bin_,v) for k,v in t.items()} for t in pr['targets']]
    d['mesh']=m; d['prim']=pr; d['node']=hn
    return d
