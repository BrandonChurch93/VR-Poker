import re,os
D='out/work/men/b6036/d'; O='out/work/men/b5997/d'
order=[l.strip() for l in open(D+'/order.txt') if l.strip()]
def tests(p):
    if not os.path.exists(p): return None
    s=open(p,errors='replace').read()
    m=re.search(r'^ +Tests +(.*)$',s,re.M); ex=re.search(r'^EXIT (\d+)',s,re.M)
    if not m: return ('NO TESTS LINE',{}, ex.group(1) if ex else '?', 'Worker exited' in s)
    d={k:int(n) for n,k in re.findall(r'(\d+) (failed|passed|expected fail|skipped|todo)',m.group(1))}
    return (re.sub(r' +',' ',m.group(1)).strip(), d, ex.group(1) if ex else '?', 'Worker exited' in s)
tot={}; old={}; n=0; diff=[]; notread=[]; dead=[]
for f in order:
    if f=='scene.men.heads': continue
    t=tests(f'{D}/{f}.raw.txt'); o=tests(f'{O}/{f}.raw.txt')
    if o:
        for k,v in o[1].items(): old[k]=old.get(k,0)+v
    if not t: notread.append(f); continue
    n+=1
    if t[3]: dead.append(f)
    for k,v in t[1].items(): tot[k]=tot.get(k,0)+v
    if not o or t[0]!=o[0]: diff.append(f'{f}: now {t[0]} (exit {t[2]}); on f4ddf42f {o[0] if o else "no print"}')
print('files read',n,'of 78; sum now',tot,'rows',sum(tot.values()))
print('sum on f4ddf42f (6:03 to 7:57 PM)',old,'rows',sum(old.values()))
print('files with at least one failed:',[(f,tests(f'{D}/{f}.raw.txt')[0]) for f in order if (tests(f'{D}/{f}.raw.txt') or ('',{}, '',0))[1].get('failed')])
print('files with expected fail:',[(f,tests(f'{D}/{f}.raw.txt')[1].get('expected fail')) for f in order if (tests(f'{D}/{f}.raw.txt') or ('',{}, '',0))[1].get('expected fail')])
print('exit not 0:',[f for f in order if tests(f'{D}/{f}.raw.txt') and tests(f'{D}/{f}.raw.txt')[2]!='0'])
print('DIFFER FROM f4ddf42f:'); [print('  '+x) for x in diff]
print('NOT READ:',notread); print('Worker exited in:',dead)
print('scene.men.heads (outside the 78):',tests(f'{D}/scene.men.heads.raw.txt'))
