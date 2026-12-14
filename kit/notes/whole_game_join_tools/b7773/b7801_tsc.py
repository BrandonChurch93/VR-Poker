# B7801 (2): ONE type check of tree e3f7bc7d, way 1. No work tree, no ref, no branch, no index. Everything in /dev/shm. No retry.
import subprocess, os, time, json, re, shutil, signal, sys
R='/home/user/workspace/VR-Poker'; Z='07307998cb2eca1b0b812caa47e09c7a6c1c002a'
TOPS=['72216020e0bc411bb94adf5055831f0e3708d7e1','de06a74eb0de3a74bcb5018bb782707dc51cdf6b','ff16c96a485b0334fda4c5d30cebbd7f64983f07']
WANT='e3f7bc7db04bd1808a0e0e6bbe49c10c56fca263'
G='/dev/shm/b7801.git'; W='/dev/shm/b7801w'; OUT='/dev/shm/b7795/b7801_tsc.out.txt'; REC='/dev/shm/b7795/b7801_tsc.record.json'
BOUND=30.0
def mem():
    for l in open('/proc/meminfo'):
        if l.startswith('MemAvailable'): return int(l.split()[1])//1024
def free(p):
    s=os.statvfs(p); return s.f_bavail*s.f_frsize//1048576
def clock(): return subprocess.run(['date','+%-I:%M:%S %p MT, %b %-d'],capture_output=True,text=True,env=dict(os.environ,TZ='America/Boise')).stdout.strip()
rec=dict(tree=WANT,base=Z,tops=TOPS,bound=BOUND,begun=clock(),root_before=free('/'),shm_before=free('/dev/shm'),mem_before=mem())
def done(why=None):
    rec['stopped']=why; rec['ended']=clock()
    shutil.rmtree(W,ignore_errors=True); shutil.rmtree(G,ignore_errors=True)
    rec['folder_removed']=(not os.path.exists(W)) and (not os.path.exists(G))
    rec['root_after']=free('/'); rec['shm_after']=free('/dev/shm'); rec['mem_after']=mem()
    json.dump(rec,open(REC,'w'),indent=1); print(json.dumps({k:v for k,v in rec.items() if k!='errors_by_file'})[:1800]); sys.exit(0)
if os.path.exists(W) or os.path.exists(G): rec['stopped']='folder stands already'; json.dump(rec,open(REC,'w')); print(rec); sys.exit(1)
if rec['mem_before']<3000: done('MemAvailable under 3,000 MB: no check')
if rec['root_before']<1640: done('root under 1,640 MB: no check')
t0=time.time()
subprocess.run(['git','init','-q','--bare',G],check=True)
open(G+'/objects/info/alternates','w').write(R+'/.git/objects\n/dev/shm/b7211/objects\n')
WHO=dict(os.environ,GIT_AUTHOR_NAME='Brandon Church',GIT_AUTHOR_EMAIL='200545962+BrandonChurch93@users.noreply.github.com',GIT_COMMITTER_NAME='Brandon Church',GIT_COMMITTER_EMAIL='200545962+BrandonChurch93@users.noreply.github.com')
def git(*a,inp=None,text=True): return subprocess.run(['git','-C',G]+list(a),capture_output=True,text=text,input=inp,env=WHO)
c=Z; trees=[]
for T in TOPS:
    p=git('merge-tree','--write-tree','--name-only','--no-messages',c,T); tr=p.stdout.split('\n')[0]; trees.append([tr,p.returncode])
    if p.returncode!=0: rec['trees']=trees; done('merge-tree exit %d at %s'%(p.returncode,T[:8]))
    q=git('commit-tree',tr,'-p',c,'-p',T,'-m','b7801 reading only'); c=q.stdout.strip()
    if q.returncode!=0 or len(c)!=40: rec['trees']=trees; done('commit-tree failed at %s'%T[:8])
rec['trees']=trees
if trees[-1][0]!=WANT: done('last tree %s is not %s'%(trees[-1][0],WANT))
ls=git('ls-tree','-r',WANT).stdout
tops=('src/','tools/','tests/','config/','parts/','script/','sound/','scripts/')
one={'vite.config.ts','tsconfig.json','package.json','package-lock.json','audio/FORMAT.json','index.html'}
sel=[]; first=0; links=0
for l in ls.split('\n'):
    if not l: continue
    meta,path=l.split('\t',1); mode,typ,sha=meta.split()
    if typ!='blob': continue
    isfirst=path.startswith(('src/','tools/','tests/')) or path in ('vite.config.ts','tsconfig.json','package.json')
    if isfirst or path.startswith(tops) or path in one or (path.startswith('pipeline/') and path.endswith(('.mjs','.mts','.ts','.json'))):
        if mode=='120000': links+=1; continue
        sel.append((sha,path)); first+=isfirst
p=subprocess.Popen(['git','-C',G,'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
import threading
threading.Thread(target=lambda:(p.stdin.write(('\n'.join(s for s,_ in sel)+'\n').encode()),p.stdin.close()),daemon=True).start()
nbytes=0
for sha,path in sel:
    h=p.stdout.readline().split(); assert h[0].decode()==sha and h[1]==b'blob',(h,path)
    n=int(h[2]); data=p.stdout.read(n); p.stdout.read(1); nbytes+=n
    d=os.path.join(W,path); os.makedirs(os.path.dirname(d),exist_ok=True); open(d,'wb').write(data)
p.wait()
os.symlink(R+'/node_modules',W+'/node_modules')
rec.update(files_written=len(sel),files_of_the_first_list=first,mb_written=round(nbytes/1048576,1),symlinks_skipped=links,git_secs=round(time.time()-t0,2),mem_before_tsc=mem())
if rec['mem_before_tsc']<3000: done('MemAvailable under 3,000 MB before the check: no check')
left=BOUND-(time.time()-t0)
t1=time.time(); out=open(OUT,'w')
pr=subprocess.Popen(['npx','tsc','--noEmit'],cwd=W,stdout=out,stderr=subprocess.STDOUT,start_new_session=True)
memlow=10**9; rsshigh=0; reads=0; timed=False
def rss(sid):
    tot=0
    for d in os.listdir('/proc'):
        if not d.isdigit(): continue
        try:
            st=open('/proc/%s/stat'%d).read(); f=st[st.rindex(')')+2:].split()
            if int(f[3])==sid: tot+=int(f[21])*4096
        except Exception: pass
    return tot//1048576
while pr.poll() is None:
    memlow=min(memlow,mem()); rsshigh=max(rsshigh,rss(pr.pid)); reads+=1
    if time.time()-t1>left:
        timed=True; os.killpg(pr.pid,signal.SIGKILL); break
    time.sleep(0.25)
pr.wait(); out.close()
rec.update(tsc_exit=pr.returncode,tsc_secs=round(time.time()-t1,2),all_secs=round(time.time()-t0,2),timed_out=timed,mem_low_while=memlow if reads else None,rss_high_mb=rsshigh,mem_reads=reads)
errs={}; n=0
for l in open(OUT,errors='replace'):
    m=re.match(r'^(.+?)[(:]\d+[,:]\d+\)?:? +- *error|^(.+?)\(\d+,\d+\): error',l)
    if ' error TS' in l or m:
        n+=1; f=re.split(r'[(:]',l,1)[0].strip(); errs[f]=errs.get(f,0)+1
rec.update(error_lines=n,errors_by_file=errs,out_lines=sum(1 for _ in open(OUT,errors='replace')),out=OUT)
done(None)
