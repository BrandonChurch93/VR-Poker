import sys; sys.path.insert(0,'/tmp/vh/aa'); import soft, numpy as np, collections
for tier in ('film','rough'):
    P,part,tris,T,sb,names=soft.load('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%tier); J=T('jawOpen'); A=T('viseme_aa'); n=len(P)
    key={}; grp=np.arange(n)
    for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
    sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]
    mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; line=np.zeros(n,bool); line[mixed.ravel()]=True; line&=sbg; line=line[grp]&(part==0); jaw=J[:,1]<-0.008; Q=P+A
    for yaw in (-30,30):
        c,b,a,(who,TT,wt)=soft.count(Q,part,tris,sb,yaw,0,4557,img=True); seen=who>=0; C=collections.Counter(); m=wt>0.5
        for ti in who[m]:
            t=TT[ti]; kind='straddle' if (~sb[t]).any() else ('line-ring' if line[t].any() else 'deep'); x=np.abs(P[t,0]).mean(); band='mid' if x<0.014 else ('side' if x<0.024 else 'corner')
            C[(kind,band)]+=1
        # the opening: px inside the lips' rim that are not skin before the line = skin behind (any blend) or the mouth's parts
        pp=np.zeros(who.shape,int); pp[seen]=part[TT[who[seen]]].max(1)
        print(tier,'yaw',yaw,'count',c,'| px of the mouth\'s parts seen (part>0):',int((seen&(pp>0)).sum()),'| px with any blend',a,'|',sorted(C.items(),key=lambda z:-z[1]),flush=True)
