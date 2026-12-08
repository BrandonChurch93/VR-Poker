import numpy as np
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']*1000; P=d['part']; sk=P=='skin'
ry=-56.34
print('mm behind the root (frontmost skin) at x (cols) and z (rows)')
xs=[26,30,34,37,40,44,48,54,60,70]
print('      '+' '.join(f'{x:6d}' for x in xs))
for z in (-30,-38,-46,-54,-62,-70,-78):
    row=[]
    for x in xs:
        m=sk&(np.abs(V[:,0]-x)<1.6)&(np.abs(V[:,2]-z)<1.6)&(V[:,1]<0)
        row.append(f'{(V[m,1].min()-ry):6.1f}' if m.any() else '   nan')
    print(f'{z:5d} '+' '.join(row))
