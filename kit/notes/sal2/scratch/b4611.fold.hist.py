# SCRATCH B4379 (2): the two differing channels of sal.action.fold.1 through the history of both body files.
import subprocess, hashlib, sys, json, struct, numpy as np
sys.argv=['x']; src=open('/tmp/k/thirteen/fold/clip.py').read().split("name=sys.argv[1]")[0]; exec(src)
def chans(p,name='sal.action.fold.1'):
    try: c,_=clip(p,name)
    except Exception as e: return None
    return c
out=[]
for tier in ('film','rough'):
    path=f'public/assets/men/sal-body.{tier}.glb'
    log=subprocess.run(['git','log','--follow','--format=%h|%ad|%s','--date=format:%m-%d %H:%M','--',path],capture_output=True,text=True).stdout.strip().split('\n')
    print(tier,len(log),'commits of',path)
    last=None
    for line in reversed(log):
        h,ad,s=line.split('|',2)
        blob=subprocess.run(['git','show',f'{h}:{path}'],capture_output=True).stdout
        if not blob: 
            # the file may have had another path at that commit
            continue
        open('/tmp/k/thirteen/fold/tmp.glb','wb').write(blob)
        c=chans('/tmp/k/thirteen/fold/tmp.glb')
        if c is None: sig='no clip'
        else:
            sig=' '.join(hashlib.sha1(c[(b,'rotation')][1].tobytes()).hexdigest()[:8] if (b,'rotation') in c else '-' for b in ('upper_arm_L','forearm_L','hand_L'))+f' keys {len(c[("hand_L","rotation")][0]) if ("hand_L","rotation") in c else 0}'
        if sig!=last: print(' ',h,ad,sig,'|',s[:110]); last=sig
import os; os.remove('/tmp/k/thirteen/fold/tmp.glb')
