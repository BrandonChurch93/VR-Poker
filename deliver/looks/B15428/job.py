"""Single-use private continuous visitor of AD, from its clean embedded build."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15428")
vol = modal.Volume.from_name("vr-poker-b15428", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent.parent / "play/site"), "/game")
         .add_local_file(str(Path(__file__).resolve().parent / "approved.json"), "/gate/approved.json"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=450,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15428")
    out.mkdir(exist_ok=False)
    report = dict(commit="819c604dc8f6cde9c6f0efa645888a668dcb7a0e", frames=[], milestones=[], glbs=[], errors=[])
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
        save(name, json.dumps(report, indent=2).encode())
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
            def log_message(self, *args):
                pass
        os.chdir("/game")
        gate=Path("/gate")
        pin=report["pin"]=json.loads((gate/"approved.json").read_bytes())
        assert pin["commit"]==report["commit"]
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
        report["page"]=url+"?seed=1987"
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
            page.goto(url+"?seed=1987",wait_until="domcontentloaded")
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
            page.set_viewport_size({"width":375,"height":812})
            page.evaluate("async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}")
            report["lobby"]=page.evaluate("""()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,sit:document.querySelector('#sit').getBoundingClientRect().toJSON()})""")
            save("lobby375.jpg",page.screenshot(type="jpeg",quality=94))
            log(report["lobby"])
            page.set_viewport_size({"width":1280,"height":720})
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            monitor = page.evaluate_handle("""()=>{
              const inputs=[], intervals=[], rows=[];
              const read=()=>{
                const a=window.vrPoker,w=a.state(),g=w.game,v=g.view,p=g.pending;
                const dollars=v?Object.fromEntries(Object.entries(v.seats).map(([n,s])=>[n,s.dollars])):null;
                return {tick:w.tick,ms:performance.now(),seed:w.seed,screen:w.ui.screen,mode:w.mode,seated:a.seated(),
                  help:w.ui.helpOpen,watch:w.ui.watchUp,holds:[w.hands.left.holds,w.hands.right.holds],
                  autoplay:w.hands.autoplay,night:v?.nightNumber,hand:v?.handNumber,stage:v?.stage,step:g.stepNumber,
                  since:g.waitingSince,actor:p?.actor,what:p?.what,owed:v?.toCallDollars,dollars,pot:v?.potDollars,
                  total:v?.totalDollars,sum:v?Object.values(dollars).reduce((a,b)=>a+b,v.potDollars):null,
                  cards:v?.seats.You.cards.map(c=>c.rank+c.suit),swapped:v?.seats.You.swapped,
                  move:v?.lastMove,showdown:v?.showdown};
              };
              for(const type of ["click","keydown","keyup"])addEventListener(type,e=>{
                const w=vrPoker.state();
                inputs.push({type,code:e.code,target:e.target.id||e.target.tagName,trusted:e.isTrusted,repeat:e.repeat,
                   tick:w.tick,step:w.game.stepNumber,what:w.game.pending?.what,actor:w.game.pending?.actor});
              },true);
              let previous=null,step=-1,loss=false;
              document.querySelector('#view').addEventListener('webglcontextlost',()=>{loss=true});
              const observe=t=>{
                if(vrPoker.seated()){
                  if(previous!==null)intervals.push(t-previous);
                  previous=t;
                  const w=vrPoker.state();
                  if(w.game.stepNumber!==step){rows.push(read());step=w.game.stepNumber}
                }
                requestAnimationFrame(observe);
              };
              requestAnimationFrame(observe);
              return {read,summary:()=>({inputs,rows,loss,intervals})};
            }""")
            def snapshot():
                return monitor.evaluate("m=>m.read()")

            def collect():
                report["observer"]=monitor.evaluate("m=>m.summary()")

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
                if name=="seated.jpg":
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
                checkpoint("checkpoint.json")

            def wait_ticks(n):
                target=snapshot()["tick"]+n
                page.wait_for_function("t=>vrPoker.state().tick>=t",arg=target,timeout=20000)

            def press(code):
                state=snapshot()
                report["milestones"].append({"key":code,**state})
                log(f'{code} @ {state["tick"]} step {state["step"]} pot {state.get("pot")}')
                page.keyboard.down(code)
                wait_ticks(5)
                page.keyboard.up(code)

            page.click("#sit", timeout=30000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.state().tick>=15",timeout=60000)
            report["seatedSeconds"]=time.monotonic()-start
            shot("seated.jpg")
            first=snapshot()
            assert first["mode"]=="live" and not first["autoplay"] and first["seed"]==1987
            obs=report["observer"]
            assert not obs["loss"] and any(i["type"]=="click" and i["target"]=="sit" and i["trusted"] for i in obs["inputs"])
            log(["startup errors",report["errors"],report["pageExceptions"]])
            assert not report["pageExceptions"], "Page exception"
            assert shutil.disk_usage("/tmp").free > 5*2**30
            log("first frame passed")
            checkpoint("first.json")
            handled=set()
            while True:
                assert time.monotonic()-start<410,"Visitor run budget reached"
                s=snapshot()
                if s.get("sum") is not None:
                    assert s["sum"]==s["total"]==800,"Money mismatch"
                if s.get("hand")==2 and s.get("what")=="ante" and s.get("actor")=="You":
                    break
                if s.get("hand")==1:
                    if s["pot"]==40 and "ante.jpg" not in files:
                        shot("ante.jpg")
                    if s.get("swapped")==2 and s.get("stage")=="after_draw" and "exchanged.jpg" not in files:
                        shot("exchanged.jpg")
                    if s.get("stage")=="showdown" and "showdown.jpg" not in files and (s.get("actor")=="You" or s.get("what")=="name_pot"):
                        shot("showdown.jpg")
                    if s.get("showdown") and s["pot"]==0 and "payout.jpg" not in files:
                        shot("payout.jpg")
                if s.get("actor")=="You" and s["step"] not in handled and s.get("what") in ("ante","turn","show","draw"):
                    wait_ticks(40)
                    now=snapshot()
                    if now["step"]!=s["step"]:
                        continue
                    handled.add(s["step"])
                    if s["what"]=="draw":
                        press("Digit2")
                        wait_ticks(12)
                        press("Digit4")
                        wait_ticks(18)
                        shot("marked.jpg")
                        press("KeyD")
                    elif s["what"]=="show":
                        press("KeyS")
                    elif s["what"]=="turn" and not s["owed"]:
                        press("Space")
                    else:
                        press("KeyA")
                    continue
                if s["step"] in handled and s["tick"]-s["since"]>1200:
                    raise RuntimeError("No change after input; no repeated key")
                wait_ticks(6)
            shot("next-ante.jpg")
            collect()
            obs=report["observer"]
            assert not obs["loss"] and all(i["trusted"] for i in obs["inputs"])
            assert all(m["sum"]==m["total"]==800 for m in obs["rows"] if m["sum"] is not None)
            assert any(m.get("swapped")==2 for m in obs["rows"])
            assert any(m.get("showdown") and m["showdown"]["endedBy"]=="showdown" and m["pot"]==0 for m in obs["rows"])
            log(["all errors",report["errors"],report["pageExceptions"]])
            assert not report["pageExceptions"], "Page exception"
            assert [m["key"] for m in report["milestones"]]==["KeyA","Space","Digit2","Digit4","KeyD","KeyA","KeyS"]
            browser.close()
        server.shutdown()
        log("finished")
        checkpoint("result.json")
    except Exception as e:
        report["error"] = re.sub(r"data:[^ ]+", "[omitted]", str(e))[:700] or type(e).__name__
        log(report["error"])
        checkpoint("error.json")
    return {"summary":lines[-1], "files":files,
            "manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    import shutil
    assert shutil.disk_usage(".").free>5*2**30
    call = shoot.spawn()
    print(f"Function call ID: {call.object_id}",flush=True)
