import re
runs=[('rough',3),('rough',7),('rough',11),('rough',12),('film',7)]
def grp(s):
    g={'table':0,'hand':0,'sleeve':0,'other of him':0,'bare':0}
    if not s or s=='none': return g
    s=re.sub(r' \(first thing.*\)$','',s)
    for part in s.split('; '):
        m=re.match(r'(.*) (\d+)$',part); k,n=m.group(1),int(m.group(2))
        if k.startswith('table:'): g['table']+=n
        elif k=='the point itself': g['bare']+=n
        else:
            bone=k.split('/')[1]
            if bone=='hand_R' or re.match(r'(thumb|index|middle|ring|little)_\d_R',bone): g['hand']+=n
            elif bone in('forearm_R','upper_arm_R'): g['sleeve']+=n
            else: g['other of him']+=n
    return g
L=['| run | span | worst age | inside | deepest mm | EYE first: table | his right hand | his right arm | other of him | the point bare | EDGE n | edge: table / hand / arm / other / bare |','|---|---|---|---|---|---|---|---|---|---|---|---|']
tot={}
for t,s in runs:
    rows={}
    for l in open(f'/dev/shm/b6220/s/s.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) "[^"]*" inside (\d+) underfelt600 (\d+) \| deepest (?:([\d.]+) mm|none).*?(?: \|\| EYE inside: (.*?) \|\| EDGE \(not inside, within 5 mm of a face\) (\d+): (.*))?$',l.strip())
        if m: rows[int(m.group(1))]=(int(m.group(2)),float(m.group(4) or 0),m.group(5),int(m.group(6) or 0),m.group(7))
    for name,lo,hi in (('way in',0,28),('36 to 60',36,60)):
        ages=[a for a in rows if lo<=a<=hi]
        w=max(ages,key=lambda a:(rows[a][0],rows[a][1])); n,d,e,en,ee=rows[w]
        deep=max(rows[a][1] for a in ages); da=[a for a in ages if rows[a][1]==deep][0]
        if n==0: L.append(f'| {t} {s} | {name} | none | 0 | - | - | - | - | - | - | - | - |'); continue
        g=grp(e); h=grp(ee)
        L.append(f'| {t} {s} | {name} | {w} | {n} | {d} (span\'s deepest {deep} at age {da}) | {g["table"]} | {g["hand"]} | {g["sleeve"]} | {g["other of him"]} | {g["bare"]} | {en} | {h["table"]} / {h["hand"]} / {h["sleeve"]} / {h["other of him"]} / {h["bare"]} |')
        # whole span
        G={k:0 for k in g}; H={k:0 for k in g}; N=0
        for a in ages:
            x=grp(rows[a][2]); y=grp(rows[a][4]); N+=rows[a][0]
            for k in G: G[k]+=x[k]; H[k]+=y[k]
        tot[(t,s,name)]=(N,G,H)
L.append(''); L.append('Whole span, every age summed (point-ages):'); L.append(''); L.append('| run | span | inside | table first | hand first | arm first | other of him | bare | edge: table / hand / arm / other / bare |'); L.append('|---|---|---|---|---|---|---|---|---|')
for (t,s,name),(N,G,H) in tot.items():
    L.append(f'| {t} {s} | {name} | {N} | {G["table"]} | {G["hand"]} | {G["sleeve"]} | {G["other of him"]} | {G["bare"]} | {H["table"]} / {H["hand"]} / {H["sleeve"]} / {H["other of him"]} / {H["bare"]} |')
open('/tmp/k/b6220/sum.md','w').write('\n'.join(L)+'\n'); print('\n'.join(L))
