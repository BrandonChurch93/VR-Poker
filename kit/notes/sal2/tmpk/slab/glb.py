import json, struct, numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Glb:
    def __init__(s,path):
        b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]
        s.j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; s.bin=b[o+8:o+8+m]
    def acc(s,i):
        a=s.j['accessors'][i]; dt=np.dtype(CT[a['componentType']]); nc=NC[a['type']]
        if 'bufferView' not in a:
            arr=np.zeros((a['count'],nc),dt)
            sp=a.get('sparse')
            if sp:
                iv=s.j['bufferViews'][sp['indices']['bufferView']]; ii=np.frombuffer(s.bin,CT[sp['indices']['componentType']],count=sp['count'],offset=iv.get('byteOffset',0)+sp['indices'].get('byteOffset',0))
                vv=s.j['bufferViews'][sp['values']['bufferView']]; va=np.frombuffer(s.bin,dt,count=sp['count']*nc,offset=vv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,nc)
                arr[ii]=va
            return arr
        v=s.j['bufferViews'][a['bufferView']]
        off=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0)
        if st and st!=dt.itemsize*nc:
            raw=np.frombuffer(s.bin,np.uint8,count=st*(a['count']-1)+dt.itemsize*nc,offset=off)
            idx=(np.arange(a['count'])[:,None]*st+np.arange(dt.itemsize*nc)[None,:]).ravel()
            arr=np.frombuffer(raw[idx].tobytes(),dt).reshape(a['count'],nc)
        else: arr=np.frombuffer(s.bin,dt,count=a['count']*nc,offset=off).reshape(a['count'],nc)
        return arr
    def mesh(s,name):
        for nd in s.j['nodes']:
            if nd.get('name')==name and 'mesh' in nd:
                m=s.j['meshes'][nd['mesh']]; p=m['primitives'][0]
                out={k:s.acc(v) for k,v in p['attributes'].items()}
                out['idx']=s.acc(p['indices']).ravel().reshape(-1,3) if 'indices' in p else np.arange(len(out['POSITION'])).reshape(-1,3)
                out['targets']=[{k:s.acc(v) for k,v in t.items()} for t in p.get('targets',[])]
                out['targetNames']=m.get('extras',{}).get('targetNames')
                out['node']=nd; return out
        return None
def islands(pos,idx,weld=1e-5):
    # weld by position
    key=np.round(pos/weld).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel()
    parent=np.arange(inv.max()+1)
    def find(a):
        while parent[a]!=a: parent[a]=parent[parent[a]]; a=parent[a]
        return a
    for t in inv[idx]:
        a,b,c=find(t[0]),find(t[1]),find(t[2]); parent[b]=a; parent[c]=a
    root=np.array([find(a) for a in inv[idx[:,0]]]); _,lab=np.unique(root,return_inverse=True)
    return lab
