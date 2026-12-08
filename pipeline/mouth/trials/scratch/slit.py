# slit.py: what a view from straight ahead meets through the lips, by part, in mm, along columns of the mouth
import sys; sys.path.insert(0,'pipeline/mouth')
import glbio, numpy as np, json
fit=json.load(open('pipeline/mouth/fit/sal.json')); still=fit['stillFace']
k=0.75
shut={'mouthSmileLeft':.70*k,'mouthSmileRight':.70*k,'cheekSquintLeft':.35*k,'cheekSquintRight':.35*k,'eyeSquintLeft':.10*k,'eyeSquintRight':.10*k,'browOuterUpLeft':.40*k,'browOuterUpRight':.14*k,'browInnerUp':.10*k}
NAMES={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'hollow'}
for t in ('film','rough'):
    g,b=glbio.load(f'public/assets/men/sal-head.{t}.glb'); d=glbio.read_draw(g,b,'head')
    P=d['attrs']['POSITION'].astype(float); part=np.round(d['attrs']['_PART'][:,0]).astype(int); names=d['names']; T=d['targets']; I=d['idx']
    for label,face in (('still face',still),('shut smile on the still face',{**still,**shut}),('shut smile, no jawOpen, alone',shut)):
        Q=P.copy()
        for kk,w in face.items(): Q+=w*T[names.index(kk)]
        A,B,C=Q[I[:,0]],Q[I[:,1]],Q[I[:,2]]
        lo=np.minimum(np.minimum(A,B),C); hi=np.maximum(np.maximum(A,B),C)
        tp=part[I].max(axis=1)
        out=[]
        for x in (-0.012,-0.006,0.0,0.006,0.012):
            ys=np.arange(-0.100,-0.055,0.0001); seen=[]
            m0=(lo[:,0]<=x)&(hi[:,0]>=x)&(hi[:,2]>0.0)
            a,b_,c,tp0=A[m0],B[m0],C[m0],tp[m0]
            for y in ys:
                m=(np.minimum(np.minimum(a[:,1],b_[:,1]),c[:,1])<=y)&(np.maximum(np.maximum(a[:,1],b_[:,1]),c[:,1])>=y)
                aa,bb,cc=a[m],b_[m],c[m]
                v0=bb[:,:2]-aa[:,:2]; v1=cc[:,:2]-aa[:,:2]; v2=np.array([x,y])-aa[:,:2]
                den=v0[:,0]*v1[:,1]-v1[:,0]*v0[:,1]; ok=np.abs(den)>1e-14
                u=np.where(ok,(v2[:,0]*v1[:,1]-v1[:,0]*v2[:,1])/np.where(ok,den,1),-1); v=np.where(ok,(v0[:,0]*v2[:,1]-v2[:,0]*v0[:,1])/np.where(ok,den,1),-1)
                h=(u>=0)&(v>=0)&(u+v<=1)
                if not h.any(): seen.append(-1); continue
                z=aa[h,2]+u[h]*(bb[h,2]-aa[h,2])+v[h]*(cc[h,2]-aa[h,2])
                seen.append(int(tp0[m][h][np.argmax(z)]))
            seen=np.array(seen)
            mm={NAMES[p]:round((seen==p).sum()*0.1,1) for p in (1,2,3,4,5) if (seen==p).any()}
            ins=np.where(seen>0)[0]
            span=(round(ys[ins.min()]*1000,1),round(ys[ins.max()]*1000,1)) if len(ins) else None
            # order from the top down
            order=[]
            for p in seen[::-1]:
                if p>0 and (not order or order[-1]!=NAMES[p]): order.append(NAMES[p])
            out.append((round(x*1000),span,mm,order))
        print(t,'|',label)
        for o in out: print('   x',o[0],'mm: opening y',o[1],'| mm seen by part',o[2],'| top to bottom',o[3])
