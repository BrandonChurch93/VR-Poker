"""Read only the completed B15505 call. Never launch another visitor."""
import modal

app = modal.App("wait-vr-poker-b15505")


@app.local_entrypoint()
def main(call_id: str, timeout: int = 0):
    assert call_id == "fc-01MABE33HYRXTK2NMA6M2MVEYD" and timeout == 0
    print(modal.FunctionCall.from_id(call_id).get(timeout=timeout), flush=True)
