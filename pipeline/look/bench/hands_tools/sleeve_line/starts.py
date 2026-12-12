import re
from collections import Counter
n=0; tried=Counter(); laid=0; offs=[]; per=Counter()
for b in ('b1','b2','b3'):
    for l in open('/tmp/wp/fo44/placescloth.ad2d9f1e.%s.txt'%b,errors='replace'):
        m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): the thing \S+ at \[[^\]]*\], ([0-9.]+) mm from the place's landing \((LAID|NOT LAID[^;]*); (\d+) places tried on the tick of the buy\)",l)
        if not m:
            if re.match(r"PLACESCLOTH \w+ place \d+ (left|right) \d+:",l): print("UNPARSED",l[:120])
            continue
        n+=1; tried[m.group(7)]+=1; laid+=m.group(6)=='LAID'; offs.append(float(m.group(5))); per[(m.group(1),m.group(2),m.group(3))]+= (m.group(7)=='1')
print("start lines",n,"; places tried on the tick of the buy:",dict(tried),"; LAID",laid,"; the way from the landing %.2f to %.2f mm"%(min(offs),max(offs)),"; units",len(per),"; units with 10 of 10 starts at one place tried",sum(1 for v in per.values() if v==10))
