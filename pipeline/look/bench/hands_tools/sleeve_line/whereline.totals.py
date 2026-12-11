import re
L=[l for l in open('whereline.ad2d9f1e.txt') if re.match(r'^WHERELINE \S+ \d+: (held|NEVER HELD)',l)]
rec={}
for l in open('/tmp/wp/fo36/wherecloth.ad2d9f1e.txt'):
    m=re.match(r"^WHERECLOTH (\S+) (\d+): .*at the grasp: (\d+) samples inside, ([\d.]+) to ([\d.]+) mm from the wrist's point",l)
    if m: rec[(m[1],m[2])]=(m[3],m[4],m[5])
sp=r"(\d+) samples inside, ([\d.]+) to ([\d.]+) mm along the sleeve, (\d+) of them past the elbow; THE DEEPEST ([\d.]+) mm in \(([\d.]+) mm under the top\), ([\d.]+) mm along the sleeve, (PAST|BEFORE) the elbow, ring (\d+)"
rows=[]; c1=0; c2=0; c3=0
for l in L:
    m=re.match(r'^WHERELINE (\S+) (\d+):',l); k=(m[1],m[2])
    f=re.search(r'C1 FAILED \((\d+) samples, ([\d.]+) to ([\d.]+); the record (\d+), ([\d.]+) to ([\d.]+)\)',l)
    if f and (f[1],f[2],f[3])==(f[4],f[5],f[6])==rec[k]: c1+=1
    c2+= 'C2 held' in l; c3+='C3 held' in l
    t=float(re.search(r"sleeve's own turn ([\d.]+) deg",l)[1])
    s=re.findall(sp,l); assert len(s)==3,(k,len(s))
    rows.append((m[1],t,s,'NO sample' in l))
print('lines',len(L),'C1 numbers equal the record in',c1,'C2',c2,'C3',c3,'no-sample lines',sum(r[3] for r in rows))
def rng(a): return '%.2f to %.2f'%(min(a),max(a))
def T(ss):
    n=len(ss)
    return 'inside in %d of %d; nearest %s; farthest %s; past in part %d, wholly %d; deepest %s mm in, %s mm along, PAST in %d, rings %d to %d'%(sum(int(s[0])>0 for s in ss),n,rng([float(s[1]) for s in ss]),rng([float(s[2]) for s in ss]),sum(int(s[3])>0 for s in ss),sum(s[3]==s[0] for s in ss),rng([float(s[4]) for s in ss]),rng([float(s[6]) for s in ss]),sum(s[7]=='PAST' for s in ss),min(int(s[8]) for s in ss),max(int(s[8]) for s in ss))
for name in ['bottle_rocket','dice','darts','quarters','flare','ALL']:
    rs=[r for r in rows if name=='ALL' or r[0]==name]
    print('TOTAL',name,len(rs),'turn',rng([r[1] for r in rs]))
    for i,w in enumerate(['GRASP','TO 0','TO 14']): print('  ',w,T([r[2][i] for r in rs]))
