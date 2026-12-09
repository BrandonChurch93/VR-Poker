"""dish.py <glb> : head points that stand in front of the ball's own surface, in the file's frame (node rotation applied) and as a reader that drops the node's rotation holds the ball"""
import sys, json, struct, numpy as np
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[20+n+8:]
CT={5126:('f',4),5123:('H',2),5125:('I',4),5121:('B',1),5120:('b',1),5122:('h',2)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; t,s=CT[a['componentType']]; k=NC[a['type']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',s*k)
    if st==s*k: return np.frombuffer(bin_,dtype='<'+t,count=a['count']*k,offset=off).reshape(a['count'],k).astype(float if t=='f' else np.int64)
    return np.array([np.frombuffer(bin_,dtype='<'+t,count=k,offset=off+j*st) for j in range(a['count'])]).astype(float)
def q2m(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
nodes={nd.get('name'):nd for nd in g['nodes']}
def mesh(name):
    m=g['meshes'][nodes[name]['mesh']]; P=[];T=[];o=0
    for pr in m['primitives']:
        p=acc(pr['attributes']['POSITION']); t=acc(pr['indices']).reshape(-1,3)+o; P.append(p);T.append(t);o+=len(p)
    return np.vstack(P),np.vstack(T)
HP,HT=mesh('head')
print({k:(v.get('translation'),v.get('rotation')) for k,v in nodes.items() if k and ('eye' in k or k=='head')})
for nm in ('eyeball_L','eyeball_R'):
    nd=nodes[nm]; c=np.array(nd.get('translation',[0,0,0])); R=q2m(nd.get('rotation',[0,0,0,1])); BP,BT=mesh(nm)
    d=BP/np.linalg.norm(BP,axis=1)[:,None]; r=np.linalg.norm(BP,axis=1); rho=np.degrees(np.arccos(np.clip(d[:,2],-1,1)))
    # the ball's radius by angle from its own axis (it is a figure of turning, nearly): the least radius in each 0.5 degree ring
    bins=np.arange(0,106,0.5); prof=np.array([r[(rho>=a-0.75)&(rho<a+1.25)].min() if ((rho>=a-0.75)&(rho<a+1.25)).any() else np.nan for a in bins]); ok=~np.isnan(prof); prof=np.interp(bins,bins[ok],prof[ok])
    for label,Rm in (('file frame',R),('rotation dropped',np.eye(3))):
        v=(HP-c)@Rm   # into the ball's local frame
        hr=np.linalg.norm(v,axis=1); hrho=np.degrees(np.arccos(np.clip(v[:,2]/np.maximum(hr,1e-9),-1,1)))
        m=(hrho<40)&(hr<0.0285)
        surf=np.interp(hrho,bins,prof); front=m&(hr>surf-1e-4)
        print(nm,label,'head points within 40 deg of the axis and inside 28.5 mm:',int(m.sum()),'| at or in front of the ball there (0.1 mm):',int(front.sum()),'| by angle',np.histogram(hrho[front],bins=[0,10,20,23,26,30,40])[0].tolist(),'| most in front mm',round(float((hr-surf)[front].max()*1e3),2) if front.any() else None)
