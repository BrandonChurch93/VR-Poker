import re
n=0; over=0; e=[]
for l in open('/tmp/wp/fo51/pitch_places.txt'):
    m=re.match(r"UNIT (\w+) (\d+) (left|right):",l)
    if not m: continue
    w=re.search(r"ALL THREE to 14 mm: ([0-9.]+) deg: .*?end ([0-9.]+) mm over the top, ([0-9.]+) mm from the eyes; EVERY STANDING THING \(\d+\) to 14 mm: (?:([0-9.]+) deg|NONE)",l)
    t=re.search(r"today the forearm ([0-9.]+) deg",l)
    lifted=float(w.group(1))>float(t.group(1))+1e-9
    if lifted:
        n+=1; over+=float(w.group(2))>460.0
    if m.group(3)=='left' and w.group(4): e.append((float(w.group(4)),float(t.group(1)),m.group(1)+' '+m.group(2)))
print("units where a lift is asked for the three:",n,"; the straight sleeve's end over the eyes' height (460.0 mm over the top) at",over)
ee=[x for x in e if x[0]>x[1]+1e-9]
print("left hand, every standing thing to 14 mm: a lift asked at",len(ee),"of",len(e),"places:",min(x[0] for x in ee),"to",max(x[0] for x in ee),"deg")
