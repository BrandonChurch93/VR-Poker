# B6519 (3): the print of record made from what a9.mjs wrote (one line a press, then the spans a side).
import json,sys
rows={}
def one(tag):
    try: d=json.load(open(f'/tmp/b6301/a9_{tag}.got.json'))
    except Exception as e: return None, f"{tag}: NOT READ ({str(e)[:80]})"
    g=d['got']; q=d.get('b6519') or {}; sm=q.get('samp') or []
    tr={t['n']:t for t in g['turns']}
    w2=tr[2]['work']; wall2=tr[2]['wall']; t1=g['ticks'][0]
    def of(n,at): return [x for x in sm if x['turn']==n and x['at']==at]
    a1=of(1,'a')[0]; a2=of(2,'a')[0]; b2=of(2,'b')[-1]; a3=of(3,'a')[0]
    d1=of(1,'b')[-1]['draws']-a1['draws']; d2=b2['draws']-a2['draws']
    marks=sorted(set((x['page'],x['picture']) for x in sm if x['t']<=b2['t']))
    n_ac=q.get('acs'); ac=lambda x: x['ac'][0]
    st=sorted(set(ac(x)[0] for x in sm if x['t']<=a3['t'] and x['ac']))
    s_in2=(ac(b2)[1]-ac(a2)[1])*1000; r_in2=b2['t']-a2['t']
    s_23=(ac(a3)[1]-ac(a2)[1])*1000; r_23=a3['t']-a2['t']
    slow=[(c['name'],round(c['ms'],1),c['frame']-g['b6340']['f0']) for c in g['slow'] if c['afterPress']]
    r=dict(w2=w2,wall2=wall2,d1=d1,d2=d2,t1=t1,s_in2=s_in2,r_in2=r_in2,s_23=s_23,r_23=r_23,first=len(g.get('first',[])))
    line=(f"{tag}: turn 1 began {t1:.2f} s after the press (no callback given before it; sound clock then {ac(a1)[1]:.2f} s). TURN 2 ON THE PAGE'S THREAD {w2:.1f} ms; "
          f"turn 2's start to turn 3's start {wall2:.1f} ms. Callbacks given from the press to turn 2's end: turns 1 and 2; draw calls sent: turn 1 {d1}, turn 2 {d2}. "
          f"The page's marks in them: {', '.join(f'page={p} picture={c}' for p,c in marks)}. Sound: {n_ac} context, {'/'.join(st)}; its clock moved {s_in2:.1f} ms in turn 2's {r_in2:.1f} ms, "
          f"and {s_23:.1f} ms in the {r_23:.1f} ms from turn 2's start to turn 3's start. Calls of 50 ms or over after the press (name, ms, turn): {slow}. "
          f"First built after the press {r['first']}; hook error {g.get('hookError')}; reader's own error {q.get('err') or q.get('readError')}.")
    return r,line
for side in ['TIP','T2']:
    rs=[]
    for i in range(1,7):
        r,line=one(f'{side}_{i}'); print(line)
        if r: rs.append(r)
    if rs:
        f=lambda k:(min(x[k] for x in rs),max(x[k] for x in rs))
        print(f"  {side}, {len(rs)} presses: turn 2 on the page's thread {f('w2')[0]:.1f} to {f('w2')[1]:.1f} ms (each: {[round(x['w2'],1) for x in rs]}); turn 2's start to turn 3's start {f('wall2')[0]:.1f} to {f('wall2')[1]:.1f} ms (each: {[round(x['wall2'],1) for x in rs]}); draw calls on turn 2, each: {[x['d2'] for x in rs]}; sound clock over real time from turn 2's start to turn 3's start, each: {[round(x['s_23']/x['r_23'],3) for x in rs]}")
