import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, numpy as np
t=sys.argv[2]; a=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); b=lit.Head('%s/vince-head.%s.glb'%(sys.argv[1],t),t); A=a.draw()[1]; B=b.draw()[1]; g=B&~A
xs=np.nonzero(g.any(0))[0]; print(A.shape,'columns with gain',len(xs)); print(' '.join('%d:%d(y%d-%d)'%(x,g[:,x].sum(),np.nonzero(g[:,x])[0].min(),np.nonzero(g[:,x])[0].max()) for x in xs[::6]))
