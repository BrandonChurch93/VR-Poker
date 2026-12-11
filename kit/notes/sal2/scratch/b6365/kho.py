# B6365 (3): the print's table: per fourth age, AIM, BASE, END, DRAWN of the hold (mm).
import re,math
print('| night | age | weight | passes | BASE from AIM, mm | END from AIM, mm | DRAWN less END: x, y (up), z mm | DRAWN from END, mm | DRAWN over the AIM (y), mm |')
print('|---|---|---|---|---|---|---|---|---|')
for n in (21,13):
    for l in open('/dev/shm/b6365/o/h.p.seed%d.txt'%n):
        m=re.search(r'age (\d+) KHO aim ([^ ]+) base ([^ ]+) end ([^ ]+) drawn ([^ ]+) w ([\d.]+) passes (\d+)',l)
        if not m:
            m2=re.search(r'age (\d+) KHO none',l)
            if m2 and int(m2.group(1))<=84: print('| %d | %s | no call of keysHandOver | | | | | | |'%(n,m2.group(1)))
            continue
        age=int(m.group(1)); v=lambda g: None if g=='none' else [float(x) for x in g.split(',')]
        aim,base,end,dr=v(m.group(2)),v(m.group(3)),v(m.group(4)),v(m.group(5))
        print('| %d | %d | %s | %s | %s | %.1f | %+.1f, %+.1f, %+.1f | %.1f | %+.1f |'%(n,age,m.group(6),m.group(7),'none' if base is None else '%.1f'%math.dist(base,aim),math.dist(end,aim),dr[0]-end[0],dr[1]-end[1],dr[2]-end[2],math.dist(dr,end),dr[1]-aim[1]))
