"""Pure, fail-closed string insertions in the HTTP responses of three measured chunks."""
from pathlib import Path
import hashlib, json

BASE="b05ea3a0a651027557329e3254484068d68bddc0"
TREE="018d36113aa03717be992810f018bb3d658f8ad5"
def sha(b):return hashlib.sha256(b).hexdigest()
def taps():
    observer="globalThis.__B16460."
    # Row i, world a in player.begin. Same local variables as the original call;
    # no new playback, no wrappers or substitutions of browser methods.
    index=[
      ("b.start(B,L)",observer+"before(b,i,B,L,a.tick),b.start(B,L),"+observer+"after(b)"),
      ("onDrawn:(e,t)=>{","onDrawn:(e,t)=>{"+observer+"draw(e,t);"),
      ("n.getSyncParameter(u,n.SYNC_STATUS)===n.UNSIGNALED){",
       "n.getSyncParameter(u,n.SYNC_STATUS)===n.UNSIGNALED){S&&"+observer+"held(S.engine.world);")]
    for source,arg in [("t","r"),("t","r+n"),("e","n+t"),("n","i||n.startedAt>r+1e-9?r:r+t")]:
        call=source+".source.stop("+arg+")"
        index.append((call,observer+"stop("+source+".source,"+arg+"),"+call))
    head="for(let n in r)e[r[n]]=t.shapes[n]??0}"
    plate="q.addQuad(t,d,m.pixels,r.matrix,n)"
    return {"index":index,"head":[(head,head+observer+"face(e,t);")],
            "words3d":[(plate,plate+","+observer+"cap(e)")]}

def seal(site):
    files=sorted(p for p in site.rglob("*") if p.is_file())
    h=hashlib.sha256()
    for f in files:
        h.update((f.relative_to(site).as_posix()+"\n").encode())
        h.update(f.read_bytes())
    pin={"commit":BASE,"tree":TREE,"siteHash":h.hexdigest(),"files":len(files),
         "bytes":sum(f.stat().st_size for f in files),"chunks":{}}
    edits={}
    for prefix,changes in taps().items():
        f,=site.glob("assets/"+prefix+"-*.js")
        src=f.read_bytes().decode()
        assert "__B16460" not in src
        if prefix=="index":assert src.count(".source.stop(")==4 and "Ge=(i,a,o,s=!1,l)=>" in src
        for anchor,addition in changes:
            assert src.count(anchor)==1 and addition.count(anchor)==1,anchor
            src=src.replace(anchor,addition)
        key=f.relative_to(site).as_posix()
        edits[key]=src
        pin["chunks"][key]={"base":sha(f.read_bytes()),"observed":sha(src.encode()),"anchors":len(changes)}
    return pin,edits

if __name__=="__main__":
    import sys,subprocess
    site=Path(sys.argv[1])
    pin,edits=seal(site)
    for body in edits.values():
        subprocess.run(["node","--input-type=module","--check"],input=body.encode(),check=True)
    print(json.dumps(pin,indent=2))
