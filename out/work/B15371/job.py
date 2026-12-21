"""One external stereo tracked-hand visit to a clean PLAYER release, natural raf only."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15371")
vol = modal.Volume.from_name("vr-poker-b15371", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent / "AA" / "site"), "/game")
         .add_local_dir(str(Path(__file__).resolve().parent / "probe"), "/probe"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=600,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15371")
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
        payload=json.dumps(report,separators=(",",":")).encode()
        if len(payload)>=2097152:
            original=name[:-5]+"-full.json"
            (out/original).write_bytes(payload)
            reduced={**report,"fullOnVolume":dict(file=original,bytes=len(payload),sha256=hashlib.sha256(payload).hexdigest())}
            reduced["observer"]={k:v for k,v in report.get("observer",{}).items() if k not in ("rows","intervals")}
            reduced["omittedFromReturn"]=["observer.rows","observer.intervals"]
            payload=json.dumps(reduced,separators=(",",":")).encode()
        save(name,payload)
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
        pin=json.loads(Path("/probe/pin.json").read_text())
        report["pin"]=pin
        os.chdir("/game")
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest() == pin["index"]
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
        assert report["manifestSha256"]==pin["manifestSha256"]
        probe=Path("/probe")
        report["probe"]={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in probe.iterdir() if p.is_file()}
        assert report["probe"]["iwer.min.js"]=="954dbf377dd0dd192392cc891e6431b481c637c00cc0f12b7620ad07bfb6e844"
        assert report["probe"]["device.js"]==pin["device"]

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
            page.goto(url+"?seed=2",wait_until="domcontentloaded")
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
                row=dict(name=name,grips=run("""()=>Promise.race([visitor.grips(),
                    new Promise((_,fail)=>setTimeout(()=>fail(Error('joint timeout')),10000))])"""),files=[])
                report["frames"].append(row)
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
                    pic.save(b,"JPEG",quality=94,subsampling=0)
                    data=b.getvalue()
                    fname=name+"-"+kind+".jpg"
                    save(fname,data)
                    row["files"].append(dict(file=fname,size=pic.size,stddev=ImageStat.Stat(pic.convert("L")).stddev[0],
                        sha256=hashlib.sha256(data).hexdigest(),bytes=len(data)))
                collect()
                checkpoint("checkpoint.json")
                assert not gl["lost"] and gl["error"]==0 and not s["loss"], "GL failed"
                assert gl["renderer"]==renderer and gl["stats"]["programs"]>0, "No hardware shader draw"
                assert gl["stats"]["calls"]>0 and len(gl["men"])==3 and all(m["drawn"]=="built" for m in gl["men"].values()), "Fallback or no draw"
                assert not any(re.search("shader|webgl|context lost|compile|linkProgram",e,re.I) for e in report["errors"]), "Shader error"
                assert all(f["stddev"]>5 for f in row["files"]), "Empty eye"
                assert row["files"][0]["sha256"]!=row["files"][1]["sha256"], "Identical eyes"
                assert s["session"]["on"] and s["session"]["presenting"] and s["mode"]=="live" and s["seed"]==2 and not s["auto"]
                if name!="seated":
                    assert s["sum"]==800 and s["deckCount"]==s["indexCount"]==len(s["cardIds"])==52
                raw=row["grips"]
                assert raw["sourceCount"]==2 and raw["mode"]=="hand"
                assert s["session"]["hands"]=={"left":"tracked","right":"tracked"}
                assert not any("controller" in k for k in report["observer"]["kindCounts"])
                for side in ("left","right"):
                    g=raw[side]
                    assert g["handSize"]==g["joints"]==g["valid"]==len(g["poses"])==25 and s[side]["tracked"]
                    assert g["delta"]<.003,"Unexpected tracked wrist offset"
                    expected=max(0,min(1,(.066-g["pinchGap"])/.046))
                    g["pinchFromGap"]=expected
                    if s[side].get("seenPinch") is not None:
                        g["pinchResidual"]=abs(expected-s[side]["seenPinch"])
                return s

            def empty(s):
                return not any(s[k]["holds"] for k in ("left","right"))

            try:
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
                assert empty(s) and s["body"], "Unexpected hand state"
                log("First stereo unit passed")
                def wait_for(expr,limit):
                    remaining=int(1000*(535-(time.monotonic()-start)))
                    assert remaining>0,"Worker time budget"
                    page.wait_for_function("()=>{const s=visitor.read();return "+expr+"}",timeout=min(remaining,limit*1000))
                def path(action):
                    log("IWER gesture "+action)
                    run("""a=>Promise.race([visitor.path(a),new Promise((_,fail)=>setTimeout(()=>fail(Error('gesture timeout')),25000))])""",action)
                wait_for("s.handNumber===1&&s.actor==='You'&&s.what==='ante'",165)
                wait(48)
                s=shot("ante")
                assert empty(s) and s["cash"]==200 and s["pot"]==30 and not s["help"]
                path("pick")
                s=shot("picked")
                assert s["left"]["holds"]=="stack.You.14" and not s["right"]["holds"], "Chip not held"
                path("pay")
                wait_for("s.cash===190&&s.pot===40",20)
                s=shot("paid")
                assert empty(s) and s["handNumber"]==1
                wait_for("""s.handNumber===1&&s.actor==='You'&&s.what==='turn'&&s.stage==='before_draw'&&
                  s.myCards.length===5&&s.myCards.every(c=>c.spot==='row'&&c.where==='table'&&!c.path&&!c.heldBy)""",95)
                wait(60)
                s=shot("dealt")
                assert empty(s) and not s["folded"] and s["actor"]=="You"
                path("fan")
                s=shot("fan")
                assert s["right"]["holds"]=="fan.You" and s["fanCount"]==5 and not s["left"]["holds"], "Fan not held"
                assert s["right"].get("playByJoints") is True, "Fan not held by joint input"
                path("fold")
                wait_for("s.folded&&!s.right.holds",20)
                s=shot("folded")
                assert empty(s) and s["handNumber"]==1 and s["cash"]==190
                # No further motion. Let the three men play to completion.
                wait_for("s.what==='push_pot'||s.handNumber===2",145)
                shot("pot")
                wait_for("s.handNumber===2&&s.actor==='You'&&s.what==='ante'",65)
                s=shot("second-ante")
                assert empty(s) and s["cash"]==190 and not s["folded"] and s["stage"]=="ante"
                obs=report["observer"]
                assert obs["inputs"]==[["sit",True]] and not obs["loss"]
                assert obs["firstFold"] and obs["firstFold"]["cash"]==190
                assert obs["beforeRelease"]["right"]["holds"]=="fan.You"
                assert obs["beforeRelease"]["right"]["playByJoints"]
                assert not obs["beforeRelease"]["folded"] and obs["beforeRelease"]["actor"]=="You"
                assert obs["beforeRelease"]["tick"]<=obs["firstFold"]["tick"]
                pre=obs["prePush"]
                post=obs["postPush"]
                assert pre and post and obs["nextAnte"] and pre["tick"]<post["tick"]<s["tick"]
                assert pre["folded"] and pre["handNumber"]==post["handNumber"]==1
                show=pre["showdown"]
                winners=show["winners"]
                assert winners and "You" not in winners and show["endedBy"] in ("showdown","everyone_folded")
                share,odd=divmod(show["potStacks"],len(winners))
                assert sum(pre["putIn"].values())==show["potStacks"] and pre["pot"]==10*show["potStacks"]
                assert pre["putIn"]["You"]==1 and post["pot"]==10*odd and s["pot"]==30+10*odd
                report["payout"]={k:200-10*pre["putIn"][k]+(10*share if k in winners else 0) for k in s["seats"]}
                assert len(s["seats"])==4 and post["seats"]==report["payout"]
                assert s["seats"]=={k:v-(0 if k=="You" else 10) for k,v in post["seats"].items()}
                assert not obs["notBothAfter"] and not obs["badDeck"] and not obs["badTotals"]
                log("Observed event gaps (not inferred): "+str(len(obs["gaps"])))
                assert not report["errors"] and not report["failed"]
            except Exception:
                try:
                    record("failure")
                    collect()
                except Exception as problem:
                    log("partial observer: "+str(problem)[:140])
                raise
            browser.close()
        server.shutdown()
        log("Second ante request verified; no second payment")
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
