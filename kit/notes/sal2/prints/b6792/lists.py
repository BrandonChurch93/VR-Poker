# B6792 (1): the checks' print for one trial (argv 1 = A or C): each file's count, the three lists, and the red rows' own lines beside the third trial's.
import re,sys,os
tag=sys.argv[1]; O='/dev/shm/b6792/%s'%tag; T='/dev/shm/b6681/t'
plain=lambda s: re.sub(r'\x1b\[[0-9;]*m','',s)
def rows(f):
    o={}
    for l in open(f):
        m=re.match(r"^(\S+) \| (unit|browser) \| (exit \d+) \| (.*?) \| (\d+ s) \| (disk .*?) \| (.*?)(?: \| (row names.*))?$",l.rstrip('\n')); p=[(x or '').strip() for x in m.groups()]; o[p[0]]=p
    return o
def fails(log):
    # each red row: its name and the first line of its error, from vitest's "FAIL" blocks
    s=plain(open(log,errors='replace').read()).split('\n'); o={}
    for i,l in enumerate(s):
        m=re.match(r"^\s*FAIL\s+(.*)$",l)
        if m:
            j=i+1
            while j<len(s) and not s[j].strip(): j+=1
            o[re.sub(r"^\|?\s*(unit|browser)\s*\|?\s*","",m[1].strip())]=s[j].strip() if j<len(s) else ''
    return o
a=rows(O+'/rows.txt'); t=rows(T+'/rows.txt'); t2=rows(T+'/rows2.txt'); t.update(t2)
sec=lambda p: int(re.search(r"(\d+) s$",p[4])[1])
out=[]; ok=[k for k in a if a[k][2]=='exit 0']; red=[k for k in a if a[k][2]!='exit 0']
out.append("%s: %d files read; exit 0: %d; exit not 0: %d; seconds summed %d (the third trial's same files %d); files whose count line differs from the third trial's: %s"%(tag,len(a),len(ok),len(red),sum(sec(p) for p in a.values()),sum(sec(t[k]) for k in a),[k for k in a if a[k][3]!=t[k][3] or a[k][2]!=t[k][2]] or 'none'))
tot=lambda key: sum(int(m[1]) for p in a.values() for m in [re.search(r"(\d+) "+key,p[3])] if m)
out.append("rows: passed %d, failed %d, skipped %d, expected fail %d, todo %d"%(tot('passed'),tot('failed'),tot('skipped'),tot('expected fail'),tot('todo')))
same=diff=0; dl=[]
for k in red:
    n=os.path.basename(k)[:-8]; fa=fails('%s/l/%s.log'%(O,n)); ft=fails('%s/l/%s.log'%(T,n))
    for r in fa:
        if r in ft and fa[r]==ft[r]: same+=1
        else: diff+=1; dl.append((r,fa[r],ft.get(r,'NOT RED ON THE THIRD')))
    for r in ft:
        if r not in fa: dl.append((r,'NOT RED HERE',ft[r]))
out.append("red rows' own lines: %d the same to the letter as the third trial's, %d not"%(same,diff))
for r,x,y in dl: out+=["  ROW "+r[:230],"    here : "+x[:330],"    third: "+y[:330]]
out.append(""); out.append("EXIT NOT 0, by name:")
for k in red: out.append("  %s | %s | %s | %s | %s"%(k,a[k][1],a[k][2],a[k][3],a[k][4]))
out.append(""); out.append("EVERY FILE, in the order run (file | project | exit | count | seconds | root before to after | clock | row names beside the third trial's):")
for k in a: out.append("  "+" | ".join(a[k]))
open('/dev/shm/b6792/p/lists.b6792.%s.txt'%tag,'w').write('\n'.join(out)+'\n')
print('\n'.join(out[:3+3*len(dl)+1+len(red)+1])[:6000])
