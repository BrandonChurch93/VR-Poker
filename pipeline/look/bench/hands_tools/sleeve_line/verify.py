import re
ds=[];hs=[];lift=[];up=[]
for l in open('/tmp/wp/fo51/pitch_places.txt'):
    m=re.match(r"UNIT (\w+) (\d+) (left|right): the wrist ([0-9.]+) mm from the shoulder, ([0-9.]+) mm over the top; today the forearm ([0-9.]+) deg",l)
    if not m: continue
    ds.append(float(m.group(4)));hs.append(float(m.group(5)))
    w=re.search(r"ALL THREE to 14 mm: ([0-9.]+) deg: the elbow ([0-9.]+) mm higher",l)
    if w and float(w.group(1))>float(m.group(6))+1e-9:
        lift.append(float(w.group(1))-float(m.group(6))); up.append(float(w.group(2)))
print("wrist from the shoulder %.1f to %.1f mm; over the top %.1f to %.1f mm; the lift over today's pitch %.2f to %.2f deg; elbow higher %.1f to %.1f mm; n %d"%(min(ds),max(ds),min(hs),max(hs),min(lift),max(lift),min(up),max(up),len(lift)))
