import re,glob,sys
runs=[('rough',3),('rough',7),('rough',11),('rough',12),('film',7)]
out=[]
for t,s in runs:
    rows={}
    for l in open(f'/dev/shm/b6220/s/s.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) "[^"]*" inside (\d+) underfelt600 (\d+) \| deepest (.*?) \| most under the face above ([\d.]+) \| by mesh (.*?)(?: \|\| EYE inside: (.*?) \|\| EDGE \(not inside, within 5 mm of a face\) (\d+): (.*))?$',l.strip())
        if not m: continue
        age=int(m.group(1)); rows[age]=m
    out.append(f'\n### {t} night {s}\n')
    out.append('| age | inside | old count | deepest mm (from) | out mm | most under face above | by mesh | EYE first, inside points | EDGE n | EYE first, edge points |')
    out.append('|---|---|---|---|---|---|---|---|---|---|')
    for age in sorted(rows):
        m=rows[age]; d=m.group(4); dm=re.match(r'([\d.]+) mm from "(\w+)" at [^ ]+ out ([\d.]+)',d)
        dd=f'{dm.group(1)} ({dm.group(2)})' if dm else '-'; oo=dm.group(3) if dm else '-'
        if int(m.group(2))==0 and not m.group(8): 
            out.append(f'| {age} | 0 | {m.group(3)} | - | - | - | - | - | 0 | - |'); continue
        ey=(m.group(7) or '-'); ed=(m.group(9) or '-')
        cl=lambda x: re.sub(r' \(first thing ([\d.]+) to ([\d.]+) mm before the point\)',r' [\1-\2 mm before]',x).replace('man:','').replace('table:','TABLE ')
        out.append(f'| {age} | {m.group(2)} | {m.group(3)} | {dd} | {oo} | {m.group(5)} | {m.group(6)} | {cl(ey)} | {m.group(8) or 0} | {cl(ed)} |')
open('/tmp/k/b6220/tab.md','w').write('\n'.join(out)+'\n')
