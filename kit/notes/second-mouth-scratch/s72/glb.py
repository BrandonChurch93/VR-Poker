import json,struct,numpy as np
CT={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5122:('i2',2),5120:('i1',1)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+jl]), b[20+jl+8:]
def acc(j,bin_,i):
    a=j['accessors'][i]
    if 'bufferView' not in a or 'sparse' in a:
        n=NC[a['type']]; dt,sz=CT[a['componentType']]; out=np.zeros((a['count'],n),dtype=dt) if 'bufferView' not in a else _dense(j,bin_,a).copy()
        sp=a.get('sparse')
        if sp:
            bi=j['bufferViews'][sp['indices']['bufferView']]; idt,_=CT[sp['indices']['componentType']]; ix=np.frombuffer(bin_,dtype=idt,count=sp['count'],offset=bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0))
            bvv=j['bufferViews'][sp['values']['bufferView']]; vals=np.frombuffer(bin_,dtype=dt,count=sp['count']*n,offset=bvv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(sp['count'],n); out[ix]=vals
        return out
    return _dense(j,bin_,a)
def _dense(j,bin_,a):
    bv=j['bufferViews'][a['bufferView']]; dt,sz=CT[a['componentType']]; n=NC[a['type']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
    if st and st!=sz*n:
        raw=np.frombuffer(bin_,dtype='u1',count=st*a['count'],offset=off).reshape(a['count'],st)[:,:sz*n].copy(); return raw.view(dt).reshape(a['count'],n)
    return np.frombuffer(bin_,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
def mesh(p,name):
    j,b=load(p)
    for m in j['meshes']:
        if m.get('name')==name or any(n.get('name')==name and j['meshes'][n['mesh']] is m for n in j['nodes'] if 'mesh' in n):
            pr=m['primitives'][0]; at=pr['attributes']; d={'P':acc(j,b,at['POSITION']).astype(float),'I':acc(j,b,pr['indices']).reshape(-1,3).astype(int),'names':m.get('extras',{}).get('targetNames',[])}
            if '_PART' in at: d['part']=np.rint(acc(j,b,at['_PART'])[:,0]).astype(int)
            d['T']=[acc(j,b,t['POSITION']).astype(float) for t in pr.get('targets',[])]; return d
