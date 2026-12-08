# hl2.py <rough.glb>: the hair's border in front of the ear and each ear's outline seen from the side, in edges
import sys, numpy as np; sys.path.insert(0,'/tmp/vh'); import glb
def measure(path, zcut=None, verbose=True):
    j,o=glb.load(path); h=o['head'][0]; P=h['POSITION'].astype(float); part=h['_PART'][:,0].astype(int); T=h['idx']
    # weld by place
    key=np.round(P*1e5).astype(np.int64); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); W=P[first]
    res={'points':len(P),'triangles':len(T)}
    def border(tris):
        e={}
        for t in tris:
            for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
                k=(min(a,b),max(a,b)); e[k]=e.get(k,0)+1
        return [k for k,c in e.items() if c==1]
    tp=part[T[:,0]]
    hb=border(inv[T[tp==6]]); L=np.array([np.linalg.norm(W[a]-W[b]) for a,b in hb]); M=np.array([(W[a]+W[b])/2 for a,b in hb])
    res['hairBorderAll']=(len(hb),round(L.sum()*1e3))
    for zc in ([zcut] if zcut is not None else [-0.02,-0.03,-0.04,-0.05,-0.06]):
        m=M[:,2]>zc; res['hairBorderInFront_z>%.2f'%zc]=(int(m.sum()),round(L[m].sum()*1e3),round(float(np.median(L[m]))*1e3,1),round(float(L[m].max())*1e3,1))
    # the ear's outline seen from the side (along x): skin edges whose two triangles face opposite ways along x, or border edges, in the ear's box
    sk=inv[T[tp==0]]; n=np.cross(W[sk[:,1]]-W[sk[:,0]],W[sk[:,2]]-W[sk[:,0]]); 
    e={}
    for i,t in enumerate(sk):
        for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            e.setdefault((min(a,b),max(a,b)),[]).append(i)
    for side,sg in (('hisLeft',1),('hisRight',-1)):
        out=[]
        for (a,b),ts in e.items():
            mid=(W[a]+W[b])/2
            if sg*mid[0]<0.085: continue
            if len(ts)==2 and (n[ts[0],0]*sg>0)!=(n[ts[1],0]*sg>0): out.append((a,b))
        L2=np.array([np.linalg.norm((W[a]-W[b])[1:]) for a,b in out]); M2=np.array([(W[a]+W[b])/2 for a,b in out])
        res['earOutline_'+side]=(len(out),round(L2.sum()*1e3),round(float(np.median(L2))*1e3,1),round(float(L2.max())*1e3,1),'box y %.0f..%.0f z %.0f..%.0f mm'%(M2[:,1].min()*1e3,M2[:,1].max()*1e3,M2[:,2].min()*1e3,M2[:,2].max()*1e3))
    return res
if __name__=='__main__':
    for p in sys.argv[1:]:
        r=measure(p); print(p)
        for k,v in r.items(): print('  ',k,v)
