import math
def man(name, start, steps_file, steps_trial, apart):
    d1 = steps_trial[0]-steps_file[0]
    along = -d1/0.8
    for _ in range(50):  # the first step's length to the second order: |d + 0.8 e| = |d| + 0.8 a + (0.8 p)^2 / (2 |d|)
        p2 = max(0.0, start*start-along*along)
        along = (-d1 - 0.32*p2/steps_trial[0])/0.8
    perp = math.sqrt(max(0.0, start*start-along*along))
    out=[]
    out.append("%s | the way's start apart on the two joins of the file, MEASURED: %.4f mm | the first step, the change less the file, MEASURED: %+.4f mm | BY SUM the part of the start's offset along the first step: %+.4f mm (from |d + 0.8 e| = |d| + 0.8 a + (0.8 p)^2 / (2 |d|), a^2 + p^2 = the start's offset squared; + is toward the way's goal), across it %.4f mm" % (name,start,d1,along,perp))
    out.append("%s | BY SUM each later step, the change less the file: %+.4f mm (= 0.2 x %+.4f) | MEASURED: %s" % (name,0.2*along,along,', '.join('%+.4f'%(t-f) for f,t in zip(steps_file[1:],steps_trial[1:]))))
    out.append("%s | BY SUM the wrist apart at shares 0.2 / 0.4 / 0.6 / 0.8: %s mm | MEASURED: %s" % (name,' / '.join('%.4f'%((1-a)*start) for a in (0.2,0.4,0.6,0.8)), apart))
    out.append("%s | the five steps summed: the file %.4f mm, the change %.4f mm (%+.4f)" % (name,sum(steps_file),sum(steps_trial),sum(steps_trial)-sum(steps_file)))
    return out,along
o1,aD = man("Donnie, seed 1987, steps onto ticks 51,908 to 51,924",0.1533,[48.9946,48.9898,48.8816,48.7835,48.6980],[49.0841,48.9674,48.8591,48.7609,48.6755],"0.1227 / 0.0920 / 0.0613 / 0.0307")
o2,aV = man("Vince, seed 3, steps onto ticks 52,328 to 52,344",0.9852,[40.7195,39.9334,39.9109,39.8995,39.8994],[40.1167,40.0833,40.0608,40.0494,40.0494],"(first tick) 0.7881")
for l in o1+o2: print(l)
need = 49.0841-(48.9946+0.0010)
print("NEED | bar 4's number for Donnie's one step: the change's step onto 51,908 at most 48.9946 + 0.0010 = %.4f mm; it is 49.0841; short by %.4f mm" % (48.9946+0.0010, need))
print("NEED | the way's start, on both joins, back along the first step by %.4f mm (= %.4f / 0.8); the file's never-drawn start stands %.4f mm back" % (need/0.8, need, -aD))
print("NEED | px at the seat by sum for %.4f mm (0.5299 / 0.7949 / 1.5898 px a mm at 720 / 1080 / 2160 high): %.4f / %.4f / %.4f px" % (need, need*0.5299286644101029, need*0.7948929966151543, need*1.5897859932303087))
