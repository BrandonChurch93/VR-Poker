"""One detached call. Stage outside the repository; no source-tree mounts."""
import modal

app = modal.App("job-b16932-877", include_source=False)
results = modal.Volume.from_name("b16932-private-name-redacted", create_if_missing=True)
image = (
    modal.Image.from_registry("node:20.20.2-bookworm-slim", add_python="3.11")
    .env({"NVIDIA_DRIVER_CAPABILITIES": "graphics,utility,compute",
          "PLAYWRIGHT_BROWSERS_PATH": "/opt/browsers"})
    .apt_install("libegl1", "libgl1", "libglvnd0", "libvulkan1", "ca-certificates")
    .run_commands(
        "npm install --prefix /opt --no-audit --no-fund --ignore-scripts playwright-core@1.65.2",
        "node /opt/node_modules/playwright-core/cli.js install --with-deps --no-shell chromium",
    )
    .add_local_dir("/tmp/B16932/final", remote_path="/opt/probe")
)


@app.function(image=image, gpu="T4", cpu=4, memory=8192, timeout=420,
              retries=0, max_containers=1, volumes={"/out": results}, serialized=True)
def check():
    import hashlib
    import json
    import os
    from pathlib import Path
    import signal
    import subprocess
    import time

    started = time.time()
    base, out = Path("/tmp/proof"), Path("/out")
    log = Path("/tmp/driver.log")
    summary = {"startedUTC": started, "rc": None, "files": {}, "excluded": []}
    try:
        if any(out.iterdir()):
            raise RuntimeError("volume not empty")
        with log.open("wb") as stream:
            child = subprocess.Popen(
                ["node", "/opt/probe/run.mjs", "/opt/probe/site", str(base)],
                stdout=stream, stderr=subprocess.STDOUT, start_new_session=True)
            try:
                summary["rc"] = child.wait(timeout=395)
            except subprocess.TimeoutExpired:
                os.killpg(child.pid, signal.SIGKILL)
                child.wait(timeout=5)
                raise
    except Exception as exc:
        summary["error"] = repr(exc)[:500]
    for f in [log, *sorted(base.glob("*"))]:
        if not f.is_file() or f.is_symlink() or f.suffix not in {".png", ".json", ".log"}:
            continue
        if f.stat().st_size > 2**21:
            summary["excluded"].append(f.name)
            continue
        data = f.read_bytes()
        (out / f.name).write_bytes(data)
        summary["files"][f.name] = [len(data), hashlib.sha256(data).hexdigest()]
        if f.name in {"first.json", "pace.json", "grips.json"}:
            print(f.name, data.decode()[:1200], flush=True)
    summary["seconds"] = time.time() - started
    report = json.dumps(summary)
    (out / "summary.json").write_text(report)
    results.commit()
    if log.exists():
        print(log.read_text(errors="replace")[-3500:], flush=True)
    print("COMMITTED", report, flush=True)
    return report


@app.local_entrypoint()
def main():
    call = check.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
