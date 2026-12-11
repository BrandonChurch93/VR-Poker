# B6593 (2)(b)(c), by record, no press: counts by turn of programs linked, pictures given storage and buffers given data in turns 1 to 6;
# and when the lobby's long turn ends after the address, and when the next redraw callbacks come.
import json,sys
tags=['TIP_1','TIP_2','TIP_3','TIP_4','TIP_5','TIP_6','T2_1','T2_2','T2_3','T2_4','T2_5','T2_6','P1','P2','P3']
print("(b) turns 1..6 after the press, counts of the reader's timed calls: L = linkProgram; C = compileShader; S = texStorage2D + texImage2D (a picture given storage);")
print("    U = texSubImage2D (pixels laid into a picture that stands); B = bufferData (a buffer given its store); b = bufferSubData. createBuffer and createTexture are not counted by the reader.")
for tg in tags:
    G=json.load(open(f'/tmp/b6301/a9_{tg}.got.json')); g=G['got']; tr={t['n']:(t['gl'] or {}) for t in g['turns']}
    c=lambda k: ','.join(str(sum(tr[n].get(x+'#',0) for x in k)) for n in range(1,7))
    print(f"   {tg:6} L {c(['linkProgram'])} | C {c(['compileShader'])} | S {c(['texStorage2D','texImage2D'])} | U {c(['texSubImage2D'])} | B {c(['bufferData'])} | b {c(['bufferSubData'])} | first built after the press {len(g['first'])}, linked again {len(g['again'])}")
print("(c) ms after the address (the page's clock; its zero against the reader's wall clock at the address is given as 'skew'):")
for tg in tags:
    G=json.load(open(f'/tmp/b6301/a9_{tg}.got.json')); g=G['got']; b=g['b6340']; T=G['T']; f0=b['f0']; P=b['press']
    cb0={int(k):v for k,v in b['cb0'].items()}; cb1={int(k):v for k,v in b['cb1'].items()}
    k=max((cb1[j]-cb0[j],j) for j in cb0 if j<=f0)[1]
    wall=T['sit']-T['addr']; offered=wall-(60000 if tg=='P3' else 0)
    after=sorted(j for j in cb0 if k<j<=f0)
    # the longest wait with no redraw callback after the long turn's end, before the press
    gaps=[(cb0[j]-cb1[j-1],j) for j in cb0 if j-1 in cb1 and j>k and j<=f0]
    gw,gj=max(gaps) if gaps else (0,None)
    t1=P+g['ticks'][0]*1000
    if tg=='P3':
        tail=f"nobody pressing: callbacks on {gj-1-k} turns in the first {cb1[gj-1]-cb1[k]:.0f} ms, then none for {gw:.0f} ms; redraw callbacks come again {cb0[gj]:.0f} ms after the address, {cb0[gj]-cb1[k]:.0f} ms after the long turn's end; pressed at {P:.0f}"
    else:
        tail=f"pressed at {P:.0f} ({P-cb1[k]:.0f} ms after the end; lobby callbacks on {len(after)} turns between); turn 1 at {t1:.0f}, {t1-cb1[k]:.0f} ms after the long turn's end"
    print(f"   {tg:6} long turn {cb0[k]:.0f} to {cb1[k]:.0f} ({cb1[k]-cb0[k]:.0f} ms); Sit down read as offered at {offered:.0f} by the reader's wall clock (skew {wall-P:+.0f}); {tail}")
