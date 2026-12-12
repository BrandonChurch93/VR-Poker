# B6597 (4)(b): the lobby's redraw callbacks with nobody pressing (L1), and the same reading of P3's record by the same lines, so the gap has two readings.
# Times are on the page's own clock (ms from the page's time origin, which is the load of the address).
import json,statistics
def rd(tag,cb0,cb1,upto,links=None):
    f=sorted(int(k) for k in (cb0.keys() if isinstance(cb0,dict) else range(len(cb0))) if (cb0[str(k)] if isinstance(cb0,dict) else cb0[k]) is not None)
    g=lambda a,k:(a[str(k)] if isinstance(a,dict) else a[k])
    f=[k for k in f if g(cb0,k)<=upto and (str(k) in cb1 if isinstance(cb1,dict) else k<len(cb1)) and g(cb1,k) is not None]
    lt=max(f,key=lambda k:g(cb1,k)-g(cb0,k)); a,b=g(cb0,lt),g(cb1,lt)
    after=[k for k in f if k>lt]; gaps=[(g(cb0,after[i+1])-g(cb0,after[i]),after[i],after[i+1]) for i in range(len(after)-1)]
    gp=max(gaps); i0=after.index(gp[1]); rest=[x[0] for x in gaps[i0+1:]]
    print(f"{tag}: turns read {len(f)}; LONG TURN (turn {lt}) begins {a:,.1f} ends {b:,.1f} ms ({b-a:,.1f} ms); callbacks on {i0+1} turn(s) after it, the last begun {g(cb0,gp[1]):,.1f} ms ({g(cb0,gp[1])-b:,.1f} ms after the long turn's end, its own length {g(cb1,gp[1])-g(cb0,gp[1]):,.1f} ms)")
    print(f"   NO CALLBACK for {gp[0]:,.1f} ms (from the start of turn {gp[1]} to the start of turn {gp[2]}); they COME AGAIN at {g(cb0,gp[2]):,.1f} ms; from the long turn's end to then {g(cb0,gp[2])-b:,.1f} ms")
    if rest: print(f"   after that: {len(rest)} turns to {g(cb0,after[-1]):,.1f} ms; starts apart median {statistics.median(rest):.1f} ms, least {min(rest):.1f}, most {max(rest):.1f}; over 50 ms: {sum(1 for x in rest if x>50)}; longest turn after {max(g(cb1,k)-g(cb0,k) for k in after[i0+1:]):.1f} ms")
    if links:
        at=[l['at'] for l in links]; print(f"   links: {len(links)}; first {min(at):,.1f} ms, last {max(at):,.1f} ms; inside the long turn {sum(1 for x in at if a<=x<=b)}; after the long turn's end {sum(1 for x in at if x>b)}")
import sys; TG=sys.argv[1] if len(sys.argv)>1 else 'L1'; d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); l=d['lobby']
rd(TG+' (nobody pressed)',l['cb0'],l['cb1'],1e12,l['links'])
print(f"   {TG}: Sit down read as offered {d['T']['sit']-d['T']['addr']:,} ms after the reader sent the address (the reader's clock); read {d['T']['read']-d['T']['addr']:,} ms after it; page clock at the read {l['now']:,.1f} ms; turns {l['frames']}; draw calls on the reader's counter {l['draws']}; press mark {l['press']}")
g=json.load(open('/tmp/b6301/a9_P3.got.json'))['got']; b=g['b6340']
rd('P3 (pressed after 60 s; read up to the press)',b['cb0'],b['cb1'],b['press'] if isinstance(b.get('press'),(int,float)) else 1e12)
