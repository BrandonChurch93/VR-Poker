"""One managed T4 function. One child browser driver. One detached submission."""
from pathlib import Path
import modal

here = Path(__file__).resolve().parent
app = modal.App("job-vr-poker-b15534")
volume = modal.Volume.from_name("vr-poker-b15534", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(here.parent / "AJ15502/out/work/play/site"), "/game")
         .add_local_file(str(here / "pin.json"), "/gate/pin.json")
         .add_local_file(str(here / "visitor.py"), "/driver/visitor.py"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=225,
              max_containers=1, retries=0, volumes={"/records": volume})
def supervise():
    import hashlib, json, os, queue, shutil, signal, subprocess, sys, threading, time
    start = time.monotonic()
    scratch = Path("/tmp/b15534")
    remote = Path("/records/B15534")
    tasks = queue.Queue()
    history = []
    durable = []
    summary = {"hardLimit":225,"driverLimit":205,"source":"a0e05049d3875d7ef76815bf2a9776dc3b6946d4"}
    child = None

    def elapsed():
        return round(time.monotonic()-start, 3)

    def mirror():
        # The browser, supervisor and direct response never wait on this thread.
        try:
            remote.mkdir(exist_ok=False)
            while True:
                names = [tasks.get()]
                while not tasks.empty():
                    names.append(tasks.get_nowait())
                for name in names:
                    for ext in (".json",".jpg"):
                        src = scratch/(name+ext)
                        if src.is_file():
                            with (remote/src.name).open("xb") as dst:
                                dst.write(src.read_bytes())
                volume.commit()
                durable.extend(names)
                print(elapsed(),"mirrored",names,flush=True)
        except Exception as exc:
            print(elapsed(),"mirror error",type(exc).__name__,str(exc)[:140],flush=True)

    def scan():
        for marker in sorted(scratch.glob("*.ready"),key=lambda p:p.stat().st_mtime_ns):
            if marker.stem not in history:
                history.append(marker.stem)
                tasks.put_nowait(marker.stem)

    try:
        summary["freeStart"] = shutil.disk_usage("/tmp").free
        assert summary["freeStart"]>5*2**30
        scratch.mkdir(exist_ok=False)
        threading.Thread(target=mirror,daemon=True).start()
        child = subprocess.Popen([sys.executable,"-u","/driver/visitor.py"],start_new_session=True,
                                 env={**os.environ,"VISIT_STARTED":str(start)})
        cutoff = 205
        while child.poll() is None:
            scan()
            if "result" in history or "error" in history:
                cutoff = min(cutoff,elapsed()+2.5)
            if elapsed()>=cutoff:
                summary["deadline"] = "driver" if cutoff==205 else "browser cleanup"
                break
            time.sleep(.075)
    except Exception as exc:
        summary["supervisorError"] = type(exc).__name__+": "+str(exc)[:240]
    finally:
        if child is not None:
            if child.poll() is None:
                try:
                    os.killpg(child.pid,signal.SIGTERM)
                    child.wait(timeout=.6)
                except subprocess.TimeoutExpired:
                    try:
                        os.killpg(child.pid,signal.SIGKILL)
                        child.wait(timeout=.6)
                    except (ProcessLookupError, subprocess.TimeoutExpired):
                        pass
                except ProcessLookupError:
                    pass
            summary["driverExit"] = child.poll()
        scan()
    # Only closed local snapshots are eligible. No browser RPC, volume access,
    # worker join or blocking I/O to the child is allowed below this point.
    files = {}
    report = {}
    summary.update(history=history, committedSoFar=list(durable), freeEnd=shutil.disk_usage("/tmp").free)
    if (scratch/"run.log").is_file():
        files["run.log"] = (scratch/"run.log").read_bytes()[-65536:]
    if history:
        raw = (scratch/(history[-1]+".json")).read_bytes()
        report = json.loads(raw)
        if len(raw)<=256*1024:
            files["report.json"] = raw
        else:
            # Preserve the terminal state, every action, all frame digests and money validation.
            brief = {k:v for k,v in report.items() if k!="observer"}
            brief["observer"] = {k:v for k,v in report.get("observer",{}).items() if k!="rows"}
            data = json.dumps(brief,separators=(",",":")).encode()
            if len(data)<=256*1024:
                files["report.json"] = data
            summary["fullJSONBytes"] = len(raw)
    retained = {}
    for group in (("marked","exchanged","seated"),("payout","showdown","ante"),
                  ("guide","contact","farewell","watch"),("fresh","lobby","next-ante","opening")):
        for name in group:
            if name not in history:
                continue
            p = scratch/(name+".jpg")
            if p.is_file() and 0 < p.stat().st_size <= 350*1024:
                data = p.read_bytes()
                sha = hashlib.sha256(data).hexdigest()
                expected = next((r["sha256"] for r in report.get("steps",[]) if r["name"]==name),
                                report.get("openingSha256") if name=="opening" else None)
                if sha==expected:
                    retained[p.name] = sha
                    files[p.name] = data
                    break
    success = ("result" in history and report.get("leavePassed") is True and report.get("fresh") is True
               and not report.get("error") and not report.get("errors") and not summary.get("supervisorError")
               and summary["freeEnd"]>5*2**30)
    summary.update(status="result" if success else "partial", retained=retained,
                   last=report.get("last"), error=report.get("error"), seconds=elapsed())
    files["summary.json"] = json.dumps(summary,separators=(",",":")).encode()
    print("terminal",json.dumps(summary,separators=(",",":")),flush=True)
    return {"status":summary["status"],"seconds":elapsed(),"path":"direct",
            "files":files,"manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    import shutil
    assert shutil.disk_usage(".").free > 5*2**30
    call = supervise.spawn()
    print("Function call ID:",call.object_id,flush=True)
