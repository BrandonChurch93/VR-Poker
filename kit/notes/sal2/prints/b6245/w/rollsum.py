import re,math
D='/dev/shm/b6194/w/'
runs=[('rough',11),('rough',12),('film',11),('film',12),('rough',3),('rough',7)]
def rd(u,t,s):
    R={}
    for l in open(D+'w.w%d.%s.seed%d.txt'%(u,t,s)):
        m=re.search(r'age (\d+) "[^"]*" S ([^ ]+) E ([^ ]+) W ([^ ]+) H ([^ ]+) \| hand lowest ([-\d.]+) over felt .*?\| money: inside (.*?) \| nearest own (\S+) (\S+) \| bones under (\d+) least (\S+).*?armskin underfelt (\d+) low (\S+) \| elbow ([-\d.]+) over ([-\d.]+) out',l)
        if not m: continue
        v=lambda k:[float(x) for x in m.group(k).split(',')]
        R[int(m.group(1))]=dict(E=v(3),H=v(5),low=float(m.group(6)) if m.group(6)!='none' else float('nan'),money=m.group(7),near=(m.group(8),m.group(9)),bu=int(m.group(10)),least=m.group(11),under=int(m.group(12)),elb=float(m.group(14)))
    return R
print('| run | form | hold whole steps 56 to 84 (mm) | largest | elbow whole steps 56 to 84 | over 60 | arm skin under felt at 60, 64 ... 84 | hand lowest over felt at 56 ... 72 | nearest own money (mm inside +, room -) at 56 ... 72 | own money inside at printed ages |')
print('|---|---|---|---|---|---|---|---|---|---|')
same={}
for t,s in runs:
    R0=rd(0,t,s);R1=rd(1,t,s)
    same[(t,s)]=all(R0[a]['H']==R1[a]['H'] and R0[a]['money']==R1[a]['money'] and R0[a]['E']==R1[a]['E'] for a in range(0,60,4))
    for u,R in ((0,R0),(1,R1)):
        hs=[round(math.dist(R[a]['H'],R[a+4]['H']),1) for a in range(56,84,4)]
        es=[round(math.dist(R[a]['E'],R[a+4]['E']),1) for a in range(56,84,4)]
        own=[ '%d: %s'%(a,';'.join(x.strip() for x in R[a]['money'].split(';') if '(Sal)' in x)) for a in sorted(R) if '(Sal)' in R[a]['money']]
        print('| %s %d | w %d | %s | %.1f | %s | %d | %s | %s | %s | %s |'%(t,s,u,' '.join(map(str,hs)),max(hs),' '.join(map(str,es)),sum(e>60 for e in es),' '.join(str(R[a]['under']) for a in range(60,88,4)),' '.join('%.1f'%R[a]['low'] for a in range(56,76,4)),' '.join(R[a]['near'][1] for a in range(56,76,4)),' / '.join(own) or 'none'))
print(); print('ages 0 to 56, w 1 the same as w 0 in H, E and the money (every fourth age):',same)
