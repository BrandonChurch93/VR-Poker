import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, numpy as np
for t in sys.argv[2:]:
    a=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); b=lit.Head('%s/vince-head.%s.glb'%(sys.argv[1],t),t); A=a.draw(); B=b.draw()
    d=A[1]^B[1]; ys,xs=np.nonzero(d)
    print(t,'boxes',A[0],'->',B[0],'| shift %.2f px'%lit.outline_shift(A[1],B[1]),'| px gained',int((B[1]&~A[1]).sum()),'lost',int((A[1]&~B[1]).sum()),'| differing px by x (40 px bins):',{int(k)*40:int(v) for k,v in zip(*np.unique(xs//40,return_counts=True))},flush=True)
