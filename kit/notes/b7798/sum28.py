# Every drawn kind of table_props against its kind's box (kinds.ts). By file; a read that writes nothing. Run from the repo's top.
# Road 1: pipeline/blender/table/table_props.{film,rough}.stats.json (boundsYUp). Road 2: the JSON part of public/models/table/table_props.{film,rough}.glb (POSITION least and most of a one-mesh node with no scale, turn or shift).
import json,struct,re,sys
kinds={}
for line in open("src/scenes/table/kinds.ts"):
    m=re.match(r'\s*(\w+): k\("([^"]+)", "(\w+)", \[([^\]]+)\]',line)
    if m: kinds[m.group(1)]=(m.group(2),m.group(3),[float(x)*1000 for x in m.group(4).split(",")])
names={}
on=False
for line in open("src/scenes/table/draw.ts"):
    if "export const PROP_GLB_NAME" in line: on=True; continue
    if on:
        m=re.match(r'\s*(\w+): "([^"]+)"',line)
        if m: names[m.group(1)]=m.group(2)
        elif "}" in line: break
def walk(o,out):
    if isinstance(o,dict):
        if "boundsYUp" in o and "name" in o: out[o["name"]]=o
        for v in o.values(): walk(v,out)
    elif isinstance(o,list):
        for v in o: walk(v,out)
def glb(path):
    f=open(path,"rb"); f.read(12); n,_=struct.unpack("<II",f.read(8)); j=json.loads(f.read(n)); f.close(); out={}
    for nd in j["nodes"]:
        if "mesh" in nd and not any(k in nd for k in ("scale","rotation","translation","matrix","children")):
            lo=[1e9]*3; hi=[-1e9]*3
            for p in j["meshes"][nd["mesh"]]["primitives"]:
                a=j["accessors"][p["attributes"]["POSITION"]]; lo=[min(x,y) for x,y in zip(lo,a["min"])]; hi=[max(x,y) for x,y in zip(hi,a["max"])]
            out[nd["name"]]=(lo,hi)
    return out
for s in ("film","rough"):
    st={}; walk(json.load(open(f"pipeline/blender/table/table_props.{s}.stats.json")),st); g=glb(f"public/models/table/table_props.{s}.glb")
    print(f"== {s}: {len(st)} entries in the record; {len(g)} plain one-mesh nodes in the model")
    worst=0; both=0
    for kind,glbname in names.items():
        e=st.get(glbname); 
        if kind not in kinds: print(f"{kind:14} no kind of that name in kinds.ts ({glbname})"); continue
        _,shape,size=kinds[kind]
        if not e: print(f"{kind:14} not in the record ({glbname})"); continue
        lo=[v*1000 for v in e["boundsYUp"]["min"]]; hi=[v*1000 for v in e["boundsYUp"]["max"]]; d=[h-l for l,h in zip(lo,hi)]
        over=[round(d[i]-size[i],2) for i in range(3)]; top=round(hi[1]-size[1]/2,2); foot=round(lo[1]+size[1]/2,2)
        agree=""
        if glbname in g:
            both+=1; dv=max(abs(a-b*1000) for a,b in zip(lo+hi,g[glbname][0]+g[glbname][1])); worst=max(worst,dv); agree=f"; the model's own numbers differ by {dv:.3f} mm at the most"
        print(f"{kind:14} {shape:4} box {size[0]:g} by {size[1]:g} by {size[2]:g}; drawn {d[0]:.2f} by {d[1]:.2f} by {d[2]:.2f}; over the box by {over[0]:+.2f}, {over[1]:+.2f}, {over[2]:+.2f}; top {top:+.2f}, foot {foot:+.2f} against the box's{agree}")
    print(f"   nodes read by both roads {both}; the worst difference {worst:.3f} mm")
