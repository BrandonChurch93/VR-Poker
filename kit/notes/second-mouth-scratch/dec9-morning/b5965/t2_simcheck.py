import sys, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
for tick in (71, 100):
    J = json.load(open('/tmp/t2d/far/pose.film.on.%d.json' % tick))
    n, txt = S.say(S.read(J, J['meshes'], 'filmcheck.%d' % tick)); print('film 1b847a62, tick %d, the page\'s own pose, every px middle of the window: near %d px; %s' % (tick, n, S.re.sub(r', x.*?behind', '', txt) if hasattr(S, 're') else txt[:600]))
    px = set(map(tuple, J['px'])); print('   the px the stills name in the window: %d' % sum(1 for (x, y) in px if S.WIN[0] <= x <= S.WIN[2] and S.WIN[1] <= y <= S.WIN[3]))
