# B6194 (4): the end's rule read, tables from /dev/shm/b6194/r (or a folder given): rule 0 against rule 1 and the kept prints
import re,sys,math
D='/dev/shm/b6194/r'; U=int(sys.argv[1]) if len(sys.argv)>1 else 1
def v(s): return tuple(float(x) for x in s.split(','))
def dist(a,b): return math.sqrt(sum((x-y)**2 for x,y in zip(a,b)))
def cd(a,b): return max(abs(x-y) for x,y in zip(a,b))
def rd(u,t,s):
    R={}
    for l in open(f'{D}/r.rule{u}.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) "([^"]*)" S (\S+) E (\S+) W (\S+) H (\S+) \| turn clip (\S+) rig (\S+) aim (\S+) laid (\S+) over (\S+) drawn (\S+) \| knuckles (\S+) \| wrist flex (\S+) dev (\S+) twist (\S+) \| armskin in (\d+) lowrail (\S+) lowfelt (\S+) underfelt (\d+) lowat (.*?) \| elbow (\S+) over, (\S+) out',l)
        if m:
            g=m.groups(); f=lambda x: None if x=='none' else float(x)
            R[int(g[0])]=dict(act=g[1],S=v(g[2]),E=v(g[3]),W=v(g[4]),H=v(g[5]),clip=f(g[6]),rig=f(g[7]),aim=f(g[8]),laid=f(g[9]),over=f(g[10]),drawn=float(g[11]),kn=float(g[12]),flex=float(g[13]),dev=float(g[14]),tw=float(g[15]),nin=int(g[16]),lr=f(g[17]),lf=float(g[18]),nu=int(g[19]),la=g[20],eo=float(g[21]),er=float(g[22]))
    return R
def kept(s):
    K={}
    for l in open(f'/tmp/k/b6042/places.join.seed{s}.txt'):
        m=re.search(r'age (-?\d+) "[^"]*" hold (\S+) wrist (\S+) elbow (\S+) shoulder (\S+) ',l)
        if m: K[int(m.group(1))]=dict(H=v(m.group(2)),W=v(m.group(3)),E=v(m.group(4)),S=v(m.group(5)))
    return K
runs=[r for r in [('rough',3),('rough',7),('rough',11),('rough',12),('film',7)]]
import os
runs=[r for r in runs if os.path.exists(f'{D}/r.rule{U}.{r[0]}.seed{r[1]}.txt') and os.path.exists(f'{D}/r.rule0.{r[0]}.seed{r[1]}.txt')]
out=[]; A=list(range(0,96,4))
def steps(R,key,a0,a1): return [(a,dist(R[a][key],R[a-4][key])) for a in range(a0+4,a1+1,4)]
out.append('| run | THE CHECK rule 0 against the kept print, mm | E1 rule 1: elbow steps ages 52 to 84 | largest (today) | over 60 (today) | E2 rule 1 against rule 0, ages 0 to 52, mm | row (h) whole, over 60, ages 0 to 84: rule 1 (today) |'); out.append('|---|---|---|---|---|---|---|')
for t,s in runs:
    R0=rd(0,t,s); R1=rd(U,t,s); K=kept(s)
    chk=max(cd(R0[a][k],K[a][k]) for a in A if a in K for k in 'SEWH')
    s1=steps(R1,'E',52,84); s0=steps(R0,'E',52,84)
    e2=max(cd(R1[a][k],R0[a][k]) for a in range(0,56,4) for k in 'SEWH')
    h1=sum(1 for a,d in steps(R1,'E',0,84) if d>60); h0=sum(1 for a,d in steps(R0,'E',0,84) if d>60)
    out.append(f"| {t} night {s} | {chk:.2f} | {', '.join(f'{d:.1f}' for a,d in s1)} | {max(d for a,d in s1):.1f} ({max(d for a,d in s0):.1f}) | {sum(1 for a,d in s1 if d>60)} ({sum(1 for a,d in s0 if d>60)}) | {e2:.2f} | {h1} ({h0}) |")
out.append(''); out.append('| run | E3 hold, rule 1 against rule 0, ages 56 to 92: largest, mm (age) | E3 wrist: ages 56, 60, 64, 68, 72, 76, 80, 84 to 92 | shoulder, largest | E5 knuckles\' line, rule 1 less rule 0, deg: ages 56, 60, 64, 68, 72, 76, 80, 84 | the knuckles\' line itself, rule 0 / rule 1, ages 72, 76, 80, 84 |'); out.append('|---|---|---|---|---|---|')
for t,s in runs:
    R0=rd(0,t,s); R1=rd(U,t,s); B=range(56,96,4)
    hm=max((dist(R1[a]['H'],R0[a]['H']),a) for a in B); sm_=max(dist(R1[a]['S'],R0[a]['S']) for a in B)
    w=[f"{dist(R1[a]['W'],R0[a]['W']):.1f}" for a in range(56,84,4)]+[f"{max(dist(R1[a]['W'],R0[a]['W']) for a in (84,88,92)):.1f}"]
    kn=[f"{R1[a]['kn']-R0[a]['kn']:+.1f}" for a in range(56,88,4)]
    ki=[f"{R0[a]['kn']:.1f} / {R1[a]['kn']:.1f}" for a in (72,76,80,84)]
    out.append(f"| {t} night {s} | {hm[0]:.2f} ({hm[1]}) | {', '.join(w)} | {sm_:.2f} | {', '.join(kn)} | {'; '.join(ki)} |")
out.append(''); out.append('| run | E4 elbow under the felt inside 600, whole steps ages 0 to 84: rule 1 (today) | the elbow over the felt, rule 1, ages 52 to 84 | from the middle | the arm\'s skin inside 600 mm, lowest over the rail\'s top, ages 52 to 84: today (age) | rule 1 (age) | age by age, rule 1 less today, ages 56 to 80 | the skin\'s lowest over the felt anywhere, ages 52 to 84: today, rule 1 |'); out.append('|---|---|---|---|---|---|---|---|')
for t,s in runs:
    R0=rd(0,t,s); R1=rd(U,t,s); B=range(52,88,4)
    u1=sum(1 for a in range(0,88,4) if R1[a]['eo']<0 and R1[a]['er']<600); u0=sum(1 for a in range(0,88,4) if R0[a]['eo']<0 and R0[a]['er']<600)
    l0=min((R0[a]['lr'],a) for a in B if R0[a]['lr'] is not None); l1=min((R1[a]['lr'],a) for a in B if R1[a]['lr'] is not None)
    dd=[('none' if R0[a]['lr'] is None or R1[a]['lr'] is None else f"{R1[a]['lr']-R0[a]['lr']:+.1f}") for a in range(56,84,4)]
    out.append(f"| {t} night {s} | {u1} ({u0}) | {', '.join(f'{R1[a][chr(101)+chr(111)]:.1f}' for a in B)} | {min(R1[a]['er'] for a in B):.1f} to {max(R1[a]['er'] for a in B):.1f} | {l0[0]:.1f} ({l0[1]}) | {l1[0]:.1f} ({l1[1]}) | {', '.join(dd)} | {min(R0[a]['lf'] for a in B):.1f}, {min(R1[a]['lf'] for a in B):.1f} |")
out.append(''); out.append('| run | the turn, rule 1, ages 52 to 84: aim / drawn | drawn less aim, largest, deg | the wrist as the guard reads it, ages 52 to 84, most: bent or stretched, to the thumb, to the little finger: today | rule 1 | over a limit by more than 0.01 deg, whole steps: today, rule 1 | the last step 80 to 84, today / rule 1: elbow, wrist, hold, mm; knuckles\' line, deg |'); out.append('|---|---|---|---|---|---|---|')
for t,s in runs:
    R0=rd(0,t,s); R1=rd(U,t,s); B=range(52,88,4)
    tt=[f"{('-' if R1[a]['aim'] is None else format(R1[a]['aim'],'.0f'))} / {R1[a]['drawn']:.0f}" for a in B]
    da=max(abs((R1[a]['drawn']-R1[a]['aim']+180)%360-180) for a in B if R1[a]['aim'] is not None)
    def wr(R): return max(abs(R[a]['flex']) for a in B), max(max(0,-R[a]['dev']) for a in B), max(max(0,R[a]['dev']) for a in B)
    def ov(R): return sum(1 for a in B if abs(R[a]['flex'])>45.01 or -R[a]['dev']>15.01 or R[a]['dev']>32.51)
    ls=lambda R: f"{dist(R[84]['E'],R[80]['E']):.1f}, {dist(R[84]['W'],R[80]['W']):.1f}, {dist(R[84]['H'],R[80]['H']):.1f}; {R[84]['kn']-R[80]['kn']:+.1f}"
    out.append(f"| {t} night {s} | {'; '.join(tt)} | {da:.1f} | {', '.join(f'{x:.1f}' for x in wr(R0))} | {', '.join(f'{x:.1f}' for x in wr(R1))} | {ov(R0)}, {ov(R1)} | {ls(R0)} / {ls(R1)} |")
out.append(''); out.append('| run | steps of the WRIST ages 52 to 84, rule 1 (today\'s largest) | steps of the HOLD ages 52 to 84, rule 1 (today\'s largest) |'); out.append('|---|---|---|')
for t,s in runs:
    R0=rd(0,t,s); R1=rd(U,t,s)
    out.append(f"| {t} night {s} | {', '.join(f'{d:.1f}' for a,d in steps(R1,'W',52,84))} ({max(d for a,d in steps(R0,'W',52,84)):.1f}) | {', '.join(f'{d:.1f}' for a,d in steps(R1,'H',52,84))} ({max(d for a,d in steps(R0,'H',52,84)):.1f}) |")
out.append(''); out.append('| run | TODAY (rule 0), the arm\'s skin inside 600 mm from the middle: lowest over the rail\'s top, mm, at ages 36, 40, 44, 48, 52, 56, 60, 64, 68 | points under the felt\'s height inside 600, same ages | where the lowest stands at ages 44 and 56 | rule 1: points under the felt inside 600, ages 52 to 68 (today) |'); out.append('|---|---|---|---|---|')
for t,s in runs:
    R0=rd(0,t,s); R1=rd(U,t,s); B=range(36,72,4)
    out.append(f"| {t} night {s} | {', '.join('none' if R0[a]['lr'] is None else format(R0[a]['lr'],'.1f') for a in B)} | {', '.join(str(R0[a]['nu']) for a in B)} | {R0[44]['la']}; {R0[56]['la']} | {', '.join(str(R1[a]['nu']) for a in range(52,72,4))} ({', '.join(str(R0[a]['nu']) for a in range(52,72,4))}) |")
open(f'/tmp/k/b6194/tabler{U if U!=1 else ""}.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
