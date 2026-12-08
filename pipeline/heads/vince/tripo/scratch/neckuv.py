import numpy as np, sys
z=np.load('/tmp/vh/roughpts.npz'); H=z['H']; part=z['part']; tri=z['tri']; U0=z['U']
S=dict(centreM=[0.0,0.09,0.0],linearToDeg=130.0,linearShare=0.44,rim=0.47)
def uv(V,cone=None):
    V=V.copy()
    if cone:
        z0,z1,k1,ax,p=cone
        s=np.clip((z0-V[:,2])/(z0-z1),0,1); k=1-(1-k1)*s**p
        V[:,0]=V[:,0]*k; V[:,1]=ax+(V[:,1]-ax)*k
    d=V-np.array(S['centreM']); r=np.maximum(np.linalg.norm(d,axis=1),1e-9)
    th=np.degrees(np.arccos(np.clip(-d[:,1]/r,-1,1))); ph=np.arctan2(d[:,2],d[:,0])
    rad=np.where(th<=S['linearToDeg'],S['linearShare']*th/S['linearToDeg'],S['linearShare']+(S['rim']-S['linearShare'])*(th-S['linearToDeg'])/(180-S['linearToDeg']))
    return np.c_[0.5+rad*np.cos(ph),0.5-rad*np.sin(ph)]*1024
def dens(U):
    sk=part==0; t=tri[np.all(sk[tri],axis=1)]
    A=H[t[:,1]]-H[t[:,0]]; B=H[t[:,2]]-H[t[:,0]]; a=U[t[:,1]]-U[t[:,0]]; b=U[t[:,2]]-U[t[:,0]]
    e1=A/np.linalg.norm(A,axis=1)[:,None]; n=np.cross(A,B); n/=np.linalg.norm(n,axis=1)[:,None]; e2=np.cross(n,e1)
    M3=np.stack([np.c_[(A*e1).sum(1),(A*e2).sum(1)],np.c_[(B*e1).sum(1),(B*e2).sum(1)]],axis=1)*1000
    J=np.linalg.solve(M3,np.stack([a,b],axis=1)); sv=np.linalg.svd(J,compute_uv=False)
    flip=np.sign(np.linalg.det(np.stack([a,b],axis=1)))
    return t,sv,flip
if __name__=='__main__':
    t,sv0,f0=dens(uv(H)); c=H[t].mean(1)
    print('check against file uv: max px diff',np.abs(uv(H)[part==0]-U0[part==0]).max().round(3))
    d=c-np.array(S['centreM']); rho=np.degrees(np.arccos(-d[:,2]/np.linalg.norm(d,axis=1)))
    sets={'neck z<-0.16 rho<26':(c[:,2]<-0.16)&(rho<26),'neck seen z -0.215..-0.16':(c[:,2]<-0.16)&(c[:,2]>-0.215)&(rho<26),'under jaw z<-0.13 rho 26..45':(c[:,2]<-0.13)&(rho>=26)&(rho<45),'face front':(c[:,1]<0.0)&(c[:,2]>-0.13)&(c[:,2]<0.05)}
    def rep(nm,sv,f):
        print(nm,'flipped triangles',int((f!=np.median(f)).sum()))
        for k,m in sets.items(): print('   %-28s n %4d small med %.2f p10 %.2f min %.3f | large med %.2f'%(k,m.sum(),np.median(sv[m,1]),np.percentile(sv[m,1],10),sv[m,1].min(),np.median(sv[m,0])))
    rep('now',sv0,f0)
    for cone in ((-0.15,-0.245,0.1,0.09,1.0),(-0.15,-0.245,0.1,0.115,1.0),(-0.13,-0.245,0.1,0.115,1.0),(-0.15,-0.245,0.05,0.115,0.7),(-0.14,-0.245,0.05,0.115,1.5),(-0.15,-0.26,0.0,0.115,1.0)):
        t,sv,f=dens(uv(H,cone)); rep(str(cone),sv,f)
