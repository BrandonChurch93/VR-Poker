# bm.sh <dir with A_pair.png, B_pair.png> : the brows' stations, short
cd /home/user/workspace/VR-Poker
python3 pipeline/heads/vince/brow_measure.py front $1/A_pair.png > $1/bm_front.json && python3 pipeline/heads/vince/brow_measure.py side $1/B_pair.png > $1/bm_side.json; python3 -c "
import json,sys
for v in ('front','side'):
    d=json.load(open('$1/bm_%s.json'%v))
    for k,x in d.items(): print(v,k,'ends',x['sheet']['endsAtMm'],x['this']['endsAtMm'],'long',x['sheet']['longMm'],x['this']['longMm'],'peak',x['sheet']['peakAtMm'],x['sheet']['peakHighMm'],x['this']['peakAtMm'],x['this']['peakHighMm'],'\n   upper',x['upperEdge_thisLessSheet_mm'],'lower',x['lowerEdge_thisLessSheet_mm'],'thick',x['sheet']['thickMeanMm'],x['this']['thickMeanMm'],x['sheet']['meanSrgb'],x['this']['meanSrgb'])
"
