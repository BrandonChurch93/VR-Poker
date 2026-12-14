# 45.496 entry 18: gaps between two men's payments on the kept dump. Writes nothing but its print.
import json,collections
M=collections.defaultdict(int)
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['kind'] in('ante','bet','call','raise'): M[(r['seed'],r['first'],r['seat'],r['kind'])]+=1
mv=sorted((s,f,seat,k,n) for (s,f,seat,k),n in M.items())
seats=collections.Counter(m[2] for m in mv); print('moves',len(mv),dict(seats))
pairs=[]
for a,b in zip(mv,mv[1:]):
    if a[0]==b[0] and a[2]!=b[2]: pairs.append((b[1]-a[1],a,b))
print('pairs of one move and the next by another seat',len(pairs))
def show(name,ps):
    if not ps: print(name,'none'); return
    g=sorted(p[0] for p in ps); on=[p for p in ps if p[0]<30+3*(p[1][4]-1)]
    print(f"{name}: {len(ps)} pairs; gap least {g[0]}, 5th in 100 {g[len(g)//20]}, middle {g[len(g)//2]}, most {g[-1]}; still on its way {len(on)} = {100*len(on)/len(ps):.1f} in 100; under 18: {sum(x<18 for x in g)}")
    return on
on=show('all',pairs)
show('ante then ante',[p for p in pairs if p[1][3]=='ante' and p[2][3]=='ante'])
show('bet, call or raise then any',[p for p in pairs if p[1][3]!='ante'])
show('ante then bet, call or raise',[p for p in pairs if p[1][3]=='ante' and p[2][3]!='ante'])
c=collections.Counter((p[1][3],p[1][4],p[2][3]) for p in on); print('still on its way, by (first kind, its pieces, next kind):',sorted(c.items(),key=lambda x:-x[1])[:12])
for p in sorted(pairs)[:5]: print('least:',p[0],p[1],p[2])
same=[b[1]-a[1] for a,b in zip(mv,mv[1:]) if a[0]==b[0] and a[2]==b[2]]; print('next by the SAME seat:',len(same),'least',min(same) if same else None)
g=[p[0] for p in pairs]; print('second count: gap == 30:',sum(x==30 for x in g),'; 31 to 44:',sum(30<x<45 for x in g),'; 45 to 66:',sum(45<=x<=66 for x in g),'; over 66:',sum(x>66 for x in g))
print('gap==30 by kinds:',collections.Counter((p[1][3],p[2][3]) for p in pairs if p[0]==30))
