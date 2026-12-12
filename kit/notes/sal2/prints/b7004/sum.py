import re
f='/dev/shm/b7004/f'; N=(21,14,16,27,11,26,28,13,29,12,7,3)
def rd(tag,n):
    C={};cs=None
    for l in open('%s/l.%s.seed%d.txt'%(f,tag,n)):
        m=re.search(r"C age (\d+) tick (\d+): the collar's weight ([\d.]+) \(meshes (\d+), least ([\d.]+)\) \| the head's pitch from the chest (\S+) \| to the room (\S+) \| jawOpen (\S+) \| by the rule's lines: pitch part (\S+), jaw part (\S+) \| the face's pitch (\S+)",l)
        if m: C[int(m[1])]=dict(w=float(m[3]),n=int(m[4]),least=float(m[5]),rel=float(m[6]),wp=float(m[7]),jaw=float(m[8]),pw=float(m[9].rstrip(',')),jw=float(m[10]),fp=float(m[11]))
        m=re.search(r"CSUM every tick \+0 to \+100: drawn (\d+), the collar's weight over 0.5 on (\d+)(?:, first \+(\d+), last \+(\d+))?; its most (\S+); at age -1 (\S+)",l)
        if m: cs=(int(m[1]),int(m[2]),m[3],m[4],float(m[5].rstrip(';')),float(m[6]))
    return C,cs
R={(t,n):rd(t,n) for t in ('T3','H') for n in N}
print("B7004 (1) print: the collar's weight (collarYield) read off the body's mesh, rough, whole steps; third = ff957454 (T3), hair = 443fbe65 (H)")
mesh=set(c['n'] for k in R for c in R[k][0].values()); print('meshes carrying the shape, every run:',sorted(mesh),'| the mesh\'s weight and the rule\'s lines reckoned again differ by at most',max(abs(c['w']-max(c['pw'],c['jw'])) for k in R for c in R[k][0].values()))
print('whole steps where the jaw part is over the pitch part and over 0:',sum(1 for k in R for c in R[k][0].values() if c['jw']>c['pw'] and c['jw']>0),'| jawOpen most',max(c['jaw'] for k in R for c in R[k][0].values()))
d=[c['fp']-c['rel'] for k in R for a,c in R[k][0].items()]; print("the face's pitch less the head's pitch from the chest, all whole steps: least %.2f most %.2f"%(min(d),max(d)))
for n in (14,21):
    for t in ('T3','H'):
        C=R[(t,n)][0]; ag=range(48,96,4) if n==14 else range(12,96,4)
        print('night',n,t,'weight:',' '.join('+%d %.2f'%(a,C[a]['w']) for a in ag))
        print('night',n,t,'pitch from the chest:',' '.join('+%d %.1f'%(a,C[a]['rel']) for a in ag))
tot={}
for t in ('T3','H'):
    for n in N:
        C=R[(t,n)][0]; tot[(t,n)]=[a for a in sorted(C) if 4<=a<=100 and C[a]['w']>0.5]
print('whole steps +4..+100 with the weight over 0.5 | every tick +0..+100 over 0.5 (first, last) | most | at age -1')
for n in N:
    for t in ('T3','H'):
        o=tot[(t,n)]; cs=R[(t,n)][1]; C=R[(t,n)][0]
        print(' night %2d %-2s: %2d %s | ticks %3d (%s..%s) | most %.3f | age -1 %.3f | age 0 %.3f'%(n,t,len(o),('+%d..+%d'%(o[0],o[-1]) if o else '-')+(' gaps' if o and len(o)!=(o[-1]-o[0])//4+1 else ''),cs[1],cs[2],cs[3],cs[4],cs[5],C[0]['w']))
print('sum of whole steps over 0.5: third',sum(len(tot[('T3',n)]) for n in N),'hair',sum(len(tot[('H',n)]) for n in N),'| hair only:',{n:[a for a in tot[('H',n)] if a not in tot[('T3',n)]] for n in N if [a for a in tot[('H',n)] if a not in tot[('T3',n)]]},'| third only:',{n:[a for a in tot[('T3',n)] if a not in tot[('H',n)]] for n in N if [a for a in tot[('T3',n)] if a not in tot[('H',n)]]})
print('sum of ticks over 0.5, +0..+100: third',sum(R[('T3',n)][1][1] for n in N),'hair',sum(R[('H',n)][1][1] for n in N),'of',sum(R[('T3',n)][1][0] for n in N))
# third: worst first
print('THIRD, by night, worst first (whole steps over 0.5; most weight; ages at weight 0.99 or more):')
rows=[]
for n in N:
    C=R[('T3',n)][0]; o=tot[('T3',n)]; full=[a for a in sorted(C) if 4<=a<=100 and C[a]['w']>=0.99]
    rows.append((len(o),max((C[a]['w'] for a in C if a>=4),default=0),n,o,full))
for r in sorted(rows,reverse=True): print(' night %2d: %2d whole steps %s | most %.3f | at 0.99 or more: %s'%(r[2],r[0],('+%d..+%d'%(r[3][0],r[3][-1]) if r[3] else '-'),r[1],('+%d..+%d (%d)'%(r[4][0],r[4][-1],len(r[4])) if r[4] else 'none')))
