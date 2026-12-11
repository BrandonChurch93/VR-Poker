import re,glob,os
D='/dev/shm/b6173'
def g(p,s,n=1,d=None):
    m=re.search(p,s); return (m.group(n) if n else m.groups()) if m else d
rows=[]
for form in ['stands','flat']:
  for t in ['rough','film']:
    for sd in [3,7,11,12]:
      f=f'{D}/h.{form}/l.{t}.seed{sd}.txt'
      s=open(f).read() if os.path.exists(f) else ''
      h1=g(r'\(h1\).*?wrist ([-\d.]+), index_1 ([-\d.]+), middle_1 ([-\d.]+), ring_1 ([-\d.]+), little_1 ([-\d.]+), the hold ([-\d.]+); the wrist-to-middle-knuckle line ([-\d.]+) deg.*?\) ([-\d.]+) deg',s,0,('?',)*8)
      h2=g(r'\(h2\) THE HOLD stands ([-\d.]+) mm.*?, ([-\d.]+) deg from straight down.*?stands ([-\d.]+) deg off',s,0,('?',)*3)
      h3=g(r'\(h3\).*?lowest tip ([-\d.]+) mm over the felt \((\w+)\), was ([-\d.]+) \((\w+)\); its lowest probe ([-\d.]+) \(([\w ]+)\), was ([-\d.]+) \(([\w ]+)\); against the lift\'s 2.0 mm: (.*)',s,0,('?',)*9)
      h4=g(r'\(h4\) AS DRAWN: the knuckles\' line ([-\d.]+) deg from level, the wrist-to-middle-knuckle line ([-\d.]+)',s,0,('?',)*2)
      h5=g(r'\(h5\).*?the fingers ([-\d.]+) mm \((\w+)\), any skin ([-\d.]+) mm \((\w+)\); points under the felt (\d+) of (\d+), the lowest ([-\d.]+) mm over the felt \((\w+)\); points inside the metal\'s box (\d+), the deepest ([-\d.]+) mm under its top \((\w+)\); the lift\'s lowest tip ([-\d.]+) \((\w+)\), lowest probe ([-\d.]+)',s,0,('?',)*14)
      h6=g(r'\(h6\).*?any skin ([-\d.]+) mm \((\w+)\); points under the felt (\d+), the lowest ([-\d.]+) mm \((\w+)\); points inside the metal\'s box (\d+), the deepest ([-\d.]+)',s,0,('?',)*7)
      m1=g(r'\(m1\).*?any skin of the hand ([-\d.]+) mm \((\w+)',s,0,('?',)*2)
      l1=g(r'\(l1\).*?: ([-\d.]+) mm over its aim in height, ([-\d.]+) mm flat.*?lowest tip ([-\d.]+)',s,0,('?',)*3)
      l3=g(r'\(l3\).*?: ([-\d.]+) mm in height',s,1,'?')
      rows.append((form,t,sd,h1,h2,h3,h4,h5,h6,m1,l1,l3))
o=[]
o.append('| form | tier | night | knuckles\' line, deg | wrist-knuckle line, deg | hold off line, mm | hold from straight under, deg | hold off the palm\'s straight-out, deg | heights: wrist / index_1 / middle_1 / little_1 / hold |')
o.append('|---|---|---|---|---|---|---|---|---|')
for r in rows:
    form,t,sd,h1,h2=r[:5]
    o.append(f'| {form} | {t} | {sd} | {h1[7]} | {h1[6]} | {h2[0]} | {h2[1]} | {h2[2]} | {h1[0]} / {h1[1]} / {h1[2]} / {h1[4]} / {h1[5]} |')
o.append('')
o.append('| form | tier | night | (h3) lowest tip, roll out | was | lowest probe, roll out | was | against 2.0 mm | as drawn: knuckles / line, deg |')
o.append('|---|---|---|---|---|---|---|---|---|')
for r in rows:
    form,t,sd=r[:3]; h3=r[5]; h4=r[6]
    o.append(f'| {form} | {t} | {sd} | {h3[0]} ({h3[1]}) | {h3[2]} ({h3[3]}) | {h3[4]} ({h3[5]}) | {h3[6]} ({h3[7]}) | {h3[8]} | {h4[0]} / {h4[1]} |')
o.append('')
o.append('| form | tier | night | (h5) roll out: any skin, mm | fingers | under the felt | lowest | in the box, deepest | (h6) roll in: any skin | under the felt | lowest | in the box, deepest | (m1) as drawn any skin | (l1) hold over aim / flat / tip | (l3) lift |')
o.append('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for r in rows:
    form,t,sd=r[:3]; h5=r[7]; h6=r[8]; m1=r[9]; l1=r[10]; l3=r[11]
    o.append(f'| {form} | {t} | {sd} | {h5[2]} ({h5[3]}) | {h5[0]} ({h5[1]}) | {h5[4]} of {h5[5]} | {h5[6]} ({h5[7]}) | {h5[8]}, {h5[9]} | {h6[0]} ({h6[1]}) | {h6[2]} | {h6[3]} ({h6[4]}) | {h6[5]}, {h6[6]} | {m1[0]} ({m1[1]}) | {l1[0]} / {l1[1]} / {l1[2]} | {l3} |')
open('/tmp/k/b6173/tableh.md','w').write('\n'.join(o)+'\n')
print('\n'.join(o))
