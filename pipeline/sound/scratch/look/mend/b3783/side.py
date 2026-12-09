import json,sys
a=json.load(open('/tmp/look/mend/b3783/heldlines-byplay.json')); b=json.load(open('/tmp/look/mend/b3783/heldlines-whole.json'))
def n(x): return len(x) if isinstance(x,list) else x
def row(r):
    lag=[h['lagMs'] for h in r['held']]
    return dict(later=n(r['under']), firsts=n(r['firsts']), held=len(r['held']), never=n(r['never']), mostMb=round(r['mostMb'],2), decodes=r['nightDecodes'], nothing=len(r['forNothing']), worstLagMs=round(max(lag),1) if lag else 0, over100=sum(1 for x in lag if x>100), letGoSpeaking=r['speakingLetGo'], aliveMb=round(r['mostAliveMb'],2))
print('seed factor | want       | later held | firsts held | held in all | never started | most decoded MB | decodes in the night | for nothing | worst lag ms | over 100 ms | let go speaking')
for x,y in zip(a,b):
    assert (x['seed'],x['factor'])==(y['seed'],y['factor'])
    for name,r in (('by the play',x),('whole moment',y)):
        d=row(r)
        print(f"{r['seed']:>4} x{r['factor']:<2}    | {name:<12} | {d['later']:>3} | {d['firsts']:>3} | {d['held']:>3} | {d['never']} | {d['mostMb']:.2f} | {d['decodes']:>4} | {d['nothing']:>4} | {d['worstLagMs']:>6} | {d['over100']:>2} | {d['letGoSpeaking']}")
