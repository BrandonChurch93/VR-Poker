import re,math,sys
O='/dev/shm/b6380/o2/'; N=[(11,39824),(16,133896),(27,29700),(21,41012),(14,29472)]
T1=["| night | tick (age) | action | posed from | mix | hold mm | hold's step mm | elbow's step mm |","|---|---|---|---|---|---|---|---|"]
T2=["| night | tick (age) | order names serve | events naming serve.ts, keys.ts | the move by man.ts:1994, mm | hold before it | hold after it | other moves over 20 mm (mm, the line after) | DRAWN |","|---|---|---|---|---|---|---|---|---|"]
T3=["| night | hold over felt at END mm | the worst point | under the top + 2 mm | from the hold: ahead, aside, up mm | so no lift only with the hold over the felt by, mm | hold moved up after END mm | moves; where | others under mm |","|---|---|---|---|---|---|---|---|---|"]
T4=["| night | hold before the move on the first tick | hold at the same stage on the tick before | apart mm |","|---|---|---|---|"]
P=lambda s: tuple(float(x) for x in s.split(','))
for n,S in N:
    try: d=open(O+f'd.seed{n}.txt').read().split('\n'); c=open(O+f'c.seed{n}.txt').read().split('\n'); a=open(O+f'a.seed{n}.txt').read().split('\n')
    except Exception as e: print('MISSING',n,e); continue
    for l in d:
        m=re.search(r': tick (\d+) age (-?\d+)(?: [A-Z ]+)? \| action "(.*?)" (\d+) to (-?\d+) \| posed from (.*?) \| mix (.*?) \| hold (.*?) step ([0-9.]+) \| elbow (.*?) step ([0-9.]+)',l)
        if m and int(m.group(2)) in (-1,0,4,8,12):
            mix=m.group(7).replace('sal.action.','').replace('base ','').replace('; over it ',' < ')
            T1.append(f"| {n} | {int(m.group(1)):,} ({m.group(2)}) | {m.group(3)} {int(m.group(4)):,} to {int(m.group(5)):,} | {m.group(6).replace('sal.action.','')} | {mix} | {m.group(8)} | {m.group(9)} | {m.group(11)} |")
    stage={}
    for t in (S-1,S,S+4,S+8,S+12):
        head=[l for l in c if f': tick {t} action' in l]
        if not head: T2.append(f"| {n} | {t} | NO PRINT |"); continue
        h=head[0]; order=re.search(r'order (.*?) \|',h).group(1); ev=re.search(r'naming serve.ts (\d+) .*?naming keys.ts (\d+)',h); dr=re.search(r'DRAWN ([-0-9.,]+);',h).group(1)
        mv=[]; 
        for l in c:
            m=re.search(rf': tick {t} MOVE (\d+) at event \d+: ([0-9.]+) mm to ([-0-9.,]+) \| before: (.*?) \| after: (.*)',l)
            if m: mv.append((float(m.group(2)),m.group(3),m.group(4),m.group(5)))
        big='-'; bef='-'; aft='-'; oth=[]
        for i,(sz,to,b,af) in enumerate(mv):
            if 'serve.ts:1253 < sal/built/man.ts:1994' in af or 'man.ts:1993' in b:
                big=f"{sz}"; aft=to; bef=mv[i-1][1] if i>0 else '-'; stage[t]=bef
            elif sz>20:
                k=af.split(' < '); oth.append(f"{sz} {k[0].replace('sal/built/','')}{(' < '+k[1].replace('sal/built/','')) if len(k)>1 and 'liftBlend' in k[0] else ''}")
        if t==S-1:
            # the stage after the pose and its lift: the last move before the chest's yaw
            for i,(sz,to,b,af) in enumerate(mv):
                if 'man.ts:2342' in b and i>0: stage[t]=mv[i-1][1]
        T2.append(f"| {n} | {t:,} ({t-S}) | {'yes' if 'serve' in order else 'no'} | {ev.group(1)}, {ev.group(2)} | {big} | {bef} | {aft} | {'; '.join(oth) or 'none'} | {dr} |")
    if S in stage and S-1 in stage and stage[S]!='-':
        T4.append(f"| {n} | {stage[S]} | {stage[S-1]} | {math.dist(P(stage[S]),P(stage[S-1])):.1f} |")
    low=[l for l in a if ' age 28 LOW' in l]; end=[l for l in a if ' age 28 END' in l]; mvl=[l for l in a if ' age 28 MOVE ' in l]; ms=[l for l in a if ' age 28 MOVES' in l]
    if low:
        k=re.search(r'hold ([-0-9.]+) over felt \| worst (.*?) ([-0-9.]+) under top \+ 2 mm \(([-0-9.]+) over felt, ([0-9.]+) out\), from the hold: ahead ([-+0-9.]+) aside ([-+0-9.]+) up ([-+0-9.]+) \| all under: (.*)',low[0]).groups()
        up=re.search(r'DRAWN less END [-+0-9.]+, ([-+0-9.]+),',end[0]).group(1)
        wh='; '.join(sorted(set(re.search(r'after: (.*)',l).group(1).replace('sal/built/','') for l in mvl))) or '-'
        T3.append(f"| {n} | {k[0]} | {k[1]} | {k[2]} | {k[5]}, {k[6]}, {k[7]} | {(-float(k[7])+2):.1f} | {up} | {re.search(r'MOVES (\d+)',ms[0]).group(1)}; {wh} | {k[8]} |")
out="# B6408 (1), (4): five nights, today, rough; MEASURED Dec 11 (RUNS=\"11.39824 16.133896 27.29700 21.41012 14.29472\" bash b6408.k.sh)\n\n## Tick by tick (test d): the tick before the action's first, the first, ages 4, 8, 12\n\n"+'\n'.join(T1)+"\n\n## The probe (test c): the moves of the hold inside one drawing\n\nHold before the move = where the last move over 1 mm before it left the hold.\n\n"+'\n'.join(T2)+"\n\n## The hold before the move by man.ts:1994 against the tick before at the same stage (after the pose and its lift, before the chest's yaw)\n\n"+'\n'.join(T4)+"\n\n## At the touch (age 28), at keysHandOver's END (test a): the lowest of the lift's own points\n\n"+'\n'.join(T3)+"\n"
open('/tmp/k/b6408/TABLE.five-nights.md','w').write(out); print(out)
