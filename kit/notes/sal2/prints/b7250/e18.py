# B7250 (1): the 18: what they are by file, where they draw first under each travel, and whether their px above the knot show. Reads only, from files held.
import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
R='/dev/shm/b7223/R/'; F='/dev/shm/b7223/f/'
O=np.load(F+'own.npz'); tk=O['tk']; tan=O['tan']; tie=O['tie']; tc=O['tc']
rd=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
L=json.load(open(F+'list.json')); rest=np.load(F+'rest.npy'); a=np.load(F+'travel.committed.npy'); b=np.load(F+'travel.baked.npy')
tri=np.array(json.load(open(R+'page.rough.json'))['set']['tri']).reshape(-1,3)
far=[p for p in L['pieces'] if p['kind']=='far']; pts=np.array(sorted(set(sum([p['v'] for p in far],[]))))
P=lambda s:print('K7250 '+s)
for nm,m in (('his left (+x)',rest[pts][:,0]>0),('his right (-x)',rest[pts][:,0]<0)):
    q=rest[pts][m]*1000; P('the 18, %s: %d points; rest x %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f mm'%(nm,m.sum(),q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max(),q[:,2].min(),q[:,2].max()))
w=[p for p in L['pieces'] if p['kind']=='wing']; wp=np.array(sorted(set(sum([p['v'] for p in w],[])))); q=rest[wp]*1000
P('the wing\'s own two pieces: %d points; rest |x| %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f mm; wing points 6204 %s, 7255 %s'%(len(wp),np.abs(q[:,0]).min(),np.abs(q[:,0]).max(),q[:,1].min(),q[:,1].max(),q[:,2].min(),q[:,2].max(),np.round(rest[6204]*1000,1).tolist(),np.round(rest[7255]*1000,1).tolist()))
t18=np.flatnonzero(tk==3); P('the 18: %d pieces, %d triangles, %d points; corner colour mean %s; tan by colour %d of %d; pieces by count of points: %s'%(len(far),len(t18),len(pts),np.round(tc[t18].mean(0),3).tolist(),tan[t18].sum(),len(t18),sorted([len(p['v']) for p in far])))
# by height: how the 18 split
ys=rest[pts][:,1]*1000; P('the 18\'s points by rest height: under 1000 mm %d; 1000 to 1030 %d; over 1030 %d (the wing points stand at y %.1f; the highest of the wing\'s own %.1f)'%((ys<1000).sum(),((ys>=1000)&(ys<1030)).sum(),(ys>=1030).sum(),rest[6204][1]*1000,q[:,1].max()))
la=np.linalg.norm(a[pts],axis=1)*1000; lb=np.linalg.norm(b[pts],axis=1)*1000; P('the 18\'s travel at weight 1: committed %.1f..%.1f mm, mended %.1f..%.1f mm'%(la.min(),la.max(),lb.min(),lb.max()))
fl=rd(R+'S.t1090.rough.flat.png'); headm=(np.abs(fl-np.array((248,24,16))).max(2)<=40); bodym=(np.abs(fl-np.array((160,216,216))).max(2)<=40)
X0,Y0=560,420
for t,s,dy in ((1010,'/dev/shm/b7180/R/S.mid2.t1010.rough.png',5),(1090,'/dev/shm/b7180/R/S.mid3.t1090.rough.png',0)):
    st=rd(s); cp=rd('/dev/shm/b7210/R/S.t%d.rough.copy.png'%t); me=rd(R+'S.t%d.rough.mended.png'%t)
    for nm in ('standing','copy','mended'):
        o=O['%d.%s'%(t,nm)]; m=(o>=0)&(tk[np.where(o>=0,o,0)]==3); lab,n=ndi.label(m,structure=np.ones((3,3))); gs=[]
        for i in range(1,n+1):
            yy,xx=np.nonzero(lab==i); gs.append('%d px x %d..%d y %d..%d'%(len(xx),xx.min()+X0,xx.max()+X0,yy.min()+Y0,yy.max()+Y0))
        P('tick %d, the 18 draw first (among sal_body\'s triangles) under the %s travel in %d px: %s'%(t,nm,m.sum(),'; '.join(gs)))
    o=O['%d.mended'%t]; m=(o>=0)&(tk[np.where(o>=0,o,0)]==3); box=np.zeros_like(m); box[449+dy-Y0:466+dy-Y0,631-X0:647-X0]=True; m&=box
    S=st[Y0:Y0+150,X0:X0+160]; M=me[Y0:Y0+150,X0:X0+160]; C=cp[Y0:Y0+150,X0:X0+160]
    d=np.abs(S-M).max(2); dc=np.abs(C-M).max(2)
    pale=lambda A:(A[:,:,0]>=200)&(A[:,:,1]>=150)&(A[:,:,2]>=110); tn=lambda A:(A[:,:,0]>=140)&(A[:,:,1]>=80)&(A[:,:,1]<=149)&(A[:,:,0]-A[:,:,2]>=50)&~pale(A)
    os_=O['%d.standing'%t]; ks=np.where(os_>=0,np.where(tk[np.where(os_>=0,os_,0)]>0,tk[np.where(os_>=0,os_,0)],np.where(tan[np.where(os_>=0,os_,0)],4,np.where(tie[np.where(os_>=0,os_,0)],5,6))),0)
    KN=['none','wing\'s own','the 42','the 18','other tan','tie','other']
    P('tick %d ABOVE THE KNOT, the %d px where the 18 draw first under the mended travel: differing from the standing still %d (by 8 or more of 255: %d; mean over all %d px %.1f, greatest %d); differing from the copy\'s still %d; what draws first there under the committed travel: %s'%(t,m.sum(),(d[m]>0).sum(),(d[m]>=8).sum(),m.sum(),d[m].mean(),d[m].max(),(dc[m]>0).sum(),{KN[i]:int((m&(ks==i)).sum()) for i in range(7) if (m&(ks==i)).sum()}))
    P('   their colour: mended mean rgb %s (tan by the rule %d, pale %d); standing mean rgb %s (tan %d, pale %d)'%(np.round(M[m].mean(0)).astype(int).tolist(),tn(M)[m].sum(),pale(M)[m].sum(),np.round(S[m].mean(0)).astype(int).tolist(),tn(S)[m].sum(),pale(S)[m].sum()))
    if t==1090:
        hh=headm[Y0:Y0+150,X0:X0+160]; bb=bodym[Y0:Y0+150,X0:X0+160]; P('   by the rough flat still at tick 1090: of those %d px the head draws %d, sal_body %d, edge px %d'%(m.sum(),(m&hh).sum(),(m&bb).sum(),(m&~hh&~bb).sum()))
    # the whole group of px differing standing against mended above the knot
    g=np.zeros_like(m); g[449+dy-Y0:466+dy-Y0,631-X0:647-X0]=True; gd=g&(d>0)
    P('   the box x 631..646 y %d..%d (272 px): differing standing against mended %d px (by 8 or more %d; by 24 or more %d); tan px standing %d, mended %d; pale px standing %d, mended %d'%(449+dy,465+dy,gd.sum(),(g&(d>=8)).sum(),(g&(d>=24)).sum(),(g&tn(S)).sum(),(g&tn(M)).sum(),(g&pale(S)).sum(),(g&pale(M)).sum()))
