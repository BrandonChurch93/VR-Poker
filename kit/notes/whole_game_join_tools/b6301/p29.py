# B6679 (3), on paper, from readings already made (no run): if a reload asked 2,000 ms after the page reads as seated waited ONLY for the first lobby
# picture's swap to end (the time the redraw callbacks come again), how long would it wait, load by load, against the row's 5 s.
import json,glob,sys
rows=[]
for tag in ['TIP_1','TIP_2','TIP_3','TIP_4','TIP_5','TIP_6','P1','P2','N1','K1']:
    try: d=json.load(open(f'/tmp/b6301/a9_{tag}.got.json'))
    except Exception: continue
    T=d['T']; b=d['got']['b6340']; cb0={int(k):v for k,v in b['cb0'].items()}; cb1={int(k):v for k,v in b['cb1'].items()}; ks=[k for k in sorted(cb0) if k in cb1]
    lt=max((k for k in ks if cb0[k]<12000),key=lambda k:cb1[k]-cb0[k]); aft=[k for k in ks if k>lt]
    gw,g0,g1=max((cb0[y]-cb0[x],x,y) for x,y in zip(aft,aft[1:]) if cb0[x]<14000); E=cb0[g1]
    rows.append((tag,'press',T['sit']-T['addr'],T['seated']-T['addr'],E,gw))
for tag in ['L1','R1','R2','R3','S1','S2']:
    d=json.load(open(f'/dev/shm/b6547/a12_{tag}.lobby.json')); T=d['T']; l=d['lobby']; cb0={int(k):v for k,v in l['cb0'].items()}; cb1={int(k):v for k,v in l['cb1'].items()}; ks=[k for k in sorted(cb0) if k in cb1]
    lt=max((k for k in ks if cb0[k]<12000),key=lambda k:cb1[k]-cb0[k]); aft=[k for k in ks if k>lt]
    gw,g0,g1=max((cb0[y]-cb0[x],x,y) for x,y in zip(aft,aft[1:]) if cb0[x]<14000); E=cb0[g1]
    rows.append((tag,'no press',T['sit']-T['addr'],None,E,gw))
print("load     kind      Sit offered  read seated  callbacks again  gap ms   again less (seated + 2,000 ms), s   against 5 s")
n=0;over=0;vals=[]
for tag,kind,S,sd,E,gw in rows:
    ask=(sd if sd is not None else S+35)+2000; w=(E-ask)/1000; vals.append(w); n+=1; over+=w>5
    print(f"{tag:8} {kind:9} {S:10,.0f} {(f'{sd:,.0f}' if sd is not None else '(S+35)'):>12} {E:14,.1f} {gw:9,.1f} {w:12.2f}   {'OVER' if w>5 else 'under'}")
vals.sort(); print(f"{n} loads: {min(vals):.2f} to {max(vals):.2f} s, median {vals[n//2]:.2f} s; over 5 s: {over} of {n}")
