# Reads every committed *.json (git ls-files) that names a gag's preset with a tier and a length or a place
# (ticks, tick, frame x 2, seconds x 60, take.ticks) and prints, a gag, the longest against the gag's own length.
import json,os,subprocess,collections,sys
gs=json.load(open('/tmp/ask/gagsec.json'))
files=subprocess.run(['git','ls-files','*.json'],capture_output=True,text=True).stdout.split('\n')
by=collections.defaultdict(lambda: collections.defaultdict(list))
def walk(o,tier,f):
    if isinstance(o,dict):
        t=o.get('tier',tier); t=t if isinstance(t,str) else tier
        p=o.get('preset')
        if isinstance(p,str) and p in gs:
            c=[]
            for k,m in (('ticks',1),('tick',1),('frame',2),('seconds',60)):
                if isinstance(o.get(k),(int,float)): c.append(o[k]*m)
            if isinstance(o.get('take'),dict) and isinstance(o['take'].get('ticks'),(int,float)): c.append(o['take']['ticks'])
            if c: by[p][t].append((max(c),f))
        for v in o.values(): walk(v,t,f)
    elif isinstance(o,list):
        for v in o: walk(v,tier,f)
for f in files:
    if not f or not os.path.exists(f) or os.path.getsize(f)>20_000_000: continue
    s=open(f,errors='ignore').read()
    if 'gag.' not in s and 'shop.' not in s: continue
    try: walk(json.loads(s),None,f)
    except Exception: pass
film=[p for p in sorted(gs) if by[p].get('film')]
print(f"gags {len(gs)}; with a film record that says a length or a place: {len(film)}; with none: {len(gs)-len(film)}")
for p in film:
    l=by[p]['film']; m=max(l); n=sum(1 for x in l if x[0]>gs[p])
    print(f"{'LONGER' if n else 'no    '} {p}: gag {gs[p]} ticks; film records {len(l)}, longest {int(m[0])} ticks, {n} past the gag{' ('+m[1]+')' if n else ''}")
for t in ('rough',None):
    lo=[(p,max(by[p][t])) for p in sorted(gs) if by[p].get(t) and max(by[p][t])[0]>gs[p]]
    print(f"tier {t}: presets with a record past the gag: {len(lo)}: "+"; ".join(f"{p} {int(m[0])} of {gs[p]}" for p,m in lo))
