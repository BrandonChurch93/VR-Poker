"""Makes the hands' pictures outside Blender from a given build_hands.py source: python3 tex.py SOURCE LEVEL OUTDIR
prints each picture's bytes and sha256 (12). Nothing of the repo is written but out/work (git-ignored)."""
import sys, types, os, hashlib, json
src_path, level, out = sys.argv[1], sys.argv[2], sys.argv[3]
class Any:
    def __init__(self,*a,**k): pass
    def __getattr__(self,n): return Any()
    def __call__(self,*a,**k): return Any()
for m in ('bpy','bmesh','mathutils'):
    mod=types.ModuleType(m); mod.__getattr__=lambda n: Any; sys.modules[m]=mod
sys.modules['mathutils'].Vector=Any; sys.modules['mathutils'].Matrix=Any; sys.modules['mathutils'].Euler=Any
sys.argv=['blender','--','--level=%s'%level,'--side=both']
g={'__name__':'bh','__file__':'/home/user/workspace/VR-Poker/pipeline/blender/hands/build_hands.py'}
exec(compile(open(src_path).read(),src_path,'exec'),g)
os.makedirs(out,exist_ok=True); g['TEX_DIR']=out
paths=g['generate_textures'](level)
if level=='rough': paths.update({'rough_sheet_'+k:v for k,v in g['generate_rough_sheet'](paths).items()})
res={}
for k,v in sorted(paths.items()):
    if 'denim' in k or 'rough_sheet' in k:
        d=open(v,'rb').read(); res[k]=(len(d),hashlib.sha256(d).hexdigest()[:12])
json.dump(res,open(os.path.join(out,'sizes.json'),'w'))
print(' '.join('%s %d %s;'%(k,*v) for k,v in res.items()))
