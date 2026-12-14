import subprocess, json, os, time
R='/home/user/workspace/VR-Poker'
env=dict(os.environ,GIT_ALTERNATE_OBJECT_DIRECTORIES='/dev/shm/b7211/objects')
def gh(path):
    p=subprocess.run(['gh','api',path],capture_output=True,text=True)
    if p.returncode: raise SystemExit(path+' '+p.stderr[:200])
    return json.loads(p.stdout)
def held(shas):
    p=subprocess.run(['git','-C',R,'cat-file','--batch-check'],input='\n'.join(shas)+'\n',capture_output=True,text=True,env=env)
    return {l.split()[0]:(not l.endswith('missing')) for l in p.stdout.strip().split('\n')}
out={}; t0=time.time()
for l in open('/dev/shm/b7795/seventeen.txt'):
    sha,ref=l.split()
    t=gh(f'repos/BrandonChurch93/VR-Poker/git/trees/{sha}?recursive=1')
    trees=[e['sha'] for e in t['tree'] if e['type']=='tree']
    h=held(trees+[sha])
    out[sha]=dict(ntrees=len(trees),tmiss=len([s for s in trees if not h.get(s,False)]),top_held=h.get(sha,False))
    time.sleep(1)
json.dump(out,open('/dev/shm/b7795/six_trees.json','w'),indent=1)
print(round(time.time()-t0),'s')
for k,v in out.items(): print(k[:12],v['ntrees'],v['tmiss'],v['top_held'])
