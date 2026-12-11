# B6314: per fourth age (rough), today's join against trial (B): the elbow's joint lower than the felt's top OUTSIDE the 600 mm edge
# (where row (i) does not read), and the arm's skin under the felt's top. Reads the scratch sums' lines.
import re,os
N=[21,26,28,13,3,7,11,12,14,16,27,29]
def tp(n):
    for p in ('/dev/shm/b6262/o/t.today.rough.%d.log'%n,'/dev/shm/b6262/h/t.rough.%d.log'%n):
        if os.path.exists(p): return p
def rd(p):
    d={}
    for l in open(p):
        l=re.sub(r'\x1b\[[0-9;]*m','',l)
        m=re.search(r'age (\d+) "take the keys".*armskin underfelt (\d+) low (-?[\d.]+) \| elbow (-?[\d.]+) over ([\d.]+) ',l)
        if m: d[int(m.group(1))]=(float(m.group(4)),float(m.group(5)),int(m.group(2)),float(m.group(3)))
    return d
print("| night | today: joint lower than the felt's top OUTSIDE the edge, age: mm lower at mm from the middle | trial (B): the same | today: joint lower INSIDE the edge | trial (B): the same | today: arm's skin under the felt's top, ages (lowest, mm) | trial (B): the same | ages read |")
print('|---|---|---|---|---|---|---|---|')
for n in N:
    out=[]
    for p in (tp(n),'/dev/shm/b6314/o/h.trial.rough.seed%d.txt'%n):
        d=rd(p)
        o=['%d: %.1f at %.0f'%(a,-v[0],v[1]) for a,v in sorted(d.items()) if v[1]>600 and v[0]<0]
        i=['%d: %.1f at %.0f'%(a,-v[0],v[1]) for a,v in sorted(d.items()) if v[1]<=600 and v[0]<0]
        s=[(a,v[3]) for a,v in sorted(d.items()) if v[2]>0]
        out.append((('; '.join(o) or 'none'), ('; '.join(i) or 'none'), ((', '.join(str(a) for a,_ in s)+' (%.1f)'%min(x for _,x in s)) if s else 'none'), len(d)))
    print('| %d | %s | %s | %s | %s | %s | %s | %d, %d |'%(n,out[0][0],out[1][0],out[0][1],out[1][1],out[0][2],out[1][2],out[0][3],out[1][3]))
