import sys
D=sys.argv[1]; p=D+'/fit_head.py'; s=open(p).read()
a='        Y = Q_\n'; assert s.count(a)==1
s=s.replace(a,'''        # the room in the pictures is still chosen on the net as it lay before this step (unwrap_and_draw's test of the
        # skin of the eye openings that shows), so the points' count and order stay those lip_sides.json was written
        # for. MEASURED on the first build with this step: one triangle more kept room, 28,279 points for 28,273.
        mvd_c = mv_ > 0; CREASE_WAS[name] = (Q_[mvd_c].copy(), Y[mvd_c].copy())
        Y = Q_
''')
a='def lay(Hd, name):\n'; assert s.count(a)==1
s=s.replace(a,'CREASE_WAS = {}                                                         # a tier\'s points the crease step moved: where they lie, where they lay\n\n\n'+a)
a='''        box = np.zeros(len(Y), dtype=bool)
        for c in balls_new:
            box |= np.linalg.norm(Y - c, axis=1) < R_new * SE["withinRadii"]
'''
assert s.count(a)==1
s=s.replace(a,'''        Y_now = Y
        if name in CREASE_WAS and len(CREASE_WAS[name][0]):
            dq_, jq_ = cKDTree(CREASE_WAS[name][0]).query(Y); mq_ = dq_ < 1e-9; Y = Y.copy(); Y[mq_] = CREASE_WAS[name][1][jq_[mq_]]
        box = np.zeros(len(Y), dtype=bool)
        for c in balls_new:
            box |= np.linalg.norm(Y - c, axis=1) < R_new * SE["withinRadii"]
''')
a='        allhid &= ~seen_t\n'; assert s.count(a)==1
s=s.replace(a,a+'        Y = Y_now\n')
open(p,'w').write(s)
