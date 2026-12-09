import sys; sys.path.insert(0,'/tmp/vh/aa'); import soft, numpy as np
P,part,tris,T,sb,names=soft.load('/tmp/vh/fl/sh/m3/vince-head.rough.glb'); J=T('jawOpen'); A=T('viseme_aa'); n=len(P)
key={}; grp=np.arange(n)
for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]
mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; rim=np.zeros(n,bool); rim[mixed.ravel()]=True; rim&=~sbg
jaw=J[:,1]<-0.008; fold_u=sbg[grp]&(part==0)&~jaw[grp]; fold_l=sbg[grp]&(part==0)&jaw[grp]
Q=P+A
def lift(leave_u=0.0003, lower=False, leave_l=0.0003, back=0.0):
    d=np.zeros((n,3)); r=np.nonzero(rim&~jaw)[0]; o=np.argsort(Q[r,0]); und=np.interp(Q[:,0],Q[r[o],0],Q[r[o],1])-Q[:,1]
    l=np.where(fold_u,np.clip(und-leave_u,0,None),0.0); inx=(Q[:,0]>Q[r,0].min())&(Q[:,0]<Q[r,0].max()); d[:,1]+=np.where(inx,l,0)[grp]
    if lower:
        r=np.nonzero(rim&jaw)[0]; o=np.argsort(Q[r,0]); ov=Q[:,1]-np.interp(Q[:,0],Q[r[o],0],Q[r[o],1])
        l=np.where(fold_l,np.clip(ov-leave_l,0,None),0.0); inx=(Q[:,0]>Q[r,0].min())&(Q[:,0]<Q[r,0].max()); d[:,1]-=np.where(inx,l,0)[grp]
    if back: d[(np.abs(d[:,1])>0),2]-=back
    return d
print('rim points upper',int((rim&~jaw).sum()),'lower',int((rim&jaw).sum()),'fold upper',int(fold_u.sum()),'lower',int(fold_l.sum()))
print('base',soft.count(Q,part,tris,sb,-30,0,4557),soft.count(Q,part,tris,sb,30,0,4557),flush=True)
for kw in (dict(),dict(leave_u=-0.0005),dict(lower=True),dict(lower=True,leave_u=-0.0005,leave_l=-0.0005),dict(lower=True,back=0.002)):
    d=lift(**kw); print(kw,'moved',int((np.abs(d).max(1)>0).sum()),'most mm %.2f'%(1e3*np.abs(d).max()),soft.count(Q+d,part,tris,sb,-30,0,4557),soft.count(Q+d,part,tris,sb,30,0,4557),flush=True)
print('---- where the px are (yaw -30), base and with the upper lift leave -0.5 mm')
line=np.zeros(n,bool); line[mixed.ravel()]=True; line&=sbg; line=line[grp]&(part==0)
import collections
for nm,d in (('base',np.zeros((n,3))),('lift',lift(leave_u=-0.0005))):
    c,b,a,(who,TT,wt)=soft.count(Q+d,part,tris,sb,-30,0,4557,img=True); m=wt>0.5; w=who[m]; C=collections.Counter()
    for ti in w:
        t=TT[ti]; kind='straddle' if (~sb[t]).any() else ('line-ring' if line[t].any() else 'deep'); lip='lower' if jaw[t].sum()>=2 else 'upper'; x=np.abs(P[t,0]).mean(); band='mid' if x<0.014 else ('side' if x<0.024 else 'corner')
        C[(kind,lip,band)]+=1
    print(nm,c,sorted(C.items(),key=lambda z:-z[1]))
