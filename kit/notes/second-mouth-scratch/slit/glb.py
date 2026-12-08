import json,struct,numpy as np
def load(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; bin_=b[o+8:o+8+m]
    return j,bin_
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,bin_,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt=np.dtype(CT[a['componentType']]); nc=NC[a['type']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
    if st and st!=dt.itemsize*nc:
        raw=np.frombuffer(bin_,np.uint8,count=st*a['count'],offset=off).reshape(a['count'],st)[:,:dt.itemsize*nc].copy(); arr=raw.view(dt).reshape(a['count'],nc)
    else: arr=np.frombuffer(bin_,dt,count=a['count']*nc,offset=off).reshape(a['count'],nc)
    arr=arr.astype(np.float64) if a['componentType']==5126 else arr
    if a.get('normalized'): arr=arr.astype(np.float64)/np.iinfo(dt).max
    return arr
def mesh(path,name):
    j,bin_=load(path)
    for nd in j['nodes']:
        if nd.get('name')==name and 'mesh' in nd:
            p=j['meshes'][nd['mesh']]['primitives'][0]; A=p['attributes']
            return dict(P=acc(j,bin_,A['POSITION']),N=acc(j,bin_,A['NORMAL']) if 'NORMAL' in A else None,C=acc(j,bin_,A['COLOR_0']) if 'COLOR_0' in A else None,F=acc(j,bin_,p['indices']).reshape(-1,3).astype(int),attrs=list(A),mat=j['materials'][p['material']] if 'material' in p else None,targets=len(p.get('targets',[])))
