# the 41 places of the shop's section 180 (read by git show from 9c73fed7, nothing changed there), as (thing, place, x, z, turn, side)
import re
rows=[]; on=False
for l in open('/tmp/wp/fo52/shop_ways.md'):
    if l.startswith('## 180.'): on=True
    if not on: continue
    m=re.match(r"\| (\w+) \| (\d+) \| (-?[\d.]+), (-?[\d.]+); (\d+); (left|right) \| (as bought|set) \|",l)
    if m: rows.append((m[1],int(m[2]),float(m[3]),float(m[4]),int(m[5]),m[6],m[7]))
