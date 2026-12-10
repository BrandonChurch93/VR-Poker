# strict compare of two prints of each file: clocks, wall times and the TREE/START/END lines struck; every other line that differs is shown
import re,sys,os,glob,difflib,collections
def norm(p):
    t=re.sub(r'\x1b\[[0-9;]*m','',open(p,errors='replace').read()); out=[]
    for l in t.splitlines():
        l=re.sub(r'\b\d+(\.\d+)?\s?(ms|s|us)\b','T',l.rstrip()); l=re.sub(r'\s+T$',' T',l)
        if re.match(r'^(TREE |START |EXIT \d+ END )',l) or re.search(r'Start at|Duration',l) or not l.strip(): continue
        out.append(l)
    return out
def count(p):
    t=open(p,errors='replace').read(); m=re.findall(r'^\s*Tests\s+(.*?)\s*\(\d+\)\s*$',t,re.M); return m[-1] if m else None
def pathof(tag,f):
    # 'tip': the print on 7d696ab7 where one was made, else the print on 77035a24 (said beside the file)
    c=['out/work/men/b5951/read/%s.%s.raw.txt'%(f,tag)]
    if tag in ('joined','tip'): c.append('out/work/men/b5921/read/%s.joined.raw.txt'%f)
    for x in c:
        if os.path.exists(x): return x
    return None
a,b=sys.argv[1:3]; show=int(sys.argv[3]) if len(sys.argv)>3 else 6
files=sorted(os.path.basename(p)[:-len('.%s.raw.txt'%b)] for p in glob.glob('out/work/men/b5951/read/*.%s.raw.txt'%b) if not os.path.basename(p).startswith('tsc'))
tot=collections.Counter(); same=0
for f in files:
    pa,pb=pathof(a,f),pathof(b,f)
    cb=count(pb)
    for n,w in re.findall(r'(\d+) (failed|passed|expected fail)',cb or ''): tot[w]+=int(n)
    if not pa: print(f"{f}: {cb}; NO PRINT of {a} to compare"); continue
    ca=count(pa); d=[l for l in difflib.unified_diff(norm(pa),norm(pb),lineterm='',n=0) if not l.startswith(('---','+++','@@'))]
    w=' (against 77035a24: not read on the tip)' if 'b5921' in pa and a=='tip' else ''
    if ca==cb and not d: same+=1; print(f"{f}: {cb}; the same print line for line{w}"); continue
    print(f"{f}: {a} {ca} | {b} {cb}; lines differing {len(d)}{w}")
    for l in d[:show]: print('     '+l[:330])
print(f"{b} against {a}: files {len(files)}, the same line for line {same}; sum of {b}: {dict(tot)}")
