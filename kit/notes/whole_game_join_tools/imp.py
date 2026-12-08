#!/usr/bin/env python3
# usage: imp.py <base> <tip> <name> [extra test globs prefix ...]  -> writes /tmp/I_<name>_{unit,nights,browser}.txt ; lists read from the tip's vite.config.ts
import subprocess,sys,re,os
base,tip,name=sys.argv[1:4]; extra=sys.argv[4:]
def sh(*a): return subprocess.run(a,capture_output=True,text=True,cwd='/tmp/wt/m3').stdout
touched=[l for l in sh('git','diff','--name-only',base,tip).split('\n') if l and l not in os.environ.get('EXCL','').split(',')]
pats=set()
for f in touched:
    if f.startswith('tests/'): continue
    if f.startswith('src/'):
        p=re.sub(r'\.(ts|tsx|mjs|js)$','',f)
        for q in ('"',"'",'.ts','.js','`'): pats.add(p+q)
        if p.endswith('/index'):
            for q in ('"',"'"): pats.add(p[:-6]+q)
    elif f.startswith('tools/') or f.startswith('pipeline/') or f.startswith('kit/'): pats.add(re.sub(r'\.(ts|mjs|js|py)$','',f))
    elif f.startswith('public/'): pats.add(os.path.basename(f))
    elif f.startswith('config/'): pats.add(f)
    elif f in('vite.config.ts','package.json','package-lock.json'): pass
    else: pats.add(f)
fs=set(f for f in touched if f.startswith('tests/') and f.endswith('.test.ts'))
if pats:
    open('/tmp/imp_pat.txt','w').write('\n'.join(sorted(pats))+'\n')
    out=sh('git','grep','-l','-F','-f','/tmp/imp_pat.txt',tip,'--','tests/*.test.ts')
    fs|=set(l.split(':',1)[1] for l in out.split('\n') if l)
alltests=[l for l in sh('git','ls-tree','--name-only',tip,'tests/').split('\n') if l.endswith('.test.ts')]
for g in extra: fs|=set(t for t in alltests if t.startswith(g))
vc=sh('git','show',tip+':vite.config.ts')
def lst(nm):
    m=re.search(r'const '+nm+r' = \[(.*?)\n\];',vc,re.S); return set(re.findall(r'^\s*"(tests/[^"]+)"',m.group(1),re.M))
B=lst('BROWSER_TESTS'); N=lst('NIGHT_TESTS')
u=sorted(f for f in fs if f not in B and f not in N); n=sorted(f for f in fs if f in N); b=sorted(f for f in fs if f in B)
for k,v in(('unit',u),('nights',n),('browser',b)): open(f'/tmp/I_{name}_{k}.txt','w').write(' '.join(v))
print(name,'touched',len(touched),'src pats',len(pats),'| unit',len(u),'nights',len(n),'browser',len(b),'| lists B',len(B),'N',len(N))
print(' browser:',' '.join(b)); print(' nights:',' '.join(n))
