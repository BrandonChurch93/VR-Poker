import re
rec={}
for ln in open('/tmp/wp/fo2/places14.txt',errors='replace'):
    m=re.match(r'PLACE darts game (\d+) ',ln)
    if not m: continue
    n=int(m.group(1))
    for hand in ('right','left'):
        k=re.search(hand+r' (CLEAR|NOT CLEAR(?: \(clear in (\d) of 9 draws\))?), least (-?[\d.]+) mm against (\S+) on ([a-z ]+?), the dart at (-?\d+)',ln)
        rec[(n,hand)]=dict(call='CLEAR' if k.group(1)=='CLEAR' else 'NOT CLEAR',least=float(k.group(3)),against=k.group(4),leg=k.group(5),dart=int(k.group(6)))
new={}
for ln in open('dart1.ad2d9f1e.txt',errors='replace'):
    m=re.match(r'DART1 PLACE (\d+) ',ln)
    if not m: continue
    n=int(m.group(1))
    for hand in ('right','left'):
        k=re.search(hand+r' (CLEAR|NOT CLEAR(?: \(clear in (\d) of 9 draws\))?), least (-?[\d.]+) mm against (\S+) on ([a-z ]+)',ln)
        new[(n,hand)]=dict(call='CLEAR' if k.group(1)=='CLEAR' else 'NOT CLEAR',least=float(k.group(3)),against=k.group(4),leg=k.group(5).strip())
free=[1,2,3,4,5,6,7,8,12]
print('places read',len(new)//2,'record lines',len(rec)//2)
same=[k for k in rec if rec[k]['dart']==-20]
ok=[k for k in same if new[k]['call']==rec[k]['call'] and abs(new[k]['least']-rec[k]['least'])<0.051]
print(f"D1 the record's worst dart is the asked one at {len(same)} place-hands; call and least the record's at {len(ok)}; not: {sorted(set(same)-set(ok))}")
for hand in ('right','left'):
    c=[n for n in range(1,16) if new[(n,hand)]['call']=='CLEAR']; r=[n for n in range(1,16) if rec[(n,hand)]['call']=='CLEAR']
    print(f"{hand}: the asked dart CLEAR at {c} ({len(c)} of 15); the record (worst of three) CLEAR at {r} ({len(r)} of 15); changed at {sorted(set(c)^set(r))}")
e=[n for n in range(1,16) if new[(n,'right')]['call']=='CLEAR' or new[(n,'left')]['call']=='CLEAR']
er=[n for n in range(1,16) if rec[(n,'right')]['call']=='CLEAR' or rec[(n,'left')]['call']=='CLEAR']
print(f"either hand CLEAR at {e} ({len(e)} of 15); of the 9 free places at {[n for n in e if n in free]} ({len([n for n in e if n in free])} of 9); the record: {er} ({len(er)} of 15), free {len([n for n in er if n in free])} of 9")
print(f"free places: right clear at {[n for n in free if new[(n,'right')]['call']=='CLEAR']}, left at {[n for n in free if new[(n,'left')]['call']=='CLEAR']}, neither at {[n for n in free if n not in e]}")
low=[(k,new[k]['least'],rec[k]['least']) for k in new if new[k]['least']<rec[k]['least']-0.051]
print('place-hands where the asked dart reads LESS than the record worst of three (should be none):',low)
for k in [(1,'right'),(1,'left'),(4,'right'),(4,'left'),(10,'right')]:
    print(k, 'asked:',new[k]['call'],new[k]['least'],new[k]['against'],new[k]['leg'],'| record:',rec[k]['call'],rec[k]['least'],rec[k]['against'],'dart at',rec[k]['dart'])
