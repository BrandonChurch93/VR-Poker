"""scratch: the opening = px of the paint still that are not the skin before the line, in a box; its lit px by flat colour; and the grey px lit within N px under the opening's lower edge."""
import sys, numpy as np
from PIL import Image
exec(open('/tmp/vh/cl/surf3_cls.py').read())
G='skin before the line (grey)'
for a in sys.argv[4:]:
    nm,bx,side=a.split(':'); x0,y0,x1,y1=map(int,bx.split(',')); s=(slice(y0,y1),slice(x0,x1)); c=cls[s]; lu=lum[s]; op=(c!=G)&(c!='other'); lit=lu>over
    print('%s  box x %d to %d, y %d to %d; the opening (px not painted as skin before the line) %d px, of them over Lum %.0f: %d'%(nm,x0,x1,y0,y1,op.sum(),over,(op&lit).sum()))
    for k in sorted(set(c[op&lit].ravel()),key=lambda k:-((c==k)&op&lit).sum()):
        m=lit&(c==k); print('     %5d px  %-46s Lum middle %.0f, lit colour middle %s'%(m.sum(),k,np.median(lu[m]),np.median(L[s][m],axis=0).astype(int)))
    # grey px next to the opening
    for N in (4,8,12):
        near=np.zeros(op.shape,bool)
        for d in range(1,N+1):
            if side=='under': near[d:,:]|=op[:-d,:]
            elif side=='right': near[:,d:]|=op[:,:-d]
            elif side=='left': near[:,:-d]|=op[:,d:]
        m=near&(c==G)&lit; print('     grey px over Lum %.0f within %d px %s the opening: %d (Lum middle %s)'%(over,N,side,m.sum(),'%.0f'%np.median(lu[m]) if m.any() else '-'))
