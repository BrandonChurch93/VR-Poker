import json,struct,numpy as np,sys
def load(path):
    b=open(path,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin_=b[20+jl+8:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
        if st: 
            raw=np.frombuffer(bin_,dtype='u1',count=st*a['count'],offset=off).reshape(a['count'],st)[:,:np.dtype(dt).itemsize*n]; return np.ascontiguousarray(raw).view(dt).reshape(a['count'],n)
        return np.frombuffer(bin_,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
    return j,acc
if __name__=='__main__':
    j,acc=load(sys.argv[1])
    for m in j['materials']: print(json.dumps(m)[:600])
    print('textures',j.get('textures'),'images',[{k:v for k,v in i.items()} for i in j.get('images',[])],'samplers',j.get('samplers'))
    for me in j['meshes']:
        for pr in me['primitives']:
            if j['materials'][pr['material']]['name']!='clay_head': continue
            at=pr['attributes']; print(list(at))
            u1=acc(at['TEXCOORD_1'])*1024; part=acc(at['_PART'])[:,0].astype(int) if '_PART' in at else None
            for p in sorted(set(part)): 
                q=u1[part==p]; print('part',p,len(q),'x',q[:,0].min().round(1),q[:,0].max().round(1),'y',q[:,1].min().round(2),q[:,1].max().round(2),'n y<16:',int((q[:,1]<16).sum()),'y<24:',int((q[:,1]<24).sum()),'y<32:',int((q[:,1]<32).sum()),'y>992',int((q[:,1]>992).sum()))
