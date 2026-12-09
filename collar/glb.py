import json,struct,numpy as np,collections
CT={5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); return j,b[20+n+8:]
def acc(j,bin_,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; t,sz=CT[a['componentType']]; nc=NC[a['type']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); stride=bv.get('byteStride',sz*nc); dt=np.dtype('<'+t)
    if stride==sz*nc: arr=np.frombuffer(bin_,dt,a['count']*nc,off).reshape(a['count'],nc)
    else:
        arr=np.zeros((a['count'],nc),dt)
        for k in range(a['count']): arr[k]=np.frombuffer(bin_,dt,nc,off+k*stride)
    arr=arr.astype(np.float64)
    if a.get('normalized'): arr/={5121:255.0,5123:65535.0,5120:127.0,5122:32767.0}[a['componentType']]
    return arr
def mesh(j,bin_,name):
    for m in j['meshes']:
        if m.get('name')==name:
            p=m['primitives'][0]; at=p['attributes']
            P=acc(j,bin_,at['POSITION']); I=acc(j,bin_,p['indices']).astype(int).reshape(-1,3)
            J=acc(j,bin_,at['JOINTS_0']).astype(int) if 'JOINTS_0' in at else None; W=acc(j,bin_,at['WEIGHTS_0']) if 'WEIGHTS_0' in at else None
            return P,I,J,W,at
def weld(P,I,tol=1e-5):
    key=np.round(P/tol).astype(np.int64); u,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
    return inv, inv[I]
def boundary(Iw):
    c=collections.Counter()
    for t in Iw:
        for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): c[(min(a,b),max(a,b))]+=1
    return [e for e,n in c.items() if n==1]
def loops(edges):
    adj=collections.defaultdict(list)
    for a,b in edges: adj[a].append(b); adj[b].append(a)
    seen=set(); out=[]
    for s in adj:
        if s in seen: continue
        comp=[]; st=[s]; seen.add(s)
        while st:
            v=st.pop(); comp.append(v)
            for w in adj[v]:
                if w not in seen: seen.add(w); st.append(w)
        out.append(comp)
    return out
