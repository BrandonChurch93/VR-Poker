"""Single-use private continuous visitor of an independently pinned candidate, from its clean embedded build."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15472")
vol = modal.Volume.from_name("vr-poker-b15472", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent.parent / "play/site"), "/game")
         .add_local_file(str(Path(__file__).resolve().parent / "approved.json"), "/gate/approved.json"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=1680,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot(deadline: float):
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15472")
    out.mkdir(exist_ok=False)
    report = dict(frames=[], actions=[], glbs=[], errors=[], checkpoints=[])
    monitor = None
    stop = min(start+1590, start+deadline-time.time()-60)
    def budget():
        assert time.monotonic()<stop, "Run budget reached; incomplete night"
        assert shutil.disk_usage("/tmp").free>5*2**30, "Scratch disk floor"
    files = {}
    lines = []

    def log(msg):
        lines.append(f"{time.monotonic()-start:.3f} {msg}")
        print(lines[-1], flush=True)

    def save(name, data):
        assert 0 < len(data) < 2097152
        (out/name).write_bytes(data)
        files[name] = data

    def checkpoint(name):
        report["elapsedSeconds"] = round(time.monotonic()-start, 3)
        save("run.log", ("\n".join(lines)+"\n").encode())
        save(name, json.dumps(report, separators=(",",":")).encode())
        vol.commit()

    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image, ImageStat
        report["freeBytes"] = shutil.disk_usage("/tmp").free
        assert report["freeBytes"] > 5*2**30, "Insufficient scratch disk"
        budget()
        report["device"] = subprocess.check_output(["nvidia-smi", "--query-gpu=name,driver_version",
                                                    "--format=csv,noheader"], text=True).strip()
        log(report["device"])
        assert "T4" in report["device"] and "\n" not in report["device"], "Expected one T4"
        vendor = Path("/tmp/nvidia-egl.json")
        vendor.write_text(json.dumps({"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}))
        os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"] = str(vendor)
        class Local(SimpleHTTPRequestHandler):
            def log_message(self, *args):
                pass
        os.chdir("/game")
        gate=Path("/gate")
        pin=report["pin"]=json.loads((gate/"approved.json").read_bytes())
        budget()
        report["commit"]=pin["commit"]
        assert pin["commit"]=="b76266d0e0f7c9e1aca1bae0874e3f1ea79e6ae9"
        assert json.loads(Path("packs/manifest.json").read_bytes())["commit"]==pin["commit"][:7]
        assert pin["commit"][:7] in Path("sw.js").read_text()
        assert not any(p.is_symlink() for p in Path(".").rglob("*"))
        assert sum(p.stat().st_size for p in Path(".").rglob("*") if p.is_file())==pin["bytes"]
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest()==pin["index"]
        digest=hashlib.sha256()
        manifest=[]
        for path in sorted((p for p in Path(".").rglob("*") if p.is_file()),key=str):
            data=path.read_bytes()
            digest.update((str(path)+"\n").encode())
            digest.update(data)
            manifest.append(f"{path}\t{len(data)}\t{hashlib.sha256(data).hexdigest()}\n")
        report["siteHash"]=digest.hexdigest()
        assert report["siteHash"]==pin["siteHash"]
        report["manifestSha256"]=hashlib.sha256("".join(manifest).encode()).hexdigest()
        assert len(manifest)==pin["files"] and report["manifestSha256"]==pin["manifestSha256"]
        log("verified "+pin["commit"]+" "+pin["siteHash"])
        server = ThreadingHTTPServer(("127.0.0.1", 0), Local)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        report["origin"]=url
        report["page"]=url+"?seed=1989"
        report["pageExceptions"]=[]
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path="/usr/bin/chromium", headless=True, args=[
                "--use-gl=angle", "--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist",
                "--disable-software-rasterizer", "--disable-dev-shm-usage", "--disable-gpu-sandbox",
                "--no-sandbox", "--ozone-platform=headless", "--disable-background-networking"])
            report["chrome"] = browser.version
            page = browser.new_page(viewport={"width":1280,"height":720})
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
            page.on("response", lambda r: report["errors"].append([r.status,r.url.split(url)[-1]]) if r.status>=400 else None)
            page.on("pageerror", lambda e: report["pageExceptions"].append(str(e)[:240]))
            page.on("console", lambda m: report["errors"].append(m.text[:240]) if m.type=="error" and len(report["errors"])<20 else None)
            page.on("response", lambda r: report["glbs"].append(r.url.split(url)[-1]) if r.ok and r.url.endswith(".glb") else None)
            report["navigation"]=[]
            page.on("framenavigated", lambda f: report["navigation"].append(f.url) if f==page.main_frame else None)
            page.on("requestfailed",lambda r: report.setdefault("requestFailures",[]).append([r.url.split(url)[-1][:150],r.failure]))
            page.goto(url+"?seed=1989",wait_until="domcontentloaded")
            page.wait_for_function("Boolean(window.vrPoker?.ready)", timeout=100000)
            report["context"] = page.evaluate("""() => {
              const g=document.querySelector('#view').getContext('webgl2');
              const d=g?.getExtension('WEBGL_debug_renderer_info');
              return {renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null, lost:g?.isContextLost(), failed:window.vrPoker.failed}
            }""")
            log(report["context"])
            renderer = report["context"].get("renderer") or ""
            assert "NVIDIA" in renderer.upper() and "T4" in renderer.upper() and "ANGLE" in renderer.upper() and not re.search("swiftshader|llvmpipe|software",renderer,re.I), "Hardware check failed"
            page.evaluate("async()=>{await vrPoker.ready}")
            page.wait_for_function("()=>document.querySelector('#sit')?.getBoundingClientRect().width>0 && !document.querySelector('#sit').disabled",timeout=90000)
            report["readySeconds"] = time.monotonic()-start
            monitor = page.evaluate_handle("""()=>{
              const inputs=[], rows=[], events=[], gaps=[], money=[], histogram=[0,0,0,0,0,0];
              let previous=null, last="", loss=false, lastEvent=0, maxMs=0, observed=0;
              const read=()=>{
                const a=window.vrPoker,w=a.state(),g=w.game,v=g.view,p=g.pending;
                const dollars=v?Object.fromEntries(Object.entries(v.seats).map(([n,s])=>[n,s.dollars])):null;
                const tops=v?Object.fromEntries(Object.entries(v.seats).map(([n,s])=>[n,s.topUpsTonight])):null;
                return {tick:w.tick,seed:w.seed,screen:w.ui.screen,mode:w.mode,seated:a.seated(),
                  holds:[w.hands.left.holds,w.hands.right.holds],unsettled:!!w.hands.more.reader.unsettledStacks,
                  autoplay:w.hands.autoplay,night:v?.nightNumber,hand:v?.handNumber,stage:v?.stage,step:g.stepNumber,
                  since:g.waitingSince,actor:p?.actor,what:p?.what,owed:v?.toCallDollars,dollars,pot:v?.potDollars,
                  raisedLeft:v?.raisesLeftThisRound,keysHand:v?.keysHand,hasKeys:v?.player.hasKeys,topUps:tops,
                  total:v?.totalDollars,sum:v?Object.values(dollars).reduce((a,b)=>a+b,v.potDollars):null,
                  expected:v?800+200*Object.values(tops).reduce((a,b)=>a+b,0):null,
                  cards:v?.seats.You.cards.map(c=>c.rank+c.suit),swapped:v?.seats.You.swapped,
                  move:v?.lastMove,showdown:v?.showdown?{kind:v.showdown.endedBy,winners:v.showdown.winners,
                    stacks:v.showdown.potStacks,tie:v.showdown.tie}:null,
                  over:g.over,nightOver:v?.nightOver,ending:v?.nightEndReason,lamp:w.room.lamp.level};
              };
              for(const type of ["click","keydown","keyup"])addEventListener(type,e=>{
                const w=vrPoker.state();
                inputs.push({type,code:e.code,target:e.target.id||e.target.tagName,trusted:e.isTrusted,repeat:e.repeat,
                  tick:w.tick,step:w.game.stepNumber,what:w.game.pending?.what,actor:w.game.pending?.actor});
              },true);
              document.querySelector('#view').addEventListener('webglcontextlost',()=>{loss=true});
              const observe=t=>{
                if(vrPoker.seated()){
                  if(previous!==null){
                    const dt=t-previous;
                    histogram[dt<=18?0:dt<=25?1:dt<=34?2:dt<=50?3:dt<=100?4:5]++;
                    maxMs=Math.max(maxMs,dt);
                  }
                  previous=t;
                  const w=vrPoker.state(),g=w.game,v=g.view;
                  if(v){
                    const key=[v.nightNumber,g.stepNumber,g.over,v.totalDollars,v.potDollars,v.nightEndReason].join(':');
                    if(key!==last){
                      const r=read();rows.push(r);last=key;
                      if(r.sum!==r.total||r.sum!==r.expected||r.pot<0||Object.values(r.dollars).some(x=>x<0)) money.push(r);
                    }
                    if(v.nightNumber===1){
                      if(g.happeningsBefore>lastEvent)gaps.push([lastEvent,g.happeningsBefore]);
                      for(let i=0;i<g.happenings.length;i++){
                        const e=g.happenings[i],number=g.happeningsBefore+i;
                        if(number>=lastEvent&&/^(keys_|night_|man_tops_up|hand_ended|pot_|stacks_returned|move_refused)/.test(e.kind))
                          events.push({number,tick:w.tick,hand:v.handNumber,event:e});
                      }
                      lastEvent=Math.max(lastEvent,g.happeningsBefore+g.happenings.length);
                    }
                    observed++;
                  }
                }else previous=null;
                requestAnimationFrame(observe);
              };
              requestAnimationFrame(observe);
              return {read,summary:()=>({inputs,rows,events,gaps,money,loss,histogram,maxMs,observed})};
            }""")
            def snapshot():
                return monitor.evaluate("m=>m.read()")

            def collect():
                report["observer"]=monitor.evaluate("m=>m.summary()")
                obs=report["observer"]
                ledger=[]
                prior=None
                for row in obs["rows"]:
                    if row["night"]!=1:
                        continue
                    if prior:
                        delta={k:v-prior["dollars"][k] for k,v in row["dollars"].items()}
                        top={k:200*(v-prior["topUps"][k]) for k,v in row["topUps"].items()}
                        released=prior["pot"]-row["pot"]
                        if released>0 or any(top.values()):
                            net={k:v-top[k] for k,v in delta.items()}
                            ledger.append(dict(hand=row["hand"],step=row["step"],released=released,
                                               net=net,top=top,showdown=row.get("showdown"),
                                               balanced=sum(net.values())==released))
                    prior=row
                report["ledger"]=ledger

            def shot(name):
                row = monitor.evaluate("""m=>{
                  const c=document.querySelector('#view'), g=c.getContext('webgl2'), s=m.read();
                  const bytes=new Uint8Array(c.width*c.height*4);
                  const t=performance.now();
                  g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,bytes);
                  const b=performance.now(), data=c.toDataURL('image/jpeg',.94), end=performance.now();
                  const {tier,men,assets,versions,hashes}=vrPoker.info();
                  let min=255,max=0;
                  for(let i=0;i<bytes.length;i+=404){min=Math.min(min,bytes[i]);max=Math.max(max,bytes[i])}
                  return {state:s,tier,men,assets,versions,hashes,stats:vrPoker.stats(),min,max,
                    lost:g.isContextLost(),error:g.getError(),readMs:b-t,canvasJpegMs:end-b,data};
                }""")
                data=base64.b64decode(row.pop("data").split(",",1)[1],validate=True)
                row["method"]="canvas"
                report["frames"].append(row)
                assert not row["lost"] and not row["error"] and row["stats"]["calls"]>0, "Invalid context"
                assert len(row["men"])==3 and all(v["drawn"]=="built" for v in row["men"].values()), "Actor fallback"
                assert row["stats"]["programs"]>0, "No GL programs"
                if name=="01-seat.jpg":
                    assert row["max"]-row["min"]>20, "Flat first GL readback"
                if row["max"]-row["min"]<=20:
                    data=page.screenshot(type="jpeg",quality=94)
                    row["method"]="composited screen"
                with Image.open(io.BytesIO(data)) as im:
                    assert im.size==(1280,720) and ImageStat.Stat(im.convert("L")).stddev[0]>5, "Empty frame"
                row.update(file=name,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
                save(name,data)
                log(f'{name} {row["tier"]} step {row["state"]["step"]} tick {row["state"]["tick"]}')
                collect()

            def mark(label):
                collect()
                obs=report["observer"]
                s=snapshot()
                report["checkpoints"].append([round(time.monotonic()-start,2),label,s])
                log(f'{label}: night={s.get("night")} hand={s.get("hand")} step={s["step"]} pot={s.get("pot")} total={s.get("total")} ending={s.get("ending")}')
                checkpoint("checkpoint.json")
                assert not obs["loss"] and not obs["money"],"GL loss or money discrepancy"
                assert all(t["balanced"] for t in report["ledger"]),"Unbalanced pot movement"
                assert not report["pageExceptions"],"Uncaught exception"
                assert all(i["trusted"] and not i.get("repeat") for i in obs["inputs"])
                budget()

            def press(code,s):
                now=snapshot()
                assert now["step"]==s["step"] and now["actor"]=="You" and now["screen"]=="seated"
                assert now["mode"]=="live" and not now["autoplay"] and now["night"]==1
                report["actions"].append([now["tick"],now["hand"],now["step"],now["what"],code])
                log(f'{code} hand {now["hand"]} step {now["step"]} tick {now["tick"]}')
                page.keyboard.press(code,delay=90)

            budget()
            page.click("#sit",timeout=30000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.state().tick>=15",timeout=60000)
            report["seatedSeconds"]=time.monotonic()-start
            shot("01-seat.jpg")
            first=snapshot()
            assert first["mode"]=="live" and not first["autoplay"] and first["seed"]==1989 and first["night"]==1
            assert any(i["type"]=="click" and i["target"]=="sit" and i["trusted"] for i in report["observer"]["inputs"])
            mark("first frame verified")
            handled=set()
            previous=None
            changed=lastCheckpoint=time.monotonic()
            while True:
                budget()
                s=snapshot()
                now=time.monotonic()
                if s["over"]:
                    report["terminal"]=s
                    break
                assert s["night"]==1 and s["mode"]=="live" and not s["autoplay"]
                assert s["sum"]==s["total"]==s["expected"],"Balance mismatch"
                if previous!=s["step"]:
                    previous=s["step"]
                    changed=now
                if now-changed>150:
                    raise RuntimeError("150 s on one step; no repeated input")
                if now-lastCheckpoint>60:
                    mark("minute")
                    lastCheckpoint=time.monotonic()
                    continue
                if s.get("showdown") and s["pot"]==0 and s["hand"] not in report.setdefault("paidHands",[]):
                    report["paidHands"].append(s["hand"])
                    if "02-play.jpg" not in files:
                        shot("02-play.jpg")
                    mark("payout")
                    lastCheckpoint=time.monotonic()
                    continue
                what=s.get("what")
                if s.get("actor")=="You" and s["step"] not in handled and not s["nightOver"] and s["screen"]=="seated":
                    if s["tick"]-s["since"]<32 or (what in ("ante","turn") and s["unsettled"]):
                        page.wait_for_timeout(100)
                        continue
                    handled.add(s["step"])
                    if what=="stake_keys":
                        if "03-offer.jpg" not in files:
                            shot("03-offer.jpg")
                        if s["stage"]=="keys_offer" and s.get("hasKeys") and snapshot()["step"]==s["step"]:
                            press("KeyY",s)
                        mark("keys offer; natural timeout if not accepted")
                    elif what=="ante":
                        press("KeyA",s)
                    elif what=="turn":
                        press("KeyB" if not s["owed"] or s["raisedLeft"]>0 else "KeyA",s)
                    elif what=="draw":
                        press("Digit1",s)
                        page.wait_for_timeout(180)
                        press("Digit3",s)
                        page.wait_for_timeout(250)
                        if "02-play.jpg" not in files:
                            shot("02-play.jpg")
                        press("KeyD",s)
                    elif what=="show":
                        press("KeyS",s)
                    else:
                        raise RuntimeError("Unknown player decision: "+str(what))
                    changed=time.monotonic()
                    continue
                if s["step"] in handled and what!="stake_keys" and now-changed>25:
                    raise RuntimeError("Unresolved player action; no repeated key")
                page.wait_for_timeout(140)
            mark("night settled")
            terminal=report["terminal"]
            assert terminal["nightOver"] and terminal["stage"]=="over" and not terminal.get("what")
            assert terminal["ending"] in ("lost_keys_hand","kept_keys"),"Unexpected night ending"
            rows=report["observer"]["rows"]
            report["endEvidence"]=dict(hand=terminal["hand"],reason=terminal["ending"],
                player=terminal["dollars"]["You"],topUps=terminal["topUps"],
                offerSteps=[r["step"] for r in rows if r.get("what")=="stake_keys"],
                keysHands=sorted({r["hand"] for r in rows if r["keysHand"] and r["stage"] in ("draw","deal","showdown")}),
                finalWaitSeen=any(r.get("what")=="end_night" for r in rows),
                terminalEvents=[e for e in report["observer"]["events"] if e["event"]["kind"]=="night_ended"])
            page.wait_for_function("""()=>!vrPoker.seated() && document.querySelector('#sit')?.getBoundingClientRect().width>0
              && !document.querySelector('#sit').disabled""",timeout=45000)
            report["lobby"]=snapshot()
            assert report["lobby"]["over"] and not report["lobby"]["seated"]
            if "03-offer.jpg" not in files:
                save("03-lobby.jpg",page.screenshot(type="jpeg",quality=94))
            mark("lobby visible")
            page.click("#sit",timeout=15000)
            page.wait_for_function("""()=>{const w=vrPoker.state();return vrPoker.seated()&&w.game.view?.nightNumber===2
              && !w.game.over && w.tick>=15 && w.ui.screen==='seated'}""",timeout=60000)
            shot("04-fresh.jpg")
            mark("fresh seat")
            fresh=report["frames"][-1]["state"]
            assert fresh["night"]==2 and fresh["seed"]==1989 and not fresh["autoplay"] and fresh["mode"]=="live"
            assert report["navigation"]==[report["page"]],"Unexpected main navigation"
            obs=report["observer"]
            assert len([i for i in obs["inputs"] if i["type"]=="click" and i["target"]=="sit"])==2
            assert len([n for n in files if n.endswith(".jpg")])==4
            assert not report["errors"] and not report["pageExceptions"],"HTTP/console exceptions"
            browser.close()
        server.shutdown()
        log("finished")
        checkpoint("result.json")
    except Exception as e:
        if monitor is not None:
            try:
                collect()
            except Exception:
                pass
        report["error"] = re.sub(r"data:[^ ]+", "[omitted]", str(e))[:700] or type(e).__name__
        log(report["error"])
        checkpoint("error.json")
    return {"summary":lines[-1], "files":files,
            "manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    import datetime, shutil, time
    assert shutil.disk_usage(".").free>5*2**30
    expiry=datetime.datetime.fromisoformat("2026-12-20T22:10:00-07:00").timestamp()
    assert time.time()+1680<=expiry,"Insufficient runway before handoff"
    call=shoot.spawn(min(expiry,time.time()+1680))
    print(f"Function call ID: {call.object_id}",flush=True)
