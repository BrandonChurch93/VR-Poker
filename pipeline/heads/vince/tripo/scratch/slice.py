import numpy as np, sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
d=np.load('/tmp/vh/probe.npz'); V=d['V']; sk=V[d['sk_i']]; c=d['cL']; r=0.032
fig,ax=plt.subplots(2,3,figsize=(21,13))
for a,(z0,z1) in zip(ax[0],((-8,-4),(-4,0),(0,4))):
    zz=(z0+z1)/2e3
    m=(sk[:,2]-c[2]>z0/1e3)&(sk[:,2]-c[2]<z1/1e3)&(abs(sk[:,0]-c[0])<0.05)&(sk[:,1]<c[1]+0.03)
    a.scatter((sk[m,0]-c[0])*1e3,-(sk[m,1]-c[1])*1e3,s=6)
    t=np.linspace(0,2*np.pi,200); rr=np.sqrt(r*r-zz*zz)
    a.plot(rr*np.cos(t)*1e3,rr*np.sin(t)*1e3,'r'); a.set_aspect('equal'); a.set_title(f'z {z0}..{z1} mm from ball middle, from above, front is up'); a.set_xlim(-40,50); a.set_ylim(-20,45); a.grid()
# front view of skin points near the eye in front half
for a,(x0,x1) in zip(ax[1],((-40,45),(10,45),(-30,-5))):
    m=(abs(sk[:,0]-c[0])<0.05)&(abs(sk[:,2]-c[2])<0.03)&(sk[:,1]<c[1]-0.002)
    a.scatter((sk[m,0]-c[0])*1e3,(sk[m,2]-c[2])*1e3,s=5,c=-(sk[m,1]-c[1])*1e3,cmap='viridis'); a.set_aspect('equal'); a.set_xlim(x0,x1); a.set_ylim(-25,22); a.grid()
plt.tight_layout(); plt.savefig(sys.argv[1] if len(sys.argv)>1 else '/tmp/vh/slice.png',dpi=55)
