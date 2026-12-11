#!/usr/bin/env python3
# c112y2.py <film glb>: a read at rest after c112y.sh, no draw, no fetch, no file written, no line changed.
#  (1) bcbbbe7c's src/faces/headcast.ts lines 34 to 76 and src/scenes/donnie/built/load.ts lines 58 to 76, by git show
#      in my main clone (each line cut at 190 letters): which shapes are set to cast no shadow, and what the loader does.
#  (2) the film file's nodes that hold a draw: name, and any castShadow in the node's extras.
#  (3) how many lines of bcbbbe7c's src name a shadow in all (c112y.sh's print stopped at 60 lines), and the files of
#      src/world among them with their counts.
import json, struct, subprocess, sys, os
env = dict(os.environ, GIT_NO_LAZY_FETCH='1'); cwd = '/home/user/workspace/vr-poker'
def show(path, a, b):
    r = subprocess.run(['timeout', '20', 'git', 'show', 'bcbbbe7c:' + path], cwd=cwd, env=env, capture_output=True, text=True)
    print('== %s lines %d to %d (rc %d)' % (path, a, b, r.returncode))
    for i, l in enumerate(r.stdout.split('\n')[a - 1:b], a): print('%d: %s' % (i, l[:190]))
show('src/faces/headcast.ts', 34, 76); show('src/scenes/donnie/built/load.ts', 58, 76)
f = open(sys.argv[1], 'rb'); f.read(12); n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n))
print('== the film file\'s nodes with a draw: ' + '; '.join('%s (extras %s)' % (nd.get('name', '?'), json.dumps(nd.get('extras')) if nd.get('extras') is not None else 'none') for nd in J['nodes'] if 'mesh' in nd))
r = subprocess.run(['timeout', '20', 'git', 'grep', '-c', '-E', 'castShadow|receiveShadow|shadowSide|shadowMap', 'bcbbbe7c', '--', 'src'], cwd=cwd, env=env, capture_output=True, text=True)
rows = [l.split(':') for l in r.stdout.strip().split('\n') if l]
print('== lines of src that name a shadow: %d in %d files (rc %d); of src/world: %s' % (sum(int(x[-1]) for x in rows), len(rows), r.returncode, ', '.join('%s %s' % (x[1], x[-1]) for x in rows if x[1].startswith('src/world')) or 'none'))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
