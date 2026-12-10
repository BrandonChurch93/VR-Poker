import re, math, collections
def load(path='out/work/men/b5762/yawpos.rough.txt'):
    looks=collections.OrderedDict(); cur=None
    for ln in open(path):
        if ln.startswith('LOOK'):
            p=ln.split(); cur=float(p[6]); looks[cur]=collections.OrderedDict(); continue
        if not ln.startswith('D '): continue
        m=re.match(r'D (\S+) (\S+) (-?\d+) yaw (\S+) drawn (\S+) R (\S+) (\S+) (\S+) L (\S+) (\S+) (\S+) H (\S+) (\S+) (\S+) C (\S+) (\S+) (\S+)',ln)
        sip,kind,idx,yaw,drawn=m.group(1),m.group(2),int(m.group(3)),float(m.group(4)),m.group(5)
        v=[float(m.group(i)) for i in range(6,18)]
        looks[cur].setdefault((sip,kind),[]).append(dict(i=idx,yaw=yaw,drawn=drawn,R=v[0:3],L=v[3:6],H=v[6:9],C=v[9:12]))
    return looks
def dist(a,b): return math.sqrt(sum((x-y)**2 for x,y in zip(a,b)))
def rot(p,c,deg):
    a=math.radians(deg); x=p[0]-c[0]; z=p[2]-c[2]
    # yaw about +y (three.js): x' = x cos + z sin ; z' = -x sin + z cos
    return [c[0]+x*math.cos(a)+z*math.sin(a), p[1], c[2]-x*math.sin(a)+z*math.cos(a)]
