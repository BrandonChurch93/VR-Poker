# lm.sh <pair.png> <out prefix>: the folds round the eyes, short
cd /home/user/workspace/VR-Poker
python3 pipeline/heads/vince/lid_measure.py $1 $2_overlay.png > $2.json && python3 -c "
import json
d=json.load(open('$2.json'))
for e in ('R','L'):
    print(e,'deg  sheet at/outside/inside   this at/outside/inside   this-sheet')
    for r in d[e]: s=r['sheet']; t=r['this']; print('  %3d  %s %.2f %.2f %s   %s %.2f %.2f %s   %+.1f'%(r['deg'],s['atMm'],s['overSkinOutside'],s['overSkinInside'],[int(v) for v in s['srgb']],t['atMm'],t['overSkinOutside'],t['overSkinInside'],[int(v) for v in t['srgb']],r['thisLessSheetMm']))
"
