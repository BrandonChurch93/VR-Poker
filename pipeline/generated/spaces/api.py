import sys, io, contextlib
from gradio_client import Client
for sp in sys.argv[1:]:
    print('=====', sp, flush=True)
    try:
        c = Client(sp, verbose=False)
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            c.view_api()
        print(buf.getvalue()[:6000])
    except Exception as e:
        print('ERR', type(e).__name__, str(e)[:300])
