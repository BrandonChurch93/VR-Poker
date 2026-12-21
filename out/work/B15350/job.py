"""One Y regular capture, one unmodified hand.whole take, two tiers, technical stills only."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15350")
vol = modal.Volume.from_name("vr-poker-b15350", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_file(str(Path(__file__).resolve().parent / "dist.tar"), "/dist.tar")
         .add_local_dir(str(Path(__file__).resolve().parent / "probe"), "/probe"))


@app.function(image=image, gpu="T4", cpu=2, memory=12288, timeout=600,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15350")
    out.mkdir(exist_ok=True)
    report = dict(frames=[], milestones=[], glbs=[], errors=[])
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
        from PIL import Image, ImageStat, ImageChops
        import math, tarfile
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
        source=Path("/dist.tar")
        probe=Path("/probe")
        digest=lambda b: hashlib.sha256(b).hexdigest()
        encode=lambda value: json.dumps(value,separators=(",",":"),allow_nan=False).encode()
        pin=report["pin"]=json.loads((probe/"pin.json").read_text())
        report["probe"]={p.name:digest(p.read_bytes()) for p in probe.iterdir() if p.is_file()}
        assert pin["commit"]=="002c1c618a2938d7a835dbedce59ed511c4816b4" and pin["tree"]=="e14557ded20998e3c24419723ab7501f2b44746c"
        assert report["probe"]["index-sal-take.js"]=="b5ff8f6d35c476bfbb934de1963f00b4b03a5c442dac2136c7936f636fd6a1d8"
        assert report["probe"]["smile-expression.js"]=="a6b235027b42076afa517f660634977988e7386bf5cb52aa3cab6d89a8ff47ae"
        assert report["probe"]["pin.json"]=="c2f9dfbce1ff1b759b045a2f876587d41941597b3d244e5a9d5ce26e82102db0"
        assert report["probe"]["frame.js"]=="ee0ca4fd3c05c3b8dc54d50395319db4e9e20b644a4f8ec9cb6f2512c2f50f6a"
        assert digest(source.read_bytes())==pin["archive"], "Archive mismatch"
        with tarfile.open(source) as tar:
            assert all(m.isfile() or m.isdir() for m in tar.getmembers())
            tar.extractall("/game",filter="data")
        os.chdir("/game")
        assert shutil.disk_usage(".").free>5*2**30
        assert digest(Path("index.html").read_bytes())==pin["stamp"]["index"]
        h=hashlib.sha256()
        manifest=[]
        for p in sorted((f for f in Path(".").rglob("*") if f.is_file()),key=str):
            b=p.read_bytes()
            h.update((str(p)+"\n").encode())
            h.update(b)
            manifest.append(f"{p}\t{len(b)}\t{digest(b)}\n")
        assert len(manifest)==pin["files"] and h.hexdigest()==pin["siteHash"]
        assert digest("".join(manifest).encode())==pin["manifestSha256"]
        log("Y full tree verified")
        server = ThreadingHTTPServer(("127.0.0.1", 0), Local)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path="/usr/bin/chromium", headless=True, args=[
                "--js-flags=--max-old-space-size=6144",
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
            page.goto(url+"?mode=capture&tier=rough&preset=hand.whole&seed=15350&w=2720&h=1530",wait_until="domcontentloaded")
            page.wait_for_function("Boolean(window.vrPoker?.ready)",timeout=90000)
            run=page.evaluate
            report["context"]=run("""()=>{
              const g=document.querySelector('#view').getContext('webgl2'),d=g.getExtension('WEBGL_debug_renderer_info')
              return {renderer:d&&g.getParameter(d.UNMASKED_RENDERER_WEBGL),lost:g.isContextLost(),failed:vrPoker.failed}
            }""")
            log(str(report["context"]))
            renderer=report["context"].get("renderer") or ""
            assert re.search("NVIDIA.*T4",renderer,re.I) and not re.search("swiftshader|llvmpipe|software",renderer,re.I)
            assert not report["context"]["lost"] and not report["context"].get("failed")
            run("async()=>{await vrPoker.ready}")
            # The 100+ MB string never leaves this JS handle. The official API creates it exactly once.
            take=page.evaluate_handle("()=>vrPoker.makeTake({preset:'hand.whole',seed:15350})")
            made=report["take"]=take.evaluate("t=>({sha256:t.sha256,ticks:t.ticks,characters:t.text.length})")
            log(str(made))
            assert made["ticks"]==6840 and len(made["sha256"])==64
            def index(name):
                return take.evaluate("t=>(\n"+(probe/name).read_text()+"\n)(t.text)")
            timeline=index("index-sal-take.js")
            save("actions.json",encode(timeline))
            assert timeline["ticks"]==made["ticks"]
            report["missing"]=timeline["missing"]
            report["eligible"]=len(timeline["selected"])
            report["loaded"]=take.evaluate("t=>vrPoker.loadTake(t.text)")
            assert report["loaded"]["seed"]==15350 and report["loaded"]["preset"]=="hand.whole"
            log(str(report["loaded"]))
            checkpoint("checkpoint.json")
            recipe=(probe/"frame.js").read_text()
            def capture(name,view,cue,w,h,tier):
                assert time.monotonic()-start<540,"Stop before deadline"
                assert shutil.disk_usage(".").free>5*2**30
                assert cue["tick"]==timeline["startTick"]+2*cue["frame"]
                key=tier+"-"+name
                assert not (out/(key+".png")).exists()
                row=run(recipe,dict(view=view,frame=cue["frame"],tick=cue["tick"],width=w,height=h,tier=tier))
                png=base64.b64decode(row.pop("data").split(",",1)[1],validate=True)
                im=Image.open(io.BytesIO(png)).convert("RGB")
                row.update(cue=cue,takeSha256=made["sha256"],commit=pin["commit"],tree=pin["tree"],
                    siteHash=pin["siteHash"],dimensions=list(im.size),stddev=ImageStat.Stat(im.convert("L")).stddev[0])
                row["original"]={"file":key+".png","bytes":len(png),"sha256":digest(png)}
                (out/(key+".png")).write_bytes(png)
                # Never transfer the large PNG. Review JPEG is a single continuous full raster, no crop.
                for quality in ([96,92,86,78] if w<=1280 else [94,89,82,74]):
                    buf=io.BytesIO()
                    im.save(buf,"JPEG",quality=quality,subsampling=0)
                    jpg=buf.getvalue()
                    if len(jpg)<2097152:
                        proxy=Image.open(io.BytesIO(jpg)).convert("RGB")
                        mse=sum(ImageStat.Stat(ImageChops.difference(proxy,im)).sum2)/(3*w*h)
                        row["proxy"]=dict(file=key+".jpg",quality=quality,chroma="4:4:4",reviewOnly=True,bytes=len(jpg),
                            sha256=digest(jpg),psnrRgbDb=round(10*math.log10(65025/mse),3) if mse else "identical")
                        save(key+".jpg",jpg)
                        break
                info=row["info"]
                save(key+".json",encode(row))
                report["frames"].append(dict(key=key,original=row["original"],proxy=row.get("proxy"),
                    view=view,tier=tier,frame=cue["frame"],tick=cue["tick"],action=row["sal"]["action"]))
                assert row["renderer"]==renderer and not row["lost"] and row["error"]==0
                assert im.size==(w,h) and row["stddev"]>5 and row["stats"]["calls"]>0 and row["stats"]["programs"]>0
                assert info["hashes"]==pin["hashes"] and info["take"]["startTick"]==timeline["startTick"]
                assert info["seed"]==15350 and info["preset"]=="hand.whole" and info["take"]["ticks"]==6840
                assert len(info["men"])==3 and all(m["drawn"]=="built" and m["set"]==tier for m in info["men"].values())
                assert not any(re.search("shader|webgl|context lost|compile|linkProgram",e,re.I) for e in report["errors"])
                if "action" in cue:
                    assert all(row["sal"][k]==cue[k] for k in ["action","variant","since","until"] if k in cue)
                log(f'{key} tick {cue["tick"]} calls {row["stats"]["calls"]} programs {row["stats"]["programs"]}')
                if len(report["frames"])%5==0:
                    checkpoint("checkpoint.json")
            rest=timeline["restCandidate"] or dict(frame=0,tick=timeline["startTick"],slot="context-only")
            report["restCandidate"]=timeline["restCandidate"]
            capture("context-v1","room.v1",rest,2720,1530,"rough")
            cdp=browser.new_browser_cdp_session()
            gpu=cdp.send("SystemInfo.getInfo")["gpu"]
            report["backend"]={k:v for k,v in gpu["auxAttributes"].items() if k.startswith("gl") and len(str(v))<420}
            report["features"]={k:v for k,v in gpu["featureStatus"].items() if k.startswith("webgl")}
            assert not report["errors"] and not report["failed"], "Smoke page failure"
            log("hardware smoke complete")
            checkpoint("checkpoint.json")
            smiles=index("smile-expression.js")
            save("smiles.json",encode(smiles))
            report["smiles"]=len(smiles["selected"])
            actions=list(timeline["selected"])
            special=timeline["tick6004"]
            if special and special["action"] in ("shuffle","deal","deal the draw") and not any(c["tick"]==6004 for c in actions):
                actions.append(dict(special,slot="context6004"))
            for tier in ["rough","film"]:
                if tier=="film":
                    assert run("()=>vrPoker.setTier('film')")=="film"
                    capture("context-v1","room.v1",rest,2720,1530,tier)
                capture("context-eyes","eyes",rest,2720,1530,tier)
                if tier=="film":
                    for v in ["sal.sheet","sal.faces"]:
                        capture(v,v,rest,2400,1792,tier)
                for cue in sorted(actions,key=lambda c:c["frame"]):
                    key=re.sub("[^a-z0-9]+","-",cue["action"].lower())+"-"+cue["slot"]+"-"+str(cue["frame"])
                    capture(key,"eyes",cue,1280,720,tier)
                checkpoint("checkpoint.json")
            take.dispose()
            browser.close()
            assert not report["errors"] and not report["failed"], "Page or transport errors"
        server.shutdown()
        log("completed one take")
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
