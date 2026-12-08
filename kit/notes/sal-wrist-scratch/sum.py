import sys,re
worst=None;n=0;tot=''
per={}
for l in sys.stdin:
    l=re.sub(r'\x1b\[[0-9;]*m','',l)
    if l.startswith('SEEDS8 TOTAL'): tot=l[:140].strip()
    m=re.match(r'SEEDS8 seed (\d+) \| cutter (\d+) (.*?) \| over the bar (\d+) \| furthest over own: R (.*?); L (.*?) \| largest',l)
    if not m: continue
    for h,txt in (('R',m.group(5)),('L',m.group(6))):
        ov=float(re.search(r'([\d.]+) over',txt).group(1)); mm=float(re.search(r'hand_. ([\d.]+) mm',txt).group(1))
        k=(int(m.group(2)),h)
        if k not in per or ov>per[k][0]: per[k]=(ov,mm,m.group(1),txt[:62])
print(tot)
for k in sorted(per): print('  cutter',k[0],k[1],'furthest over own',per[k][0],'step',per[k][1],'seed',per[k][2],'|',per[k][3])
