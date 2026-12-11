# B6570 (4): by record: the turns that sent draw calls after the press, and the seconds between them, for each press read by a9/a10.
import json,sys
for tg in sys.argv[1:]:
    G=json.load(open(f'/tmp/b6301/a9_{tg}.got.json')); g=G['got']; sm=G['b6519']['samp']; tk=g['ticks']
    base=next((x['draws'] for x in sm if x['at']=='a'),0); dr={}
    for s in sm:
        if s['at']=='b' and s['turn']<=len(tk): dr[s['turn']]=max(dr.get(s['turn'],0),s['draws'])
    cum=base; drew=[]
    for n in sorted(dr):
        if dr[n]>cum: drew.append((n,dr[n]-cum)); cum=dr[n]
    print(f"{tg:6} turns that sent draw calls (turn:calls@s after the press): "+' '.join(f"{n}:{c}@{tk[n-1]:.2f}" for n,c in drew)+' | s between them: '+' '.join(f"{tk[b[0]-1]-tk[a[0]-1]:.2f}" for a,b in zip(drew,drew[1:]))+f" | turns read {len(tk)}")
