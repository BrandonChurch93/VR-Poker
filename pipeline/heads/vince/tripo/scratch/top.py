import numpy as np, json, sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
d=np.load('out/work/vince_head/head.npz', allow_pickle=True); V=d['verts']; part=d['part']
g=json.load(open('out/work/vince_head/geometry.json')); c=np.array(g['eyes']['L']['c']); r=g['eyes']['L']['r']
print(np.unique(part, return_counts=True))
fig,ax=plt.subplots(1,3,figsize=(24,9))
for a,(z0,z1) in zip(ax,((-9,-5),(-2,2),(5,9))):
    m=(V[:,2]-c[2]>z0/1e3)&(V[:,2]-c[2]<z1/1e3)&(V[:,0]>-0.01)
    a.scatter(V[m,0]*1e3,-V[m,1]*1e3,s=5,c=np.where(part[m]=='skin','tab:blue',np.where(part[m]=='hair','k','tab:orange')))
    zz=(z0+z1)/2e3; rr=np.sqrt(r*r-zz*zz); t=np.linspace(0,2*np.pi,200)
    a.plot((c[0]+rr*np.cos(t))*1e3,(-c[1]+rr*np.sin(t))*1e3,'r'); a.set_aspect('equal'); a.set_xlim(-10,130); a.set_ylim(-60,70); a.grid(); a.set_title(f'z {z0}..{z1} mm, from above, front is up, x his left')
plt.tight_layout(); plt.savefig('/tmp/vh/top.png',dpi=50)
