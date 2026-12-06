"""TRIAL ONLY: set numbers of a sal.json by path and write the result to another file. A work file.
   python3 pipeline/blender/look/trials/setop.py <from> <to> 'shapeOps/cheekSquint*/0/move=[0,-0.004,0.01]' 'path=DEL' 'path/+=<json>' (append to a list) ..."""
import sys, json
j = json.load(open(sys.argv[1]))
for a in sys.argv[3:]:
    path, val = a.split('=', 1); o = j; ks = path.split('/')
    for k in ks[:-1]:
        if isinstance(o, list):
            o = o[int(k)] if k.lstrip('-').isdigit() else next(x for x in o if x.get('name') == k)
        else:
            o = o[k]
    k = ks[-1]
    if k == '+': o.append(json.loads(val)); continue
    k = int(k) if isinstance(o, list) else k
    if val == 'DEL': del o[k]
    else: o[k] = json.loads(val)
open(sys.argv[2], 'w').write(json.dumps(j, indent=2) + '\n')
