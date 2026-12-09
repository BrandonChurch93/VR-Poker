import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit
for t in ('film','rough'):
    a=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); b=lit.Head('%s/vince-head.%s.glb'%(sys.argv[1],t),t); A=a.draw(); B=b.draw()
    print(t,'stand-in boxes before',A[0],'after',B[0],'| outline shift, the skin before the line: %.2f px'%lit.outline_shift(A[1],B[1]),'| px of skin before/after',int(A[1].sum()),int(B[1].sum()),flush=True)
