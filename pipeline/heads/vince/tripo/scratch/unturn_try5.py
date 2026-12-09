import sys, json, numpy as np
sys.path.insert(0,'.'); import mouth_read as mr
C=json.load(open('lid_nose_end.json')); ax=np.array(C['lensRightInTheHeadsFrame'],float); ax/=np.linalg.norm(ax)
share=float(sys.argv[1]); th=float(sys.argv[2])
for tier in ('film','rough'):
    g=mr.load('/tmp/vh/p559/vince-head.%s.glb'%tier); h=g['head']; P=h['P']; T=h['T']; part=h['part']
    _,winv=np.unique(np.round(P,6),axis=0,return_inverse=True); winv=winv.reshape(-1); nW=winv.max()+1; sk=part==0
    new={}
    for side in ('Right','Left'):
        c=np.array(g['eyeball_'+side[0]]['node']['translation'],float); other=np.array(g['eyeball_'+('L' if side=='Right' else 'R')]['node']['translation'],float)
        blink=mr.posed(g,{'eyeBlink'+side:1.0})-P
        tk=T[(part[T]==0).all(1)]; n0=np.cross(P[tk[:,1]]-P[tk[:,0]],P[tk[:,2]]-P[tk[:,0]]); a0=np.linalg.norm(n0,axis=1); tm=(P[tk]-c).mean(1)
        nr=(np.linalg.norm(tm,axis=1)<0.042)&(tm[:,2]>0)&(a0>0); tk,n0,a0=tk[nr],n0[nr],a0[nr]; tw=winv[tk]
        lead=np.zeros(nW,bool); lead[winv[sk&(blink[:,1]<=-th)&(np.linalg.norm(P-c,axis=1)<0.045)]]=True
        def over(F,deg):
            b=np.zeros(len(tk),bool)
            for w in (0.5,1.0):
                Q=P+w*F; n1=np.cross(Q[tk[:,1]]-Q[tk[:,0]],Q[tk[:,2]]-Q[tk[:,0]])
                b|=np.degrees(np.arccos(np.clip((n0*n1).sum(1)/np.maximum(a0*np.linalg.norm(n1,axis=1),1e-30),-1,1)))>deg
            return b
        for io in ('In','Out'):
            nm='eyeLook'+io+side; full0=mr.posed(g,{nm:1.0})-P; full=full0.copy()
            for r in range(61):
                b=over(full,80)
                if not b.any() or r==60: break
                Fw=np.zeros((nW,3)); Fw[winv[sk]]=full[sk]
                for t3 in tw[b]:
                    m=Fw[t3]
                    if lead[t3].any():
                        u=m.mean(0); u=u/max(np.linalg.norm(u),1e-12); k=int(np.argmax(m@u)); Fw[t3]=m+share*(m[k]-m)
                    else: Fw[t3]=m.mean(0)
                full[sk]=Fw[winv[sk]]
            ch=np.linalg.norm(full-full0,axis=1); new[nm]=full
            print(tier,nm,'| turned over 90 before',int(over(full0,90).sum()),'after',int(over(full,90).sum()),'| rounds',r,'| points moved',int((ch>0).sum()),'most mm',(ch.max()*1e3).round(2))
    c=np.array(g['eyeball_R']['node']['translation'],float); other=np.array(g['eyeball_L']['node']['translation'],float); blink=mr.posed(g,{'eyeBlinkRight':1.0})-P
    body=(part==0)&(blink[:,1]<=-C['lidBodyBlinkDownM'])&(((P-c)@(other-c))>0)&(np.linalg.norm(P-c,axis=1)<C['withinM']); corner=((P[body]-c)@ax).max()
    for face,shapes in C['faces'].items():
        s2=dict(shapes); Q=mr.posed(g,{k:v for k,v in s2.items() if not k.startswith(('eyeLookIn','eyeLookOut'))})
        for k,v in s2.items():
            if k in new: Q=Q+v*new[k]
        print(tier,face,'reach',round((((Q[body]-c)@ax).max()-corner)*1e3,2),'bar',C['bar'][tier][face])
