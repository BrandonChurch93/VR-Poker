import json, sys
D=sys.argv[1]
p=D+'/fit_head.py'; s=open(p).read()
a='''                for t3_ in tw_[b_]:
                    Fw_[t3_] = Fw_[t3_].mean(0)
'''
assert s.count(a)==1
s=s.replace(a,'''                for t3_ in tw_[b_]:
                    m3_ = Fw_[t3_]
                    if lead_[t3_].any():
                        u3_ = m3_.mean(0); u3_ = u3_ / max(float(np.linalg.norm(u3_)), 1e-12); Fw_[t3_] = m3_ + LU["followShare"] * (m3_[int(np.argmax(m3_ @ u3_))] - m3_)
                    else:
                        Fw_[t3_] = m3_.mean(0)
''')
a='''        # three points take the mean of their three moves, so it goes as one piece; the copies of a place go as one;
        # only skin moves, nothing moves at rest, no other shape changes.
'''
assert s.count(a)==1
s=s.replace(a,'''        # three points take the mean of their three moves, so it goes as one piece; the copies of a place go as one;
        # only skin moves, nothing moves at rest, no other shape changes.
        # The upper lid's end is not brought back by it (lead's B2172 (4): lid_nose_end.py's row). MEASURED on film with
        # the mean alone and lookSideNoLift off: the near upper lid's reach at the nose end at his cards 1.60 and
        # 0.93 mm against 1.82 and 1.24 on 559f87b5's pair, whose own eyeLookInRight turns 15 triangles over; one of
        # them (points 639, 652, 646, sides 2.1 to 3.9 mm) lies in the lid's body at its nose end with its points
        # carried 1.72 to 3.78 mm along the lens's right, and the mean brought the leading point and its neighbours
        # back. So a turned triangle with a point of the upper lid's body (the blink of that side carries it down by
        # lookSideUnturn.lidBodyBlinkDownM or more) is unturned from behind: its points go followShare of the way
        # toward the move of its leading point (the one furthest along the three's mean move), round by round; the
        # leading point stays. A turned triangle with no such point takes the mean as before.
''')
a='''            full = np.zeros((len(P), 3)); full[ix] = nd; was_ = full.copy(); sk_ = part == 0; tw_ = winv[tk_]
'''
assert s.count(a)==1
s=s.replace(a,a+'''            lead_ = np.zeros(nW, dtype=bool); lead_[winv[sk_ & (blink_nd[sd_][:, 1] <= -LU["lidBodyBlinkDownM"])]] = True
''')
open(p,'w').write(s)
q=D+'/tripo.json'; t=open(q).read()
a='"lookSideNoLift": 1, "lookSideUnturn": {"overDeg": 80, "weights": [0.5, 1.0], "withinM": 0.042, "rounds": 60, "note": "'
assert t.count(a)==1
t=t.replace(a,'"lookSideNoLift": 0, "lookSideUnturn": {"overDeg": 80, "weights": [0.5, 1.0], "withinM": 0.042, "rounds": 60, "followShare": 0.25, "lidBodyBlinkDownM": 0.005, "followNote": "lead\'s B2172 (4): a turned triangle with a point of the upper lid\'s body (the blink of its side carries it down by lidBodyBlinkDownM or more) has its points go followShare of the way toward the move of its leading point each round, so the lid\'s end is not brought back; lid_nose_end.py is the row", "note": "')
a='"lookSideNoLiftNote": "'
assert t.count(a)==1
t=t.replace(a,a+'OFF since the lead\'s B2172: with it on both blind readers saw the upper lid stop short at the nose end (lid_nose_end.py: film 0.32 and -0.36 mm against 1.82 and 1.24). What it does when 1: ')
json.loads(t); open(q,'w').write(t)
