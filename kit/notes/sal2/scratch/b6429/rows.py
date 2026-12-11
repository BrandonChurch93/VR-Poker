import re
T=["| night | first test (a) to (e) | (d) hold's largest step mm (age) | (f),(g) | (f) bone-ticks | (j) | (j) point-ticks, deepest mm | (h) | (h) largest mm (age); ticks over 60 | (i) | (i) says |","|---|---|---|---|---|---|---|---|---|---|---|"]
def rd(p):
    try: return open(p).read()
    except Exception: return None
def row(n,w,s):
    if s is None: return f"| {n} {w} | NOT RUN |"
    mk=lambda pat: (re.search(r'(✓|×) rough: night\.first, seed %d: %s'%(n,pat),s) or [None,'?'])[1]
    d=re.search(r"KEYS' PART rough, seed %d:.*"%n,s); d=d.group(0) if d else ''
    dd=re.search(r"\(d\)[^;]*?([0-9.]+) mm[^;]*?(?:age|tick) (\d+)",d) or re.search(r"largest step[^;]*?([0-9.]+) mm[^;]*?(?:age|tick) (\d+)",d)
    f=re.search(r"\(f\) bone-ticks under the top of his money (\d+)",s); j=re.search(r"point-ticks inside a piece (\d+), .*?the deepest ([0-9.]+) mm",s)
    h=re.search(r"\(h\) rough, seed %d:.*?largest step in a tick ([0-9.]+) mm \(age (\d+)\); over 60 mm on (\d+) ticks? \(ages? ([0-9, ]+)\)"%n,s) 
    i=re.search(r"\(i\) rough, seed %d:.*?ticks read; (.*)"%n,s)
    a=re.findall(r"AssertionError: (\([a-j]\)[^:]*): expected ([-0-9.e]+)",s)
    return f"| {n} {w} | {mk('no tick shows')}{' at '+a[0][0] if a and mk('no tick shows')=='×' else ''} | {(dd.group(1)+' ('+dd.group(2)+')') if dd else '?'} | {mk(r'\(f\)')} | {f.group(1) if f else '?'} | {mk(r'\(j\)')} | {(j.group(1)+', '+j.group(2)) if j else '?'} | {mk(r'\(h\)')} | {(h.group(1)+' ('+h.group(2)+'); '+h.group(3)+' (ages '+h.group(4)+')') if h else '?'} | {mk(r'\(i\)')} | {i.group(1)[:60] if i else '?'} |"
for n in (11,14,16,27):
    T.append(row(n,'trial',rd(f'/dev/shm/b6429/o/r.trial.rough.seed{n}.txt'))); T.append(row(n,'today',rd(f'/dev/shm/b6290/o/r.today.rough.seed{n}.txt')))
out="# B6429 (3): my rows on the four short nights, rough: the trial d13ae142 + keysend.ts of 7ed25e2f (RUNS=\"r.<night>\" bash /dev/shm/b6262/b6429.m.sh) beside today's join 6a6963ec + the same keysend.ts (section 46's run); MEASURED Dec 11\n\n"+'\n'.join(T)+"\n"
open('/dev/shm/b6429/p/TABLE.rows.short-nights.md','w').write(out); print(out)
