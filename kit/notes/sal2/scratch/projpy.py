import numpy as np, json
def cam(pos=(0,1.25,0.90),target=(0.03,1.16,-0.58),fov=30,W=768,H=768):
    p=np.array(pos,float); f=np.array(target,float)-p; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    k=(H/2)/np.tan(np.radians(fov/2))
    def P(w):
        d=np.asarray(w,float)-p; z=d@f; return np.c_[W/2+k*(d@r)/z, H/2-k*(d@u)/z, z]
    return P
if __name__=='__main__':
    D=np.array(json.load(open('d/rough.wings.json'))); P=cam(); q=P(D[:,5:8])
    R=D[:,0]<0
    print('px box of his right wing:',q[R,0].min().round(0),q[R,0].max().round(0),q[R,1].min().round(0),q[R,1].max().round(0),'depth',q[R,2].min().round(3),q[R,2].max().round(3))
    i=np.argmax(np.where(R,-(q[:,0]-350.5)-(q[:,1]-562),-1e9)); print('corner on screen',q[i].round(1),'bind',D[i,:3])
    i=np.argmax(np.where(R,q[:,1],-1e9)); print('lowest on screen',q[i].round(1),'bind',D[i,:3])
    A=np.c_[D[:,:3],np.ones(len(D))]
    for k,nm in ((0,'px x'),(1,'px y')):
        c=np.linalg.lstsq(A,q[:,k],rcond=None)[0]; print(nm,'=',c.round(1),'rms',np.sqrt(((A@c-q[:,k])**2).mean()).round(2))
    for y0 in np.arange(0.93,1.08,0.015):
        m=R&(D[:,1]>=y0)&(D[:,1]<y0+0.015)
        if m.any(): print(f'y {y0:.3f}: n {m.sum():3d} x {D[m,0].min():.3f}..{D[m,0].max():.3f} z {D[m,2].min():.3f}..{D[m,2].max():.3f} px x {q[m,0].min():.0f}..{q[m,0].max():.0f} y {q[m,1].min():.0f}..{q[m,1].max():.0f}')
