import sys; sys.path.insert(0,'.')
import numpy as np, glob, os
t='film'
loc=np.load(f'hd/{t}.loc.npy'); idx=np.fromfile(f'hd/{t}.head.idx.u32',np.uint32).reshape(-1,3)
poses=[os.path.basename(p)[len(t)+6:-4] for p in sorted(glob.glob(f'hd/{t}.head.*.f32')) if 'idx' not in p]
sel=(loc[idx,1].min(1)<-0.105)
tri=idx[sel]
# barycentric samples
bc=[]
n=4
for i in range(n+1):
    for j in range(n+1-i): bc.append((i/n,j/n,1-i/n-j/n))
bc=np.array(bc)
ZC=float(os.environ.get('ZC','0.045'))
ys=np.arange(0.91,1.125,0.01); phis=np.arange(0,181,15)
H=np.zeros((len(ys),len(phis)-1)); Hrest=np.zeros_like(H)
for p in poses:
    P=np.fromfile(f'hd/{t}.head.{p}.f32',np.float32).reshape(-1,3)
    pts=(P[tri][:,None,:,:]*bc[None,:,:,None]).sum(2).reshape(-1,3)
    x=np.abs(pts[:,0]); z=pts[:,2]-ZC; r=np.hypot(x,z); ph=np.degrees(np.arctan2(x,z))
    yi=np.floor((pts[:,1]-ys[0])/0.01).astype(int); pi=np.minimum((ph//15).astype(int),len(phis)-2)
    ok=(yi>=0)&(yi<len(ys))
    np.maximum.at(H,(yi[ok],pi[ok]),r[ok])
    if p=='rest': np.maximum.at(Hrest,(yi[ok],pi[ok]),r[ok])
np.save('hd/hull.npy',H)
print('poses',poses); print('phi bins from 0(front) to 180(back), 15 deg; r max mm over poses (rest in brackets)')
for i in range(len(ys)-1,-1,-1):
    print(f'y {ys[i]:.2f}-{ys[i]+0.01:.2f} '+' '.join(f'{H[i,j]*1000:4.0f}({Hrest[i,j]*1000:3.0f})' for j in range(H.shape[1])))
