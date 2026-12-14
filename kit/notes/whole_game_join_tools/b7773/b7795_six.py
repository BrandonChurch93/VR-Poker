import subprocess, json, os, re, time
R='/home/user/workspace/VR-Poker'; B='07307998cb2eca1b0b812caa47e09c7a6c1c002a'
env=dict(os.environ,GIT_ALTERNATE_OBJECT_DIRECTORIES='/dev/shm/b7211/objects')
def gh(path):
    p=subprocess.run(['gh','api',path],capture_output=True,text=True)
    if p.returncode: raise SystemExit(path+' '+p.stderr[:200])
    return json.loads(p.stdout)
def held(shas):
    p=subprocess.run(['git','-C',R,'cat-file','--batch-check'],input='\n'.join(shas)+'\n',capture_output=True,text=True,env=env)
    return {l.split()[0]:(not l.endswith('missing')) for l in p.stdout.strip().split('\n')}
def lstree(c):
    p=subprocess.run(['git','-C',R,'ls-tree','-r',c],capture_output=True,text=True,env=env)
    if p.returncode: return None
    d={}
    for l in p.stdout.split('\n'):
        if not l: continue
        meta,path=l.split('\t',1); d[path]=meta.split()[2]
    return d
base=lstree(B)
def owner(ref):
    if ref.startswith('scratch/'): return 'scratch/'+re.match(r'([a-z_0-9]+)',ref[8:]).group(1)
    m=re.match(r'agent/(head-donnie(?:-second)?|mouth-[a-z]+)',ref); return 'agent/'+m.group(1) if m else ref
four=('src/','tests/','tools/','config/')
rows=[]; t0=time.time(); U={}
for l in open('/dev/shm/b7795/seventeen.txt'):
    sha,ref=l.split()
    c=gh(f'repos/BrandonChurch93/VR-Poker/compare/{B}...{sha}?per_page=1')
    t=gh(f'repos/BrandonChurch93/VR-Poker/git/trees/{sha}?recursive=1')
    blobs=[(e['path'],e['sha'],e.get('size',0)) for e in t['tree'] if e['type']=='blob']
    h=held([b[1] for b in blobs])
    miss=[b for b in blobs if not h.get(b[1],False)]
    m4=[b for b in miss if b[0].startswith(four)]
    for b in miss: U[b[1]]=b[2]
    mb=c['merge_base_commit']['sha']; mbt=lstree(mb)
    both=None; bothmb=None; d4=None
    top={p:s for p,s,_ in blobs}; size={p:z for p,_,z in blobs}
    if mbt is not None:
        chg_top={p for p in set(top)|set(mbt) if top.get(p)!=mbt.get(p)}
        chg_base={p for p in set(base)|set(mbt) if base.get(p)!=mbt.get(p)}
        bothp=[p for p in chg_top&chg_base if top.get(p)!=base.get(p)]
        both=len(bothp); bothmiss=[p for p in bothp if p in top and not h.get(top[p],False)]
        bothmb=sum(size[p] for p in bothmiss)/1048576
        d4=len([p for p in chg_top if p.startswith(four)])
    big=sorted(miss,key=lambda b:-b[2])[:3]
    rows.append(dict(sha=sha,ref=ref,owner=owner(ref),ahead=c['ahead_by'],behind=c['behind_by'],mb=mb,mb_held=mbt is not None,trunc=t.get('truncated'),nblobs=len(blobs),nmiss=len(miss),missmb=sum(b[2] for b in miss)/1048576,n4=len(m4),mb4=sum(b[2] for b in m4)/1048576,both=both,bothmb=bothmb,d4=d4,big=[(b[0],round(b[2]/1048576,1)) for b in big]))
    time.sleep(1)
json.dump(rows,open('/dev/shm/b7795/six.json','w'),indent=1)
print(round(time.time()-t0),'s'); print('UNION',len(U),round(sum(U.values())/1048576,1)); json.dump({'n':len(U),'mb':sum(U.values())/1048576,'secs':time.time()-t0},open('/dev/shm/b7795/six_union.json','w'))
for r in rows: print(r['sha'][:12],r['owner'],r['ahead'],r['behind'],r['mb'][:12],r['mb_held'],r['trunc'],r['nblobs'],r['nmiss'],round(r['missmb'],1),r['n4'],round(r['mb4'],2),r['both'],None if r['bothmb'] is None else round(r['bothmb'],1),r['d4'],r['big'][:1])
