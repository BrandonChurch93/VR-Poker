import json,sys
def one(tag):
    try: d=json.load(open(f'/tmp/b6301/a9_{tag}.got.json'))
    except Exception as e: return f"{tag}: NOT READ ({str(e)[:80]})"
    g=d['got']; q=d.get('b6519') or {}; sm=q.get('samp') or []
    tr={t['n']:t for t in g['turns']}; tk=g['ticks']
    w2=tr[2]['work'] if 2 in tr else None
    b2=[x for x in sm if x['turn']==2 and x['at']=='b']; a2=[x for x in sm if x['turn']==2 and x['at']=='a']
    end2=b2[-1]['t'] if b2 else None
    upto=[x for x in sm if end2 is not None and x['t']<=end2]
    turns=sorted(set(x['turn'] for x in upto))
    drew=[]
    for n in turns:
        xs=[x for x in upto if x['turn']==n]
        if xs and xs[0]['draws'] is not None: drew.append((n, xs[-1]['draws']-xs[0]['draws']))
    shows=[]; last=None
    for x in upto:
        k=(x['page'],x['picture'],x['still'],x['view'])
        if k!=last: shows.append(f"{x['t']/1000:.2f} s turn {x['turn']}: page={k[0]} picture={k[1]} still {k[2]} view {k[3]}"); last=k
    def ac(x): return x['ac'][0] if x and x['ac'] else None
    s_a=ac(a2[0]) if a2 else None; s_b=ac(b2[-1]) if b2 else None
    first=ac(upto[0]) if upto else None
    snd='no sound context made' if not q.get('acs') else (f"{q.get('acs')} context(s); at turn 2's start {s_a[0]} {s_a[1]:.3f} s, at its end {s_b[0]} {s_b[1]:.3f} s: moved {s_b[1]-s_a[1]:.3f} s in a turn of {(b2[-1]['t']-a2[0]['t'])/1000:.3f} s; from the first callback after the press ({first[1]:.3f} s) to turn 2's end {s_b[1]-first[1]:.3f} s of sound clock in {(b2[-1]['t']-upto[0]['t'])/1000:.3f} s" if s_a and s_b and first else 'context made, clock NOT READ at turn 2')
    slow=[(c['name'],round(c['ms'],1),c['frame']-g['b6340']['f0']) for c in g['slow'] if c['afterPress']]
    return (f"{tag}: turn 2 on the page's thread {w2} ms; turns begin {[round(x,2) for x in tk[:4]]} s; turn 2's callbacks end {end2/1000 if end2 else float('nan'):.2f} s after the press; "
            f"callbacks given from the press to turn 2's end: turns {turns}; draw calls sent in each {drew}; the page's marks: {' | '.join(shows)}; sound: {snd}; "
            f"calls of 50 ms or over after the press {slow}; first built after the press {len(g.get('first',[]))}; hook error {g.get('hookError')}; reader's own error {q.get('err') or q.get('readError')}")
for t in sys.argv[1:]: print(one(t))
