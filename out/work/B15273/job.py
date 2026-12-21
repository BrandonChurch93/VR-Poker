"""One external stereo controller visit to the clean T release, natural raf only."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15273")
vol = modal.Volume.from_name("vr-poker-b15273", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent / "site"), "/game")
         .add_local_dir(str(Path(__file__).resolve().parent / "probe"), "/probe"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=720,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15273")
    out.mkdir(exist_ok=True)
    report = dict(commit="8d86c9561fb9e45b6ba467c42ff5eeff66eced9d", frames=[], milestones=[], glbs=[], errors=[])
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
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest() == "ca1edc68a69aa401d8271531a36b0b656ec6f5f90fefa9975bf388752f68a4e3"
        digest=hashlib.sha256()
        manifest=[]
        for path in sorted((p for p in Path(".").rglob("*") if p.is_file()),key=str):
            data=path.read_bytes()
            digest.update((str(path)+"\n").encode())
            digest.update(data)
            manifest.append(f"{path}\t{len(data)}\t{hashlib.sha256(data).hexdigest()}\n")
        report["siteHash"]=digest.hexdigest()
        assert report["siteHash"]=="151fdf54952f3d916ceb7f96369101d5de79f731a916f477c9d4c153babc67e8"
        report["manifestSha256"]=hashlib.sha256("".join(manifest).encode()).hexdigest()
        assert report["manifestSha256"]=="030664059b44f73924f8e2372930e9c427f64533344d381c9d410aa9cea23f66"
        probe=Path("/probe")
        report["probe"]={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in probe.iterdir() if p.is_file()}
        assert report["probe"]["iwer.min.js"]=="954dbf377dd0dd192392cc891e6431b481c637c00cc0f12b7620ad07bfb6e844"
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
            page.goto(url+"?seed=1987",wait_until="domcontentloaded")
            page.wait_for_function("Boolean(window.vrPoker?.ready)", timeout=100000)
            report["context"] = page.evaluate("""() => {
              const g=document.querySelector('#view').getContext('webgl2');
              const d=g?.getExtension('WEBGL_debug_renderer_info');
              return {renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null, lost:g?.isContextLost(), failed:window.vrPoker.failed}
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
                row["gl"]=run("""async()=>{
                  const g=document.getElementById('view').getContext('webgl2'),a=performance.now()
                  const png=await Promise.race([vrPoker.headset.still(),new Promise((_,f)=>setTimeout(()=>f(Error('still timeout')),15000))])
                  const b=performance.now(),buf=new Uint8Array(4)
                  g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,buf)
                  const c=performance.now(),jpeg=g.canvas.toDataURL('image/jpeg',.93)
                  return {png,framePlusPng:b-a,readOnePixel:c-b,encodeProbe:performance.now()-c,
                    lost:g.isContextLost(),error:g.getError(),stats:vrPoker.stats(),men:vrPoker.info().men}
                }""")
                gl=row["gl"]
                im=Image.open(io.BytesIO(base64.b64decode(gl.pop("png").split(",",1)[1]))).convert("RGB")
                screen=Image.open(io.BytesIO(page.screenshot())).convert("RGB")
                W,H=im.size
                row["dimensions"]=[W,H]
                for kind,pic in [("stereo",im),("left",im.crop((0,0,W//2,H))),("right",im.crop((W//2,0,W,H))),("consumer",screen)]:
                    pic.thumbnail((1280,1280),Image.Resampling.LANCZOS)
                    b=io.BytesIO()
                    pic.save(b,"JPEG",quality=94,subsampling=0)
                    data=b.getvalue()
                    fname=name+"-"+kind+".jpg"
                    save(fname,data)
                    row["files"].append(dict(file=fname,size=pic.size,stddev=ImageStat.Stat(pic.convert("L")).stddev[0],
                        sha256=hashlib.sha256(data).hexdigest(),bytes=len(data)))
                collect()
                checkpoint("checkpoint.json")
                assert not gl["lost"] and gl["error"]==0 and not s["loss"], "GL failed"
                assert gl["stats"]["calls"]>0 and len(gl["men"])==3 and all(m["drawn"]=="built" for m in gl["men"].values()), "Fallback or no draw"
                assert not any(re.search("shader|webgl|context lost|compile|linkProgram",e,re.I) for e in report["errors"]), "Shader error"
                assert all(f["stddev"]>5 for f in row["files"][:3]), "Empty eye"
                assert row["files"][1]["sha256"]!=row["files"][2]["sha256"], "Identical eyes"
                assert s["session"]["on"] and s["session"]["presenting"] and s["mode"]=="live" and s["seed"]==1987 and not s["auto"]
                return s

            def empty(s):
                return not any(s[k]["holds"] for k in ("left","right"))

            page.click("#sit",timeout=30000)
            page.wait_for_function("()=>vrPoker.seated()&&vrPoker.headset.state().presenting&&vrPoker.state().tick>24",timeout=60000)
            s=shot("seated")
            assert len(report["frames"][0]["grips"])==2 and all(g["delta"]<.003 for g in report["frames"][0]["grips"].values()), "Grip calibration"
            assert empty(s) and s["body"], "Unexpected hand state"
            page.wait_for_function("()=>{const p=vrPoker.state().game.pending;return p?.actor==='You'&&p.what==='ante'}",timeout=285000)
            wait(48)
            s=record("ante-wait")
            assert empty(s) and s["cash"]==200 and not s["help"]
            run("p=>visitor.move('lean',{head:visitor.look(-.27,-.48,p.eyes),left:p.left},38)",pose)
            wait(18)
            shot("dial")
            run("p=>visitor.move('approach',{right:p.approach},24)",pose)
            wait(6)
            record("approach")
            run("p=>visitor.move('contact',{right:p.touch},10)",pose)
            wait(9)
            shot("contact")
            run("p=>visitor.move('withdraw',{right:p.approach},10)",pose)
            run("()=>visitor.move('withdraw',{right:visitor.rest.right},22)")
            wait(65)
            s=shot("help")
            assert s["help"] and empty(s) and not s["shop"], "No isolated Help"
            run("()=>visitor.move('rest',visitor.rest,42)")
            wait(32)
            s=record("empty-before-loss")
            assert empty(s) and s["right"]["tracked"]
            run("()=>visitor.connect(false)")
            wait(25)
            s=shot("lost")
            assert empty(s) and not s["right"]["tracked"] and s["left"]["tracked"]
            run("()=>visitor.connect(true)")
            wait(55)
            s=shot("resumed")
            assert empty(s) and s["right"]["tracked"] and not s["right"]["awaiting"] and s["cash"]==200 and s["what"]=="ante"
            run("()=>visitor.path('pick')")
            wait(15)
            s=shot("held")
            assert s["left"]["holds"]=="stack.You.14" and not s["right"]["holds"], "Fresh pickup failed"
            run("()=>visitor.path('pay')")
            wait(100)
            s=shot("released")
            assert empty(s) and s["cash"]==190 and s["pot"]==40, "No ante transition"
            assert all(x[1] for x in report["observer"]["inputs"])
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
