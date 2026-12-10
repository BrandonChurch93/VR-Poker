import re,glob,os,collections
A='out/work/men/b5875/read/'; R='out/work/men/b5921/read/'
def load(p):
    t=re.sub(r'\x1b\[[0-9;]*m','',open(p,errors='replace').read())
    m=re.findall(r'^\s*Tests\s+(.*?)\s*\(\d+\)\s*$',t,re.M)
    ls=[re.sub(r'\b\d+(\.\d+)?\s?(ms|s|us)\b','T',l.rstrip()).strip() for l in t.splitlines()]
    fails=[re.sub(r'\s+T$','',l) for l in ls if l.startswith('×') or 'AssertionError' in l]
    meas=[l for l in ls if 'MEASURED' in l]
    return (m[-1] if m else None), fails, meas
got={}; diffc=[]; difff=[]; diffm=[]; tot=collections.Counter(); new={}
for p in sorted(glob.glob(R+'*.joined.raw.txt')):
    f=os.path.basename(p)[:-len('.joined.raw.txt')]
    if f=='tsc': continue
    c,fl,me=load(p)
    if c is None: continue
    o=A+f+'.lean.raw.txt'
    if not os.path.exists(o): new[f]=c; continue
    c0,fl0,me0=load(o); got[f]=c
    for n,w in re.findall(r'(\d+) (failed|passed|expected fail)',c): tot[w]+=int(n)
    if c!=c0: diffc.append((f,c0,c))
    if fl!=fl0: difff.append(f)
    if me!=me0: diffm.append(f)
left=sorted(os.path.basename(p)[:-13] for p in glob.glob(A+'*.lean.raw.txt') if os.path.basename(p)[:-13] not in got and not os.path.basename(p).startswith('tsc'))
print('of the 76: read',len(got),'; counts differing:',diffc)
print('failed rows or words differing:',difff)
print('MEASURED lines differing (wall times struck):',diffm)
print('sum so far',dict(tot))
print('red:',[(k,v) for k,v in sorted(got.items()) if 'failed' in v])
print('beside the 76:',new)
print('left',len(left),', '.join(x[4:] if x.startswith('men.') else x for x in left))
