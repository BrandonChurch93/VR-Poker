import sys, json, numpy as np
sys.path.insert(0,'.'); import mouth_read as mr
C=json.load(open('lid_nose_end.json')); ax=np.array(C['lensRightInTheHeadsFrame'],float); ax/=np.linalg.norm(ax)
g=mr.load('/tmp/vh/p559/vince-head.film.glb'); h=g['head']; P=h['P']; T=h['T']; part=h['part']
gt=mr.load('/tmp/vh/t1/shell/vince-head.film.glb'); print('rest alike p559 and t1: most mm',(np.abs(gt['head']['P']-P).max()*1e3).round(4))
c=np.array(g['eyeball_R']['node']['translation'],float); other=np.array(g['eyeball_L']['node']['translation'],float)
blink=mr.posed(g,{'eyeBlinkRight':1.0})-P
body=(part==0)&(blink[:,1]<=-C['lidBodyBlinkDownM'])&(((P-c)@(other-c))>0)&(np.linalg.norm(P-c,axis=1)<C['withinM'])
corner=((P[body]-c)@ax).max()
_,winv=np.unique(np.round(P,6),axis=0,return_inverse=True); winv=winv.reshape(-1); nW=winv.max()+1
sk=part==0; tk=T[(part[T]==0).all(1)]
n0=np.cross(P[tk[:,1]]-P[tk[:,0]],P[tk[:,2]]-P[tk[:,0]]); a0=np.linalg.norm(n0,axis=1); tm=(P[tk]-c).mean(1)
nr=(np.linalg.norm(tm,axis=1)<0.042)&(tm[:,2]>0)&(a0>0); tk,n0,a0=tk[nr],n0[nr],a0[nr]; tw=winv[tk]
full0=mr.posed(g,{'eyeLookInRight':1.0})-P
def over(F,deg):
    b=np.zeros(len(tk),bool)
    for w in (0.5,1.0):
        Q=P+w*F; n1=np.cross(Q[tk[:,1]]-Q[tk[:,0]],Q[tk[:,2]]-Q[tk[:,0]])
        b|=np.degrees(np.arccos(np.clip((n0*n1).sum(1)/np.maximum(a0*np.linalg.norm(n1,axis=1),1e-30),-1,1)))>deg
    return b
def reach(full):
    out=[]
    for face,shapes in C['faces'].items():
        s2=dict(shapes); w=s2.pop('eyeLookInRight'); Q=mr.posed(g,s2)+w*full; out.append(round((((Q[body]-c)@ax).max()-corner)*1e3,2))
    return out
print('before any unturn: turned over 90:',int(over(full0,90).sum()),'reach',reach(full0))
def run(kind,rounds=60,deg=80):
    full=full0.copy()
    for r in range(rounds+1):
        b=over(full,deg)
        if not b.any() or r==rounds: break
        Fw=np.zeros((nW,3)); Fw[winv[sk]]=full[sk]
        for t3 in tw[b]:
            m=Fw[t3]
            if kind=='mean': Fw[t3]=m.mean(0)
            elif kind=='most': Fw[t3]=m[np.argmax(np.linalg.norm(m,axis=1))]
            elif kind=='mostAlong':
                u=m.mean(0); u/=max(np.linalg.norm(u),1e-12); Fw[t3]=m[np.argmax(m@u)]
            elif kind=='meanKeep':
                u=m.mean(0); nu=np.linalg.norm(u); 
                if nu>1e-9:
                    u/=nu; Fw[t3]=m.mean(0)+u*((m@u).max()-nu)
                else: Fw[t3]=m.mean(0)
        full[sk]=Fw[winv[sk]]
    ch=np.linalg.norm(full-full0,axis=1)
    print(kind,'| rounds',r,'| turned over 90 after',int(over(full,90).sum()),'over 80',int(over(full,80).sum()),'| points moved',int((ch>0).sum()),'most mm',(ch.max()*1e3).round(2),'| reach',reach(full))
    return full
for k in ('mean','most','mostAlong','meanKeep'): run(k)
print('--- leaders')
def run2(th,rounds=60,deg=80,name='eyeLookInRight'):
    full=full0.copy(); lead=np.zeros(nW,bool); lead[winv[sk&(blink[:,1]<=-th)]]=True
    for r in range(rounds+1):
        b=over(full,deg)
        if not b.any() or r==rounds: break
        Fw=np.zeros((nW,3)); Fw[winv[sk]]=full[sk]
        for t3 in tw[b]:
            l=lead[t3]
            if l.any() and not l.all(): Fw[t3[~l]]=Fw[t3[l]].mean(0)
            else: Fw[t3]=Fw[t3].mean(0)
        full[sk]=Fw[winv[sk]]
    ch=np.linalg.norm(full-full0,axis=1)
    print('leaders: blink down over',th*1e3,'mm | rounds',r,'| turned over 90 after',int(over(full,90).sum()),'over 80',int(over(full,80).sum()),'| points moved',int((ch>0).sum()),'most mm',(ch.max()*1e3).round(2),'| lid body points moved',int((ch[body]>0).sum()),'| reach',reach(full))
for th in (0.005,0.003,0.002,0.001): run2(th)
