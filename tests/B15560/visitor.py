"""One real held-fan visit; never launched except as the supervised B15560 child."""
from pathlib import Path


def visit():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time, traceback
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageStat
    if not __debug__:
        raise RuntimeError("Assertions required")
    start = float(os.environ["VISIT_STARTED"])
    out = Path("/tmp/b15560")
    record = dict(done=False, steps=[], keys=[], errors=[], responses={})
    lines = []
    browser = service = pw = observer = None
    record.update(stage="bootstrap", actions=[])

    def elapsed():
        return round(time.monotonic()-start, 3)

    def log(text):
        lines.append(f"{elapsed():.3f} {text}")
        with (out/"run.log").open("a") as stream:
            stream.write(lines[-1]+"\n")
        print(lines[-1], flush=True)

    def trace(stage, state=None):
        record["stage"] = stage
        stub = {"stage":stage, "sec":elapsed()}
        if state is not None:
            stub.update({k:state[k] for k in ("tick","step","actor","what","pot","dollars","sum","night","hand",
                          "reason","over","seated","watch","help","hold","enabled","busy","width","lamp","sit") if k in state})
        record["actions"].append(stub)
        log(json.dumps(stub, separators=(",",":")))

    def space():
        free = shutil.disk_usage("/tmp").free
        record["minFree"] = min(free, record.get("minFree", free))
        assert free > 5*2**30, "Insufficient scratch space"

    def save(name, data):
        assert 0 < len(data) < 2097152
        with (out/name).open("xb") as stream:
            stream.write(data)

    def checkpoint(name):
        record["elapsed"] = elapsed()
        save(name+".json", json.dumps(record, separators=(",", ":")).encode())
        # The immutable marker is created only after the JPEG and JSON have closed.
        (out/(name+".ready")).touch(exist_ok=False)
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
        # The reviewed supervisor mounts the frozen pin independently of the site.
        assert all(re.fullmatch("[0-9a-f]{40}", pin[k]) for k in ("commit","tree"))
        record["commit"] = pin["commit"]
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
          let loss=false,bad=null,count=0,last='',replacedAt=null;
          const rows=[],inputs=[],questions=new Map();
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
              ids:w.things.list.filter(t=>t.kind==='card'&&t.data.seat==='You'&&!['deck','discards'].includes(t.data.spot))
                .sort((a,b)=>a.data.slot-b.data.slot).map(t=>t.id),
              label:u.handName,rank:v?.seats.You.handName,move:v?.lastMove?{...v.lastMove}:null,
              focus:document.activeElement?.id||document.activeElement?.tagName,
              hands:[w.hands.left.holds,w.hands.right.holds],over:g.over,nightOver:v?.nightOver,reason:v?.nightEndReason,
              screen:u.screen,sit:!!(b&&!b.disabled&&b.getBoundingClientRect().width>0),loss,
              lamp:{on:w.room?.lamp?.on,level:w.room?.lamp?.level},busy:b?.getAttribute('aria-busy')};
            if(v){
              count++;
              if(s.hand===1 && s.swapped===1)replacedAt??=s.tick;
              for(const {lineId,startTick} of w.talk.speaking)
                if(lineId==='E2.04'||lineId==='A5.05')questions.set(lineId+'/'+startTick,{lineId,startTick});
              if(s.sum!==800||s.total!==800||Object.keys(dollars).length!==4||[...Object.values(dollars),s.pot].some(n=>!Number.isFinite(n)||n<0))bad??=s;
            }
            if(s.autoplay||loss||a.failed||document.hidden||!document.hasFocus())bad??=s;
            const signature=[s.night,s.step,s.watch,s.help,s.hold?.item,s.over,s.nightOver,s.seated,s.sit,s.pot,s.move?.tick,...s.hands,s.label,s.swapped].join('/');
            if(last!==signature){rows.push(s);last=signature}
            return s;
          }
          for(const type of ['click','keydown','keyup','pointerdown','pointerup','pointercancel'])addEventListener(type,e=>{
            const s=read();inputs.push({type,x:e.clientX,y:e.clientY,code:e.code,target:e.target.id||e.target.tagName,trusted:e.isTrusted,repeat:e.repeat,tick:s.tick,step:s.step,actor:s.actor,what:s.what});
          },true);
          function watch(){read();requestAnimationFrame(watch)}
          requestAnimationFrame(watch);
          return {read,summary:()=>({count,bad,loss,inputs,rows,replacedAt,questions:[...questions.values()]}),sample:()=>({s:read(),bad,loss})};
        }""")

        def sample():
            if elapsed() >= 273:
                raise TimeoutError("Child time reserve")
            row = observer.evaluate("m=>m.sample()")
            record["last"] = row["s"]
            if row["bad"] or row["loss"]:
                record["bad"] = row["bad"]
                raise RuntimeError("Balance, autoplay, focus or WebGL failure")
            assert not record["errors"], "Browser/network errors"
            return row["s"]

        def collect():
            report = record["observer"] = observer.evaluate("m=>m.summary()")
            assert not report["loss"] and not report["bad"]
            assert all(x["trusted"] and not x.get("repeat") for x in report["inputs"])
            return report

        def wait(check, maximum, reason):
            until = min(273, elapsed()+maximum)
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
            require_prompt(s)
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
            log(f'{name}: tick {s["tick"]}, balances checked {report["count"]}, {len(data)} bytes sha256={row["sha256"]}')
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
        fan = [None, "fan.You"]
        current = None

        def require_prompt(s):
            assert s.get("actor") == "You" and s.get("hand") == 1 and s["step"] == current, "Prompt changed"
            assert s["seated"] and not s["over"] and s["focus"] in ("view","BODY"), "Lost game focus"

        def decision():
            nonlocal current
            s = wait(lambda x:x.get("actor")=="You" and x["step"]!=current, 85, "No new decision")
            current = s["step"]
            s = ticks(38)
            require_prompt(s)
            trace("decision",s)
            return s

        def aim(target):
            # Read only the existing projection. Resolve to actual canvas pixels before moving.
            xy = page.evaluate("""target=>{
                const a=window.vrPoker,c=document.querySelector('#view'),r=c.getBoundingClientRect();
                const p=typeof target==='string'?a.state().things.list.find(t=>t.id===target)?.p:target;
                const q=p&&a.mouseAt(p);
                if(!q||!q.every(x=>Math.abs(x)<1))return null;
                const x=r.left+r.width*(1+q[0])/2,y=r.top+r.height*(1-q[1])/2;
                return document.elementFromPoint(x,y)===c?[x,y]:null;
            }""",target)
            assert xy, f"Not on visible picture: {target}"
            return xy

        def glide(target, drag=False):
            xy = aim(target)
            page.mouse.move(*xy, steps=14 if drag else 9)
            ticks(32 if drag else 18)
            return xy

        def down(card):
            trace("aim:"+card,sample())
            xy = glide(card)
            # A settled fan can still move a little while the visitor aims.
            end = aim(card)
            if max(abs(a-b) for a,b in zip(xy,end))>2:
                page.mouse.move(*end,steps=3)
                ticks(8)
            require_prompt(sample())
            page.mouse.down()
            trace("grip:"+card,sample())

        def accepted(kind, before):
            m = wait(lambda x:x["step"]!=current and (x.get("move") or {}).get("seat")=="You"
                     and x["move"]["tick"]>=before["tick"], 15, "No accepted "+kind)
            assert m["move"]["move"]==kind, m["move"]
            assert before["dollars"]["You"]-m["dollars"]["You"] == (before["owed"] if kind=="call" else 0)
            trace("accepted:"+kind,m)
            return m

        ante = decision()
        assert ante["what"]=="ante" and not any(ante["hands"])
        press("KeyA")
        s = decision()
        assert s["stage"]=="before_draw" and s["what"]=="turn" and s["owed"]==0, "Missing free first check"
        assert s["pot"]==40 and s["dollars"]["You"]==190 and not any(s["hands"])
        old = s["ids"]
        assert len(set(old))==len(old)==5 and not s["watch"] and not s["help"]
        press("KeyW")
        wait(lambda x:x["watch"],8,"No watch")
        ticks(45)
        press("KeyH")
        wait(lambda x:x["help"],8,"Help failed to open")
        ticks(75)
        shot("guide")
        down(old[2])
        wait(lambda x:x["hands"]==fan,8,"No right fan")
        ticks(68)
        press("KeyF")
        wait(lambda x:x["label"] and x["label"]==x["rank"],8,"Cannot read named hand")
        read = ticks(62)
        assert read["watch"] and read["help"] and read["hands"]==fan and read["label"]==read["rank"] and read["label"]
        shot("read")
        press("KeyW")
        wait(lambda x:not x["watch"],8,"W did not lower")
        pre = ticks(40)
        assert pre["hands"]==fan and pre["help"] and pre["ids"]==old and pre["pot"]==s["pot"]
        assert pre["dollars"]==s["dollars"] and not pre["owed"]
        press("KeyK")
        checked = accepted("check",pre)
        assert checked["hands"]==fan and checked["help"] and not checked["watch"]
        shot("checked")
        s = decision()
        while s["what"]=="turn" and s["stage"]=="before_draw" and s["owed"]>0:
            press("KeyA")
            accepted("call",s)
            s = decision()
        assert s["what"]=="draw" and s["hands"]==fan and s["ids"]==old
        assert s["help"] and not s["watch"]
        press("Tab")
        page.mouse.up()
        assert ticks(22)["hands"]==fan, "Fan not latched after Tab and release"
        down(old[1])
        wait(lambda x:x["hands"]==[old[1],"fan.You"],8,"Did not take just second card")
        ticks(55)
        shot("pulled")
        glide([-.05,.74,.08],True)
        require_prompt(sample())
        page.mouse.up()
        wait(lambda x:x["hands"]==fan,8,"Did not release card")
        glide([-.25,.74,.38])
        post = decision()
        assert post["what"]=="turn" and post["stage"]=="after_draw" and post["swapped"]==1
        assert post["hands"]==fan and post["help"] and not post["watch"] and not post["label"]
        new = post["ids"]
        assert len(new)==5 and new[1] not in old and new[:1]+new[2:]==old[:1]+old[2:]
        assert post["dollars"]["You"]==s["dollars"]["You"]
        shot("exchanged")
        press("Tab")
        ticks(12)
        down(old[2])
        ticks(25)
        glide([.08,.74,.40],True)
        require_prompt(sample())
        page.mouse.up()
        wait(lambda x:not any(x["hands"]),8,"Did not put down fan")
        after = ticks(42)
        require_prompt(after)
        assert after["ids"]==new and after["owed"]==post["owed"]
        press("KeyA" if after["owed"] else "KeyK")
        accepted("call" if after["owed"] else "check",after)
        shot("done")
        report = collect()
        events = report["inputs"]
        assert report["replacedAt"] is not None
        assert all(q["startTick"]<=report["replacedAt"] for q in report["questions"]), "Late draw question"
        for edge in ("keydown","keyup"):
            assert [e["code"] for e in events if e["type"]==edge]==[k["key"] for k in record["keys"]]
        assert [e["type"] for e in events if e["type"].startswith("pointer") and e["target"]=="view"]==["pointerdown","pointerup"]*3
        assert not any(e["type"]=="pointercancel" for e in events)
        assert all(e["target"]=="view" for e in events if e["type"]=="keydown" and e["code"] in ("KeyF","KeyK","Tab"))
        assert all(r["hands"][1]=="fan.You" for r in report["rows"] if read["tick"]<=r["tick"]<=post["tick"])
        sample()
        space()
        record["done"] = True
        checkpoint("result")
        log("completed held-fan route")
    except BaseException as exc:
        if observer is not None and elapsed()<269:
            try:
                record["observer"] = observer.evaluate("m=>m.summary()")
            except Exception:
                pass
        record["error"] = record.get("error") or re.sub(r"data:[^ ]+", "[omitted]", str(exc))[:600] or type(exc).__name__
        record["trace"] = [{"file":Path(f.filename).name,"line":f.lineno,"name":f.name,"code":f.line}
                           for f in traceback.extract_tb(exc.__traceback__)]
        log(json.dumps({"error":record["error"],"stage":record["stage"],"at":[f for f in record["trace"] if f["file"]=="visitor.py"],
                        "last":record.get("last"),"errors":record["errors"][:4]},separators=(",",":")))
        checkpoint("error")
    finally:
        for obj, close in [(browser,"close"),(pw,"stop"),(service,"shutdown"),(service,"server_close")]:
            if obj:
                try:
                    getattr(obj,close)()
                except Exception as exc:
                    record["error"] = record.get("error") or type(exc).__name__+" during shutdown"
        log("closed "+("error" if "error" in record else "result"))
        checkpoint("closed")


if __name__=="__main__":
    visit()
