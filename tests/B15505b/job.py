"""AJ visitor attempt 2: one detached spawn, mirrored receipts, no browser replays."""
from pathlib import Path
import modal

here = Path(__file__).resolve().parent
app = modal.App("job-vr-poker-b15505b")
volume = modal.Volume.from_name("vr-poker-b15505b", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(here.parent / "AJ15502/out/work/play/site"), "/game")
         .add_local_file(str(here / "pin.json"), "/gate/pin.json"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=225,
              max_containers=1, retries=0, volumes={"/records": volume})
def visit():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time, traceback
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageStat
    start = time.monotonic()
    out = Path("/records/B15505b")
    out.mkdir(exist_ok=False)
    record = dict(commit="a0e05049d3875d7ef76815bf2a9776dc3b6946d4", steps=[], keys=[], errors=[], responses={})
    lines = []
    browser = service = pw = observer = None
    files = {}
    record.update(stage="bootstrap", actions=[])
    lock = threading.RLock()
    expired = threading.Event()

    def elapsed():
        return round(time.monotonic()-start, 3)

    def log(text):
        lines.append(f"{elapsed():.3f} {text}")
        print(lines[-1], flush=True)

    def trace(stage, state=None):
        record["stage"] = stage
        stub = {"stage":stage, "sec":elapsed()}
        if state is not None:
            stub.update({k:state[k] for k in ("tick","step","actor","what","pot","dollars","sum","night","hand",
                          "reason","over","seated","watch","help","hold","enabled","busy","width") if k in state})
        record["actions"].append(stub)
        log(json.dumps(stub, separators=(",",":")))

    def space():
        free = shutil.disk_usage("/tmp").free
        record["minFree"] = min(free, record.get("minFree", free))
        assert free > 5*2**30, "Insufficient scratch space"

    def save(name, data):
        assert 0 < len(data) < 2097152
        (out/name).write_bytes(data)
        files[name] = data

    def checkpoint(name):
        with lock:
            record["elapsed"] = elapsed()
            save("run.log", ("\n".join(lines)+"\n").encode())
            save(name+".json", json.dumps(record, separators=(",", ":")).encode())
            volume.commit()
            log("committed "+name)

    def watchdog():
        expired.set()
        with lock:
            record["error"] = "205s inner watchdog"
            log(record["error"])
            checkpoint("error")
        import _thread
        _thread.interrupt_main()

    timer = threading.Timer(205, watchdog)
    timer.daemon = True
    timer.start()
    try:
        space()
        record["device"] = subprocess.check_output(["nvidia-smi", "--query-gpu=name,driver_version",
                                                   "--format=csv,noheader"], text=True, timeout=5).strip()
        log(record["device"])
        assert "T4" in record["device"] and "\n" not in record["device"]
        vendor = Path("/tmp/nvidia-egl.json")
        vendor.write_text(json.dumps({"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}))
        os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"] = str(vendor)
        os.chdir("/game")
        pin = record["pin"] = json.loads(Path("/gate/pin.json").read_bytes())
        assert pin["commit"] == record["commit"] and pin["tree"] == "747c31ada7a6a5b7e37c35ffe4a1da8534506466"
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest() == pin["index"]
        digest = hashlib.sha256()
        manifest = []
        size = 0
        for path in sorted((p for p in Path(".").rglob("*") if p.is_file()), key=str):
            data = path.read_bytes()
            size += len(data)
            digest.update((str(path)+"\n").encode())
            digest.update(data)
            manifest.append(f"{path}\t{len(data)}\t{hashlib.sha256(data).hexdigest()}\n")
        assert digest.hexdigest() == pin["siteHash"] and size == pin["bytes"]
        assert len(manifest) == pin["files"] and hashlib.sha256("".join(manifest).encode()).hexdigest() == pin["manifest"]
        log("verified "+pin["siteHash"])
        trace("launch-hardware-browser")

        class Local(SimpleHTTPRequestHandler):
            def log_message(self, *args):
                pass

        service = ThreadingHTTPServer(("127.0.0.1", 0), Local)
        threading.Thread(target=service.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{service.server_port}/"
        pw = sync_playwright().start()
        browser = pw.chromium.launch(executable_path="/usr/bin/chromium", headless=True, args=[
            "--use-gl=angle", "--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist",
            "--disable-software-rasterizer", "--disable-dev-shm-usage", "--disable-gpu-sandbox",
            "--no-sandbox", "--ozone-platform=headless", "--disable-background-networking"])
        record["chrome"] = browser.version
        page = browser.new_page(viewport={"width":1280,"height":720})
        page.set_default_timeout(12000)
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin) else r.abort())
        def response(r):
            record["responses"][r.status] = record["responses"].get(r.status, 0)+1
            if r.status >= 400:
                record["errors"].append([r.status, r.url.split(origin)[-1][:160]])
        page.on("response", response)
        page.on("pageerror", lambda e: record["errors"].append(["page", str(e)[:200]]))
        page.on("requestfailed", lambda r: record["errors"].append(["request", r.url.split(origin)[-1][:160], r.failure]))
        page.on("console", lambda m: record["errors"].append(["console", m.text[:180]]) if m.type=="error" else None)
        record["url"] = origin+"?seed=1987"
        trace("open-local-lobby")
        page.goto(record["url"], wait_until="domcontentloaded")
        page.wait_for_function("Boolean(window.vrPoker?.ready)", timeout=30000)
        record["renderer"] = page.evaluate("""()=>{
          const g=document.querySelector('#view').getContext('webgl2');
          const d=g?.getExtension('WEBGL_debug_renderer_info');
          return d&&!g.isContextLost()?g.getParameter(d.UNMASKED_RENDERER_WEBGL):'';
        }""")
        renderer = record["renderer"]
        log(renderer)
        assert all(n in renderer.upper() for n in ("NVIDIA", "T4", "ANGLE"))
        assert not re.search("swiftshader|llvmpipe|software", renderer, re.I)
        trace("wait-engine")
        page.evaluate("async()=>{await vrPoker.ready}")
        sit = page.locator("#sit")
        trace("wait-visible")
        sit.wait_for(state="visible", timeout=30000)
        button = """b=>({enabled:!b.disabled,busy:b.getAttribute('aria-busy'),width:b.getBoundingClientRect().width})"""
        record["beforeButtonReady"] = sit.evaluate(button)
        trace("wait-actionable",record["beforeButtonReady"])
        page.wait_for_function("""()=>{
          const b=document.querySelector('#sit');
          return b && b.getBoundingClientRect().width>0 && !b.disabled &&
            b.getAttribute('aria-busy')!=='true' && !window.vrPoker.failed;
        }""", timeout=30000)
        sit.click(trial=True,timeout=10000)
        assert sit.is_visible() and sit.is_enabled(), "Sit not actionable after button readiness"
        record["afterButtonReady"] = sit.evaluate(button)
        trace("actionable",record["afterButtonReady"])
        lobby_jpeg = page.screenshot(type="jpeg",quality=86,timeout=3500)
        save("opening.jpg",lobby_jpeg)
        record["openingSha256"] = hashlib.sha256(lobby_jpeg).hexdigest()
        checkpoint("opening")
        space()
        observer = page.evaluate_handle("""()=>{
          let loss=false,bad=null,count=0,last='';
          const rows=[],inputs=[];
          document.querySelector('#view').addEventListener('webglcontextlost',()=>{loss=true});
          function read(){
            const a=window.vrPoker,w=a.state(),g=w.game,v=g.view,p=g.pending,u=w.ui;
            const b=document.querySelector('#sit');
            const dollars=v?Object.fromEntries(Object.entries(v.seats).map(([k,s])=>[k,s.dollars])):null;
            const s={tick:w.tick,ms:performance.now(),mode:w.mode,seed:w.seed,seated:a.seated(),autoplay:w.hands.autoplay,
              stage:v?.stage,hand:v?.handNumber,night:v?.nightNumber,step:g.stepNumber,since:g.waitingSince,actor:p?.actor,what:p?.what,
              owed:v?.toCallDollars,swapped:v?.seats.You.swapped,cards:v?.seats.You.cards.map(c=>c.rank+c.suit),
              pot:v?.potDollars,total:v?.totalDollars,dollars,sum:v?Object.values(dollars).reduce((a,b)=>a+b,v.potDollars):null,
              endedBy:v?.showdown?.endedBy,watch:u.watchUp,help:u.helpOpen,hold:u.hold?{...u.hold}:null,
              hands:[w.hands.left.holds,w.hands.right.holds],over:g.over,nightOver:v?.nightOver,reason:v?.nightEndReason,
              screen:u.screen,sit:!!(b&&!b.disabled&&b.getBoundingClientRect().width>0),loss};
            if(v){
              count++;
              if(s.sum!==800||s.total!==800||Object.keys(dollars).length!==4||[...Object.values(dollars),s.pot].some(n=>!Number.isFinite(n)||n<0))bad??=s;
            }
            if(s.autoplay||loss||a.failed)bad??=s;
            const signature=[s.night,s.step,s.watch,s.help,s.hold?.item,s.over,s.nightOver,s.seated,s.sit,s.pot].join('/');
            if(last!==signature){rows.push(s);last=signature}
            return s;
          }
          for(const type of ['click','keydown','keyup'])addEventListener(type,e=>{
            const s=read();inputs.push({type,code:e.code,target:e.target.id||e.target.tagName,trusted:e.isTrusted,repeat:e.repeat,tick:s.tick,step:s.step,actor:s.actor,what:s.what});
          },true);
          function watch(){read();requestAnimationFrame(watch)}
          requestAnimationFrame(watch);
          return {read,summary:()=>({count,bad,loss,inputs,rows}),sample:()=>({s:read(),bad,loss})};
        }""")

        def sample():
            if expired.is_set() or elapsed() >= 205:
                raise TimeoutError("205s inner watchdog")
            row = observer.evaluate("m=>m.sample()")
            record["last"] = row["s"]
            if row["bad"] or row["loss"]:
                record["bad"] = row["bad"]
                raise RuntimeError("Balance, autoplay or WebGL failure")
            assert not record["errors"], "Browser/network errors"
            return row["s"]

        def collect():
            report = record["observer"] = observer.evaluate("m=>m.summary()")
            assert not report["loss"] and not report["bad"]
            assert all(x["trusted"] and not x.get("repeat") for x in report["inputs"])
            return report

        def wait(check, maximum, reason):
            until = min(204, elapsed()+maximum)
            while True:
                s = sample()
                if check(s):
                    return s
                if elapsed() >= until:
                    raise TimeoutError(reason)
                page.wait_for_timeout(38)

        def ticks(n):
            target = sample()["tick"]+n
            return wait(lambda s:s["tick"] >= target or s["over"], 8, "No natural clock progression")

        def press(code):
            s = sample()
            if code not in ("KeyW","KeyH"):
                assert s.get("actor")=="You" and s.get("hand")==1 and s.get("step")==current
            record["keys"].append(dict(key=code,state=s))
            trace("down:"+code, s)
            page.keyboard.down(code)
            try:
                ticks(5)
            finally:
                page.keyboard.up(code)
                trace("up:"+code, record.get("last"))

        done = set()
        def shot(name, screen=False):
            space()
            assert name not in done
            s = sample()
            trace("frame:"+name,s)
            row = dict(name=name, state=s, seconds=elapsed())
            if screen:
                data = page.screenshot(type="jpeg", quality=86, timeout=3500)
                row["method"] = "composited"
            else:
                frame = observer.evaluate("""m=>{
                  const c=document.querySelector('#view'),g=c.getContext('webgl2'),t=performance.now();
                  const b=new Uint8Array(c.width*c.height*4);
                  g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,b);
                  const mid=performance.now(),data=c.toDataURL('image/jpeg',.86),end=performance.now();
                  const {tier,men}=vrPoker.info(),stats=vrPoker.stats();
                  let lo=255,hi=0;
                  for(let i=0;i<b.length;i+=404){lo=Math.min(lo,b[i]);hi=Math.max(hi,b[i])}
                  return {tier,men,calls:stats.calls,programs:stats.programs,lo,hi,lost:g.isContextLost(),
                    error:g.getError(),readMs:mid-t,encodeMs:end-mid,data};
                }""")
                data = base64.b64decode(frame.pop("data").split(",",1)[1], validate=True)
                row["frame"] = frame
                record["lastFrame"] = frame
                assert not frame["lost"] and not frame["error"] and frame["calls"]>0 and frame["programs"]>0
                assert frame["tier"]=="rough" and len(frame["men"])==3 and all(x["drawn"]=="built" for x in frame["men"].values())
                row["method"] = "canvas"
                if frame["hi"]-frame["lo"]<=20:
                    assert name!="seated", "First frame GL readback flat"
                    data = page.screenshot(type="jpeg", quality=86, timeout=3500)
                    row["method"] = "composited"
            with Image.open(io.BytesIO(data)) as im:
                row["dimensions"] = list(im.size)
                row["deviation"] = ImageStat.Stat(im.convert("L")).stddev[0]
                assert im.size==(1280,720) and row["deviation"]>5, "Empty frame"
            row.update(file=name+".jpg",bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
            save(name+".jpg",data)
            record["steps"].append(row)
            report = collect()
            log(f'{name}: tick {s["tick"]}, balances checked {report["count"]}')
            space()
            checkpoint(name)
            done.add(name)

        trace("click:first-seat")
        sit.click()
        first = wait(lambda s:s["seated"] and s["tick"]>=15 and s.get("night")==1, 25, "First seat")
        assert first["mode"]=="live" and first["seed"]==1987 and not first["autoplay"]
        assert any(x["type"]=="click" and x["target"]=="sit" for x in collect()["inputs"])
        shot("seated")
        log("first frame passed")
        handled = set()
        while True:
            s = sample()
            if s.get("hand")==2 and s.get("what")=="ante" and s.get("actor")=="You":
                break
            if s.get("hand")==1:
                if s["pot"]==40 and "ante" not in done:
                    shot("ante")
                if s.get("swapped")==2 and s.get("stage")=="after_draw" and "exchanged" not in done:
                    shot("exchanged")
                if s.get("stage")=="showdown" and "showdown" not in done and (s.get("actor")=="You" or s.get("what")=="name_pot"):
                    shot("showdown")
                if s.get("endedBy")=="showdown" and s["pot"]==0 and "payout" not in done:
                    shot("payout")
            current = s["step"]
            if s.get("actor")=="You" and current not in handled and s.get("what") in ("ante","turn","show","draw"):
                ticks(40)
                now = sample()
                if now["step"]!=current or now.get("actor")!="You":
                    continue
                handled.add(current)
                if now["what"]=="draw":
                    press("Digit2")
                    ticks(12)
                    press("Digit4")
                    ticks(18)
                    shot("marked")
                    press("KeyD")
                elif now["what"]=="show":
                    press("KeyS")
                elif now["what"]=="turn" and not now["owed"]:
                    press("Space")
                    shot("check")
                else:
                    press("KeyA")
                    if now["what"]=="turn":
                        shot("call")
                continue
            if current in handled and s["tick"]-s["since"]>1200:
                raise RuntimeError("No change after input; no repeated key")
            ticks(6)
        shot("next-ante")
        assert {"payout","marked","exchanged","ante","showdown"} <= done, "Incomplete hand"
        assert [x["key"] for x in record["keys"]]==["KeyA","Space","Digit2","Digit4","KeyD","KeyA","KeyS"]
        assert any(r.get("pot")==100 for r in collect()["rows"])
        assert next(x["state"] for x in record["steps"] if x["name"]=="payout")["dollars"]["You"]==270
        assert not any(sample()["hands"]), "Occupied hands"
        press("KeyW")
        wait(lambda s:s["watch"], 8, "Watch not raised")
        ticks(45)
        shot("watch")
        press("KeyH")
        wait(lambda s:s["help"], 8, "Help not open")
        ticks(48)
        shot("guide")
        key = sample()
        assert key["watch"] and key["help"] and not any(key["hands"])
        record["keys"].append(dict(key="KeyL",state=key))
        trace("down:KeyL",key)
        page.keyboard.down("KeyL")
        try:
            touch = wait(lambda s:(s.get("hold") or {}).get("item")=="leave", 6, "No Leave contact")
            record["contact"] = touch
            shot("contact")
            left = wait(lambda s:s.get("nightOver"), 7, "Leave did not fire")
        finally:
            page.keyboard.up("KeyL")
            trace("up:KeyL",record.get("last"))
        record["left"] = left
        assert left["reason"]=="left" and left["tick"]-touch["hold"]["fromTick"]>=60
        shot("farewell")
        lobby = wait(lambda s:s["over"] and not s["seated"] and s["sit"], 35, "Farewell or lobby incomplete")
        assert lobby["reason"]=="left" and sit.is_visible() and sit.is_enabled()
        shot("lobby", screen=True)
        record["leavePassed"] = True
        if elapsed()<195:
            trace("click:second-seat",lobby)
            sit.click(timeout=3000)
            fresh = wait(lambda s:s["seated"] and s.get("night")==2 and not s["over"] and s["tick"]>=15, 7, "Second night")
            assert not fresh["nightOver"] and fresh["mode"]=="live"
            assert sum(x["type"]=="click" and x["target"]=="sit" for x in collect()["inputs"])==2
            shot("fresh")
            record["fresh"] = True
        else:
            record["fresh"] = "not attempted: time reserve"
        collect()
        sample()
        space()
    except BaseException as exc:
        record["error"] = record.get("error") or re.sub(r"data:[^ ]+", "[omitted]", str(exc))[:600] or type(exc).__name__
        record["trace"] = [{"file":Path(f.filename).name,"line":f.lineno,"name":f.name,"code":f.line}
                           for f in traceback.extract_tb(exc.__traceback__)]
        log(json.dumps({"error":record["error"],"stage":record["stage"],"at":[f for f in record["trace"] if f["file"]=="job.py"],
                        "last":record.get("last"),"errors":record["errors"][:4]},separators=(",",":")))
        if observer is not None and not expired.is_set():
            try:
                record["observer"] = observer.evaluate("m=>m.summary()")
            except Exception as diagnostic:
                record["observerError"] = type(diagnostic).__name__
        checkpoint("error")
    finally:
        timer.cancel()
        for obj, close in [(browser,"close"),(pw,"stop"),(service,"shutdown"),(service,"server_close")]:
            if obj:
                try:
                    getattr(obj,close)()
                except Exception as exc:
                    record["error"] = record.get("error") or type(exc).__name__+" during shutdown"
        status = "error" if "error" in record else "result"
        log("closed "+status)
        checkpoint(status)
        log("terminal "+status)
    return {"status":status,"path":"/B15505b/"+status+".json","seconds":elapsed(),
            "files":files, "manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    import shutil
    assert shutil.disk_usage(".").free > 5*2**30
    call = visit.spawn()
    print("Function call ID:", call.object_id, flush=True)
