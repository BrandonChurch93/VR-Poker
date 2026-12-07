import sys, json, struct, hashlib
def rd(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+m]
a,ab=rd(sys.argv[1]); b,bb=rd(sys.argv[2])
print('bin', len(ab), len(bb), hashlib.sha1(ab).hexdigest()[:8], hashlib.sha1(bb).hexdigest()[:8])
def walk(x,y,path=''):
    if type(x)!=type(y): print(path, 'type'); return
    if isinstance(x,dict):
        for k in sorted(set(x)|set(y)):
            if k not in x or k not in y: print(path+'/'+k, 'only in', 'A' if k in x else 'B', str(x.get(k,y.get(k)))[:160])
            else: walk(x[k],y[k],path+'/'+k)
    elif isinstance(x,list):
        if len(x)!=len(y): print(path,'len',len(x),len(y)); return
        for i,(p,q) in enumerate(zip(x,y)): walk(p,q,path+'/%d'%i)
    elif x!=y: print(path, str(x)[:100], '|', str(y)[:100])
import io,contextlib
s=io.StringIO()
with contextlib.redirect_stdout(s): walk(a,b)
L=s.getvalue().splitlines(); print(len(L),'json differences'); print('\n'.join(L[:25]))
# per bufferView compare
if len(a['bufferViews'])==len(b['bufferViews']):
    d=[]
    for i,(u,v) in enumerate(zip(a['bufferViews'],b['bufferViews'])):
        x=ab[u.get('byteOffset',0):u.get('byteOffset',0)+u['byteLength']]; y=bb[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        if x!=y: d.append(i)
    print('bufferViews differing', len(d), d[:30])
