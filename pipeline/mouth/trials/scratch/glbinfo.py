import json, struct, sys
def load(p):
    b=open(p,'rb').read()
    assert b[:4]==b'glTF'
    off=12; js=None; bin_=None
    while off<len(b):
        l,t=struct.unpack('<II',b[off:off+8]); d=b[off+8:off+8+l]; off+=8+l
        if t==0x4E4F534A: js=json.loads(d)
        else: bin_=d
    return js,bin_
if __name__=='__main__':
    for p in sys.argv[1:]:
        g,_=load(p); print('==',p)
        print('scene nodes', [(i,n.get('name'),n.get('mesh'),n.get('children'),n.get('skin'), n.get('translation'), n.get('rotation'), n.get('scale')) for i,n in enumerate(g['nodes'])])
        print('skins', len(g.get('skins',[])), 'anims', len(g.get('animations',[])), 'textures', len(g.get('textures',[])), 'images',[ (im.get('name'),im.get('mimeType')) for im in g.get('images',[])])
        tot=0
        for mi,m in enumerate(g['meshes']):
            tn=m.get('extras',{}).get('targetNames',[])
            for pi,pr in enumerate(m['primitives']):
                acc=g['accessors']
                tri=acc[pr['indices']]['count']//3; tot+=tri
                pos=acc[pr['attributes']['POSITION']]
                mat=g['materials'][pr['material']]['name'] if 'material' in pr else None
                print(' mesh',mi,m.get('name'),'prim',pi,'mat',mat,'tris',tri,'verts',pos['count'],'attrs',list(pr['attributes']),'targets',len(pr.get('targets',[])),'names',len(tn),'min',[round(x,4) for x in pos['min']],'max',[round(x,4) for x in pos['max']])
        print('total tris',tot)
        for m in g['materials']: print(' material',json.dumps(m)[:400])
        print('extras', json.dumps(g.get('extras',{}))[:500], json.dumps(g['asset']))
