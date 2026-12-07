"""What differs between two hand files (GLB): for each mesh which attributes' bytes differ (with their counts), which
pictures differ (with their sizes), and whether the rest of the file's JSON is the same.

  python3 pipeline/look/bench/hands_tools/glb_diff.py A.glb B.glb

Used to tell, before a swap, whether a fresh build differs from the standing file only in the cloth (see
pipeline/blender/hands/swap_cloth.py) or only in its sheets (swap_sheets.py).
"""
import sys, json, struct, hashlib
def load(p):
    b=open(p,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin_=b[20+jl+8:]; return j,bin_
def view(j,bin_,i):
    v=j['bufferViews'][i]; o=v.get('byteOffset',0); return bin_[o:o+v['byteLength']]
def acc(j,bin_,i):
    a=j['accessors'][i]; return (a['count'],a['type'],a['componentType'],hashlib.sha256(view(j,bin_,a['bufferView'])).hexdigest()[:10])
A=load(sys.argv[1]); B=load(sys.argv[2])
ja,jb=A[0],B[0]
print('meshes',len(ja['meshes']),len(jb['meshes']),'images',len(ja.get('images',[])),len(jb.get('images',[])),'nodes',len(ja['nodes']),len(jb['nodes']))
for ma,mb in zip(ja['meshes'],jb['meshes']):
    for k,(pa,pb) in enumerate(zip(ma['primitives'],mb['primitives'])):
        d=[]
        for at in sorted(set(pa['attributes'])|set(pb['attributes'])):
            xa=acc(*A,pa['attributes'][at]) if at in pa['attributes'] else None; xb=acc(*B,pb['attributes'][at]) if at in pb['attributes'] else None
            if xa!=xb: d.append((at, xa[0] if xa else None, xb[0] if xb else None))
        xa=acc(*A,pa['indices']); xb=acc(*B,pb['indices'])
        if xa!=xb: d.append(('indices',xa[0],xb[0]))
        print(' ',ma['name'],k,'same' if not d else d)
for ia,ib in zip(ja.get('images',[]),jb.get('images',[])):
    ha=hashlib.sha256(view(*A,ia['bufferView'])).hexdigest()[:10]; hb=hashlib.sha256(view(*B,ib['bufferView'])).hexdigest()[:10]
    if ha!=hb or ia['name']!=ib['name']: print('  image',ia['name'],ib['name'],len(view(*A,ia['bufferView'])),len(view(*B,ib['bufferView'])))
sa=json.dumps({k:v for k,v in ja.items() if k not in('bufferViews','accessors','buffers','images')},sort_keys=True); sb=json.dumps({k:v for k,v in jb.items() if k not in('bufferViews','accessors','buffers','images')},sort_keys=True)
print('  rest of json same' if sa==sb else '  rest of json differs')
