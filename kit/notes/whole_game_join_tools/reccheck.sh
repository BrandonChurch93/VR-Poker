#!/bin/bash
# usage: reccheck.sh <rev>  (in a worktree of the repo): film-lab-record.json's sha256 lines against the tree's blobs
rev=$1
git show $rev:pipeline/look/film-lab-record.json | python3 -c "
import json,sys,subprocess,hashlib
d=json.load(sys.stdin); bad=0
for k,v in d['sha256'].items():
    b=subprocess.run(['git','cat-file','blob','$rev:'+k],capture_output=True).stdout
    h=hashlib.sha256(b).hexdigest()
    if h!=v: bad+=1; print('DIFF',k,v[:8],h[:8],len(b))
print('$rev named',len(d['sha256']),'differ',bad)"
