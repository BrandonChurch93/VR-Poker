#!/usr/bin/env python3
"""rd.py <pair folder>...: scratch: the faces' reader's middle-column sets redone in numpy (not his reader; a look only)."""
import json, struct, sys
import numpy as np
def load(p):
    raw=open(p,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; j=json.loads(raw[20:20+jl]); b=raw[20+jl+8:]
    def raw_(bvi,off,dt,n,count):
        bv=j['bufferViews'][bvi]; o=bv.get('byteOffset',0)+off; st=bv.get('byteStride',0); sz=np.dtype(dt).itemsize*n
        if st and st!=sz: return np.array([np.frombuffer(b,dt,n,o+k*st) for k in range(count)])
        return np.frombuffer(b,dt,count*n,o).reshape(-1,n)
    def acc(i):
        a=j['accessors'][i]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; D={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}; dt=D[a['componentType']]
        arr=raw_(a['bufferView'],a.get('byteOffset',0),dt,n,a['count']).copy() if 'bufferView' in a else np.zeros((a['count'],n),dt)
        if 'sparse' in a:
            sp=a['sparse']; ix=raw_(sp['indices']['bufferView'],sp['indices'].get('byteOffset',0),D[sp['indices']['componentType']],1,sp['count']).ravel()
            arr[ix]=raw_(sp['values']['bufferView'],sp['values'].get('byteOffset',0),dt,n,sp['count'])
        return arr
    best=None
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        m=j['meshes'][nd['mesh']]; pr=m['primitives'][0]; c=j['accessors'][pr['attributes']['POSITION']]['count']
        if best is None or c>best[0]: best=(c,nd,m,pr)
    c,nd,m,pr=best; P=acc(pr['attributes']['POSITION']).astype(float); names=m.get('extras',{}).get('targetNames') or []
    T={names[k]:acc(t['POSITION']).astype(float) for k,t in enumerate(pr['targets'])}
    part=acc(pr['attributes']['_PART']).ravel() if '_PART' in pr['attributes'] else None
    eyes={}
    for nd2 in j['nodes']:
        if nd2.get('name','').lower() in ('eyeball_l','eyeball_r'):
            q=acc(j['meshes'][nd2['mesh']]['primitives'][0]['attributes']['POSITION']).astype(float)+np.array(nd2.get('translation',[0,0,0])); eyes[nd2['name'].lower()]=q
    return P,T,part,eyes,acc(pr['indices']).ravel().reshape(-1,3)
def sets(P,T,part,eyes):
    c={}
    for k,q in eyes.items(): c[k]=((q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2)
    ecy=(c['eyeball_l'][1]+c['eyeball_r'][1])/2; iod=np.hypot(c['eyeball_l'][0]-c['eyeball_r'][0],c['eyeball_l'][1]-c['eyeball_r'][1])*1000
    zMid=(P[:,2].min()+P[:,2].max())/2; jd=T['jawOpen'][:,1]
    col=(np.abs(P[:,0])<0.008)&(P[:,1]<ecy-0.045)&(P[:,1]>ecy-0.145)&(P[:,2]>zMid+0.04)&((part==0) if part is not None else True)
    up=np.where(col&(jd>-0.004))[0]; lo=np.where(col&(jd<-0.008))[0]; mid=np.where(col&(jd<=-0.004)&(jd>=-0.008))[0]
    uSeam=up[P[up,1]<ecy-0.060]; lMaxZ=P[lo,2].max(); lFront=lo[P[lo,2]>lMaxZ-0.006]; lRestY=P[lFront,1].max()
    uFront=uSeam[(P[uSeam,2]>lMaxZ-0.006)&(P[uSeam,1]>=lRestY-0.002)]
    return dict(ecy=ecy,iod=iod,col=np.where(col)[0],up=up,lo=lo,mid=mid,lFront=lFront,uFront=uFront,lRestY=lRestY,lMaxZ=lMaxZ)
if __name__=='__main__':
    peak=json.loads(sys.argv[1])
    for d in sys.argv[2:]:
        for t in ('film','rough'):
            P,T,part,eyes,F=load(f'{d}/vince-head.{t}.glb'); S=sets(P,T,part,eyes)
            Q=P+sum(w*T[k] for k,w in peak.items())
            u=S['uFront']; l=S['lFront']; iu=u[np.argmin(Q[u,1])]; il=l[np.argmax(Q[l,1])]
            gap=max(0,(Q[iu,1]-Q[il,1])*1000)
            jd=T['jawOpen'][:,1]*1000
            print(d.split('/')[-1],t,'iod %.1f'%S['iod'],'col',len(S['col']),'up',len(S['up']),'lo',len(S['lo']),'between',len(S['mid']),'uFront',len(u),'lFront',len(l),'gap mm %.2f = %.4f iod'%(gap,gap/S['iod']))
            print('   upper pt',iu,'rest y %.1f z %.1f jd %.1f'%(P[iu,1]*1000,P[iu,2]*1000,jd[iu]),'| lower pt',il,'rest y %.1f z %.1f jd %.1f'%(P[il,1]*1000,P[il,2]*1000,jd[il]),'| lRestY %.1f lMaxZ %.1f'%(S['lRestY']*1000,S['lMaxZ']*1000))
            # the column's points by rest height, with their jawOpen dy
            o=S['col'][np.argsort(-P[S['col'],1])]
            print('   col by rest y (y,z,jd): '+' '.join('%.0f/%.0f/%.1f'%(P[i,1]*1000,P[i,2]*1000,jd[i]) for i in o if -0.150<P[i,1]<0.2)[:1500])
