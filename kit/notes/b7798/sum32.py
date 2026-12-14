# After 45.340: do a fold's five cards, sent 4 counts apart (index.ts l.99) to parts 0, 1, 2, 0, 1 of the discards (cards.ts l.476 to l.478), LAND in the order sent?
# By sum, weak: the path as sum19 wrote it again from cards.ts (fly = round(60 x max(0.22, (far - sm) x 0.55)), sm = min(0.07, 0.4 x far), then 17 counts of slide).
# The place they leave from is TAKEN as each man's first stack spot (a man's row's place NOT READ); a second case: 100 mm nearer the table's middle.
import math
PARTS=[(0.12,-0.225),(0.165,-0.24),(0.145,-0.2)]
FROM={"Donnie":(0.343,0.007),"Vince":(-0.395,0.026),"Sal":(-0.276,-0.323)}
def end(f,p,n):
    far=math.hypot(p[0]-f[0],p[1]-f[1]); sm=min(0.07,0.4*far); return 4*n+max(1,round(60*max(0.22,(far-sm)*0.55)))+17
for case,k in (("stack spot",1.0),("100 mm nearer the middle",None)):
    for man,f in FROM.items():
        if k is None: r=math.hypot(*f); f=(f[0]*(r-0.1)/r,f[1]*(r-0.1)/r)
        ends=[end(f,PARTS[n%3],n) for n in range(5)]
        print(f"{case:26s} {man:6s}: lands at {ends}; in the order sent: {ends==sorted(ends) and len(set(ends))==5}; least gap {min(b-a for a,b in zip(ends,ends[1:]))} counts")
