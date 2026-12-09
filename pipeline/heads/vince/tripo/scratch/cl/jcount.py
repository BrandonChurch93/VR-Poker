# scratch: how many points jawOpen moves by more than 1 mm, by part; and how many of the trial's changed points are among them
import sys, numpy as np
sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('/tmp/vh/cl/bypart.py').read().split("a,b=sys.argv[1:3]")[0])
PN={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining',6:'hair',7:'brow'}
for t in ('film','rough'):
    A=load('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t); B=load('/tmp/vh/fl/sh/p/vince-head.%s.glb'%t); part=A[0]['_PART'].ravel().round().astype(int)
    for nm,X in (('c',A),('p',B)):
        d=np.linalg.norm(X[1]['jawOpen'],axis=1); m=d>1e-3
        print(t,nm,'points jawOpen moves by more than 1 mm:',int(m.sum()),'of',len(part),{PN[p]:int((m&(part==p)).sum()) for p in range(8)})
    ch=(A[1]['jawOpen']!=B[1]['jawOpen']).any(1); dB=np.linalg.norm(B[1]['jawOpen'],axis=1); dA=np.linalg.norm(A[1]['jawOpen'],axis=1)
    print(t,'the trial changes',int(ch.sum()),'; of them jawOpen moves by more than 1 mm on c:',int((ch&(dA>1e-3)).sum()),'on p:',int((ch&(dB>1e-3)).sum()))
