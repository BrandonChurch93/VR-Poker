# Which way each quad of the sleeve's cloth is cut in a hand file: along its first and third named points (the ring's
# point at strip s to the next ring's point at strip s + 1: u and v rise together) or along the other two.
import sys, numpy as np
ROOT = '/home/user/workspace/VR-Poker'
sys.path.insert(0, ROOT + '/pipeline/look/bench/hands_tools'); sys.path.insert(0, ROOT + '/pipeline/blender/hands')
import rib_turn
for d in sys.argv[1:]:
    for f in ['left-hand.rough.glb', 'right-hand.rough.glb', 'left-hand.film.glb', 'right-hand.film.glb']:
        p, uv, tris = rib_turn.cloth(d + '/' + f)
        with_, against, none = 0, 0, 0
        for t in tris:
            got = None
            for i in range(3):
                a, b = uv[t[i]], uv[t[(i + 1) % 3]]; du, dv = b[0] - a[0], b[1] - a[1]
                if abs(du) > 1e-6 and abs(dv) > 1e-6: got = du * dv
            if got is None: none += 1
            elif got > 0: with_ += 1
            else: against += 1
        print(d.split('/')[-1], f, 'triangles', len(tris), '| cut along first and third points (u and v rise together):', with_, '| the other cut:', against, '| no slanting edge:', none)
