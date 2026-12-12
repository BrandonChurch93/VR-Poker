# B6654 R2, read only, beside the browser: every 100 ms the CPU time (ns on a core, /proc/<pid>/task/<tid>/schedstat, first field) of every Chrome process,
# by its kind (--type=...; none = the browser itself), and for the drawer's process (gpu-process) of each thread by name. Written to /dev/shm. No profile.
import os,sys,time,json
out=open(sys.argv[1],'w'); stop=sys.argv[2]; t_end=time.time()+float(sys.argv[3])
kind={}
def kind_of(pid):
    if pid in kind: return kind[pid]
    try: c=open(f'/proc/{pid}/cmdline','rb').read().split(b'\0')
    except Exception: return None
    k=None
    if c and (b'chrome' in c[0] or b'chromium' in c[0] or b'headless_shell' in c[0]):
        k='browser'
        for a in c:
            if a.startswith(b'--type='): k=a[7:].decode()
            if a.startswith(b'--utility-sub-type='): k='utility:'+a[19:].decode().split('.')[-1]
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
                    if k=='gpu-process': 
                        nm=open(f'/proc/{d}/task/{tid}/comm').read().strip(); th[nm]=th.get(nm,0)+ns
                except Exception: pass
        except Exception: continue
        row['p'][d]={'k':k,'ns':tot,**({'th':th} if th else {})}
    out.write(json.dumps(row)+'\n'); out.flush()
    time.sleep(max(0.0,0.1-(time.time()-t)))
