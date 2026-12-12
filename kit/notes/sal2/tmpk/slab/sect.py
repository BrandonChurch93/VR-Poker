import sys, numpy as np
sys.path.insert(0,'/tmp/k/slab')
from glb import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def cut(P,idx,axis,val):
    T=P[idx]; d=T[:,:,axis]-val
    segs=[]
    s=np.sign(d); m=(s.min(1)<0)&(s.max(1)>0)
    for tri,dd in zip(T[m],d[m]):
        pts=[]
        for a,b in ((0,1),(1,2),(2,0)):
            if (dd[a]<0)!=(dd[b]<0):
                t=dd[a]/(dd[a]-dd[b]); pts.append(tri[a]+t*(tri[b]-tri[a]))
        if len(pts)==2: segs.append(pts)
    return np.array(segs) if segs else np.zeros((0,2,3))
def run(bodydir,tier,out,planes):
    g=Glb(f'{bodydir}/sal-body.{tier}.glb')
    parts=[]
    if tier=='film':
        m=g.mesh('sal_shirt'); lab=islands(m['POSITION'],m['idx'])
        cols={1:'#c8a000',2:'#00a000',3:'#70d070',5:'#70d070',4:'#806000',6:'#0060ff',7:'#ff7f00'}
        for l,c in cols.items(): parts.append((f'shirt island {l}',m['POSITION'],m['idx'][lab==l],c))
        for n,c in (('sal_waistcoat','#c000c0'),('sal_jacket','#00b0b0'),('sal_body','#e0a080'),('sal_tie','#0000a0')):
            mm=g.mesh(n); parts.append((n,mm['POSITION'],mm['idx'],c))
    else:
        m=g.mesh('sal_body'); lab=islands(m['POSITION'],m['idx'])
        c=m['COLOR_0'].astype(float); c=c/(65535 if c.max()>255 else (255 if c.max()>1 else 1))
        for l in range(lab.max()+1):
            t=m['idx'][lab==l]; cm=c[np.unique(t)].mean(0)[:3]; parts.append((f'island {l}',m['POSITION'],t,tuple(np.clip(cm*1.2,0,1))))
    fig,axs=plt.subplots(2,(len(planes)+1)//2,figsize=(6*((len(planes)+1)//2),11))
    for ax,(axis,val,(u,v),lim) in zip(axs.ravel(),planes):
        for name,P,idx,col in parts:
            s=cut(P,idx,axis,val)
            for i,seg in enumerate(s): ax.plot(seg[:,u],seg[:,v],color=col,lw=1.2,label=name if i==0 else None)
            if tier=='rough' and len(s):
                mid=s[:,:,[u,v]].mean((0,1))
                if lim[0]<mid[0]<lim[1] and lim[2]<mid[1]<lim[3]: ax.text(mid[0],mid[1],name.split()[-1],fontsize=7)
        ax.set_xlim(lim[0],lim[1]); ax.set_ylim(lim[2],lim[3]); ax.set_aspect('equal'); ax.grid(alpha=0.3)
        ax.set_title(f'{tier}: cut at {"xyz"[axis]} = {val:+.3f} (across: {"xyz"[u]}, up: {"xyz"[v]})'); 
        if tier=='film': ax.legend(fontsize=7,loc='upper right')
    fig.tight_layout(); fig.savefig(out,dpi=70); print(out)
if __name__=='__main__':
    bodydir,tier,out=sys.argv[1:4]
    planes=[(2,z,(0,1),(-0.02,0.30,0.93,1.15)) for z in (-0.10,-0.04,0.02,0.07,0.10)]+[(0,x,(2,1),(-0.20,0.28,0.93,1.15)) for x in (0.09,0.12,0.16)]
    run(bodydir,tier,out,planes)
