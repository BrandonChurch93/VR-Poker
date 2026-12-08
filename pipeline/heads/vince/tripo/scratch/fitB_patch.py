import json, sys
D=sys.argv[1]
p=D+'/fit_head.py'; s=open(p).read()
mark='    if os.environ.get("LAY_DUMP"):\n        np.savez(os.environ["LAY_DUMP"] + "_" + name + ".npz", P=P, X=X, Ypre=Ypre'
assert s.count(mark)==1
new='''    # The skin over the upper lids lies on his surface (lead's B2172 (3): both blind readers named a flat block on top
    # of the near upper lid at his cards, in both pairs). MEASURED on film at rest in 559f87b5's pair and in 0657378d's:
    # under the brow's fold his surface has a hollow, the press goes along each point's own bent facing and its steps
    # are evened over the net, and the points of the eye openings are carried by their neighbours' steps; so the net
    # bridged the hollow and 52 of the skin's points over his right ball's middle and 35 over his left stood 0.5 to
    # 2.26 mm before his surface (the unturn moved none of them). Here every such point (the skin, showing or of the
    # eye openings, within creaseDown.withinM of a ball's middle and over it by aboveM or more, his nearest place
    # skin and within reachM, standing over overM before his surface along his surface's own facing) goes back
    # along that facing until it stands restM before it: toward his surface only (lead's B1185). A point of a
    # triangle the step would turn over takes half its step, round by round, and none where a turn stays. The
    # points on his painted lid line and the neck's ring are held.
    CD = K.get("creaseDown"); crease = {}
    if CD:
        fac_ = lambda Q_: np.cross(Q_[skin_t[:, 1]] - Q_[skin_t[:, 0]], Q_[skin_t[:, 2]] - Q_[skin_t[:, 0]])
        f_was = fac_(Y); t_was = turned_(Y); step_ = np.zeros_like(Y); held_p = held_w[winv]; chosen = np.zeros(len(Y), dtype=bool)
        for nm__, c in zip(("left", "right"), balls_new):
            reg = np.where((np.linalg.norm(Y - c, axis=1) < CD["withinM"]) & (part == 0) & ((st == 0) | (st == 1)) & (Y[:, 1] - c[1] > CD["aboveM"]) & ~held_p)[0]
            d, nb = tree_A.query(Y[reg]); sd = ((Y[reg] - A_P[nb]) * A_N[nb]).sum(1)
            sel = (sd > CD["overM"]) & (A_K[nb] == 1) & (d < CD["reachM"])
            step_[reg[sel]] = -A_N[nb[sel]] * (sd[sel] - CD["restM"])[:, None]; chosen[reg[sel]] = True
            crease[nm__] = {"skinPointsRead": int(len(reg)), "standingOverTheBarBefore": int(sel.sum()), "mostBeforeHisSurfaceMmBefore": round(float(sd[sel].max() * 1e3), 2) if sel.any() else 0.0}
        share_w = np.ones(nW)
        for rnd in range(CD["rounds"] + 1):
            Q_ = Y + step_ * share_w[winv][:, None]
            bad_a = turned_(Q_) & ~t_was; bad_b = (fac_(Q_) * f_was).sum(1) < 0
            if not bad_a.any() and not bad_b.any():
                break
            k_ = np.unique(np.r_[winv[tsh_[bad_a]].ravel(), winv[skin_t[bad_b]].ravel()])
            share_w[k_] = share_w[k_] * 0.5 if rnd < CD["rounds"] - 1 else 0.0
        mv_ = np.linalg.norm(Q_ - Y, axis=1)
        for nm__, c in zip(("left", "right"), balls_new):
            ii_ = np.where(chosen & (np.linalg.norm(Y - c, axis=1) < CD["withinM"]))[0]
            d, nb = tree_A.query(Q_[ii_]); sd = ((Q_[ii_] - A_P[nb]) * A_N[nb]).sum(1)
            crease[nm__].update({"standingOverTheBarAfter": int((sd > CD["overM"]).sum()), "mostBeforeHisSurfaceMmAfter": round(float(sd.max() * 1e3), 2) if len(ii_) else 0.0,
                                 "movedMostMm": round(float(mv_[ii_].max() * 1e3), 2) if len(ii_) else 0.0, "pointsThatTookLessThanTheirStep": int((share_w[winv[ii_]] < 1).sum())})
        crease["rounds"] = int(rnd); crease["showingTrianglesTurnedByTheStep"] = int((turned_(Q_) & ~t_was).sum()); crease["skinTrianglesTurnedByTheStep"] = int(((fac_(Q_) * f_was).sum(1) < 0).sum())
        Y = Q_
'''
s=s.replace(mark,new+mark)
b='    rec["lidLine"] = Hd["lidLine"]\n'; assert s.count(b)==1
s=s.replace(b,b+'    if crease:\n        rec["creaseDown"] = crease\n'); open(p,'w').write(s)
q=D+'/tripo.json'; t=open(q).read()
a='  "unturn": {\n'; assert t.count(a)==1
t=t.replace(a,'''  "creaseDown": {
   "withinM": 0.045,
   "aboveM": 0.008,
   "overM": 0.0005,
   "restM": 0.0002,
   "reachM": 0.004,
   "rounds": 12,
   "note": "lead's B2172 (3): the skin over the upper lids, where it stands over overM before his surface along his surface's own facing, goes back until it stands restM before it; see lay() in fit_head.py. Toward his surface only (lead's B1185); no triangle is turned by it"
  },
'''+a); json.loads(t); open(q,'w').write(t)
