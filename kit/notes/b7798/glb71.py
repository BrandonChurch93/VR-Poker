# 45.517 entry 24: the glass's and the bottle's outer outline in the film copy against the whiskey's column by draw.ts l.741, l.742, l.760 to l.770.
# Writes nothing but its print.
import json,struct
import numpy as np
b=open('/tmp/b7838/props.film.copy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin0=20+n+8
def pos(mi):
    out=[]
    for p in j['meshes'][mi]['primitives']:
        a=j['accessors'][p['attributes']['POSITION']]; v=j['bufferViews'][a['bufferView']]
        off=bin0+v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or 12
        out.append(np.array([struct.unpack_from('<3f',b,off+r*st) for r in range(a['count'])]))
    return np.vstack(out)*1000
names=[x.get('name') for x in j['nodes']]; print('nodes with glass or bottle:',[x for x in names if x and ('glass' in x or 'bottle' in x)])
def node(sub,notsub=()):
    c=[x for x in j['nodes'] if x.get('name') and sub in x['name'] and not any(s in x['name'] for s in notsub)]
    return c
for nd in node('glass'):
    P=pos(nd['mesh']); y0=P[:,1].min(); h=P[:,1]-y0; r=np.hypot(P[:,0]-(P[:,0].max()+P[:,0].min())/2,P[:,2]-(P[:,2].max()+P[:,2].min())/2)
    print(nd['name'],'points',len(P),'tall',round(h.max(),2),'mm; widest radius',round(r.max(),2))
    slope=(39.0-31.6)/(83.0-2.5)
    for lo in range(0,90,10):
        m=(h>=lo)&(h<lo+10)
        if m.sum()==0: print('  band',lo,'none'); continue
        i=np.argmax(np.where(m,r,-1)); hh=h[i]; col=31.6+slope*(hh-2.5)-0.6
        print(f"  band {lo:3d} to {lo+10:3d}: outermost point at height {hh:5.1f} radius {r[i]:6.2f}; the wall's line there {31.6+slope*(hh-2.5):6.2f}; the column's {col:6.2f}; model less column {r[i]-col:5.2f}" + ('' if 3.0<=hh<=79.5 else '  (outside the column\'s heights)'))
for nd in node('bottle',('opener',)):
    P=pos(nd['mesh']); y0=P[:,1].min(); h=P[:,1]-y0; cx=(P[:,0].max()+P[:,0].min())/2; cz=(P[:,2].max()+P[:,2].min())/2
    print(nd['name'],'points',len(P),'tall',round(h.max(),2),'mm; half widths',round((P[:,0].max()-P[:,0].min())/2,2),round((P[:,2].max()-P[:,2].min())/2,2))
    for lo in list(range(0,180,20)):
        m=(h>=lo)&(h<lo+20)
        if m.sum()==0: print('  band',lo,'none'); continue
        ax=np.abs(P[m,0]-cx).max(); az=np.abs(P[m,2]-cz).max(); col=45.08-1.2
        print(f"  band {lo:3d} to {lo+20:3d}: largest |x| {ax:6.2f}, |z| {az:6.2f}; the column's flat side {col:5.2f}; model less column {ax-col:5.2f}, {az-col:5.2f}")
