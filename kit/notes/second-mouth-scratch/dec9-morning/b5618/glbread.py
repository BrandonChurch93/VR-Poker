# SCRATCH glbread.py: the teeth_upper mesh of a head glb by files alone: points, triangles, shapes.
import json, struct, numpy as np
CT={5120:("b",1),5121:("B",1),5122:("h",2),5123:("H",2),5125:("I",4),5126:("f",4)}; NT={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}
def load(path, mesh="teeth_upper"):
    b=open(path,"rb").read(); jl=struct.unpack("<I",b[12:16])[0]; g=json.loads(b[20:20+jl]); bin0=20+jl+8
    def acc(i):
        a=g["accessors"][i]; c,sz=CT[a["componentType"]]; n=NT[a["type"]]
        if "bufferView" not in a:
            arr=np.zeros((a["count"],n)); sp=a.get("sparse")
            if sp:
                def raw(view,off,ct,cnt,nn):
                    bv=g["bufferViews"][view]; cc,_=CT[ct]; return np.frombuffer(b,dtype=np.dtype("<"+cc),count=cnt*nn,offset=bin0+bv.get("byteOffset",0)+off).reshape(cnt,nn)
                ix=raw(sp["indices"]["bufferView"],sp["indices"].get("byteOffset",0),sp["indices"]["componentType"],sp["count"],1)[:,0]
                arr[ix]=raw(sp["values"]["bufferView"],sp["values"].get("byteOffset",0),a["componentType"],sp["count"],n)
            return arr
        bv=g["bufferViews"][a["bufferView"]]
        off=bin0+bv.get("byteOffset",0)+a.get("byteOffset",0); st=bv.get("byteStride",sz*n)
        if st==sz*n: arr=np.frombuffer(b,dtype=np.dtype("<"+c),count=a["count"]*n,offset=off).reshape(a["count"],n)
        else: arr=np.array([np.frombuffer(b,dtype=np.dtype("<"+c),count=n,offset=off+k*st) for k in range(a["count"])])
        return arr.astype(float) if c=="f" else arr
    mi=[i for i,m in enumerate(g["meshes"]) if m.get("name")==mesh][0]; p=g["meshes"][mi]["primitives"][0]
    node=[n for n in g["nodes"] if n.get("mesh")==mi][0]
    return {"v":acc(p["attributes"]["POSITION"]),"f":acc(p["indices"]).reshape(-1,3),"targets":[acc(t["POSITION"]) for t in p.get("targets",[])],
            "names":(g["meshes"][mi].get("extras") or {}).get("targetNames"),"node":{k:node.get(k) for k in ("name","translation","rotation","scale","matrix")}}
