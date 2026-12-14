import subprocess, re, collections, time, os, sys
G='/dev/shm/b7786.git'; B='07307998cb2eca1b0b812caa47e09c7a6c1c002a'
def git(*a, ok=(0,)):
    p=subprocess.run(['git','-C',G,*a],capture_output=True,text=True)
    return p.returncode,p.stdout,p.stderr
def owner(ref):
    if ref.startswith('twentyone/'): return 'twentyone (second table)'
    if ref.startswith('scratch/'):
        n=ref[len('scratch/'):]
        m=re.match(r'([a-z_0-9]+?)(?:-|$)',n); k=m.group(1) if m else n
        return 'scratch/'+k
    if ref.startswith('agent/'):
        n=ref[len('agent/'):]
        for pat in (r'^(blender-[a-z]+)',r'^(head-[a-z]+(?:-second)?)',r'^(whole-game)',r'^(world-light)',r'^(sal2?)',r'^(faces)',r'^(ui)',r'^(men[a-z_-]*?)-',r'^([a-z0-9]+-[a-z0-9]+)'):
            m=re.match(pat,n)
            if m: return 'agent/'+m.group(1)
        return 'agent/'+n
    return ref.split('/')[0]
rows=[l.rstrip('\n').split('\t') for l in open('/dev/shm/b7786_rows_all.tsv')]
full={}
for l in open('/dev/shm/b7786_class.txt'):
    c,sha,ref=l.split(); full[(sha[:12],ref.replace('refs/heads/',''))]=sha
out=[]; P=out.append
t0=time.time()
# (i)
conf=[r for r in rows if len(r)>10 and r[10].startswith('CONFLICT')]
byfile=collections.Counter(); who=collections.defaultdict(collections.Counter); npaths=0
for r in conf:
    sha=full[(r[0],r[1])]
    rc,o,e=git('merge-tree','--write-tree','--name-only','--no-messages',B,sha)
    assert rc==1,(r,rc,e)
    names=[x for x in o.split('\n')[1:] if x]
    assert len(names)==int(r[10].split()[1]),(r,names)
    for n in set(names):
        byfile[n]+=1; who[n][owner(r[1])]+=1; npaths+=1
t1=time.time()
P('## (i) The 134 conflicts by file (MEASURED)\n')
P(f'- {len(conf)} heads in conflict with 07307998; `git merge-tree --write-tree --name-only --no-messages 07307998 <top>` asked again for each, {t1-t0:.0f} s. The count of paths of each agrees with the row made before.')
P(f'- {len(byfile)} different files are in conflict in at least one head; {npaths} head-and-file pairs in all.')
P('- Owner: read from the branch\'s name only (the folder and the first word or words of the name); STATED, not checked against any commit.')
P('- The fifteen files most often in conflict: file | heads in conflict there | whose (owner: heads).\n')
for n,c in byfile.most_common(15):
    P(f'  - {n} | {c} | '+', '.join(f'{k}: {v}' for k,v in who[n].most_common()))
tie=[n for n,c in byfile.items() if c==byfile.most_common(15)[-1][1]]
P(f'\n- The fifteenth stands at {byfile.most_common(15)[-1][1]} heads; {len(tie)} files stand at that count, so the cut at fifteen is by the order git gave where counts are equal.')
P('- The 134 by owner: '+', '.join(f'{k}: {v}' for k,v in collections.Counter(owner(r[1]) for r in conf).most_common())+'.')
ps=collections.Counter(int(r[10].split()[1]) for r in conf)
P('- By count of paths in conflict: '+', '.join(f'{k} paths: {v} heads' for k,v in sorted(ps.items()))+'.\n')
# (ii)
t2=time.time()
P('## (ii) The plan of record\'s three, one on another on 07307998, by merge-tree (MEASURED)\n')
P('- Order (B7221): 72216020e0bc411bb94adf5055831f0e3708d7e1, then de06a74eb0de3a74bcb5018bb782707dc51cdf6b, then ff16c96a485b0334fda4c5d30cebbd7f64983f07. Each step: `git merge-tree --write-tree --name-only <the step before> <top>`; the tree of a step is given two parents by `git commit-tree` so that the next step finds its merge-base as a real merge would. The commits so made are objects in the store apart only; no ref names them; they go with the store.')
cur=B; chain=[]
for T in ('72216020e0bc411bb94adf5055831f0e3708d7e1','de06a74eb0de3a74bcb5018bb782707dc51cdf6b','ff16c96a485b0334fda4c5d30cebbd7f64983f07'):
    rc,o,e=git('merge-tree','--write-tree','--name-only','--no-messages',cur,T)
    lines=[x for x in o.split('\n') if x]; tree=lines[0]; names=lines[1:]
    env=dict(os.environ,GIT_AUTHOR_NAME='x',GIT_AUTHOR_EMAIL='x@x',GIT_COMMITTER_NAME='x',GIT_COMMITTER_EMAIL='x@x',GIT_AUTHOR_DATE='2026-12-14T00:00:00Z',GIT_COMMITTER_DATE='2026-12-14T00:00:00Z')
    p=subprocess.run(['git','-C',G,'commit-tree',tree,'-p',cur,'-p',T,'-m','b7795 reading only'],capture_output=True,text=True,env=env)
    new=p.stdout.strip(); assert new,p.stderr
    rc2,ns,_=git('diff','--numstat',cur,new,'--','src','tests','tools','config')
    a=sum(int(x.split('\t')[0]) for x in ns.strip().split('\n') if x and x[0]!='-'); d=sum(int(x.split('\t')[1]) for x in ns.strip().split('\n') if x and x[0]!='-'); nf=len([x for x in ns.strip().split('\n') if x])
    P(f'  - on {cur[:12] if cur==B else "the step before"}: {T[:12]}: exit {rc}, conflicts {"none" if rc==0 else ", ".join(names)}; tree {tree}; lines in / out / files against the step before (src, tests, tools, config): {a} / {d} / {nf}.')
    chain.append((T,tree,new)); cur=new
rc,ns,_=git('diff','--numstat',B,cur); allf=[x for x in ns.strip().split('\n') if x]
rc,ns4,_=git('diff','--numstat',B,cur,'--','src','tests','tools','config'); f4=[x for x in ns4.strip().split('\n') if x]
P(f'- The last tree against 07307998: {len(allf)} files in all, {len(f4)} under the four folders: '+'; '.join(f"{x.split(chr(9))[2]} {x.split(chr(9))[0]} / {x.split(chr(9))[1]}" for x in f4)+'.')
P(f'- The tree of the last step: {chain[-1][1]}. Whether it compiles or passes a test: UNKNOWN; nothing was run.')
# other orders give same tree?
import itertools
trees=set()
for perm in itertools.permutations(['72216020e0bc411bb94adf5055831f0e3708d7e1','de06a74eb0de3a74bcb5018bb782707dc51cdf6b','ff16c96a485b0334fda4c5d30cebbd7f64983f07']):
    c=B; okp=True
    for T in perm:
        rc,o,e=git('merge-tree','--write-tree','--name-only','--no-messages',c,T); tr=o.split('\n')[0]
        if rc!=0: okp=False
        p=subprocess.run(['git','-C',G,'commit-tree',tr,'-p',c,'-p',T,'-m','b7795 reading only'],capture_output=True,text=True,env=env); c=p.stdout.strip()
    trees.add((tr,okp))
P(f'- The six orders of the three: {len(set(t for t,_ in trees))} different last tree(s), conflicts in {sum(1 for _,o in trees if not o)} of them. So by merge-tree the order does not change the tree.' if len(set(t for t,_ in trees))==1 else f'- The six orders of the three give {len(set(t for t,_ in trees))} different last trees.')
# 50 behind
S='ff16c96a485b0334fda4c5d30cebbd7f64983f07'
rc,o,_=git('rev-list','--parents',f'{S}..{B}'); commits=[l.split() for l in o.strip().split('\n')]
files=('src/scenes/sal/built/man.ts','src/scenes/sal/built/wrist.ts')
hits=[]; merges=0
for c in commits:
    sha=c[0]; par=c[1:]
    if len(par)>1: merges+=1
    rc,ns,_=git('diff','--numstat',par[0],sha,'--',*files)
    if ns.strip():
        rc,sub,_=git('log','-1','--format=%s',sha)
        hits.append((sha,len(par)>1,ns.strip().replace('\n','; ').replace('\t',' '),sub.strip()[:110]))
P(f'\n- ff16c96a stands {len(commits)} commits behind 07307998 (`git rev-list ff16c96a..07307998`), {merges} of them merges. Each read against its first parent for src/scenes/sal/built/man.ts and src/scenes/sal/built/wrist.ts: {len(hits)} touch one or both:')
for sha,m,ns,sub in hits:
    P(f'  - {sha[:12]}{" (merge; read against its first parent)" if m else ""}: {ns} | "{sub}"')
rc,ns,_=git('diff','--numstat','47016648d340',B,'--',*files)
P('- From ff16c96a\'s merge-base 47016648d340 to 07307998, those two files (in / out): '+(ns.strip().replace('\n','; ').replace('\t',' ') or 'no change')+'. The merge-tree of step three joined both sides of man.ts without a conflict.')
t3=time.time()
# (iii)
P('\n## (iii) The three pairs that conflict: the lines, by merge-tree\'s own print (MEASURED)\n')
P('- For each pair: `git merge-tree --write-tree <first> <second>`; the file read from the tree it wrote (`git show <tree>:<path>`), with git\'s own marks. A block runs from `<<<<<<<` to `>>>>>>>`; the first side\'s lines stand above `=======`, the second side\'s below.\n')
N={'f7018a58':'f7018a58be2ca9d6548c5baf4c1cb15bb38b03db','de06a74e':'de06a74eb0de3a74bcb5018bb782707dc51cdf6b','8f1ae744':'8f1ae74424488a8ab1e6cb10cb2056ceaf8edd8b','1679c4e3':'1679c4e3fd34e71cf96f8d71d0fc7d403cced40a','cea4e0a2':'cea4e0a2e40120d78feac39d937323b3aaa19a4a'}
blocks_txt=[]
for a,b,path in (('f7018a58','de06a74e','src/scenes/men/reach.ts'),('8f1ae744','1679c4e3','src/scenes/table/money.ts'),('8f1ae744','cea4e0a2','src/scenes/table/money.ts')):
    rc,o,e=git('merge-tree','--write-tree',N[a],N[b]); tree=o.split('\n')[0]
    msgs=[x for x in o.split('\n') if x.startswith('CONFLICT') or x.startswith('Auto-merging')]
    rc2,txt,_=git('show',f'{tree}:{path}'); L=txt.split('\n')
    blocks=[]; i=0
    while i<len(L):
        if L[i].startswith('<<<<<<< '):
            s=i; mid=None
            while not L[i].startswith('>>>>>>> '):
                if L[i].startswith('=======') and mid is None: mid=i
                i+=1
            blocks.append((s,mid,i))
        i+=1
    s1=sum(m-s-1 for s,m,e2 in blocks); s2=sum(e2-m-1 for s,m,e2 in blocks)
    P(f'- {a} (first) with {b} (second), {path}: exit {rc}; tree {tree}; {len(blocks)} block(s) in conflict; lines of the first side {s1}, of the second side {s2}. Git\'s words: '+' | '.join(msgs)[:300])
    for k,(s,m,e2) in enumerate(blocks,1):
        P(f'  - block {k}: at line {s+1} of the joined file; first side {m-s-1} lines, second side {e2-m-1} lines.')
    blocks_txt.append((a,b,path,[(s,m,e2,L[s:e2+1]) for s,m,e2 in blocks]))
P('\nThe blocks as git printed them (a side over 14 lines is cut to its first 6 and last 4 lines, the cut said):\n')
for a,b,path,bl in blocks_txt:
    for k,(s,m,e2,ls) in enumerate(bl,1):
        P(f'{a} with {b}, {path}, block {k}:\n\n```')
        first=ls[1:m-s]; second=ls[m-s+1:-1]
        def cut(x): return x if len(x)<=14 else x[:6]+[f'      [... {len(x)-10} lines not printed here ...]']+x[-4:]
        for l in [ls[0]]+cut(first)+[ls[m-s]]+cut(second)+[ls[-1]]: P(l[:200])
        P('```\n')
t4=time.time()
# (iv)
P('## (iv) The 366 that lay without a conflict (MEASURED)\n')
noc=[r for r in rows if len(r)>10 and r[10].startswith('NO CONFLICT')]
stat=[]
for r in noc:
    p=f'/dev/shm/b7786_detail/{r[0]}.txt.ns'; a=d=nf=sa=sd=sf=0
    for l in open(p):
        x=l.rstrip('\n').split('\t')
        if len(x)<3: continue
        ia=0 if x[0]=='-' else int(x[0]); idl=0 if x[1]=='-' else int(x[1])
        a+=ia; d+=idl; nf+=1
        if x[2].startswith('src/'): sa+=ia; sd+=idl; sf+=1
    stat.append((r,a,d,nf,sa,sd,sf))
withsrc=[s for s in stat if s[6]>0]; four0=[s for s in stat if s[3]==0]
P(f'- {len(noc)} heads lay on 07307998 without a conflict. Read from the numstat kept for each (its merge-base to its top; src, tests, tools, config): {len(withsrc)} change at least one file under src; {len(noc)-len(withsrc)} change none under src; of those, {len(four0)} change nothing under any of the four folders (papers, pictures or tools elsewhere).')
P('- Those that change src, by owner (from the branch\'s name, STATED): '+', '.join(f'{k}: {v}' for k,v in collections.Counter(owner(s[0][1]) for s in withsrc).most_common())+'.')
P('- The twenty with the most lines of their own under the four folders (in + out since the merge-base): top | branch | owner | commits ahead / behind | four folders in / out / files | of that under src in / out / files.\n')
for s in sorted(stat,key=lambda s:-(s[1]+s[2]))[:20]:
    r=s[0]; P(f'  - {r[0]} | {r[1]} | {owner(r[1])} | {r[3]} / {r[4]} | {s[1]} / {s[2]} / {s[3]} | {s[4]} / {s[5]} / {s[6]}')
P('\n- The same twenty by owner: '+', '.join(f'{k}: {v}' for k,v in collections.Counter(owner(s[0][1]) for s in sorted(stat,key=lambda s:-(s[1]+s[2]))[:20]).most_common())+'.')
P('- A head that stands on another head of the list carries that head\'s lines too: the lines are counted since the merge-base with 07307998, not since the head it stands on.')
t5=time.time()
P(f'\n## Seconds of git, against the forecast (MEASURED)\n\n- (i) {t1-t0:.0f} s (forecast 200); (ii) {t3-t2:.0f} s (forecast 15); (iii) {t4-t3:.0f} s (forecast 10); (iv) {t5-t4:.0f} s (forecast 5). Sum {t5-t0:.0f} s against 230 forecast, bound 345.')
open('/dev/shm/b7795/body.md','w').write('\n'.join(out)+'\n')
print('ok',round(t5-t0),'s')
