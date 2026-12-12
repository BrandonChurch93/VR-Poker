import sys, numpy as np
sys.path.insert(0,'/tmp/k/slab')
from glb import *
from sect import cut
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
dirs=[('the recipe as it stands, made here (79d7afb9)','g_recipe'),('the committed file (fc467e20)','/tmp/k/vest/g_fc')]
planes=[(2,-0.04,(0,1),(-0.02,0.30,0.93,1.20)),(2,0.07,(0,1),(-0.02,0.30,0.93,1.20)),(0,0.12,(2,1),(-0.20,0.28,0.93,1.20)),(0,0.16,(2,1),(-0.20,0.28,0.93,1.20))]
fig,axs=plt.subplots(2,4,figsize=(26,12))
for r,(lab,d) in enumerate(dirs):
    g=Glb(f'{d}/sal-body.film.glb')
    for cidx,(axis,val,(u,v),lim) in enumerate(planes):
        ax=axs[r,cidx]
        for n,c in (('sal_shirt','#ff7f00'),('sal_waistcoat','#c000c0'),('sal_jacket','#00b0b0'),('sal_body','#e0a080'),('sal_tie','#0000a0')):
            m=g.mesh(n); s=cut(m['POSITION'],m['idx'],axis,val)
            for i,seg in enumerate(s): ax.plot(seg[:,u],seg[:,v],color=c,lw=1.3,label=n if i==0 else None)
        ax.set_xlim(lim[0],lim[1]); ax.set_ylim(lim[2],lim[3]); ax.set_aspect('equal'); ax.grid(alpha=0.3); ax.legend(fontsize=8,loc='lower right')
        ax.set_title(f'{lab}\nfilm, cut at {"xyz"[axis]} = {val:+.2f} m (across {"xyz"[u]}, up y)',fontsize=10)
fig.tight_layout(); fig.savefig('recipe_vs_committed_sections.jpg',dpi=80); print('ok')
for lab,d in dirs:
    g=Glb(f'{d}/sal-body.film.glb')
    for n in ('sal_shirt','sal_jacket'):
        m=g.mesh(n); P=m['POSITION']; il=islands(P,m['idx'])
        print(lab,n,'tris',len(m['idx']),'islands',il.max()+1,'targets',len(m.get('targets') or []))
        # the part beside the neck: x 0.10..0.20, z -0.10..0.10
        T=P[m['idx']].mean(1); sel=(T[:,0]>0.10)&(T[:,0]<0.20)&(T[:,2]>-0.10)&(T[:,2]<0.10)&(T[:,1]>1.0)
        print('    beside the neck (x 0.10..0.20, z -0.10..0.10, y>1.0):',int(sel.sum()),'tris, y %.3f..%.3f'%(T[sel,1].min(),T[sel,1].max()) if sel.any() else 'none')
