import json, os
import modal
app = modal.App("wait-vrpoker-fourteen23")
@app.local_entrypoint()
def main(call_id: str, timeout: int = 540):
    try:
        r = modal.FunctionCall.from_id(call_id).get(timeout=timeout)
    except TimeoutError:
        print("Still running", flush=True); return
    if not isinstance(r, dict):
        open("/home/user/workspace/brand/gpu/fourteen23.raw.txt", "w").write(str(r)); print("not a dict; written raw", flush=True); return
    os.makedirs("/dev/shm/b5050k", exist_ok=True)
    for k, v in (r.get("pics") or {}).items(): open("/dev/shm/b5050k/" + k, "wb").write(v)
    json.dump(r.get("summary"), open("/home/user/workspace/brand/gpu/fourteen23.json", "w"), indent=1)
    print("RETURNED", len(r.get("pics") or {}), "files", sum(len(v) for v in (r.get("pics") or {}).values()), "bytes", flush=True)
