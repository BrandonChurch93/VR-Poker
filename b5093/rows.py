import re,sys,glob,os,json
tag=sys.argv[1]; out={}
for f in sorted(glob.glob(f'/dev/shm/b5093/{tag}/*.log')):
    for l in open(f,errors='replace'):
        m=re.match(r'^\s*([✓×↓])\s+\|?\w*\|?\s*(.*?)(\s+\d+(\.\d+)?\s*m?s)?\s*$', l)
        if m and 'tests/' in m.group(2): out[m.group(2)[:300]]={'✓':'green','×':'red','↓':'skipped'}[m.group(1)]
json.dump(out,open(f'/dev/shm/b5093/{tag}.rows.json','w'),indent=0)
from collections import Counter
print(tag, len(out), Counter(out.values()))
for k,v in out.items():
    if v!='green': print(' ',v,k[:170])
