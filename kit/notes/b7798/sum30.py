# After 45.328: the pot's levels are set by the WORLD's order of rest (money.ts l.228 to l.238); the drawn lands in its own order (sum29's parts, first step 0.05).
# Counted, a man: his stacks drawn LANDED at a level over 1 while the stack under their middle is not yet drawn landed, and for how many counts. By sum, weak.
# The places and levels are the TEST's case (three men on one count, 8f1ae744's picks), as sum29's; a night's push of five by one man would have its own places.
import io,contextlib,sys
src=open('/dev/shm/b7798/sum29.py').read().split("f=lambda d:")[0].replace("return dict(way=way,","return dict(mv=mv,way=way,")
g={}
with contextlib.redirect_stdout(io.StringIO()): exec(src,g)
run,MEN,S,pot,world,TH=g['run'],g['MEN'],g['S'],g['pot'],g['world'],g['TH']
allp=list(pot.values())
for grabs in (1,2):
    for s in (0,0.5,1):
        for man in range(3):
            seat=MEN[man]; r=run(man,s,grabs,"0.05"); land={f"stack.{seat}.{v['m']}":v['land'] for v in r['mv']}; wend={f"stack.{seat}.{p['key'][1]}":p['end'] for p in world if p['man']==man}
            out=[]; other=0
            for v in r['mv']:
                t=pot[f"stack.{seat}.{v['m']}"]
                if t['lev']<=1: continue
                under=[u for u in allp if u['lev']==t['lev']-1 and S.inside(u['R'],t['x'],t['z'])]
                for u in under:
                    if u['id'] not in land: other+=1; continue
                    d=land[u['id']]-v['land']
                    if d>0: out.append(f"{v['m']} (level {t['lev']}) lands {v['land']}, under it {u['id'].split('.')[-1]} lands {land[u['id']]}: {d} counts")
            levs=sorted((pot[i]['lev'],i.split('.')[-1],land[i],wend[i]) for i in land)
            print(f"{seat:6s} grabs {grabs} s {s}: over nothing {len(out)} stacks; under is another man's {other}; [level, stack, drawn lands, world rests] {levs}")
            for o in out: print("        ",o)
# ADDED after the first print (NOT FORECAST): the test's case itself, three men on one count: the stack under a man's stack may be another man's; all fifteen drawn landings taken together.
print("== three men on one count (the test's case), all fifteen")
for grabs in (1,2):
    for s in (0,0.5,1):
        land={}
        for man in range(3):
            for v in run(man,s,grabs,"0.05")['mv']: land[f"stack.{MEN[man]}.{v['m']}"]=v['land']
        out=[]
        for t in allp:
            if t['lev']<=1: continue
            for u in allp:
                if u['lev']==t['lev']-1 and S.inside(u['R'],t['x'],t['z']) and land[u['id']]>land[t['id']]: out.append((land[u['id']]-land[t['id']],t['id'][6:],t['lev'],land[t['id']],u['id'][6:],land[u['id']]))
        nolev=[t['id'] for t in allp if t['lev']>1 and not any(u['lev']==t['lev']-1 and S.inside(u['R'],t['x'],t['z']) for u in allp)]
        print(f"grabs {grabs} s {s}: drawn landed over a stack not yet drawn landed: {len(out)} of {sum(1 for t in allp if t['lev']>1)} stacks over level 1; counts {sorted(o[0] for o in out)}; no stack found under: {len(nolev)}")
        if s==0: [print("        ",o) for o in sorted(out,reverse=True)]
