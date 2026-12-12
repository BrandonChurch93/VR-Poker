import sys, json, glob, os, numpy as np
sys.path.insert(0,'/tmp/k/slab')
from glb import *
from sect import cut
import sect3
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
C=np.array([0,0,-0.025])
def rot(P,th):
    # rotate about vertical axis through C so that the radial direction (sin th, cos th) becomes +z', x' across the plane
    a=np.radians(th); Q=P-C; x=Q[:,0]*np.cos(a)-Q[:,2]*np.sin(a); z=Q[:,0]*np.sin(a)+Q[:,2]*np.cos(a)
    return np.stack([x,Q[:,1],z],1)
def run(bodydir,tier,out,thetas,extra=None,rows=2,lim=(0.06,0.32,0.93,1.17),dpi=80):
    parts=sect3.load(bodydir,tier); info=json.load(open(f'hd/{tier}.info.json')); hidx=np.fromfile(f'hd/{tier}.head.idx.u32',np.uint32).reshape(-1,3)
    poses=list(info.keys()); main=['rest','turn','cards20','laugh5j0.55']; mc={'rest':'#d00000','turn':'#ff8080','cards20':'#800000','laugh5j0.55':'#ff00ff'}
    HP={p:np.fromfile(f'hd/{tier}.head.{p}.f32',np.float32).reshape(-1,3) for p in poses}
    n=len(thetas); cols=(n+rows-1)//rows
    fig,axs=plt.subplots(rows,cols,figsize=(5.4*cols,5.0*rows),squeeze=False)
    yl={'collarYield':1,'vestYieldL':1,'vestYieldR':1}
    for k,th in enumerate(thetas):
        ax=axs[k//cols,k%cols]
        for p in poses:
            if p in main: continue
            for seg in cut(rot(HP[p],th),hidx,0,0.0):
                if seg[:,2].max()>0: ax.plot(seg[:,2],seg[:,1],color='#e0a0a0',lw=0.5)
        for p in main:
            for seg in cut(rot(HP[p],th),hidx,0,0.0):
                if seg[:,2].max()>0: ax.plot(seg[:,2],seg[:,1],color=mc[p],lw=0.9)
        for nme,m,sel,col in parts:
            idx=m['idx'] if sel is None else m['idx'][sel]
            for seg in cut(rot(sect3.posed(m,{}),th),idx,0,0.0):
                if seg[:,2].max()>0: ax.plot(seg[:,2],seg[:,1],color=col,lw=1.2)
            if m['targetNames']:
                for seg in cut(rot(sect3.posed(m,yl),th),idx,0,0.0):
                    if seg[:,2].max()>0: ax.plot(seg[:,2],seg[:,1],color=col,lw=0.8,ls='--')
        if extra is not None:
            EP,EI=extra
            for seg in cut(rot(EP,th),EI,0,0.0):
                if seg[:,2].max()>0: ax.plot(seg[:,2],seg[:,1],color='#00c000',lw=1.6)
        ax.set_xlim(lim[0],lim[1]); ax.set_ylim(lim[2],lim[3]); ax.set_aspect('equal'); ax.grid(alpha=0.3)
        ax.set_xticks(np.arange(lim[0],lim[1]+1e-9,0.02)); ax.set_yticks(np.arange(lim[2],lim[3]+1e-9,0.02)); ax.tick_params(labelsize=6)
        ax.set_title(f'{tier}: radial cut theta={th} about (0,-0.025); rho across, y up',fontsize=8)
    fig.tight_layout(); fig.savefig(out,dpi=dpi); print(out)
if __name__=='__main__':
    run(sys.argv[1],sys.argv[2],sys.argv[3],[float(t) for t in sys.argv[4].split(',')])
