import sys,json,numpy as np
sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth'); from folds import load
p=sys.argv[1]; g,acc=load(p); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; pr=m['primitives'][0]
P=acc(pr['attributes']['POSITION']).astype(float)*1000; part=np.round(acc(pr['attributes']['_PART'])[:,0]).astype(int)
print(p.split('/')[-1], 'extras', list(m.get('extras',{}).keys())[:6], 'mouthInside' in json.dumps(g.get('extras',{}))+json.dumps(m.get('extras',{})))
for n,nm in ((1,'upper teeth'),(2,'lower teeth'),(3,'tongue'),(4,'gums'),(5,'hollow')):
    q=P[part==n]
    if not len(q): print(nm,'none'); continue
    c=q[abs(q[:,0])<5]
    print(f'{nm}: n {len(q)} x {q[:,0].min():.1f}..{q[:,0].max():.1f} y {q[:,1].min():.1f}..{q[:,1].max():.1f} z {q[:,2].min():.1f}..{q[:,2].max():.1f}; middle (|x|<5) y {c[:,1].min():.1f}..{c[:,1].max():.1f} z {c[:,2].min():.1f}..{c[:,2].max():.1f}; width at z> front-12: {q[q[:,2]>q[:,2].max()-12][:,0].min():.1f}..{q[q[:,2]>q[:,2].max()-12][:,0].max():.1f}')
