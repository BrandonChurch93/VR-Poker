import sys,re,glob,os
R='out/work/men/b6016/r/'
for p in sorted(glob.glob(R+'*.raw.txt'), key=os.path.getmtime):
    s=open(p,errors='replace').read()
    name=os.path.basename(p)[:-8]
    t=re.search(r'^ +Tests +(.*)$',s,re.M); ex=re.search(r'^EXIT (\d+)',s,re.M)
    bad='WORKER DIED ' if 'Worker exited' in s or 'Unhandled' in s else ''
    print(f"== {name}: {bad}{t.group(1) if t else 'NO TESTS LINE'}; exit {ex.group(1) if ex else '?'}")
    L=s.split('\n')
    for i,l in enumerate(L):
        if l.startswith(' FAIL '):
            title=l.split(' > ')[-1][:150]
            err=L[i+1][:200] if i+1<len(L) else ''
            print('   FAIL:',title,'|',err)
        if '"seed ' in l and 'pinned' in l: print('   ',l.strip()[:160])
