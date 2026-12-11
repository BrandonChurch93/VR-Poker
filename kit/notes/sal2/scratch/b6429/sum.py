import re,math
O='/dev/shm/b6429/o/'; B='/dev/shm/b6380/o2/'; N=[(11,39824),(14,29472),(16,133896),(27,29700),(21,41012),(13,52752)]
T1=["| night | tick (age) | mix | hold mm, trial | hold's step mm, trial | today | elbow's step mm, trial | today |","|---|---|---|---|---|---|---|---|"]
T2=["| night | tick (age) | order names serve | the measure's move mm (serve.ts:1253 from man.ts:2001) | the put-back's move mm (man.ts:2005) | hold before the measure | hold after the put-back | apart mm | other moves over 20 mm (mm, the line after) | DRAWN |","|---|---|---|---|---|---|---|---|---|---|"]
T3=["| night | age | hold over felt at END mm | the worst point | under the top + 2 mm, trial | today | from the hold: ahead, aside, up mm | hold moved up after END mm, trial | today |","|---|---|---|---|---|---|---|---|---|"]
P=lambda s: tuple(float(x) for x in s.split(','))
rd=lambda p: open(p).read().split('\n')
def drows(lines):
    r={}
    for l in lines:
        m=re.search(r': tick (\d+) age (-?\d+)(?: [A-Z ]+)? \| action "(.*?)" (\d+) to (-?\d+) \| posed from (.*?) \| mix (.*?) \| hold (.*?) step ([0-9.]+) \| elbow (.*?) step ([0-9.]+)',l)
        if m: r[int(m.group(2))]=m
    return r
def lows(lines):
    r={}
    for l in lines:
        m=re.search(r' age (\d+) LOW .*?hold ([-0-9.]+) over felt \| worst (.*?) ([-0-9.]+) under top \+ 2 mm \(([-0-9.]+) over felt, ([0-9.]+) out\), from the hold: ahead ([-+0-9.]+) aside ([-+0-9.]+) up ([-+0-9.]+)',l)
        if m: r.setdefault(int(m.group(1)),{})['low']=m.groups()
        m=re.search(r' age (\d+) END.*DRAWN less END [-+0-9.]+, ([-+0-9.]+),',l)
        if m: r.setdefault(int(m.group(1)),{})['up']=m.group(2)
    return r
big={}
for n,S in N:
    try: d=rd(O+f'd.seed{n}.txt'); c=rd(O+f'c.seed{n}.txt'); a=rd(O+f'a.seed{n}.txt')
    except Exception as e: print('MISSING',n,e); continue
    try: d0=drows(rd(B+f'd.seed{n}.txt'))
    except Exception: d0={}
    try: a0=lows(rd(B+f'a.seed{n}.txt'))
    except Exception: a0={}
    try: a0.update(lows(rd(f'/dev/shm/b6380/o/h.today.seed{n}.txt')))
    except Exception: pass
    dd=drows(d)
    for g in (-1,0,4,8,12):
        if g not in dd: continue
        m=dd[g]; t=d0.get(g); mix=m.group(7).replace('sal.action.','').replace('base ','').replace('; over it ',' < ')
        T1.append(f"| {n} | {int(m.group(1)):,} ({g}) | {mix} | {m.group(8)} | {m.group(9)} | {t.group(9) if t else 'not probed'} | {m.group(11)} | {t.group(11) if t else 'not probed'} |")
    al=[(int(k),dd[k]) for k in dd if k>=0]
    if al:
        hs=max(al,key=lambda x: float(x[1].group(9))); es=max(al,key=lambda x: float(x[1].group(11)))
        t0=[(k,d0[k]) for k in d0 if k>=0]
        big[n]=(hs[1].group(9),hs[0],es[1].group(11),es[0], max((float(x[1].group(9)),x[0]) for x in t0) if t0 else None, max((float(x[1].group(11)),x[0]) for x in t0) if t0 else None, len(al))
    for t in (S-1,S,S+4,S+8,S+12):
        head=[l for l in c if f': tick {t} action' in l]
        if not head: T2.append(f"| {n} | {t} | NO PRINT |"); continue
        h=head[0]; order=re.search(r'order (.*?) \|',h).group(1); dr=re.search(r'DRAWN ([-0-9.,]+);',h).group(1)
        mv=[]
        for l in c:
            m=re.search(rf': tick {t} MOVE (\d+) at event \d+: ([0-9.]+) mm to ([-0-9.,]+) \| before: (.*?) \| after: (.*)',l)
            if m: mv.append((float(m.group(2)),m.group(3),m.group(4),m.group(5)))
        me='none over 1 mm'; pb='none over 1 mm'; bef='-'; aft='-'; ap='-'; oth=[]
        for i,(sz,to,b,af) in enumerate(mv):
            if 'serve.ts:1253 < sal/built/man.ts:2001' in af: me=f"{sz}"; bef=mv[i-1][1] if i>0 else '-'
            elif 'man.ts:2005' in af and 'man.ts:2005' in b: pb=f"{sz}"; aft=to
            elif sz>20:
                k=af.split(' < '); oth.append(f"{sz} {k[0].replace('sal/built/','')}{(' < '+k[1].replace('sal/built/','')) if len(k)>1 and ('liftBlend' in k[0] or 'OnTop' in k[0]) else ''}")
        if bef!='-' and aft!='-': ap=f"{math.dist(P(bef),P(aft)):.1f}"
        T2.append(f"| {n} | {t:,} ({t-S}) | {'yes' if 'serve' in order else 'no'} | {me} | {pb} | {bef} | {aft} | {ap} | {'; '.join(oth) or 'none'} | {dr} |")
    al=lows(a)
    for g in sorted(al):
        if 'low' not in al[g]: continue
        k=al[g]['low']; t=a0.get(g,{})
        T3.append(f"| {n} | {g} | {k[1]} | {k[2]} | {k[3]} | {t['low'][3] if 'low' in t else 'not probed'} | {k[6]}, {k[7]}, {k[8]} | {al[g].get('up','-')} | {t.get('up','not probed')} |")
T5=["| night | ticks of the action read | hold's largest step mm (age), trial | today | elbow's largest step mm (age), trial | today |","|---|---|---|---|---|---|"]
for n in big:
    b=big[n]; T5.append(f"| {n} | {b[6]} | {b[0]} ({b[1]}) | {('%.1f (%d)'%b[4]) if b[4] else 'not probed'} | {b[2]} ({b[3]}) | {('%.1f (%d)'%b[5]) if b[5] else 'not probed'} |")
out="# B6429 (3): the trial d13ae142 (the collars kept over the keys' measure) + keysend.ts of 7ed25e2f, rough, six nights; MEASURED Dec 11 (RUNS=\"p.<night>.<first tick>\" bash /dev/shm/b6262/b6429.m.sh); 'today' = 6a6963ec + the same keysend.ts, MEASURED earlier today (sections 49, 50)\n\n## Tick by tick (test d): the tick before the action's first, the first, ages 4, 8, 12\n\n"+'\n'.join(T1)+"\n\n## Every tick of the action read by test d: the largest steps\n\n"+'\n'.join(T5)+"\n\n## The probe on five ticks (test c): the measure and the put-back\n\n"+'\n'.join(T2)+"\n\n## The lift's points at END (test a), by age\n\n"+'\n'.join(T3)+"\n"
open('/dev/shm/b6429/p/TABLE.six-nights.trial.md','w').write(out); print(out)
