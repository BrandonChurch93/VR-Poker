# B6519 (3): for each press the first six turns after it: ms on the page's thread | ms to the next turn's start | draw calls sent (from a9's samples)
import json
for side in ['TIP','T2']:
    for i in range(1,7):
        d=json.load(open(f'/tmp/b6301/a9_{side}_{i}.got.json')); g=d['got']; sm=d['b6519']['samp']
        tr={t['n']:t for t in g['turns']}; cells=[]; big=(0,0); bigw=(0,0)
        for n in range(1,7):
            xs=[x for x in sm if x['turn']==n]; dr=xs[-1]['draws']-xs[0]['draws'] if xs else None
            t=tr[n]; cells.append(f"{n}:{t['work']:.0f}|{t['wall']:.0f}|{dr}")
            if t['work']>big[1]: big=(n,t['work'])
            if t['wall']>bigw[1]: bigw=(n,t['wall'])
        slow=[(c['name'],round(c['ms']),c['frame']-g['b6340']['f0']) for c in g['slow'] if c['afterPress']]
        print(f"{side}_{i}: {' '.join(cells)}; longest on the thread: turn {big[0]} {big[1]:.1f} ms; longest start to start: turn {bigw[0]} {bigw[1]:.1f} ms; calls of 50 ms or over {slow}")
