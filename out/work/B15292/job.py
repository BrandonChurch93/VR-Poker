"""Private desktop camera purchase, multi-hand night, farewell and new seat; normal player inputs only."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15292")
vol = modal.Volume.from_name("vr-poker-b15292", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent / "site"), "/game")
         .add_local_dir(str(Path(__file__).resolve().parent / "gate"), "/gate"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=900,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15292")
    out.mkdir(exist_ok=True)
    report = dict(misses=[], frames=[], milestones=[], glbs=[], errors=[])
    files = {}
    report.update(http=[],failed=[],console=[],targets=[])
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
        save(name, json.dumps(report,separators=(",",":")).encode())
        vol.commit()

    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image, ImageStat
        report["freeBytes"] = shutil.disk_usage("/tmp").free
        assert report["freeBytes"] > 5*2**30, "Insufficient scratch disk"
        report["device"] = subprocess.check_output(["nvidia-smi", "--query-gpu=name,driver_version",
                                                    "--format=csv,noheader"], text=True).strip()
        log(report["device"])
        assert "T4" in report["device"] and "\n" not in report["device"], "Expected one T4"
        vendor = Path("/tmp/nvidia-egl.json")
        vendor.write_text(json.dumps({"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}))
        os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"] = str(vendor)
        class Local(SimpleHTTPRequestHandler):
            def log_request(self,code="-",size="-"):
                report["http"].append([round(time.monotonic()-start,3),self.command,self.path,int(code)])
            def log_message(self, *args):
                pass
        os.chdir("/game")
        gate=Path("/gate")
        pin=report["pin"]=json.loads((gate/"approved.json").read_bytes())
        targets=report["layout"]=json.loads((gate/"targets.json").read_bytes())
        assert targets["item"]["price"]==40 and targets["item"]["id"]=="camera"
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
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path="/usr/bin/chromium", headless=True, args=[
                "--use-gl=angle", "--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist",
                "--disable-software-rasterizer", "--disable-dev-shm-usage", "--disable-gpu-sandbox",
                "--no-sandbox", "--ozone-platform=headless", "--disable-background-networking"])
            report["chrome"] = browser.version
            page = browser.new_page(viewport={"width":1280,"height":720})
            page.on("pageerror", lambda e: report["errors"].append(str(e)[:240]))
            page.on("console", lambda m: report["errors"].append(m.text[:240]) if m.type=="error" and len(report["errors"])<20 else None)
            page.on("response", lambda r: report["glbs"].append(r.url.split(url)[-1]) if r.ok and r.url.endswith(".glb") else None)
            page.on("response",lambda r:report["failed"].append([r.request.method,r.url.split(url)[-1],r.status,round(time.monotonic()-start,3)]) if r.status>=400 else None)
            page.on("requestfailed",lambda r:report["failed"].append([r.method,r.url.split(url)[-1],r.failure,round(time.monotonic()-start,3)]))
            page.on("console",lambda m:report["console"].append([m.text[:180],m.location.get("url","").split(url)[-1][:160],round(time.monotonic()-start,3)]) if m.type=="error" else None)
            page.goto(url+"?seed=1987",wait_until="domcontentloaded")
            page.wait_for_function("Boolean(window.vrPoker?.ready)", timeout=100000)
            report["context"] = page.evaluate("""() => {
              const g=document.querySelector('#view').getContext('webgl2');
              const d=g?.getExtension('WEBGL_debug_renderer_info');
              return {renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null, lost:g?.isContextLost(), failed:window.vrPoker.failed}
            }""")
            log(report["context"])
            renderer = report["context"].get("renderer") or ""
            assert "NVIDIA" in renderer.upper() and not re.search("swiftshader|llvmpipe|software",renderer,re.I), "Hardware check failed"
            assert not report["context"]["lost"] and not report["context"].get("failed")
            page.evaluate("async()=>{await vrPoker.ready}")
            page.wait_for_function("()=>document.querySelector('#sit')?.getBoundingClientRect().width>0 && !document.querySelector('#sit').disabled",timeout=90000)
            report["readySeconds"] = time.monotonic()-start
            monitor=page.evaluate_handle((gate/"observe.js").read_text())
            def snapshot():
                return monitor.evaluate("m=>m.read()")

            def collect():
                o=report["observer"]=monitor.evaluate("m=>m.summary()")
                save("intervals-centims.json",json.dumps(o.pop("intervals"),separators=(",",":")).encode())

            def journal(label):
                s=snapshot()
                report["milestones"].append({"label":label,**s})
                log(f'{label} tick {s["tick"]} hand {s.get("hand")} step {s["step"]} cash {s["dollars"].get("You")} pot {s.get("pot")}')
                return s

            def safety(s):
                assert not s["auto"] and s["mode"]=="live" and s["seed"]==1987
                assert s["ids"]==s["deck"]==52, "Incomplete unique deck"
                assert s["total"]==800+200*s["topups"] and s["total"]-s["sum"] in (0,40), "Money mismatch"
                assert not report["errors"] and not report["failed"], "Console or HTTP failure"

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
                if row["max"]-row["min"]<=20:
                    data=page.screenshot(type="jpeg",quality=94)
                    row["method"]="composited screen"
                with Image.open(io.BytesIO(data)) as im:
                    assert im.size==(1280,720) and ImageStat.Stat(im.convert("L")).stddev[0]>5, "Empty frame"
                row.update(file=name,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
                save(name,data)
                log(f'{name} {row["tier"]} step {row["state"]["step"]} tick {row["state"]["tick"]}')
                collect()
                safety(row["state"])
                o=report["observer"]
                assert not o["faults"] and not o["loss"] and all(i["trusted"] for i in o["inputs"])
                assert all(m["ids"]==m["deck"]==52 for m in o["rows"])
                if name in ("seated.jpg","delivery.jpg","guide.jpg","payout.jpg","keys.jpg","leave.jpg","fresh.jpg") or name.startswith("miss"):
                    checkpoint("checkpoint.json")

            def wait_ticks(n):
                page.wait_for_function("t=>vrPoker.state().tick>=t||!vrPoker.seated()||vrPoker.state().game.over",
                     arg=snapshot()["tick"]+n,timeout=20000)

            def press(code,n=5):
                s=snapshot()
                report.setdefault("keys",[]).append([s["tick"],s["night"],s["hand"],s["step"],s.get("what"),code])
                page.keyboard.down(code)
                try:
                    wait_ticks(n)
                finally:
                    page.keyboard.up(code)

            def park():
                page.mouse.move(1140,235,steps=14)
                wait_ticks(66)

            def tap(label,point):
                xy=page.evaluate("p=>vrPoker.mouseAt(p)",point)
                assert xy and all(abs(x)<1 for x in xy), "Target not on the page"
                box=page.locator("#view").bounding_box()
                x=box["x"]+(xy[0]+1)*box["width"]/2
                y=box["y"]+(1-xy[1])*box["height"]/2
                report["targets"].append([label,point,xy,x,y,snapshot()["tick"]])
                page.mouse.move(x,y,steps=16)
                wait_ticks(15)
                page.mouse.down()
                try:
                    wait_ticks(3)
                finally:
                    page.mouse.up()
                wait_ticks(115)

            def miss(label):
                report["misses"].append(label)
                shot("miss-"+label+".jpg")
                journal("miss-"+label)

            def shop():
                # Read only the visible print's placement; never call a shop method.
                corrected=False
                for label in ("print","category","tile","buy"):
                    for k in range(2):
                        s=snapshot()
                        if any(s["holds"]) or s["dollars"]["You"]!=200 or s.get("what")!="ante":
                            return False
                        face=s["face"]
                        if label=="print":
                            if s["open"]: break
                            point=page.evaluate("""adjust=>{
                              const t=vrPoker.state().things.list.find(t=>t.kind==='house_card')
                              const [a,b,c,d]=t.q,x=adjust?-.008:.006,y=.0008,z=adjust?-.046:-.0468125
                              const j=2*(a*x+b*y+c*z),m=2*d*d-1
                              return [t.p[0]+m*x+j*a+2*d*(b*z-c*y),t.p[1]+.0009+m*y+j*b+2*d*(c*x-a*z),t.p[2]+m*z+j*c+2*d*(a*y-b*x)]
                            }""",bool(k))
                        else:
                            if not s["open"]: return False
                            if label=="category" and face["category"]=="Fun and games": break
                            if label=="tile" and (face["category"]!="Fun and games" or face["view"]!="grid"): return False
                            if label=="buy" and (face["selected"]!="camera" or face["view"]!="detail" or face["dollars"]<50): return False
                            point=targets[label]["adjusted" if k else "center"]
                        tap(label+str(k),point)
                        s=snapshot()
                        if label=="buy":
                            if s["dollars"]["You"]==160 or s["orders"] or s["held"] or s["serve"] or s["bought"]:
                                shot("order.jpg")
                                return True
                            miss("buy")
                            return False
                        ok={"print":s["open"],"category":s["face"]["category"]=="Fun and games",
                            "tile":s["face"]["selected"]=="camera"}[label]
                        if ok: break
                        miss(label+str(k))
                        if corrected or any(s["holds"]): return False
                        corrected=True
                        park()
                    park()
                    shot(label+".jpg")
                return False

            def guide():
                assert not any(snapshot()["holds"])
                if not snapshot()["watch"]: press("KeyW")
                page.wait_for_function("()=>vrPoker.state().ui.watchUp",timeout=10000)
                wait_ticks(50)
                if not snapshot()["help"]: press("KeyH")
                page.wait_for_function("()=>vrPoker.state().ui.helpOpen",timeout=10000)
                wait_ticks(66)

            page.click("#sit",timeout=30000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.state().tick>=15",timeout=60000)
            report["seatedSeconds"]=time.monotonic()-start
            shot("seated.jpg")
            assert snapshot()["night"]==1
            page.wait_for_function("()=>{const p=vrPoker.state().game.pending;return p?.actor==='You'&&p.what==='ante'}",timeout=180000)
            wait_ticks(72)
            s=journal("before-shop")
            assert s["dollars"]["You"]==200 and not any(s["holds"]) and s["sum"]==800 and s["pot"]==30
            shot("before-shop.jpg")
            ordered=shop()
            park()
            if ordered:
                for _ in range(60):
                    s=snapshot()
                    if s["bought"] and s["camera"]: break
                    wait_ticks(30)
                shot("delivery.jpg")
                s=journal("delivery")
                assert len(s["bought"])==1 and s["camera"] and s["bought"][0]["uid"]==s["camera"][0]
                assert s["bought"][0]["item"]=="camera" and not s["held"] and s["dollars"]["You"]==160 and s["sum"]==760
            else:
                s=journal("no-purchase")
                assert not s["bought"] and not s["held"] and s["sum"]==800
            charge=40 if ordered else 0
            report["charge"]=charge
            handled=set()
            seen=set()
            budget=False
            leave=False
            actions={"ante","turn","show","draw"}
            while True:
                elapsed=time.monotonic()-start
                if elapsed>780:
                    report["outcome"]="elapsed timeout"
                    raise RuntimeError("Session capped before lobby; no new seat")
                s=snapshot()
                if not s["seated"] or s["over"]: break
                safety(s)
                assert s["sum"]+charge==s["total"] and len(s["bought"])==int(ordered)
                if s["nightOver"]:
                    wait_ticks(15)
                    continue
                hand=s["hand"]
                if hand not in seen:
                    seen.add(hand)
                    journal("hand-"+str(hand))
                    if hand>1:
                        shot("returned-"+str(hand)+".jpg")
                        checkpoint("checkpoint.json")
                if elapsed-report["seatedSeconds"]>=600: budget=True
                if hand==1:
                    if s["pot"]==40 and "ante.jpg" not in files: shot("ante.jpg")
                    if s["swapped"]==2 and s["stage"]=="after_draw" and "exchanged.jpg" not in files: shot("exchanged.jpg")
                    if s["stage"]=="showdown" and "showdown.jpg" not in files and (s.get("actor")=="You" or s.get("what")=="name_pot"): shot("showdown.jpg")
                    if s["showdown"] and s["pot"]==0 and "payout.jpg" not in files: shot("payout.jpg")
                if s.get("actor")=="You" and s.get("what")=="stake_keys":
                    if "keys.jpg" not in files:
                        journal("keeping-keys")
                        shot("keys.jpg")
                    wait_ticks(12)
                    continue
                if s.get("actor")=="You" and s.get("what")=="ante" and not any(s["holds"]) and hand>1:
                    if budget:
                        guide()
                        shot("leave.jpg")
                        journal("voluntary-early-exit")
                        leave=True
                        press("KeyL",150)
                        page.wait_for_function("()=>vrPoker.state().game.view.nightOver",timeout=14000)
                        continue
                    if "guide.jpg" not in files:
                        guide()
                        shot("guide.jpg")
                        press("KeyH")
                        page.wait_for_function("()=>!vrPoker.state().ui.helpOpen",timeout=10000)
                        wait_ticks(65)
                        press("KeyW")
                        page.wait_for_function("()=>!vrPoker.state().ui.watchUp",timeout=10000)
                        wait_ticks(60)
                        continue
                if s.get("actor")=="You" and s["step"] not in handled and s.get("what") in actions:
                    wait_ticks(40)
                    now=snapshot()
                    if now["step"]!=s["step"]: continue
                    handled.add(s["step"])
                    if s["what"]=="draw":
                        assert len(s["cards"])==5 and len(set(s["cards"]))==5
                        journal("before-draw-"+str(hand))
                        press("Digit2");wait_ticks(12);press("Digit4");wait_ticks(18)
                        if "marked.jpg" not in files: shot("marked.jpg")
                        press("KeyD")
                    elif s["what"]=="show": press("KeyS")
                    elif s["what"]=="turn" and hand>1 and (not s["owed"] or s["raises"]>0): press("KeyB")
                    elif s["what"]=="turn" and not s["owed"]: press("Space")
                    else: press("KeyA")
                    continue
                if s["step"] in handled and s["tick"]-s["since"]>1200:
                    shot("blocked.jpg")
                    raise RuntimeError("No change after input; no repeated key")
                wait_ticks(9)

            final=journal("farewell")
            collect()
            checkpoint("checkpoint.json")
            page.wait_for_function("()=>!vrPoker.seated()&&vrPoker.state().game.over&&document.querySelector('#sit')?.getBoundingClientRect().width>0&&!document.querySelector('#sit').disabled",timeout=60000)
            lobby=journal("lobby")
            assert lobby["over"] and lobby["nightOver"] and lobby["reason"]==("left" if leave else "kept_keys")
            assert lobby["sum"]+charge==lobby["total"] and not lobby["held"]
            report["outcome"]="bounded voluntary exit" if leave else "natural kept_keys"
            image=page.screenshot(type="jpeg",quality=94)
            with Image.open(io.BytesIO(image)) as im:
                assert im.size==(1280,720) and ImageStat.Stat(im.convert("L")).stddev[0]>5
            save("lobby.jpg",image)
            page.click("#sit",timeout=20000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.state().game.view?.nightNumber===2&&vrPoker.state().tick>=24",timeout=60000)
            shot("fresh.jpg")
            fresh=journal("fresh-seat")
            assert fresh["night"]==2 and fresh["sum"]==fresh["total"]==800 and fresh["dollars"]["You"]==200
            assert not any(fresh["holds"]) and not fresh["bought"] and not fresh["orders"] and not fresh["held"] and not fresh["camera"]
            collect()
            obs=report["observer"]
            assert not obs["loss"] and not obs["faults"] and all(i["trusted"] for i in obs["inputs"])
            assert len([i for i in obs["inputs"] if i["type"]=="click" and i["target"]=="sit"])==2
            assert all(m["sum"]+40*(len(m["held"])+len(m["bought"]))==m["total"]==800+200*m["topups"] for m in obs["rows"])
            assert any(m.get("swapped")==2 for m in obs["rows"])
            for before in (x for x in report["milestones"] if x["label"].startswith("before-draw-")):
                after=next(m for m in obs["rows"] if m["night"]==1 and m["hand"]==before["hand"] and
                           m["swapped"]==2 and m["step"]>before["step"] and len(m["cards"])==5)
                assert len(set(after["cards"]))==5 and len(set(before["cards"])&set(after["cards"]))==3
                report.setdefault("draws",[]).append([before["hand"],before["cards"],after["cards"]])
            assert any(m.get("showdown") and m["showdown"]["endedBy"]=="showdown" and m["pot"]==0 for m in obs["rows"])
            assert "guide.jpg" in files
            browser.close()
        server.shutdown()
        log("finished")
        checkpoint("result.json")
    except Exception as e:
        try: collect()
        except Exception: pass
        report["error"] = re.sub(r"data:[^ ]+", "[omitted]", str(e))[:700] or type(e).__name__
        log(report["error"])
        checkpoint("error.json")
    return {"summary":lines[-1], "files":files,
            "manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    call = shoot.spawn()
    print(f"Function call ID: {call.object_id}",flush=True)
