# shp.py <glb>: how far each rest-face shape moves the brows' points
import sys, json, numpy as np, struct
sys.path.insert(0,'pipeline/heads/vince/generated')
import load
path=sys.argv[1]
j,acc=load.glb(path); P,T,part,node=load.mine(path)
hd=[n for n in j['nodes'] if n.get('name')=='head'][0]; m=j['meshes'][hd['mesh']]; names=m['extras']['targetNames']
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
def shape(nm):
    k=names.index(nm); D=[]
    for p in m['primitives']:
        d=sp(p['targets'][k]['POSITION']); D.append(np.c_[d[:,0],-d[:,2],d[:,1]])
    return np.vstack(D)
Ph=P[node=='head']; pt=part[node=='head']
rest=json.load(open('pipeline/heads/vince/presets.json'))['faces']['rest']
for sd,sel in (('R',(pt==7)&(Ph[:,0]<0)),('L',(pt==7)&(Ph[:,0]>0))):
    for nm,w in rest.items():
        D=shape(nm)[sel]*w*1000
        print(sd,nm,w,'mean',D.mean(0).round(2),'largest z',round(float(np.abs(D[:,2]).max()),2))
