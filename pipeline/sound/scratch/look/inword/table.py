import json,collections,sys
d=json.load(open(sys.argv[1]))
R=d['rows']
print('rows',len(R),'ships',sum(r['ships'] for r in R),'not shipped',[r['id'] for r in R if not r['ships']],'no aligner answer',[r['id'] for r in R if not r['toolAnswers']])
G=["stop","hard c or q","after a stop letter","other","at the word's edge"]
for src,name in (('byTool',"the aligner's letters"),('shipped','the shipped letters')):
  for ships in (True,False):
    S=[dict(s,id=r['id'],passed=r['passed'],state=r['state']) for r in R if r['ships']==ships for s in r[src] if s['whollyInside']]
    print('==',name,'| shipped files' if ships else '| cuts that do not ship','|',len(S),'silences wholly inside one word')
    for g in G:
        X=[s for s in S if s['group']==g]
        if not X: continue
        h=collections.Counter(int(round(s['seconds']*100)) for s in X)
        ln=sorted(s['seconds'] for s in X)
        print(f"  {g}: {len(X)}; largest {ln[-1]}; median {ln[len(ln)//2]}; 0.06 s and over: {sum(1 for v in ln if v>=0.06-1e-9)}; by length in hundredths:", ' '.join(f"{k}:{v}" for k,v in sorted(h.items())))
    if '-v' in sys.argv or not ships:
      for s in sorted(S,key=lambda s:-s['seconds']):
        if s['seconds']<(0.06 if ships else 0.03): break
        print('     ',s['id'],s['w'],s['seconds'],'(',s['from'],'-',s['to'],')',s['before'],'|',s['afterAs'],'| burst',s['burstAfter'],'|',s['group'],'|','passed' if s['passed'] else 'NOT passed','|',(s['state'] or '')[:34])
