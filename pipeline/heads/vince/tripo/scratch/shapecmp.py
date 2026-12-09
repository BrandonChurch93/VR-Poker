import numpy as np,json,struct,sys
def read(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[20+n+8:]
    T={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5120:'i1',5122:'<i2'}; K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def view(bv,off,t,k,cnt):
        v=g['bufferViews'][bv]; return np.frombuffer(bin_,dtype=t,count=cnt*k,offset=v.get('byteOffset',0)+off).reshape(cnt,k)
    def acc(i):
        a=g['accessors'][i]; t=T[a['componentType']]; k=K[a['type']]
        out=view(a['bufferView'],a.get('byteOffset',0),t,k,a['count']).astype(float).copy() if 'bufferView' in a else np.zeros((a['count'],k))
        if 'sparse' in a:
            s=a['sparse']; ii=view(s['indices']['bufferView'],s['indices'].get('byteOffset',0),T[s['indices']['componentType']],1,s['count']).ravel().astype(int); vv=view(s['values']['bufferView'],s['values'].get('byteOffset',0),t,k,s['count']); out[ii]=vv
        return out
    return g,acc
before,after=sys.argv[1:3]
for t in ('film','rough'):
    A=read('%s/vince-head.%s.glb'%(before,t)); B=read('%s/vince-head.%s.glb'%(after,t))
    def head(X):
        g,acc=X; nd=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][nd['mesh']]; pr=m['primitives'][0]; return g,acc,m,pr,nd
    ga,aa,ma,pa,na=head(A); gb,ab,mb,pb,nb=head(B); names=ma['extras']['targetNames']; PART=aa(pa['attributes']['_PART']).ravel().astype(int)
    hid=set(na['extras']['skinBehindTheLips'])
    for i,nm in enumerate(names):
        da=aa(pa['targets'][i]['POSITION']); db=ab(pb['targets'][i]['POSITION'])
        dn=np.abs(aa(pa['targets'][i]['NORMAL'])-ab(pb['targets'][i]['NORMAL'])).max(1) if 'NORMAL' in pa['targets'][i] else np.zeros(len(da))
        mv=np.linalg.norm(da-db,axis=1); w=np.where(mv>0)[0]; wn=np.where(dn>0)[0]
        if len(w) or len(wn):
            print(t,nm,': points whose move differs',len(w),'by part',{int(k):int(v) for k,v in zip(*np.unique(PART[w],return_counts=True))},', of them in the hidden skin the file names',sum(int(j) in hid for j in w),', not in it',sum(int(j) not in hid for j in w),', most %.2f mm'%(mv.max()*1e3),'; points whose shape normal differs',len(wn),'by part',{int(k):int(v) for k,v in zip(*np.unique(PART[wn],return_counts=True))},', not in the hidden skin',sum(int(j) not in hid for j in wn), ', has shape normals', 'NORMAL' in pa['targets'][i])
