import subprocess, sys, re, os
rev, entry = sys.argv[1], sys.argv[2]
files = set(subprocess.run(["git","ls-tree","-r","--name-only",rev],capture_output=True,text=True).stdout.split("\n"))
def show(p): return subprocess.run(["git","show",f"{rev}:{p}"],capture_output=True,text=True).stdout
pat = re.compile(r'''(?:from|import)\s*\(?\s*["'](\.[^"']+)["']''')
seen, todo, par = set(), [entry], {}
while todo:
    f = todo.pop()
    if f in seen: continue
    seen.add(f)
    if not f.endswith((".ts",".tsx")): continue
    for m in pat.findall(show(f)):
        b = os.path.normpath(os.path.join(os.path.dirname(f), m))
        for c in (b, b+".ts", b+".tsx", b+"/index.ts"):
            if c in files:
                if c not in seen: par.setdefault(c, f); todo.append(c)
                break
want = sys.argv[3:]
print(len(seen), "files in the closure")
for w in want:
    if w in seen:
        chain=[w]
        while chain[-1] in par: chain.append(par[chain[-1]])
        print("IN ", w, " <- ".join(chain[1:]))
    else: print("OUT", w)
