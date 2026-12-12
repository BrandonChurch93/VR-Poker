import sys, json, numpy as np
C=np.array([0,0,-0.025])
def table(tier):
    J=np.fromfile(f'jw/{tier}.jaw.f32',np.float32).reshape(-1,3)
    # densify: add triangle centroids and edge midpoints
    T=J.reshape(-1,3,3); pts=np.concatenate([J,T.mean(1),(T[:,0]+T[:,1])/2,(T[:,1]+T[:,2])/2,(T[:,0]+T[:,2])/2])
    x=pts[:,0]; z=pts[:,2]-C[2]; th=np.degrees(np.arctan2(x,z)); rho=np.hypot(x,z)
    return th,rho,pts[:,1]
if __name__=='__main__':
    for tier in ['film','rough']:
        th,rho,y=table(tier)
        print(tier,'jaw sweep: min y (mm over 1000) by theta (rows) and rho (cols, mm)')
        rs=np.arange(0.12,0.31,0.01); print('  th   '+' '.join(f'{int(r*1000):4d}' for r in rs))
        for t in range(-10,95,5):
            m=(th>=t)&(th<t+5); row=[]
            for r in rs:
                k=m&(rho>=r)&(rho<r+0.01); row.append('   .' if not k.any() else f'{int(round((y[k].min()-1)*1000)):4d}')
            print(f'  {t:3d}  '+' '.join(row))
        print(' max rho of jaw by theta:',' '.join(f'{t}:{rho[(th>=t)&(th<t+5)].max()*1000:.0f}' for t in range(0,95,5) if ((th>=t)&(th<t+5)).any()))
