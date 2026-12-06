import json,struct,numpy as np
def glb(path):
    f=open(path,'rb').read(); n=struct.unpack('<I',f[12:16])[0]; j=json.loads(f[20:20+n]); b=f[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; per={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
        dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        if 'bufferView' not in a: return np.zeros((a['count'],per),dt)
        bv=j['bufferViews'][a['bufferView']]
        return np.frombuffer(b,dt,a['count']*per,bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,per)
    return j,acc
def mine(path):
    """my head in the head's own frame, Blender axes: x his left, y back, z up from the eye line (metres). Returns points, triangles, part, node name per point."""
    j,acc=glb(path); P=[];T=[];part=[];node=[]; off=0
    for nd in j['nodes']:
        if 'mesh' not in nd or nd['name']=='toothpick': continue
        t=np.array(nd.get('translation',[0,0,0])) if nd['name']!='head' else np.zeros(3)
        for p in j['meshes'][nd['mesh']]['primitives']:
            v=acc(p['attributes']['POSITION']).astype(float)+t; i=acc(p['indices']).reshape(-1,3).astype(int)
            pt=acc(p['attributes']['_PART']).ravel().astype(int) if '_PART' in p['attributes'] else np.full(len(v),-1)
            P.append(np.c_[v[:,0],-v[:,2],v[:,1]]); T.append(i+off); part.append(pt); node+= [nd['name']]*len(v); off+=len(v)
    return np.vstack(P),np.vstack(T),np.concatenate(part),np.array(node)
def gen(path):
    j,acc=glb(path); p=j['meshes'][0]['primitives'][0]
    v=acc(p['attributes']['POSITION']).astype(float); i=acc(p['indices']).reshape(-1,3).astype(int)
    return np.c_[v[:,0],-v[:,2],v[:,1]], i          # to x, y back, z up, if the file is x right-of-picture, y up, z front
