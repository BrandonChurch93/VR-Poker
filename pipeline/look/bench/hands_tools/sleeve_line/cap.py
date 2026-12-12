import re
n=0; under=0; b75=0; both=0
for l in open('/tmp/wp/fo51/pitch_places.txt'):
    w=re.search(r"today the forearm ([0-9.]+) deg.*ALL THREE to 14 mm: ([0-9.]+) deg: the elbow [0-9.]+ mm higher, [0-9.]+ mm over the top \((OVER|under).*?the wrist bent ([0-9.]+) deg",l)
    if not w or float(w.group(2))<=float(w.group(1))+1e-9: continue
    n+=1; u=w.group(3)=='under'; b=float(w.group(4))<=75
    under+=u; b75+=b; both+=(u and b)
print("units where a lift is asked:",n,"; the lifted elbow under the 255.0 mm line at",under,"; the wrist bent 75 deg or less at",b75,"; both at",both)
