import json,struct,sys,hashlib
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+m]
def acc(j,bin,i):
    a=j['accessors'][i]; out=b''
    if 'bufferView' in a:
        v=j['bufferViews'][a['bufferView']]; out+=bin[v.get('byteOffset',0)+a.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    if 'sparse' in a:
        s=a['sparse']
        for k in ('indices','values'):
            v=j['bufferViews'][s[k]['bufferView']]; out+=bin[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    return hashlib.sha1(out).hexdigest()+str(a['count'])
def sig(p):
    j,bin=load(p); pos=[];oth={}
    for m in j['meshes']:
        for pr in m['primitives']:
            pos.append(acc(j,bin,pr['attributes']['POSITION']))
            pos.append(acc(j,bin,pr['indices']))
            for t in pr.get('targets',[]): pos.append(acc(j,bin,t['POSITION']))
            for k,v in pr['attributes'].items():
                if k!='POSITION': oth.setdefault(k,[]).append(acc(j,bin,v))
    return pos,oth,[n.get('translation') for n in j['nodes']],[ (i.get('mimeType'),j['bufferViews'][i['bufferView']]['byteLength']) for i in j.get('images',[])]
for a,b in ((sys.argv[1],sys.argv[2]),(sys.argv[3],sys.argv[4])):
    A=sig(a);B=sig(b)
    print(a.split('/')[-1],'position+index+shape accessors',len(A[0]),'same' if A[0]==B[0] else 'DIFFER', '| nodes same',A[2]==B[2])
    for k in A[1]: print('  ',k,'same' if A[1][k]==B[1].get(k) else 'differs')
    print('  images',A[3],B[3])
