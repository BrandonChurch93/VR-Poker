# 45.377's sum, named and forecast there first. By sum on the print's rows, zero starts. Donnie's seventeen stacks at the print's last count (+63, drawn = world): the 7 that lay
# (LIES rows) and the pot's ten at rest; pairs at one height (within 1 mm) whose outlines cut, by the kind's box (134 by 63 mm) and by the drawn stack's bounds on rough
# (134.57 by 63.50 mm; 45.305). The outline's turn: the row's turn about y, as sum19's rect takes it.
import re,math,sys
sys.path.insert(0,'/dev/shm/b7798'); import sum19 as S
st=[]
for l in open('/dev/shm/b7821/b.rows.txt'):
    if l.startswith('LIES'):
        w=l.split(); st.append((w[2],float(w[4]),float(w[5]),float(w[6]),float(w[7])))
last={}
for l in open('/dev/shm/b7821/b.rows.txt'):
    m=re.match(r'B (\d+) (\S+) drawn (\S+) (\S+) (\S+) (\S+) \|',l)
    if m: last[m[2]]=(m[2],float(m[3]),float(m[4]),float(m[5]),float(m[6]))
st+=list(last.values())
print('stacks',len(st),'; heights',sorted(set(round(s[2]) for s in st)),'; by pile',[sum(1 for s in st if (s[1]<365)==(i==0)) for i in (0,1)])
for name,(lx,lz) in (('the box 134 by 63',(0.134,0.063)),('rough bounds 134.57 by 63.50',(0.13457,0.0635))):
    S.LX,S.LZ=lx,lz; out=[]
    for a in range(len(st)):
        for b in range(a+1,len(st)):
            if abs(st[a][2]-st[b][2])<1:
                c=S.cut(S.rect(st[a][1]/1000,st[a][3]/1000,math.radians(st[a][4])),S.rect(st[b][1]/1000,st[b][3]/1000,math.radians(st[b][4])))*1e6
                if c>1: out.append((round(st[a][2]),round(c),st[a][0].split('.',1)[1],st[b][0].split('.',1)[1]))
    out.sort()
    print(name,': pairs at one height whose outlines cut',len(out),'; mm2 least',min(o[1] for o in out),'most',max(o[1] for o in out),'; of a stack\'s outline %.0f to %.0f in 100'%(100*min(o[1] for o in out)/(lx*lz*1e6),100*max(o[1] for o in out)/(lx*lz*1e6)))
    print('   ',out)
