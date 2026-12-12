# B6629 (2): the press on the engine owner's trial (E_P1) beside the tip's press with the same reader a11 (N1): by the reader's record, no profile.
import json,sys
for tg in sys.argv[1:]:
    G=json.load(open(f'/tmp/b6301/a9_{tg}.got.json')); g=G['got']; b=g['b6340']; T=G['T']; f0=b['f0']; P=b['press']; tk=g['ticks']
    tr={t['n']:(t['gl'] or {}) for t in g['turns']}
    c=lambda k: ','.join(str(sum(tr.get(n,{}).get(x+'#',0) for x in k)) for n in range(1,7))
    print(f"{tg}: turns 1..6 counts of the reader's timed calls: linkProgram {c(['linkProgram'])} | compileShader {c(['compileShader'])} | texStorage2D+texImage2D {c(['texStorage2D','texImage2D'])} | texSubImage2D {c(['texSubImage2D'])} | bufferData {c(['bufferData'])} | bufferSubData {c(['bufferSubData'])} | getProgramParameter {c(['getProgramParameter'])}")
    print(f"   first built after the press {len(g['first'])}; linked again {len(g['again'])}: "+'; '.join(f"{a['kind']} [{a['marks']}] turn {a['turn']}" for a in g['againKeys'])+f"; keys linked before the press {g['before']}")
    w=[tk[0]*1000]+[(tk[i]-tk[i-1])*1000 for i in range(1,len(tk))]
    print(f"   turn 1 at {tk[0]:.3f} s after the press; waits before turns 1..{len(tk)} (ms): "+' '.join(f"{x:,.0f}" for x in w))
    print(f"   the longest wait before turns 2 and 3: {max(w[1:3]):,.1f} ms; waits over 1,000 ms after turn 1: {sum(1 for x in w[1:] if x>1000)} ({' '.join(f'{x:,.0f}' for x in w[1:] if x>1000)}); from the press to turn {len(tk)}: {tk[-1]:.2f} s")
    gm=lambda n,x: tr.get(n,{}).get(x,0)
    print(f"   ms inside getProgramParameter by turn 1..6: "+' '.join(f"{gm(n,'getProgramParameter'):,.1f}" for n in range(1,7))+f"; slow calls (50 ms or over) kept: {len(g['slow'])}"+(': '+'; '.join(f"{s.get('name')} {s.get('ms',0):,.0f} ms turn {s.get('turn')}" for s in g['slow'][:6]) if g['slow'] else ''))
    cb0={int(k):v for k,v in b['cb0'].items()}; cb1={int(k):v for k,v in b['cb1'].items()}
    k=max((cb1[j]-cb0[j],j) for j in cb0 if j<=f0 and j in cb1)[1]
    after=sorted(j for j in cb0 if k<j<=f0); gaps=[(cb0[j]-cb0[i],i,j) for i,j in zip(after,after[1:])]
    gw=max(gaps) if gaps else (0,None,None)
    print(f"   lobby (page clock, ms): long turn {cb0[k]:,.1f} to {cb1[k]:,.1f} ({cb1[k]-cb0[k]:,.1f} ms); Sit down read as offered {T['sit']-T['addr']:,} ms after the reader sent the address; pressed at {P:,.1f} ({P-cb1[k]:,.1f} ms after the long turn's end); callbacks on {len(after)} turns between; the longest wait between two of them {gw[0]:,.1f} ms"+(f" (it ended at {cb0[gw[2]]:,.1f})" if gw[2] else '')+f"; turn 1 at {P+tk[0]*1000:,.1f}")
