#!/usr/bin/env python3
"""shapes_that_stand_in_the_listed_frames_over_a_mean_off_by_record.py (second builder; Dec 11, after B6776):
a READER OF A RECORD. It opens no head file and no line file; NO head file is made; the only file written is its own record.

    python3 -B shapes_that_stand_in_the_listed_frames_over_a_mean_off_by_record.py --record R.json [--over 10] \\
        --pair-one mouthFrownLeft,mouthFrownRight --pair-two noseSneerLeft,noseSneerRight --files A,B,C --out O.json

R.json is a record of my frames_with_the_greatest_mean_off_by_sum_for_two_sets_of_rows_over_every_frame.py; its list of frames
(line file, frame, the three means kept to two places, the frame's bytes) is all this reads. Of the listed frames whose mean off
under the SECOND set of rows is over --over it counts: how many lie in the line files named by --files and how many elsewhere (and
in how many other line files); how many hold a shape of --pair-one and a shape of --pair-two above 0, one and not the other, or
neither; and, of the frames that hold NEITHER, in how many each shape of the frame stands above 0 and its mean byte there, and how
many hold a viseme and how many a mouthSmile shape. It says whether the list reaches below --over (if not, frames are missing).
It supposes no cause, judges nothing and calls nothing MET."""
import argparse, collections, hashlib, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--over', type=float, default=10.0); ap.add_argument('--pair-one', required=True)
ap.add_argument('--pair-two', required=True); ap.add_argument('--files', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
r = json.load(open(a.record)); t = r['theFramesWithTheGreatestMeanOffUnderTheSecond']; o = [x for x in t if x['meanOffSecond'] > a.over]
P1 = a.pair_one.split(','); P2 = a.pair_two.split(','); F = set(a.files.split(',')); on = lambda x, P: any(x['bytes'].get(s, 0) > 0 for s in P)
nei = [x for x in o if not on(x, P1) and not on(x, P2)]; cnt = collections.Counter(); tot = collections.Counter()
for x in nei:
    for s, b in x['bytes'].items():
        if b > 0: cnt[s] += 1; tot[s] += b
other = collections.Counter(x['lineFile'] for x in o if x['lineFile'] not in F)
out = dict(tool=os.path.basename(__file__), firstLine='A READ OF A RECORD; no head file opened or made; it calls nothing MET', record=os.path.basename(a.record),
           recordSha256=hashlib.sha256(open(a.record, 'rb').read()).hexdigest(), headSha256OfTheRecord=r['headSha256'], over=a.over, framesListed=len(t),
           theListReachesBelowOver=bool(t and min(x['meanOffSecond'] for x in t) <= a.over), theRecordsOwnCountOver10=r['framesWhoseMeanOffIsOver10']['second'],
           listedFramesOver=len(o), inTheNamedLineFiles=sum(1 for x in o if x['lineFile'] in F), elsewhere=sum(other.values()), otherLineFiles=len(other),
           theOtherLineFilesWithTheMost=other.most_common(10), pairOne=P1, pairTwo=P2,
           holdBothPairs=sum(1 for x in o if on(x, P1) and on(x, P2)), holdPairOneAlone=sum(1 for x in o if on(x, P1) and not on(x, P2)),
           holdPairTwoAlone=sum(1 for x in o if not on(x, P1) and on(x, P2)), holdNeither=len(nei),
           ofTheFramesThatHoldNeither=dict(withAViseme=sum(1 for x in nei if any(s.startswith('viseme_') and b > 0 for s, b in x['bytes'].items())),
                                           withAMouthSmileShape=sum(1 for x in nei if any(s.startswith('mouthSmile') and b > 0 for s, b in x['bytes'].items())),
                                           meanOffSecondOverMeanOffNoRows=sum(1 for x in nei if x['meanOffSecond'] > x['meanOffNoRows']),
                                           lineFiles=len(set(x['lineFile'] for x in nei)),
                                           shapesByFramesTheyStandIn=[dict(shape=s, frames=c, meanByteThere=round(tot[s] / c, 1)) for s, c in cnt.most_common()]))
json.dump(out, open(a.out, 'w'), indent=1)
print({k: out[k] for k in ('framesListed', 'theListReachesBelowOver', 'theRecordsOwnCountOver10', 'listedFramesOver', 'inTheNamedLineFiles', 'elsewhere', 'otherLineFiles', 'holdBothPairs', 'holdPairOneAlone', 'holdPairTwoAlone', 'holdNeither')})
n = out['ofTheFramesThatHoldNeither']; print({k: n[k] for k in n if k != 'shapesByFramesTheyStandIn'}); print(n['shapesByFramesTheyStandIn'][:12])
