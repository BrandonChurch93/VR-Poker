import re,os,sys
D='out/work/men/b5997/d'; O='out/work/men/b5951/read'
order=[l.strip() for l in open(D+'/order.txt') if l.strip()]
def tests(p):
    if not os.path.exists(p): return None
    s=open(p,errors='replace').read()
    m=re.search(r'^ +Tests +(.*)$',s,re.M)
    ex=re.search(r'^EXIT (\d+)',s,re.M)
    if not m: return ('NO TESTS LINE',{}, ex.group(1) if ex else '?')
    d={k:int(n) for n,k in re.findall(r'(\d+) (failed|passed|expected fail|skipped|todo)',m.group(1))}
    return (re.sub(r' +',' ',m.group(1)).strip(), d, ex.group(1) if ex else '?')
tot={}; old={}; n=0; diff=[]; notread=[]
for f in order:
    t=tests(f'{D}/{f}.raw.txt')
    o=tests(f'{O}/{f}.bake.raw.txt') or tests(f'{O}/{f}.tip.raw.txt')
    if o:
        for k,v in o[1].items(): old[k]=old.get(k,0)+v
    if not t: notread.append(f); continue
    n+=1
    for k,v in t[1].items(): tot[k]=tot.get(k,0)+v
    if not o or t[0].split(' (')[0]!=o[0].split(' (')[0] or t[0]!=o[0]: diff.append(f'{f}: now {t[0]} (exit {t[2]}); on bc9d55e3 {o[0] if o else "no print"}')
print('files read',n,'of',len(order),'; sum now',tot,'rows',sum(tot.values()))
print('sum on bc9d55e3 (all 78)',old,'rows',sum(old.values()))
print('files with at least one failed:',[f for f in order if (tests(f'{D}/{f}.raw.txt') or ('',{}, ''))[1].get('failed')])
print('DIFFER FROM bc9d55e3:'); [print('  '+x) for x in diff]
print('NOT READ:',notread)
