# SCRATCH glbcmp.py <a.glb> <b.glb>: per mesh primitive, the points' places and every shape's steps compared, point by point where the counts allow.
import sys, json, struct, numpy as np
def load(p):
    d=open(p,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); o=20+n; m=struct.unpack('<I',d[o:o+4])[0]; return j, d[o+8:o+8+m]
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,b,i):
    a=j['accessors'][i]; n=NC[a['type']]
    if 'bufferView' not in a: arr=np.zeros((a['count'],n),np.float32)
    else:
        v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride'); dt=np.dtype(CT[a['componentType']])
        if st and st!=dt.itemsize*n: arr=np.stack([np.frombuffer(b,dt,n,o+k*st) for k in range(a['count'])])
        else: arr=np.frombuffer(b,dt,a['count']*n,o).reshape(a['count'],n)
    arr=arr.astype(np.float64)
    if 'sparse' in a:
        s=a['sparse']; iv=j['bufferViews'][s['indices']['bufferView']]; idx=np.frombuffer(b,np.dtype(CT[s['indices']['componentType']]),s['count'],iv.get('byteOffset',0)+s['indices'].get('byteOffset',0))
        vv=j['bufferViews'][s['values']['bufferView']]; val=np.frombuffer(b,np.dtype(CT[a['componentType']]),s['count']*n,vv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(s['count'],n); arr=arr.copy(); arr[idx]=val
    return arr
ja,ba=load(sys.argv[1]); jb,bb=load(sys.argv[2])
for mi,(ma,mb) in enumerate(zip(ja['meshes'],jb['meshes'])):
    names=ma.get('extras',{}).get('targetNames',[])
    for pi,(pa,pb) in enumerate(zip(ma['primitives'],mb['primitives'])):
        A=acc(ja,ba,pa['attributes']['POSITION']); B=acc(jb,bb,pb['attributes']['POSITION']); n=min(len(A),len(B))
        d=np.abs(A[:n]-B[:n]).max(axis=1); w=np.nonzero(d>1e-7)[0]
        print(f"mesh {mi} {ma.get('name')} prim {pi}: points {len(A)} | {len(B)}; places that differ {len(w)}" + (f", first at point {w[0]}, last {w[-1]}, greatest {d.max()*1000:.3f} mm" if len(w) else ""))
        ta=pa.get('targets',[]); tb=pb.get('targets',[]); out=[]
        for k,(x,y) in enumerate(zip(ta,tb)):
            X=acc(ja,ba,x['POSITION']); Y=acc(jb,bb,y['POSITION']); dd=np.abs(X[:n]-Y[:n]).max(axis=1); ww=np.nonzero(dd>1e-7)[0]
            if len(ww): out.append((names[k] if k<len(names) else k, len(ww), int(ww[0]), int(ww[-1]), round(float(dd.max())*1000,3)))
        print(f"   shapes {len(ta)} | {len(tb)}; shapes whose steps differ {len(out)}: " + "; ".join(f"{a} {b} points from {c} to {e}, greatest {g} mm" for a,b,c,e,g in out[:60]))
