import json,sys
b=json.load(open(sys.argv[1])); a=json.load(open(sys.argv[2])); BAR=60
tot=0
for hand in a:
    nb=sum(1 for c in b[hand].values() for d in c if d>BAR); na=sum(1 for c in a[hand].values() for d in c if d>BAR)
    grew=[]
    for clip,ds in a[hand].items():
        bs=b[hand][clip]
        if len(bs)!=len(ds): grew.append(f"{clip.split('.',1)[1]}: steps {len(bs)} -> {len(ds)}"); continue
        new=[f"{i-1}->{i} {bs[i]}->{ds[i]}" for i in range(len(ds)) if ds[i]>BAR and ds[i]>bs[i]+0.5]
        if new: grew.append(f"{clip.split('.',1)[1]}: "+", ".join(new))
    n=sum(g.count('->')//2 for g in grew)
    tot+=n
    print(f"{hand}: steps over {BAR} mm {nb} -> {na}; steps over {BAR} that grew: {n}; longest {max(d for c in b[hand].values() for d in c)} -> {max(d for c in a[hand].values() for d in c)}")
    if len(sys.argv)>3:
        for g in grew: print("    "+g)
print("grew over the bar in all:",tot)
