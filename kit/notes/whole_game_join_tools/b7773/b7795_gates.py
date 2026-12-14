# B7795: on paper only. Reads text of the standing tree at 07307998 and the held record of the unit whole. Runs no test, no type check, no git write.
import re, os, json, gzip, sys
R='/home/user/workspace/VR-Poker'
N='/home/user/workspace/VR-Poker-hb/kit/notes/whole_game_join_tools/b6986'
def files(top):
    out=[]
    for dp,dn,fn in os.walk(os.path.join(R,top)):
        dn[:]=[d for d in dn if d!='node_modules']
        for f in fn:
            if f.endswith(('.ts','.tsx','.mjs','.js','.mts')): out.append(os.path.relpath(os.path.join(dp,f),R))
    return out
allf=files('src')+files('tests')+files('tools')+files('pipeline')
S=set(allf)
pat=re.compile(r'''(?:from\s*|import\s*\(\s*|import\s+|require\(\s*)["']([^"']+)["']''')
def resolve(f,spec):
    if not spec.startswith('.'): return None
    spec=spec.split('?')[0]
    b=os.path.normpath(os.path.join(os.path.dirname(f),spec))
    c=[b,b+'.ts',b+'.tsx',b+'.mjs',b+'.js',b+'/index.ts']
    if b.endswith('.js'): c.append(b[:-3]+'.ts')
    for x in c:
        if x in S: return x
    return None
G={}; unres=0
for f in allf:
    try: s=open(os.path.join(R,f),encoding='utf-8',errors='replace').read()
    except Exception: continue
    d=set()
    for m in pat.finditer(s):
        r=resolve(f,m.group(1))
        if r: d.add(r)
        elif m.group(1).startswith('.') and not m.group(1).split('?')[0].endswith(('.json','.glsl','.css','.png','.glb','.wav','.mp3','.txt','.csv','.md','.svg','.html','.ktx2','.bin','.hdr','.jpg','.webp','.ogg')): unres+=1
    G[f]=d
def reach(f,seen=None):
    seen=set(); st=[f]
    while st:
        x=st.pop()
        for y in G.get(x,()):
            if y not in seen: seen.add(y); st.append(y)
    return seen
vc=open(os.path.join(R,'vite.config.ts')).read()
def lst(name):
    a=vc.index('const '+name+' = ['); b=vc.index('\n];',a)
    return set(re.findall(r'^\s*"(tests/[^"]+)"',vc[a:b],re.M))
BR=lst('BROWSER_TESTS'); NI=lst('NIGHT_TESTS')
tests=[f for f in allf if f.startswith('tests/') and f.endswith('.test.ts')]
RE={t:reach(t) for t in tests}
uw=json.load(gzip.open(N+'/unit_whole.07307998.json.gz'))
dur={}; st={}
for t in uw['testResults']:
    n=os.path.relpath(t['name'],R); dur[n]=(float(t['endTime'])-float(t['startTime']))/1000; st[n]=t['status']
links=[('72216020','the second table\'s',['src/scenes/table/draw.ts']),('de06a74e','the men\'s',['src/scenes/men/reach.ts']),('ff16c96a','Sal\'s scene\'s',['src/scenes/sal/built/man.ts','src/scenes/sal/built/wrist.ts'])]
out=dict(nfiles=len(allf),ntests=len(tests),browser=len(BR),nights=len(NI),unres=unres,uw_files=len(dur),uw_sum=sum(dur.values()),links=[])
for sha,own,chg in links:
    direct=[t for t in tests if any(c in G[t] for c in chg)]
    trans=[t for t in tests if any(c in RE[t] for c in chg)]
    def cls(L):
        b=[t for t in L if t in BR]; n=[t for t in L if t in NI and t not in BR]; u=[t for t in L if t not in BR and t not in NI]
        return b,n,u
    row=dict(sha=sha,owner=own,changed=chg,direct=len(direct),trans=len(trans))
    for nm,L in (('direct',direct),('trans',trans)):
        b,n,u=cls(L)
        inuw=[t for t in L if t in dur]
        row[nm+'_browser']=len(b); row[nm+'_nights']=len(n); row[nm+'_unit']=len(u)
        row[nm+'_in_uw']=len(inuw); row[nm+'_uw_secs']=sum(dur[t] for t in inuw)
        row[nm+'_uw_failed']=sorted(t for t in inuw if st[t]!='passed')
        row[nm+'_not_in_uw']=len(L)-len(inuw)
    row['trans_list']=sorted(trans); row['direct_list']=sorted(direct)
    row['top5']=sorted(((round(dur[t],1),t) for t in trans if t in dur),reverse=True)[:5]
    out['links'].append(row)
alltr=set(); 
for r in out['links']: alltr|=set(r['trans_list'])
out['union_trans']=len(alltr); out['union_in_uw']=len([t for t in alltr if t in dur]); out['union_uw_secs']=sum(dur[t] for t in alltr if t in dur)
json.dump(out,open('/dev/shm/b7795/gates.json','w'),indent=1)
print({k:v for k,v in out.items() if k!='links'})
for r in out['links']: print({k:v for k,v in r.items() if not k.endswith('_list')})
