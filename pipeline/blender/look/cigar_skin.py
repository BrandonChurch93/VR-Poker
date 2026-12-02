# pipeline/blender/look/cigar_skin.py <head.glb> ... : the cigar against the skin, read from outside the ride (needs numpy and scipy; 5 s a file).
# For each pose (clench at 1), every point of the cigar's own mesh, moved by the file's rideM, against the skin
# (_PART 0) of the head: the nearest place on the skin's triangles, signed by that triangle's outward normal.
# under the skin: decided by a ray to the front (odd count of skin crossings), not by the nearest triangle's normal.
# least = the smallest distance of a cigar point that is outside the skin; through = how deep the deepest cigar point lies under the skin (negative).
import json,struct,sys,numpy as np
from scipy.spatial import cKDTree
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+m]
CT={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5120:('i1',1),5122:('i2',2)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(j,bn,i):
    a=j['accessors'][i]; dt,sz=CT[a['componentType']]; nc=NC[a['type']]
    if 'bufferView' in a:
        bv=j['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',sz*nc)
        if st==sz*nc: arr=np.frombuffer(bn,dtype='<'+dt,count=a['count']*nc,offset=off).reshape(a['count'],nc).astype(np.float64 if dt=='f4' else np.int64)
        else: arr=np.stack([np.frombuffer(bn,dtype='<'+dt,count=nc,offset=off+k*st) for k in range(a['count'])]).astype(np.float64 if dt=='f4' else np.int64)
    else: arr=np.zeros((a['count'],nc))
    if 'sparse' in a:
        s=a['sparse']; bi=j['bufferViews'][s['indices']['bufferView']]; idt=CT[s['indices']['componentType']][0]
        idx=np.frombuffer(bn,dtype='<'+idt,count=s['count'],offset=bi.get('byteOffset',0)+s['indices'].get('byteOffset',0))
        bvv=j['bufferViews'][s['values']['bufferView']]; val=np.frombuffer(bn,dtype='<'+dt,count=s['count']*nc,offset=bvv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,nc)
        arr=arr.copy(); arr[idx]=val
    return arr
def local(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4); 
    if 'rotation' in n:
        x,y,z,w=n['rotation']; M[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
    if 'scale' in n: M[:3,:3]=M[:3,:3]*np.array(n['scale'])
    if 'translation' in n: M[:3,3]=n['translation']
    return M
def world(j,i):
    par={c:k for k,n in enumerate(j['nodes']) for c in n.get('children',[])}; M=local(j['nodes'][i])
    while i in par: i=par[i]; M=local(j['nodes'][i])@M
    return M
def tf(M,P): return P@M[:3,:3].T+M[:3,3]
def closest(P,A,B,C):
    ab=B-A; ac=C-A; ap=P-A; d1=(ab*ap).sum(1); d2=(ac*ap).sum(1); bp=P-B; d3=(ab*bp).sum(1); d4=(ac*bp).sum(1); cp=P-C; d5=(ab*cp).sum(1); d6=(ac*cp).sum(1)
    vc=d1*d4-d3*d2; vb=d5*d2-d1*d6; va=d3*d6-d5*d4; den=va+vb+vc; den=np.where(np.abs(den)<1e-30,1e-30,den); v=vb/den; w=vc/den
    Q=A+ab*v[:,None]+ac*w[:,None]
    def put(mask,val): 
        Q[mask]=val[mask]
    e=lambda x: np.where(np.abs(x)<1e-30,1e-30,x)
    put((va<=0)&((d4-d3)>=0)&((d5-d6)>=0), B+(C-B)*((d4-d3)/e((d4-d3)+(d5-d6)))[:,None])
    put((vb<=0)&(d2>=0)&(d6<=0), A+ac*(d2/e(d2-d6))[:,None])
    put((vc<=0)&(d1>=0)&(d3<=0), A+ab*(d1/e(d1-d3))[:,None])
    put((d6>=0)&(d5<=d6), C); put((d3>=0)&(d4<=d3), B); put((d1<=0)&(d2<=0), A)
    return Q
K=150
POSES=[('jawOpen 0',{}),('jawOpen 0.25',{'jawOpen':.25}),('jawOpen 0.5',{'jawOpen':.5}),('jawOpen 0.75',{'jawOpen':.75}),('jawOpen 1',{'jawOpen':1}),('viseme_aa 1',{'viseme_aa':1}),('viseme_O 1',{'viseme_O':1}),('viseme_U 1',{'viseme_U':1})]
for path in sys.argv[1:]:
    j,bn=load(path); names={n.get('name'):i for i,n in enumerate(j['nodes'])}
    hn=j['nodes'][names['head']]; cn=j['nodes'][names['cigar']]; hm=j['meshes'][hn['mesh']]; tn=hm['extras']['targetNames']
    Vs=[];Ts=[];Ps=[];Ds=[];base=0
    for pr in hm['primitives']:
        v=acc(j,bn,pr['attributes']['POSITION']); Vs.append(v); Ts.append(acc(j,bn,pr['indices']).reshape(-1,3)+base); Ps.append(acc(j,bn,pr['attributes']['_PART'])[:,0]); Ds.append([acc(j,bn,t['POSITION']) for t in pr['targets']]); base+=len(v)
    V=np.vstack(Vs); T=np.vstack(Ts); part=np.concatenate(Ps); D=[np.vstack([d[k] for d in Ds]) for k in range(len(tn))]
    Mh=world(j,names['head']); Mc=world(j,names['cigar'])
    cm=j['meshes'][cn['mesh']]; Cg=np.vstack([acc(j,bn,pr['attributes']['POSITION']) for pr in cm['primitives']]); Cg=tf(Mc,Cg); ride=cn['extras']['rideM']
    T=T[(part[T]==0).all(1)]
    print(path); print('  head node', np.round(Mh[:3,3],4).tolist(), 'rot is identity', bool(np.allclose(Mh[:3,:3],np.eye(3))), '| cigar node', np.round(Mc[:3,3],4).tolist(), 'rot is identity', bool(np.allclose(Mc[:3,:3],np.eye(3))), '| cigar points', len(Cg), '| skin triangles', len(T))
    for label,w in POSES:
        w=dict(w); w['sal_cigarClench']=1.0
        miss=[k for k in w if k not in tn]
        if miss: print('  %-13s NOT READ: the file has no shape %s'%(label,miss)); continue
        X=V.copy(); mv=np.zeros(3)
        for k,x in w.items(): X=X+x*D[tn.index(k)]; mv=mv+x*np.array(ride.get(k,[0,0,0]))
        X=tf(Mh,X); Cp=Cg+Mc[:3,:3]@mv if False else Cg+mv
        A,B,C=X[T[:,0]],X[T[:,1]],X[T[:,2]]; cen=(A+B+C)/3; tree=cKDTree(cen); _,nb=tree.query(Cp,k=K)
        pi=np.repeat(np.arange(len(Cp)),K); ti=nb.reshape(-1); Q=closest(Cp[pi],A[ti],B[ti],C[ti]); dd=np.linalg.norm(Cp[pi]-Q,axis=1).reshape(-1,K); kk=dd.argmin(1); d=dd[np.arange(len(Cp)),kk]; tb=nb[np.arange(len(Cp)),kk]; q=Q.reshape(-1,K,3)[np.arange(len(Cp)),kk]
        # under the skin or not: a ray from the cigar's point straight to the front (+Z); an odd count of skin triangles crossed = the point is in the flesh
        cnt=np.zeros(len(Cp),int)
        for i,pt in enumerate(Cp):
            def cr(a,b): return (b[:,0]-a[:,0])*(pt[1]-a[:,1])-(b[:,1]-a[:,1])*(pt[0]-a[:,0])
            c1,c2,c3=cr(A,B),cr(B,C),cr(C,A); k=np.where(((c1>0)&(c2>0)&(c3>0))|((c1<0)&(c2<0)&(c3<0)))[0]
            if len(k)==0: continue
            nn=np.cross(B[k]-A[k],C[k]-A[k]); zz=A[k][:,2]+(((A[k][:,0]-pt[0])*nn[:,0]+(A[k][:,1]-pt[1])*nn[:,1])/np.where(np.abs(nn[:,2])<1e-18,1e-18,nn[:,2]))
            cnt[i]=(zz>pt[2]).sum()
        sd=np.where(cnt%2==1,-d,d)
        out=sd>0; ins=sd<0
        print('  %-13s cigar points under the skin %4d of %d, deepest %6.2f mm | of the points outside: least %5.2f mm, within 1 mm %4d, within 3 mm %4d | ride (%.1f, %.1f, %.1f) mm'%(label,ins.sum(),len(Cp),(sd.min()*1000 if ins.any() else 0.0),d[out].min()*1000,(d[out]<0.001).sum(),(d[out]<0.003).sum(),*(mv*1000)))
