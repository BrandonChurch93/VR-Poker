# The first table's cast of the second table's why-probe prints, by sum. Nothing of the project is run.
import re,sys
keys={}
for l in open(sys.argv[1]):
    m=re.match(r'ZZY TICK (\d+) \((\d+) gone\): .*?; W ([\d.]+) mm ([\d.]+) deg; KEPT ([\d.]+) mm ([\d.]+) deg; keys that differ (\d+): (.*?);',l)
    if m:
        t=int(m[1]); keys[t]=m[8].split(); print('tick %d W %s KEPT %s keys said %s counted %d'%(t,m[3],m[5],m[7],len(keys[t]))); cur=t; back=[]; continue
    m=re.match(r'ZZY   BACK (.+?) at (\d+): ([\d.]+) mm',l)
    if m and int(m[2])==28412: back.append((m[1],m[3]))
    if l.startswith('ZZY SELF') or l.startswith('ZZY ALL'): print(l.strip()[:420])
print('on 28412 and not on 28411:',sorted(set(keys[28412])-set(keys[28411])),'; on 28411 and not on 28412:',sorted(set(keys[28411])-set(keys[28412])))
print('BACK on 28412:',len(back),'lines; values',sorted(set(v for k,v in back if not k.startswith('all'))),'; all:',[(k,v) for k,v in back if k.startswith('all')])
