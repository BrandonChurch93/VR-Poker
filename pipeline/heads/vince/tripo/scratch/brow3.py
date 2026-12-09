# brow3.py <film.glb>: what the side view needs: P2's brow (his LEFT, the side camera stands on his left) in y at F2's x
# (nose end, peak, tail matched), beside the head's own left brow there
import sys, numpy as np
sys.path.insert(0,'pipeline/heads/vince/generated'); import load
fr=np.load('/tmp/vh/brow_front_L.npy'); sd=np.load('/tmp/vh/brow_side.npy')
ms=0.436211/896*1000; Ds=0.436211*110/24*1000
ip=int(np.argmax(fr[:,1])); jp=int(np.argmax(sd[:,1]))
def share(n, ip): return np.r_[np.linspace(0,1,ip+1)[:-1], 1+np.linspace(0,1,n-ip)]
uf=share(len(fr),ip); us=share(len(sd),jp)
P,T,part,node=load.mine(sys.argv[1]); mm=P*1000; b=(part==7)&(mm[:,0]>0); sk=part==0
print('F2 L: inner x',fr[0,0].round(1),'peak x',fr[ip,0].round(1),'top',fr[ip,1].round(1),'tail',fr[-1,0].round(1),'| P2: inner y(pic)',(sd[0,0]+56.333).round(1),'peak',(sd[jp,0]+56.333).round(1),'top z(pic)',(sd[jp,1]-4).round(1),'tail',(sd[-1,0]+56.333).round(1))
for u in (0.03,0.25,0.5,0.75,1.0,1.2,1.4,1.6,1.8,1.97):
    x=np.interp(u,uf,fr[:,0]); zt=np.interp(u,uf,fr[:,1]); zb=np.interp(u,uf,fr[:,2]); zc=(zt+zb)/2
    k=Ds/(Ds-x); ys=(np.interp(u,us,sd[:,0]))/k+56.333; zts=np.interp(u,us,sd[:,1])/k-4; zbs=np.interp(u,us,sd[:,2])/k-4
    s=b&(np.abs(mm[:,0]-x)<2.5); yb=mm[s,1]
    s2=sk&(np.abs(mm[:,0]-x)<4)&(np.abs(mm[:,2]-zc)<4)&(mm[:,1]<70)
    print('u',u,'x',round(x,1),'F2 z',round(zt,1),round(zb,1),'P2 z',round(zts,1),round(zbs,1),'P2 y',round(ys,1),'| head brow y front/mean',round(float(yb.min()),1),round(float(yb.mean()),1),'skin',round(float(mm[s2,1].mean()),1) if s2.any() else None,'| back by',round(ys-float(np.percentile(yb,25)),1))
