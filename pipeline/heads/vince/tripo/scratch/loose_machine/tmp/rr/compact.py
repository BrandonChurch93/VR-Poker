import re,sys
for l in open(sys.argv[1]).read().split('\n')[1:]:
    if '|' not in l: continue
    p=l.split(' | ')
    pose=p[0]
    out=[f"{pose[:70]:<70} {p[1]}"]
    for t in p[2:]:
        name=t.split(':')[0]
        red=re.search(r'red ([a-z,]+)',t)
        teeth=re.search(r'crossed by tenths ([\d/]+)',t).group(1)
        end=re.search(r'end open by tenths ([\d/]+)',t).group(1)
        lip=re.search(r'lip at 0.50 ([-\d.]+)',t).group(1)
        ut=re.search(r'upper teeth least ([-\d.]+) \(at ([\d.]+)\), peak ([-\d.]+)',t).groups()
        out.append(f"{name[0]} [{red.group(1) if red else '-'}] lip {lip} T {teeth} E {end} ut {ut[0]}@{ut[1]}")
    print(' | '.join(out))
