"""Check the completed observation without starting a browser."""
import hashlib
import json
import re
from pathlib import Path

IMAGE = r"(?:seat|opening|h1-(?:ante|keep|show|pot|settled|next|(?:bet|late)(?:-[23])?)|wrist|help|stable|aim|progress[12]|hold-(?:early|middle|last)|returned)\.jpg"
CORE = ("h1-pot.jpg","h1-settled.jpg","h1-next.jpg","aim.jpg","progress1.jpg","progress2.jpg","returned.jpg")
GOODBYE = "Good night. The chair is still warm if you want another go."

def review(r,files,full=False):
    if not __debug__: raise RuntimeError("Assertions required")
    assert not r["errors"] and r["status"]=="paid-and-left" and "stop" not in r
    assert r["hardware"]["unit"]["ok"] and r["hardware"]["browser"]=="159.0.8154.6"
    for label in (r["hardware"]["unit"]["renderer"],r["hardware"]["label"]):
        assert all(name in label for name in ("ANGLE","NVIDIA","T4"))
        assert not re.search("software|swiftshader|llvmpipe",label,re.I)
    shots={i["file"]:i for i in r["images"]}
    assert len(shots)==len(r["images"]) and set(CORE)<=set(shots)
    assert {"seat.jpg","h1-ante.jpg","wrist.jpg","help.jpg","stable.jpg"}<=set(shots)
    for f,i in shots.items():
        assert re.fullmatch(IMAGE,f) and (i["width"],i["height"])==(1280,900)
        assert 0<i["start"]<=i["end"]<=r["end"]<380
        if full or f in files:
            assert hashlib.sha256(files[f]).hexdigest()==i["sha256"]
    events=r["events"]
    keys=[e["key"] for e in events]
    assert keys[:3]==["Sit","Backquote","a"] and keys[-5:]==["w","h","Move","Down","Up"]
    assert set(keys[3:-5])<=set("bds") and keys.count("d")<=1 and keys.count("s")<=1
    assert all(0<e["start"]<=e["end"]<=r["end"] for e in events)
    assert all(a["end"]<=b["start"] for a,b in zip(events,events[1:]))
    turns={"a":{("ante","ante")},"b":{("before draw","turn"),("after draw","turn")},
           "d":{("draw","draw")},"s":{("showdown","show")}}
    for e in events[2:-5]:
        t=e["state"]
        assert t["hand"]==1 and t["actor"]=="You" and (t["stage"],t["what"]) in turns[e["key"]]
        assert not t["marked"]
        if e["key"]!="a": assert t["five"]
    assert events[2]["state"]["you"]==200 and events[2]["state"]["pot"]==30
    for e in events[-5:-3]:
        s=e["state"]
        assert (s["hand"],s["stage"],s["actor"],s["what"],s["pot"])==(2,"ante","You","ante",30)
    push,end=[next(s for s in r["transitions"] if s["hand"]==1 and s["actor"]=="Sal"
                   and s["stage"]=="pot" and s["what"]==w) for w in ("push pot","end hand")]
    cp,=r["checkpoints"]
    assert cp["hand"]==1 and cp["next"]["hand"]==2 and cp["next"]["stage"]=="ante"
    assert push["pot"]>0 and end["pot"]==0 and cp["next"]["you"]==end["you"]
    assert events[-6]["end"]<push["at"]<end["at"]<cp["at"]<events[-5]["start"]
    assert all(s["hand"]<=2 for s in r["transitions"])
    p=r["pad"]
    x,y=p["x"],p["y"]
    assert len(p["matches"])==3 and all((m["x"]-x)**2+(m["y"]-y)**2<=2.25 and
                                       max(m["scores"])<=27 for m in p["matches"])
    assert all((e["x"],e["y"])==(x,y) for e in events[-3:])
    one,two=p["bar"]
    assert p["samples"]==len(p["trace"]) and p["samples"]>=2
    assert events[-1]["start"]-events[-2]["end"]<=20
    assert not p.get("fault") and not any(r["errorCounts"].values())
    assert all(t["start"]<=t["end"] and t["delta"]>=0 for t in p["trace"])
    assert (one["file"],two["file"])==("progress1.jpg","progress2.jpg")
    assert one["extent"]>=20 and two["extent"]>=one["extent"]+14
    assert shots["aim.jpg"]["end"]<=events[-2]["start"]<=events[-2]["end"]<=one["start"]
    assert one["end"]<=two["start"]<=two["end"]<=events[-1]["start"]-1
    assert events[-1]["end"]<=shots["returned.jpg"]["start"]<=r["lobby"]["at"]<=r["end"]
    assert r["lobby"]["enabled"] and r["lobby"]["say"]==GOODBYE
    if full:
        from pad import find,load,progress
        guide=Path(__file__).with_name("guide.jpg").read_bytes()
        for name,m in zip(("help.jpg","stable.jpg","aim.jpg"),p["matches"]):
            assert find(load(files[name]),guide)==m
        aim=load(files["aim.jpg"])
        for b in (one,two):
            assert progress(aim,load(files[b["file"]]),x,y)==b["extent"]
    return {"push":push["pot"],"after":end["pot"],"you":end["you"],"keys":keys,
            "holdSeconds":round(events[-1]["start"]-events[-2]["end"],4),"returned":r["lobby"]["at"]}

if __name__=="__main__":
    import sys
    folder=Path(sys.argv[1])
    r=json.loads((folder/"receipt.json").read_bytes())
    print(json.dumps(review(r,{p.name:p.read_bytes() for p in folder.glob("*.jpg")})))
