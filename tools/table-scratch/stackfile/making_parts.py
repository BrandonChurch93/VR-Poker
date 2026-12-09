import json,struct,sys,hashlib,collections
import numpy as np
def load(p):
    b=open(p,'rb').read(); n=struct.unpack_from('<I',b,12)[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack_from('<I',b,o)[0]; return j,b[o+8:o+8+m]
CT={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(j,b,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); dt,sz=CT[a['componentType']]; n=NC[a['type']]
    return np.frombuffer(b,dtype='<'+dt,count=a['count']*n,offset=o).reshape(a['count'],n)
files=sys.argv[1:]; L=[load(f) for f in files]
j0=L[0][0]
print('makings',len(files),'whole-file sha256 distinct',len({hashlib.sha256(open(f,"rb").read()).hexdigest() for f in files}))
print('JSON chunk distinct',len({json.dumps(j,sort_keys=True) for j,_ in L}))
print('pictures',len(j0.get('images',[])),'that differ in any making',sum(1 for ii in range(len(j0.get('images',[]))) if len({hashlib.sha256(bytes(b[j['bufferViews'][j['images'][ii]['bufferView']].get('byteOffset',0):][:j['bufferViews'][j['images'][ii]['bufferView']]['byteLength']])).hexdigest() for j,b in L})>1))
nm=len(j0['meshes']); bad=0; tot=0
for mi in range(nm):
    for pi in range(len(j0['meshes'][mi]['primitives'])):
        p0=j0['meshes'][mi]['primitives'][pi]
        for att in list(p0['attributes'])+['indices']:
            tot+=1
            arrs=[]
            for j,b in L:
                p=j['meshes'][mi]['primitives'][pi]; arrs.append(acc(j,b,p['indices'] if att=='indices' else p['attributes'][att]))
            hs=[hashlib.sha256(a.tobytes()).hexdigest()[:8] for a in arrs]
            if len(set(hs))>1:
                bad+=1
                line=f"  {j0['meshes'][mi].get('name')} prim {pi} {att}: {len(set(hs))} forms in {len(files)} makings, by making {' '.join(str(sorted(set(hs),key=hs.index).index(h)+1) for h in hs)}; count {arrs[0].shape[0]}"
                if att!='indices':
                    d=max(float(np.abs(a-arrs[0]).max()) for a in arrs[1:]); nrow=max(int((np.abs(a-arrs[0]).max(axis=1)>0).sum()) for a in arrs[1:])
                    same_set=all(sorted(map(tuple,a.round(7).tolist()))==sorted(map(tuple,arrs[0].round(7).tolist())) for a in arrs[1:])
                    line+=f"; rows that differ at most {nrow}; largest difference {d:.3e}; the same set of rows in another order: {same_set}"
                else:
                    nrow=max(int((a!=arrs[0]).sum()) for a in arrs[1:]); line+=f"; entries that differ at most {nrow}"
                print(line)
        # triangle set check
        tris=[]
        for j,b in L:
            p=j['meshes'][mi]['primitives'][pi]; idx=acc(j,b,p['indices']).ravel(); P=acc(j,b,p['attributes']['POSITION']); U=acc(j,b,p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else np.zeros((len(P),2)); N=acc(j,b,p['attributes']['NORMAL'])
            V=np.hstack([P,N,U]).round(4)[idx].reshape(-1,3,8)
            s=collections.Counter()
            for t in V:
                r=[tuple(x) for x in t.tolist()]; k=min(range(3),key=lambda q:r[q]); s[tuple(r[k:]+r[:k])]+=1
            tris.append(s)
        if any(t!=tris[0] for t in tris[1:]):
            print(f"  {j0['meshes'][mi].get('name')} prim {pi}: the drawn triangles (place, normal, picture corner of each corner) are NOT the same set in every making; triangles in making 1 not in another, at most {max(sum((tris[0]-t).values()) for t in tris[1:])} of {sum(tris[0].values())}")
        elif len({hashlib.sha256(acc(j,b,j['meshes'][mi]['primitives'][pi]['indices']).tobytes()).hexdigest() for j,b in L})>1:
            print(f"  {j0['meshes'][mi].get('name')} prim {pi}: the drawn triangles (place, normal, picture corner of each corner) are the SAME set in every making: {sum(tris[0].values())} triangles; only the order of the rows differs")
print('meshes',nm,'accessor views read',tot,'that differ in any making',bad)
