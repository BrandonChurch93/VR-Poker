# How long a man's push is on its way, against the game's waits (gaps.ts l.18 manAnte 0.5 s, l.27 manMove 1 to 3.5 s; 60 counts a second). By sum, weak.
# The way in is my kept sums' (sum19.py l.39, l.40): fly = round(60*max(0.22,(far-sm)*0.55)), sm = min(0.07, 0.4*far), then 17 counts of slide. No engine, no line of the repo run.
import math
SPOT={"Donnie":[(0.343,0.007),(0.388,0.07)],"Vince":[(-0.395,0.026),(-0.35,0.088)],"Sal":[(-0.276,-0.323),(-0.23,-0.26)]}
R=0.125-0.0315; SC=0.004*math.sqrt(2)
def fly(far):
    sm=min(0.07,0.4*far); return max(1,round(60*max(0.22,(far-sm)*0.55)))
for man,sp in SPOT.items():
    lo=min(math.hypot(*s) for s in sp)-R-SC; hi=max(math.hypot(*s) for s in sp)+R+SC
    a,b=fly(lo)+17,fly(hi)+17
    n30=[next(n for n in range(1,40) if 3*(n-1)+x>30) for x in (a,b)]; n60=[next(n for n in range(1,40) if 3*(n-1)+x>60) for x in (a,b)]
    print(f"{man:6}: far {lo*1000:.0f} to {hi*1000:.0f} mm; one piece on its way {a} to {b} counts; a push of five {12+a} to {12+b}; of ten {27+a} to {27+b}; of fourteen {39+a} to {39+b}; least pieces whose last is still on its way after 30 counts {min(n30)} to {max(n30)}, after 60 counts {min(n60)} to {max(n60)}")
