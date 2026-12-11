import re,os,sys
d='/home/user/see/b5880w'
pat=re.compile(r'over 60 mm by the table (\d+).*?its largest step ([0-9.]+) mm at tick (\d+), ([a-zA-Z.0-9]+), ([A-Za-z]+) doing "([a-z ]+)"')
def read(h,s):
    p=f'{d}/loose.{h}.s{s}.log'
    if not os.path.exists(p): return None
    m=pat.search(open(p,errors='replace').read())
    return m.groups() if m else None
rows=[];tb=ta=0;higher=[]
for s in range(1,25):
    b=read('94f55891',s); a=read('a159ce21',s)
    if b is None or a is None: rows.append('| %d | %s | %s |' % (s, 'not read by the probe' if b is None else b[0]+', '+b[1]+' mm', 'not read by the probe' if a is None else a[0]+', '+a[1]+' mm')); continue
    tb+=int(b[0]); ta+=int(a[0])
    if float(a[1])>float(b[1]): higher.append(s)
    rows.append(f'| {s} | {b[0]}, {b[1]} mm | {a[0]}, {a[1]} mm, tick {int(a[2]):,}, {a[3]}, {a[4]} "{a[5]}" |')
print('| seed | before, on 94f55891: steps over 60 mm, largest | now, on a159ce21: steps over 60 mm, largest |\n| --- | --- | --- |')
print('\n'.join(rows))
print(f'\nSums over the nights both read: before {tb}, now {ta}. Nights where the largest step is higher now: {higher if higher else "none"}.')
