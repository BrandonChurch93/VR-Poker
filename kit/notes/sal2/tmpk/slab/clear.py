import sys,numpy as np,json
from geo import *
tier=sys.argv[1]; ZC=float(sys.argv[2]) if len(sys.argv)>2 else 0.03
g,B=body(tier)
lo=np.array([-0.02,0.88,-0.2]); hi=np.array([0.3,1.2,0.3])
phis=np.arange(15,181,15.0); ys=np.arange(0.93,1.16,0.015)
O=[];D=[]
for y in ys:
    for p in phis:
        O.append([0,y,ZC]); D.append([np.sin(np.radians(p)),0,np.cos(np.radians(p))])
O=np.array(O);D=np.array(D)
def first(V,T): 
    T=near(V,T,lo,hi); h=hits(O,D,V,T); return np.nanmin(np.where(np.isnan(h),np.inf,h),1).reshape(len(ys),len(phis))
def last(V,T):
    T=near(V,T,lo,hi); h=hits(O,D,V,T); return np.nanmax(np.where(np.isnan(h),-np.inf,h),1).reshape(len(ys),len(phis))
res={}
if tier=='film':
    v=B['sal_waistcoat']; res['vest']=first(v['POSITION'],v['idx']); res['vestY']=first(v['POSITION']+target(v,'vestYieldL'),v['idx'])
    s=B['sal_shirt']; lab=islands(s['POSITION'],s['idx']); 
    res['shirt_first']=first(s['POSITION'],s['idx']); res['shirt_last']=last(s['POSITION'],s['idx'])
else:
    b=B['sal_body']; k=roughkind(b['COLOR_0'][b['idx']].mean(1))
    res['vest']=first(b['POSITION'],b['idx'][k==5]); res['vestY']=first(b['POSITION']+target(b,'vestYieldL'),b['idx'][k==5])
    res['shirt_first']=first(b['POSITION'],b['idx'][k==3]); res['shirt_last']=last(b['POSITION'],b['idx'][k==3])
c=B['sal_jacket']; res['coat']=first(c['POSITION'],c['idx'])
poses=['rest','turn','turnL','cards8','cards14','cards20','cards26','laugh2j0.55','laugh5j0.55','laugh9j0.55','laugh14j0.55','laugh5j0']
st=[]
for p in poses:
    P,I=head(tier,p); st.append(last(P,I))
st=np.array(st); res['stub_rest']=st[0]; res['stub_max']=st.max(0); res['stub_argmax']=st.argmax(0)
np.savez(f'd/clear_{tier}.npz',phis=phis,ys=ys,**res)
def show(name,A):
    print(name,'(mm) cols phi',' '.join(f'{int(p):4d}' for p in phis))
    for i in range(len(ys)-1,-1,-1): print(f' y {ys[i]:.3f} '+' '.join(('   .' if not np.isfinite(a) else f'{a*1000:4.0f}') for a in A[i]))
for n in ['stub_rest','stub_max','vest','vestY','coat','shirt_first','shirt_last']: show(n,res[n])
show('vest-stub_max',res['vest']-res['stub_max']); show('coat-stub_max',res['coat']-res['stub_max'])
