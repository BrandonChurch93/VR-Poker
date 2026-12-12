# B6654 R2, second form, read only, beside the browser: every 100 ms the CPU time (ns on a core, /proc/<pid>/task/<tid>/schedstat, first field) of every
# Chrome process and of each of its threads by name. The MEND against r2.py: Chrome rewrites its command line as ONE string with spaces, and a child seen
# before that carries its parent's; r2.py split on the NUL byte and kept the first reading, so it named every process "browser". Here the kind is found
# anywhere in the raw command line and is read again on each sample for the first 50 samples of a process. Written to /dev/shm. No profile.
import os,sys,time,json,re
out=open(sys.argv[1],'w'); stop=sys.argv[2]; t_end=time.time()+float(sys.argv[3])
kind={}; seen={}
def kind_of(pid):
    n=seen.get(pid,0)
    if n>=50: return kind.get(pid)
    seen[pid]=n+1
    try: raw=open(f'/proc/{pid}/cmdline','rb').read()
    except Exception: return kind.get(pid)
    k=None
    if b'chrome' in raw or b'chromium' in raw or b'headless_shell' in raw:
        if b'r2b.py' in raw or raw.startswith(b'node') or b'/node' in raw.split(b'\0')[0]: k=None
        else:
            k='crashpad' if b'crashpad' in raw else 'browser'
            m=re.search(rb'--type=([A-Za-z\-]+)',raw)
            if m: k=m.group(1).decode()
            m=re.search(rb'--utility-sub-type=([A-Za-z_\.]+)',raw)
            if m: k='utility:'+m.group(1).decode().split('.')[-1]
    kind[pid]=k; return k
while time.time()<t_end and not os.path.exists(stop):
    t=time.time(); row={'t':round(t*1000,1),'p':{}}
    for d in os.listdir('/proc'):
        if not d.isdigit(): continue
        k=kind_of(d)
        if not k: continue
        tot=0; th={}
        try:
            for tid in os.listdir(f'/proc/{d}/task'):
                try:
                    ns=int(open(f'/proc/{d}/task/{tid}/schedstat').read().split()[0]); tot+=ns
                    nm=open(f'/proc/{d}/task/{tid}/comm').read().strip(); th[nm]=th.get(nm,0)+ns
                except Exception: pass
        except Exception: continue
        row['p'][d]={'k':k,'ns':tot,'th':th}
    out.write(json.dumps(row)+'\n'); out.flush()
    time.sleep(max(0.0,0.1-(time.time()-t)))
