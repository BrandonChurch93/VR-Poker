import json,struct,numpy as np
def load(path):
    b=open(path,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin_=b[20+jl+8:]
    CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(i):
        a=j['accessors'][i]; n=NC[a['type']]; dt=CT[a['componentType']]
        if 'bufferView' in a:
            bv=j['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
            if st and st!=np.dtype(dt).itemsize*n:
                arr=np.array([np.frombuffer(bin_,dt,n,off+k*st) for k in range(a['count'])])
            else: arr=np.frombuffer(bin_,dt,a['count']*n,off).reshape(a['count'],n).copy()
        else: arr=np.zeros((a['count'],n),dt)
        if 'sparse' in a:
            sp=a['sparse']; bi=j['bufferViews'][sp['indices']['bufferView']]; idx=np.frombuffer(bin_,CT[sp['indices']['componentType']],sp['count'],bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0))
            bv=j['bufferViews'][sp['values']['bufferView']]; val=np.frombuffer(bin_,dt,sp['count']*n,bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(sp['count'],n); arr=arr.astype(dt); arr[idx]=val
        return arr
    out={}
    for node in j['nodes']:
        if 'mesh' not in node: continue
        m=j['meshes'][node['mesh']]; prims=[]
        for p in m['primitives']:
            d={k:acc(v) for k,v in p['attributes'].items()}; d['idx']=acc(p['indices']).reshape(-1,3); d['material']=j['materials'][p['material']]['name']
            prims.append(d)
        out[node['name']]=prims
    return j,out
