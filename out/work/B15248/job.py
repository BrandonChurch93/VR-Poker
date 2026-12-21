"""Single-use private desktop cassette inspection via the documented F key on the byte-verified O player release."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15248")
vol = modal.Volume.from_name("vr-poker-b15248", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent.parent / "B15229/site"), "/game"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=840,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15248")
    out.mkdir(exist_ok=True)
    report = dict(commit="51cc0f74089e92aee776461e6fcd7aab741c9f4b", frames=[], milestones=[], glbs=[], errors=[])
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
            def log_request(self,code="-",size="-"):
                report["http"].append([round(time.monotonic()-start,3),self.command,self.path,int(code)])
            def log_message(self, *args):
                pass
        os.chdir("/game")
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest() == "0fa39e1d5efa7ddd75b1e847b80f56c0efb637955aa39fc36a1c5876351cd483"
        digest=hashlib.sha256()
        manifest=[]
        for path in sorted((p for p in Path(".").rglob("*") if p.is_file()),key=str):
            data=path.read_bytes()
            digest.update((str(path)+"\n").encode())
            digest.update(data)
            manifest.append(f"{path}\t{len(data)}\t{hashlib.sha256(data).hexdigest()}\n")
        report["siteHash"]=digest.hexdigest()
        assert report["siteHash"]=="378bfbfde7118bc53dafba58ed3010da7c6cef3d002048bb6b69d92fc7aa1e9d"
        report["manifestSha256"]=hashlib.sha256("".join(manifest).encode()).hexdigest()
        audio=json.loads(Path("audio/manifest.json").read_bytes())
        report["tapeItems"]=[k for k in audio["items"] if k.startswith("tape.")]
        report["notShipped"]=[x for x in audio.get("notShipped",[]) if isinstance(x,dict) and x.get("row")=="tape.load"]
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
            page.evaluate("async()=>{await vrPoker.ready}")
            page.wait_for_function("()=>document.querySelector('#sit')?.getBoundingClientRect().width>0 && !document.querySelector('#sit').disabled",timeout=90000)
            report["readySeconds"] = time.monotonic()-start
            monitor = page.evaluate_handle("""()=>{
              const inputs=[], intervals=[], rows=[];
              const read=()=>{
                const a=window.vrPoker,w=a.state(),g=w.game,v=g.view,p=g.pending;
                const b=w.things.list.find(x=>x.kind==="boombox"), q=w.shop;
                const box=b?{id:b.id,where:b.where,p:b.p,q:b.q,heldBy:b.heldBy,asleep:b.asleep}:null;
                const dollars=v?Object.fromEntries(Object.entries(v.seats).map(([n,s])=>[n,s.dollars])):null;
                return {tick:w.tick,ms:performance.now(),seed:w.seed,screen:w.ui.screen,mode:w.mode,seated:a.seated(),
                  help:w.ui.helpOpen,watch:w.ui.watchUp,holds:[w.hands.left.holds,w.hands.right.holds],
                  autoplay:w.hands.autoplay,night:v?.nightNumber,hand:v?.handNumber,stage:v?.stage,step:g.stepNumber,
                  since:g.waitingSince,actor:p?.actor,what:p?.what,owed:v?.toCallDollars,dollars,pot:v?.potDollars,
                  total:v?.totalDollars,sum:v?Object.values(dollars).reduce((a,b)=>a+b,v.potDollars):null,
                  cards:v?.seats.You.cards.map(c=>c.rank+c.suit),swapped:v?.seats.You.swapped,
                  move:v?.lastMove,box,head:w.hands.head?.p,face:q?.card,open:q?.cardOpen,serve:q?.serve,
                  held:q?.held,orders:q?.orders,bought:q?.bought,playing:q?.boomboxPlaying,door:q?.tapeDoorOpen,hinge:q?.tapeDoorMovedAtTick,
                  tape:w.sound.events.filter(x=>x.id.startsWith('tape.')&&x.action!=='set').map(x=>[x.tick,x.id,x.action,x.key]),
                  captions:w.ui.captions.map(x=>[x.lineId,x.speaker])};
              };
              for(const type of ["pointerdown","pointerup","click","keydown","keyup"])addEventListener(type,e=>{
                const w=vrPoker.state();
                inputs.push({type,code:e.code,target:e.target.id||e.target.tagName,trusted:e.isTrusted,repeat:e.repeat,x:e.clientX,y:e.clientY,shift:e.shiftKey,
                   tick:w.tick,step:w.game.stepNumber,what:w.game.pending?.what,actor:w.game.pending?.actor});
              },true);
              let previous=null,step="",loss=false;
              document.querySelector('#view').addEventListener('webglcontextlost',()=>{loss=true});
              const observe=t=>{
                if(vrPoker.seated()){
                  if(previous!==null)intervals.push(t-previous);
                  previous=t;
                  const w=vrPoker.state();
                  const q=w.shop;
                  const id=[w.game.stepNumber,q?.cardOpen,q?.card?.category,q?.card?.selected,q?.card?.dollars,q?.serve?.phase,
                     q?.bought?.length,q?.boomboxPlaying,q?.tapeDoorOpen,w.hands.left.holds,w.hands.right.holds,w.game.view?.seats.You.dollars].join('/');
                  if(id!==step&&rows.length<140){rows.push(JSON.parse(JSON.stringify(read())));step=id}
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
                  const landmark=(x,y,z)=>{
                    const {p,q:[a,b,c,d]}=s.box;
                    const k=2*(a*x+b*y+c*z),l=2*d*d-1;
                    const world=[p[0]+l*x+k*a+2*d*(b*z-c*y),p[1]+l*y+k*b+2*d*(c*x-a*z),p[2]+l*z+k*c+2*d*(a*y-b*x)];
                    const ndc=vrPoker.mouseAt(world);
                    return {world,pixel:ndc?[(ndc[0]+1)*640,(1-ndc[1])*360]:null}
                  };
                  if(s.box)s.landmarks={center:landmark(0,0,0),deck:landmark(0,-.064,.075),hingeL:landmark(-.0547,-.1064,.075),hingeR:landmark(.0547,-.1064,.075)};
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
                if name in ("seated.jpg","price.jpg","delivery.jpg","front.jpg","open.jpg","reclosed.jpg"):
                    checkpoint("checkpoint.json")

            def wait_ticks(n):
                target=snapshot()["tick"]+n
                page.wait_for_function("t=>vrPoker.state().tick>=t",arg=target,timeout=20000)

            def press(code,duration=5):
                state=snapshot()
                report["milestones"].append({"key":code,**state})
                log(f'{code} @ {state["tick"]} step {state["step"]} pot {state.get("pot")}')
                page.keyboard.down(code)
                wait_ticks(duration)
                page.keyboard.up(code)

            page.click("#sit", timeout=30000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.state().tick>=15",timeout=60000)
            report["seatedSeconds"]=time.monotonic()-start
            shot("seated.jpg")
            first=snapshot()
            assert first["mode"]=="live" and not first["autoplay"] and first["seed"]==1987
            log("first frame passed")
            def move(x,y,steps=10):
                assert abs(x)<=1 and abs(y)<=1, f"Pointer off picture {x} {y}"
                box=page.locator("#view").bounding_box()
                px=box["x"]+(x+1)*box["width"]/2
                py=box["y"]+(1-y)*box["height"]/2
                page.mouse.move(px,py,steps=steps)
                wait_ticks(6)

            def project(p):
                xy=page.evaluate("p=>vrPoker.mouseAt(p)",p)
                assert xy, "Behind viewer"
                report["targets"].append([snapshot()["tick"],p,xy])
                move(*xy)

            def tap(p):
                project(p)
                wait_ticks(10)
                page.mouse.down()
                wait_ticks(7)
                page.mouse.up()
                wait_ticks(120)

            def need(ok,why):
                if not ok:
                    shot("blocked.jpg")
                    raise RuntimeError(why)

            def drag(x,y,u,v):
                move(x,y)
                page.mouse.down()
                wait_ticks(3)
                move(u,v,steps=24)
                page.mouse.up()
                wait_ticks(16)

            page.wait_for_function("""()=>{const p=vrPoker.state().game.pending;return p?.actor==='You'&&p.what==='ante'}""",timeout=210000)
            wait_ticks(120)
            base=snapshot()
            report["milestones"].append(dict(label="before purchase",**base))
            need(base["dollars"]["You"]==200 and not any(base["holds"]),"Expected free hands at first ante")
            # Face centers derived from getHouseCardLayout and cardPointOfUv on O.
            at=page.evaluate("""()=>{const t=vrPoker.state().things.list.find(t=>t.kind==='house_card');
              return [t.p[0],t.p[1]+.0017,t.p[2]-.0468125]}""")
            tap(at)
            need(snapshot()["open"],"First card tap did not open it")
            tap([0,0.7808260173035539,0.2025643284222492])
            need(snapshot()["face"]["category"]=="Fun and games","Category did not change")
            shot("category.jpg")
            tap([0,0.7629421553371566,0.25007688548280393])
            need(snapshot()["face"]["selected"]=="boombox","Boombox tile not selected")
            # Move the inactive pointing hand clear before the only Buy tap.
            move(.79,.12,18)
            wait_ticks(102)
            shot("price.jpg")
            tap([0.032679999999999994,0.7667385707148832,0.2399908424011298])
            shot("order.jpg")
            try:
                page.wait_for_function("""()=>{const w=vrPoker.state();return w.shop.bought.some(t=>t.item==='boombox') &&
                  w.things.list.some(b=>b.kind==='boombox'&&b.where==='floor'&&b.asleep)}""",timeout=100000)
            except Exception:
                shot("delivery-timeout.jpg")
                raise
            wait_ticks(60)
            delivered=snapshot()
            need(len(delivered["bought"])==1 and delivered["dollars"]["You"]==150 and delivered["sum"]==750,"Unexpected debit/delivery")
            shot("delivery.jpg")
            side=1 if delivered["box"]["p"][0]>0 else -1
            if side<0:
                press("Tab")
            # Native look about 27 degrees right, 52 degrees down including the initial gaze.
            drag(-.90*side,.95,-.45*side,-.45)
            shot("floor.jpg")
            top=delivered["box"]["p"].copy()
            top[1]+=.149
            project(top)
            wait_ticks(12)
            page.keyboard.down("KeyE")
            wait_ticks(60)
            project(top)
            wait_ticks(20)
            page.mouse.down()
            wait_ticks(120)
            carried=snapshot()
            page.keyboard.up("KeyE")
            need(delivered["box"]["id"] in carried["holds"],"Floor pickup did not complete")
            move(0,1-520/360,20)
            wait_ticks(120)
            shot("unturned.jpg")
            press("KeyF",4)
            wait_ticks(180)
            shot("front.jpg")
            need(snapshot()["holds"]==carried["holds"],"Lost carry turning toward player")
            press("KeyT",20)
            wait_ticks(75)
            shot("closed.jpg")
            need(snapshot()["playing"] and not snapshot()["door"],"Not playing with door shut")
            page.keyboard.down("Shift")
            press("KeyT",8)
            page.keyboard.up("Shift")
            wait_ticks(285)
            shot("open.jpg")
            need(snapshot()["door"],"No eject state")
            press("KeyT",20)
            wait_ticks(90)
            shot("reclosed.jpg")
            need(snapshot()["playing"] and not snapshot()["door"],"No reseat into Play")
            page.mouse.up()
            wait_ticks(245)
            need(not any(snapshot()["holds"]),"Release did not finish")
            shot("released.jpg")
            obs=report["observer"]
            assert not obs["loss"] and all(i["trusted"] for i in obs["inputs"])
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
    call = shoot.spawn()
    print(f"Function call ID: {call.object_id}",flush=True)
