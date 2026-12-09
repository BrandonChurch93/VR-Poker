import sys, os, subprocess, tempfile, numpy as np
sys.argv_ = sys.argv
exec(open('/tmp/mi/strip2.py').read().split("p, tier = ")[0].split('import sys, os, subprocess, tempfile, numpy as np')[1])
p, tier = sys.argv[1], sys.argv[2]
for turn in sys.argv[3:]:
    with tempfile.NamedTemporaryFile(suffix='.txt') as f:
        subprocess.run([sys.executable, os.path.join(here, 'lowstrip.py'), p, ','.join(f'{k}={v}' for k, v in K4.items()), '--step', '0.25', '--to', '0.25', '--elev', '0.44', '--lines', f.name, '--turn', turn], check=True, capture_output=True)
        x, rim, crest, tipU, topL = np.genfromtxt(f.name, skip_header=1).T
    if turn == sys.argv[3]:
        print('x      ', ' '.join(f'{v:+5.0f}' for v in range(-34, 40, 4)))
        for nm, a in (('rim', rim), ('tipU', tipU), ('crest', crest)): print(f'{nm:7s}', ' '.join(f'{a[np.argmin(np.abs(x - v))] * 1:5.1f}' if abs(a[np.argmin(np.abs(x - v))]) < 1e3 else '    .' for v in range(-34, 40, 4)))
    win = np.where(~np.isnan(tipU) & (tipU < rim), np.maximum(tipU, crest), rim); h = np.minimum(topL, win) - crest
    print(f'top {turn:14s}'[:7], ' '.join(f'{topL[np.argmin(np.abs(x - v))]:5.1f}' if abs(topL[np.argmin(np.abs(x - v))]) < 1e3 else '    .' for v in range(-34, 40, 4)), turn)
    print('  seen ', ' '.join(f'{max(h[np.argmin(np.abs(x - v))], 0):5.1f}' if abs(h[np.argmin(np.abs(x - v))]) < 1e3 else '    .' for v in range(-34, 40, 4)))
