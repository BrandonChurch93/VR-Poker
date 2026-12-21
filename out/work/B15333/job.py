"""One external stereo controller visit to the clean X release, natural raf only."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15333")
vol = modal.Volume.from_name("vr-poker-b15333", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent / "X7" / "site"), "/game")
         .add_local_dir(str(Path(__file__).resolve().parent / "probe"), "/probe"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=600,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15333")
    out.mkdir(exist_ok=True)
    report = dict(commit="39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb", frames=[], milestones=[], glbs=[], errors=[])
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
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest() == "95a3d29903d764e6836146de9d7ffa16a914e9b64ee8d9981920340158bda902"
        digest=hashlib.sha256()
        manifest=[]
        for path in sorted((p for p in Path(".").rglob("*") if p.is_file()),key=str):
            data=path.read_bytes()
            digest.update((str(path)+"\n").encode())
            digest.update(data)
            manifest.append(f"{path}\t{len(data)}\t{hashlib.sha256(data).hexdigest()}\n")
        report["siteHash"]=digest.hexdigest()
        assert report["siteHash"]=="ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266"
        report["manifestSha256"]=hashlib.sha256("".join(manifest).encode()).hexdigest()
        assert report["manifestSha256"]=="8f65df5299f037418c3605d81b38d52ad0123eb2dc9cbdeb50a586bf9f220e9a"
        probe=Path("/probe")
        report["probe"]={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in probe.iterdir() if p.is_file()}
        assert report["probe"]["iwer.min.js"]=="954dbf377dd0dd192392cc891e6431b481c637c00cc0f12b7620ad07bfb6e844"
        assert report["probe"]["device.js"]=="0875dd91da1ca10132837e41c51f6bed0a2d0114e3352afacb2b93a474f66afd"
        assert report["probe"]["pose.json"]=="0d968de295515e220f4d73198de2f289e56e1bcff8b9ac3f941d604ff09e8aba"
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
            page.add_init_script(script=(probe/"iwer.min.js").read_text()+"\n;"+(probe/"device.js").read_text())
            page.goto(url+"?seed=15333",wait_until="domcontentloaded")
            page.wait_for_function("Boolean(window.vrPoker?.ready)", timeout=100000)
            report["context"] = page.evaluate("""() => {
              const g=document.querySelector('#view').getContext('webgl2');
              const d=g?.getExtension('WEBGL_debug_renderer_info');
              return {renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null, lost:g?.isContextLost(),
                version:g.getParameter(g.VERSION),glsl:g.getParameter(g.SHADING_LANGUAGE_VERSION),failed:window.vrPoker.failed}
            }""")
            log(report["context"])
            renderer = report["context"].get("renderer") or ""
            assert not report["context"]["lost"] and not report["context"].get("failed")
            assert "NVIDIA" in renderer.upper() and not re.search("swiftshader|llvmpipe|software",renderer,re.I), "Hardware check failed"
            page.evaluate("async()=>{await vrPoker.ready}")
            page.wait_for_function("()=>document.querySelector('#sit')?.getBoundingClientRect().width>0 && !document.querySelector('#sit').disabled",timeout=90000)
            report["readySeconds"] = time.monotonic()-start
            run=page.evaluate
            assert run("async()=>!!window.visitor && await navigator.xr.isSessionSupported('immersive-vr')")
            pose=json.loads((probe/"pose.json").read_text())
            report["geometry"]=pose
            def record(label):
                s=run("()=>visitor.read()")
                report["milestones"].append(dict(label=label,**s))
                log(f'{label} tick={s["tick"]} help={s["help"]} holds={s["left"]["holds"]},{s["right"]["holds"]} cash={s.get("cash")} pot={s.get("pot")}')
                return s

            def collect():
                report["observer"]=run("()=>visitor.summary()")

            def wait(n):
                page.wait_for_function("t=>vrPoker.state().tick>=t",arg=run("()=>vrPoker.state().tick")+n,timeout=22000)

            def shot(name):
                s=record(name)
                row=dict(name=name,grips=run("()=>visitor.grips()"),files=[])
                report["frames"].append(row)
                if name=="dial":
                    row["eyes"]=run("p=>visitor.eyes(p.seat)",pose)
                row["gl"]=run("""async()=>{
                  const g=document.getElementById('view').getContext('webgl2'),a=performance.now()
                  const png=await Promise.race([vrPoker.headset.still(),new Promise((_,f)=>setTimeout(()=>f(Error('still timeout')),15000))])
                  const b=performance.now(),buf=new Uint8Array(4)
                  g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,buf)
                  const c=performance.now(),jpeg=g.canvas.toDataURL('image/jpeg',.93)
                  const ext=g.getExtension('WEBGL_debug_renderer_info')
                  return {png,renderer:ext&&g.getParameter(ext.UNMASKED_RENDERER_WEBGL),
                    framePlusPng:b-a,readOnePixel:c-b,encodeProbe:performance.now()-c,
                    lost:g.isContextLost(),error:g.getError(),stats:vrPoker.stats(),men:vrPoker.info().men}
                }""")
                gl=row["gl"]
                im=Image.open(io.BytesIO(base64.b64decode(gl.pop("png").split(",",1)[1]))).convert("RGB")

                W,H=im.size
                row["dimensions"]=[W,H]
                for kind,pic in [("left",im.crop((0,0,W//2,H))),("right",im.crop((W//2,0,W,H)))]:
                    pic.thumbnail((1280,1280),Image.Resampling.LANCZOS)
                    b=io.BytesIO()
                    if name=="dial":
                        eye=next(e for e in row["eyes"] if e["eye"]==kind)
                        x,y=eye["center"]
                        bounds=(int(x)-26,int(y)-26,int(x)+26,int(y)+26)
                        square=ImageStat.Stat(pic.crop(bounds).convert("L"))
                        eye.update(bounds=bounds,range=square.extrema[0],sd=square.stddev[0])
                        pic.save(b,"PNG")
                    else:
                        pic.save(b,"JPEG",quality=94,subsampling=0)
                    data=b.getvalue()
                    fname=name+"-"+kind+(".png" if name=="dial" else ".jpg")
                    save(fname,data)
                    row["files"].append(dict(file=fname,size=pic.size,stddev=ImageStat.Stat(pic.convert("L")).stddev[0],
                        sha256=hashlib.sha256(data).hexdigest(),bytes=len(data)))
                collect()
                checkpoint("checkpoint.json")
                assert not gl["lost"] and gl["error"]==0 and not s["loss"], "GL failed"
                assert gl["renderer"]==renderer and gl["stats"]["programs"]>0, "No hardware shader draw"
                assert gl["stats"]["calls"]>0 and len(gl["men"])==3 and all(m["drawn"]=="built" for m in gl["men"].values()), "Fallback or no draw"
                assert not any(re.search("shader|webgl|context lost|compile|linkProgram",e,re.I) for e in report["errors"]), "Shader error"
                assert all(f["stddev"]>5 for f in row["files"][:3]), "Empty eye"
                assert row["files"][0]["sha256"]!=row["files"][1]["sha256"], "Identical eyes"
                assert s["session"]["on"] and s["session"]["presenting"] and s["mode"]=="live" and s["seed"]==15333 and not s["auto"]
                return s

            def empty(s):
                return not any(s[k]["holds"] for k in ("left","right"))

            page.click("#sit",timeout=30000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.headset.state().presenting&&vrPoker.state().tick>24",timeout=60000)
            s=shot("seated")
            cdp=browser.new_browser_cdp_session()
            card=cdp.send("SystemInfo.getInfo")["gpu"]
            report["backend"]={k:v for k,v in card["auxAttributes"].items() if k.startswith("gl") and len(str(v))<420}
            report["features"]={k:v for k,v in card["featureStatus"].items() if k.startswith("webgl")}
            log(str([renderer,s["tick"],report["frames"][0]["gl"]["stats"],report["features"]]))
            checkpoint("checkpoint.json")
            assert not report["errors"] and not report["failed"], "Smoke page error"
            assert len(report["frames"][0]["grips"])==2 and all(g["delta"]<.003 for g in report["frames"][0]["grips"].values()), "Grip calibration"
            assert empty(s) and s["body"], "Unexpected hand state"
            page.wait_for_function("()=>{const p=vrPoker.state().game.pending;return p?.actor==='You'&&p.what==='ante'}",timeout=285000)
            wait(48)
            s=record("ante-wait")
            assert empty(s) and s["cash"]==200 and not s["help"]
            run("()=>visitor.move('read-menu',{head:visitor.look(.04,-.76,[.024,1.124,.616])},45)")
            wait(24)
            s=record("menu-ready")
            assert s["house"][0]=="table" and max(abs(a-b) for a,b in zip(s["house"][1],[.005,.7405,.286]))<.003
            assert not s["shop"] and not s["bought"] and empty(s)
            report["blocked"]=None
            for label in ["print","category","tile","buy"]:
                target=pose["card"][label]
                report["targets"].append(target["press"])
                run("p=>visitor.move('aim-'+p.press,{right:p.high},28)",target)
                wait(9)
                run("p=>visitor.move('ready-'+p.press,{right:p.ready},10)",target)
                wait(6)
                run("p=>visitor.move('touch-'+p.press,{right:p.touch},12)",target)
                wait(10)
                record("contact-"+label)
                run("p=>visitor.move('lift-'+p.press,{right:p.high},15)",target)
                wait(24)
                s=record("clear-"+label)
                if not empty(s):
                    raise ValueError("Unexpected grab")
                success={"print":s["shop"],"category":s["face"]["category"]=="Fun and games",
                    "tile":s["face"]["selected"]=="camera" and s["face"]["view"]=="detail",
                    "buy":s["cash"]==160 or bool(s["orders"]) or bool(s["bought"])}[label]
                if not success:
                    report["blocked"]=label
                    shot("blocked-"+label)
                    break
                if label=="tile":
                    shot("camera-price")
            run("()=>visitor.move('hands-clear',{right:visitor.rest.right},30)")
            if not report["blocked"]:
                try:
                    page.wait_for_function("""()=>{const w=vrPoker.state();
                      return w.shop.bought.some(b=>b.item==='camera')&&w.things.list.some(t=>t.kind==='camera'&&t.where==='table')&&
                        !w.shop.orders.length&&!w.shop.serve}""",timeout=55000)
                except Exception as e:
                    report["blocked"]="delivery"
                    log(str(e)[:120])
            wait(45)
            s=shot("after-shop")
            paid=bool(len(s["bought"])==1 and s.get("camera") and s["bought"][0]["item"]=="camera" and
                   s["bought"][0]["uid"]==s["camera"][0] and s["camera"][1]=="table" and not s["camera"][3] and
                   not s["orders"] and not s.get("serve") and s["cash"]==160 and s["sum"]==760)
            report["delivered"]=paid
            assert empty(s) and not s["help"] and s["what"]=="ante"
            assert paid or (not s["bought"] and not s["orders"] and s["sum"]==800 and s["cash"]==200), "Unsettled balance"
            run("()=>visitor.move('return',visitor.rest,40)")
            wait(18)
            run("p=>visitor.move('lean',{head:visitor.look(-.27,-.48,p.eyes),left:p.left},38)",pose)
            wait(22)
            s=shot("dial")
            assert all(abs(a-b)<.001 for a,b in zip(s["left"]["wrist"]["p"],pose["left"]["p"])), "Wrong stance"
            assert all(abs(a-b)<.001 for a,b in zip(s["head"]["p"],pose["eyes"])), "Wrong lean"
            assert s["watch"] and not s["help"] and empty(s) and not s["touch"]
            run("p=>visitor.move('approach',{right:p.approach},24)",pose)
            wait(6)
            record("approach")
            run("p=>visitor.move('contact',{right:p.touch},10)",pose)
            wait(9)
            shot("contact")
            run("p=>visitor.move('withdraw',{right:p.approach},10)",pose)
            run("()=>visitor.move('withdraw',{right:visitor.rest.right},22)")
            wait(70)
            s=shot("help")
            assert s["help"] and empty(s) and not s["touch"], "Help not open after withdrawal"
            run("p=>visitor.move('above-leave',{right:p.above},30)",pose)
            wait(15)
            s=record("above-leave")
            assert s["help"] and empty(s) and not s["touch"]
            run("p=>visitor.move('press-leave',{right:p.hold},12)",pose)
            wait(8)
            s=record("holding")
            collect()
            checkpoint("checkpoint.json")
            assert s["touch"]=="leave" and s["help"] and empty(s), "Leave not touched"
            page.wait_for_function("()=>{const w=vrPoker.state();return w.hands.more.watch.given||w.game.view.nightEndReason||w.game.over}",timeout=14000)
            record("hold-finished")
            collect()
            checkpoint("checkpoint.json")
            page.wait_for_function("""()=>!vrPoker.seated()&&!vrPoker.headset.state().on&&
                document.querySelector('#sit')?.getBoundingClientRect().width>0""",timeout=75000)
            s=record("lobby")
            save("lobby.jpg",page.screenshot(type="jpeg",quality=94))
            collect()
            assert s["over"] and s["reason"]=="left" and not s["session"]["presenting"] and not s["seated"], "No voluntary exit"
            assert s["sum"]==(760 if paid else 800) and s["cash"]==(160 if paid else 200), "Unexpected settlement"
            assert all(x[1] for x in report["observer"]["inputs"])
            assert not report["observer"]["loss"]
            browser.close()
        server.shutdown()
        log("delivered and left" if paid else "partial, no purchase; left")
        checkpoint("result.json")
    except Exception as e:
        import traceback
        report["failedAt"]=traceback.extract_tb(e.__traceback__)[0].lineno
        report["error"] = re.sub(r"data:[^ ]+", "[omitted]", str(e))[:700] or type(e).__name__
        log(report["error"])
        checkpoint("error.json")
    return {"summary":lines[-1], "files":files,
            "manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    call = shoot.spawn()
    print(f"Function call ID: {call.object_id}",flush=True)
