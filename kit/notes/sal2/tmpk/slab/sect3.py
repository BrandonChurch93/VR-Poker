import sys, json, numpy as np
sys.path.insert(0,'/tmp/k/slab')
from glb import *
from sect import cut
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def load(bodydir,tier):
    g=Glb(f'{bodydir}/sal-body.{tier}.glb'); parts=[]
    if tier=='film':
        m=g.mesh('sal_shirt'); lab=islands(m['POSITION'],m['idx'])
        parts.append(('shirt',m,None,'#ff7f00'))
        for n,c in (('sal_waistcoat','#c000c0'),('sal_jacket','#00a0a0'),('sal_tie','#0000a0'),('sal_body','#804020')): parts.append((n,g.mesh(n),None,c))
    else:
        m=g.mesh('sal_body'); c=m['COLOR_0'].astype(float); c=c/(65535 if c.max()>255 else (255 if c.max()>1 else 1)); tc=c[m['idx']].mean(1)
        r,gg,b=tc[:,0],tc[:,1],tc[:,2]
        ve=(r<0.2)&(b>r)&(b>0.1); ti=(r>0.2)&(r<0.45)&(b>gg+0.06)&~ve; sh=(r>0.35)&(gg>0.25)&(r-b>=0.15)&~ve&~ti; ot=~(ve|ti|sh)
        for n,s,cc in (('shirt',sh,'#ff7f00'),('vest',ve,'#c000c0'),('tie',ti,'#0000a0'),('other',ot,'#804020')): parts.append((n,m,s,cc))
        parts.append(('sal_jacket',g.mesh('sal_jacket'),None,'#00a0a0'))
    return parts
def posed(m,shapes):
    P=m['POSITION'].astype(float).copy()
    for nm,t in zip(m['targetNames'] or [],m['targets']):
        w=shapes.get(nm,0)
        if w: P+=w*t['POSITION']
    return P
def run(bodydir,hd,tier,out,poses,planes):
    parts=load(bodydir,tier); info=json.load(open(f'{hd}/{tier}.info.json')); hidx=np.fromfile(f'{hd}/{tier}.head.idx.u32',np.uint32).reshape(-1,3)
    fig,axs=plt.subplots(len(poses),len(planes),figsize=(5.2*len(planes),4.6*len(poses)),squeeze=False)
    for r,pose in enumerate(poses):
        HP=np.fromfile(f'{hd}/{tier}.head.{pose}.f32',np.float32).reshape(-1,3); sh=info[pose]['shapes']; eye=info[pose]['eye']
        for cidx,(axis,val,(u,v),lim) in enumerate(planes):
            ax=axs[r,cidx]
            for n,m,sel,col in parts:
                P=posed(m,sh); idx=m['idx'] if sel is None else m['idx'][sel]
                s=cut(P,idx,axis,val)
                for seg in s: ax.plot(seg[:,u],seg[:,v],color=col,lw=1.1)
            s=cut(HP,hidx,axis,val)
            for seg in s: ax.plot(seg[:,u],seg[:,v],color='#e00000',lw=0.9)
            # the eye's direction in this plane, from the box's middle
            c0=np.array([(lim[0]+lim[1])/2,(lim[2]+lim[3])/2]); d=np.array([eye[u],eye[v]])-c0; d=d/np.linalg.norm(d)*0.04
            ax.annotate('',xy=c0+d,xytext=c0,arrowprops=dict(arrowstyle='->',color='gray'))
            ax.set_xlim(lim[0],lim[1]); ax.set_ylim(lim[2],lim[3]); ax.set_aspect('equal'); ax.grid(alpha=0.3)
            ax.set_title(f'{tier} {pose}: cut {"xyz"[axis]}={val:+.3f} ({"xyz"[u]} across, {"xyz"[v]} up)',fontsize=8)
    fig.tight_layout(); fig.savefig(out,dpi=64); print(out)
if __name__=='__main__':
    bodydir,hd,tier,out=sys.argv[1:5]
    poses=sys.argv[5].split(',')
    planes=[(1,y,(0,2),(-0.02,0.26,-0.06,0.28)) for y in (1.00,1.03,1.06,1.085)]+[(0,x,(2,1),(-0.06,0.28,0.93,1.17)) for x in (0.07,0.10,0.13)]+[(2,z,(0,1),(-0.02,0.26,0.93,1.17)) for z in (0.06,0.12)]
    run(bodydir,hd,tier,out,poses,planes)
