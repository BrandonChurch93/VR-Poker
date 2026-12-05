# Wait for, or look in on, the lead's job-heads-triposg call; writes returned files to --out and prints the short summary only.
# pplx gpu run -- modal run /tmp/gen_heads/wait_heads_triposg.py --call-id <fc-...> [--timeout 0]
import json
import os

import modal

app = modal.App("wait-heads-triposg")


@app.local_entrypoint()
def main(call_id: str, timeout: int = 600, out: str = "/tmp/gen_heads/out"):
    try:
        res = modal.FunctionCall.from_id(call_id).get(timeout=timeout)
    except TimeoutError:
        print("Still running", flush=True)
        return
    os.makedirs(out, exist_ok=True)
    for name, data in (res.get("files") or {}).items():
        with open(os.path.join(out, name), "wb") as f:
            f.write(data)
    print(json.dumps(res.get("summary"), indent=1)[:6000], flush=True)
    print("files written:", sorted((res.get("files") or {}).keys()), flush=True)
