import json,sys,statistics as st
from collections import defaultdict
def load(p):
    d=json.load(open(p)); return d
def table(d, men=('Vince','Donnie')):
    k=d['k']; hz=d['tickHz']; stepHz=d['stepHz']
    rows=defaultdict(list)
    for a in d['acts']:
        if a['man'] in men: rows[(a['man'],a['action'])].append(a)
    out={}
    for (man,action),acts in sorted(rows.items()):
        asked=[(a['until']-a['since'])/hz for a in acts]
        had=[((a['cutAt'] if a['cutAt'] is not None else a['until'])-a['since'])/hz for a in acts]
        clips=[a['storedSeconds'] for a in acts if a.get('clipSteps')]
        reach=[a['stepsReached']/a['clipSteps'] for a in acts if a.get('clipSteps')]
        perf=sorted(set((a['performance'] or 'none') for a in acts))
        out[(man,action)]=dict(n=len(acts),asked=st.median(asked),had=st.median(had),clip=st.median(clips) if clips else None,share=st.median(reach) if reach else None,cuts=sum(1 for a in acts if a['cutAt'] is not None),drawn=sum(1 for a in acts if a['performance']),perf=perf)
    return out
if __name__=='__main__':
    d=load(sys.argv[1]); print(d['commit'],d['changes'],d['nights'],len(d['acts']))
    print(json.dumps(d['acts'][0])[:600])
    t=table(d)
    for (man,action),r in t.items():
        print(f"{man:6} {action:20} n {r['n']:3} asked {r['asked']:.2f} had {r['had']:.2f} clip {('%.2f'%r['clip']) if r['clip'] else '  - '} share {('%.2f'%r['share']) if r['share'] is not None else ' - '} cuts {r['cuts']:3} drawn {r['drawn']:3} {','.join(p.split('.action.')[-1] for p in r['perf'])[:60]}")
