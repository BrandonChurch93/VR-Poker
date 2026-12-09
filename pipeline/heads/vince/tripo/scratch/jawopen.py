import sys, json, numpy as np
sys.path.insert(0,'pipeline/heads/vince/generated')
import load
path=sys.argv[1]
j,acc=load.glb(path)
P,T,part,node=load.mine(path)
# head node targets
hd=[n for n in j['nodes'] if n.get('name')=='head'][0]; m=j['meshes'][hd['mesh']]
names=m['extras']['targetNames']; k=names.index('jawOpen')
import struct
raw=open(path,'rb').read(); n0=struct.unpack('<I',raw[12:16])[0]; bin_=raw[20+n0+8:]
def sp(i):
    a=j['accessors'][i]; d=np.zeros((a['count'],3))
    if 'bufferView' in a: d=acc(i).astype(float).copy()
    if 'sparse' in a:
        s_=a['sparse']; c=s_['count']
        bi=j['bufferViews'][s_['indices']['bufferView']]; bv=j['bufferViews'][s_['values']['bufferView']]
        dt={5123:'<u2',5125:'<u4',5121:'u1'}[s_['indices']['componentType']]
        ix=np.frombuffer(bin_,dt,c,bi.get('byteOffset',0)+s_['indices'].get('byteOffset',0))
        va=np.frombuffer(bin_,'<f4',c*3,bv.get('byteOffset',0)+s_['values'].get('byteOffset',0)).reshape(-1,3)
        d[ix]=va
    return d
D=[]
for p in m['primitives']:
    d=sp(p['targets'][k]['POSITION']); D.append(np.c_[d[:,0],-d[:,2],d[:,1]])
D=np.vstack(D); n=len(D); Ph=P[node=='head']; pt=part[node=='head']
assert len(Ph)==n
mm=1000
sk=pt==0
# mid-line skin points in the mouth's zone, front of face
mid=sk&(np.abs(Ph[:,0])<0.004)&(Ph[:,2]<-0.085)&(Ph[:,2]>-0.150)&(Ph[:,1]<-0.02)
z=Ph[mid,2]*mm; y=Ph[mid,1]*mm; dz=D[mid,2]*mm; dy=D[mid,1]*mm
o=np.argsort(-z)
print('mid-line skin, rest z, y, jawOpen dz, dy (mm)')
for i in o[::max(1,len(o)//40)]: print(round(z[i],1), round(y[i],1), round(dz[i],2), round(dy[i],2))
for nm,pp in (('lower teeth',2),('upper teeth',1),('tongue',3)):
    s=pt==pp
    if s.any(): print(nm,'mean dz',round(D[s,2].mean()*mm,2),'largest drop',round(D[s,2].min()*mm,2),'top z rest',round(Ph[s,2].max()*mm,1),'bottom z rest',round(Ph[s,2].min()*mm,1))
print('skin largest drop mm',round(D[sk,2].min()*mm,2),'at',np.round(Ph[sk][D[sk,2].argmin()]*mm,1))
