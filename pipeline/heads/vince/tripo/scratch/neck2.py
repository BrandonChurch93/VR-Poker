import numpy as np, itertools
exec(open('/tmp/vh/neckuv.py').read().split("if __name__")[0])
ncap=None
def uvw(V,z0,z1,k1,ax,r0,r1,p=1.0):
    V=V.copy(); dep=np.clip(z0-V[:,2],0,None); s=np.clip(dep/(z0-z1),0,1); k=1-(1-k1)*s**p
    rh=np.hypot(V[:,0],V[:,1]-ax); w=np.clip((r1-rh)/(r1-r0),0,1); w=w*w*(3-2*w)
    k=1-(1-k)*w
    V[:,0]*=k; V[:,1]=ax+(V[:,1]-ax)*k
    return uv(V)
t,sv0,f0=dens(uv(H)); c=H[t].mean(1); right=np.median(f0)
A3=np.linalg.norm(np.cross(H[t[:,1]]-H[t[:,0]],H[t[:,2]]-H[t[:,0]]),axis=1)*0.5e6
# cap triangles: use the last point (mid) or the ring's copies: points >= first cap point
mid=len(H)-1
# find cap triangles = those that hold a point which only appears in triangles with mid... simpler: triangles containing mid among skin points
capm=np.zeros(len(t),bool)
skidx=np.nonzero(part==0)[0]
midc=[i for i in range(len(t)) if abs(H[t[i]][:,0]).min()<0.002 and abs(H[t[i]][:,2]+0.24).max()<0.012 and (np.abs(H[t[i]][:,1]-0.122)<0.003).any()]
capm[midc]=True
sets={'front neck':(c[:,1]<0.08)&(c[:,2]<-0.155)&(c[:,2]>-0.215),'lower front':(c[:,1]<0.09)&(c[:,2]<=-0.215)&~capm,'side':(c[:,1]>=0.08)&(c[:,1]<0.15)&(c[:,2]<-0.16)&~capm,'back':(c[:,1]>=0.15)&(c[:,2]<-0.16)&~capm,'under jaw':(c[:,2]<-0.13)&(c[:,2]>-0.19)&(c[:,1]<0.05)&(c[:,1]>-0.05),'jaw side':(np.abs(c[:,0])>0.05)&(c[:,2]<-0.10)&(c[:,2]>-0.16)&(c[:,1]<0.08)}
def row(sv,f):
    out={}
    for k,m in sets.items(): out[k]=(np.median(sv[m,1]),np.percentile(sv[m,1],10),np.median(sv[m,0]/np.maximum(sv[m,1],1e-6)))
    return out
if __name__=='__main__':
    print('cap triangles',capm.sum()); b=row(sv0,f0)
    for k,v in b.items(): print('  now %-12s n %4d small med %.2f p10 %.2f ratio %.2f'%(k,sets[k].sum(),*v))
    best=[]
    for z0,k1,ax,r0,r1,p in itertools.product((-0.14,-0.15,-0.155),(0.25,0.3,0.4,0.5),(0.15,0.18,0.22),(0.12,0.135,0.15),(0.03,0.05,0.08),(0.7,1.0,1.4)):
        U=uvw(H,z0,-0.245,k1,ax,r0,r0+r1,p); t,sv,f=dens(U); r=row(sv,f)
        nf=int(((f!=right)&(f0==right)&~capm).sum())
        best.append((nf,-(r['front neck'][0]),r,(z0,k1,ax,r0,r0+r1,p)))
    ok=[x for x in best if x[2]['front neck'][0]>=0.8 and x[2]['front neck'][2]<=2.0 and x[2]['under jaw'][0]>=0.88]
    ok.sort(key=lambda x:(x[0],-x[2]['under jaw'][0]-0.3*x[2]['side'][0]))
    print(len(ok),'meet (a),(b)')
    for nf,_,r,a in ok[:14]: print(nf,a,' '.join('%s %.2f/%.2f/%.1f'%(k[:5],*v) for k,v in r.items()))
