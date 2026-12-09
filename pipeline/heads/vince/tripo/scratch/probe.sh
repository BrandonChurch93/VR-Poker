# probe.sh [extra python appended] : finish_head.py up to the lids' clearing at rest, then the opening's box
cd /home/user/workspace/VR-Poker
python3 - "$1" <<'P'
import sys
s=open('pipeline/heads/vince/finish_head.py').read()
s=s[:s.index('#PROBE_STOP')]+'\nprint(REC["restMix"]["blinkAtRest"], REC["restMix"]["aimOpenHeightM"])\nprint(REC["eyes"]["corners"])\nnp.savez("/tmp/vh/probe.npz", V=V, sk_i=sk_i, stris=stris, cL=eyes["L"]["c"], cR=eyes["R"]["c"])\n'+(open(sys.argv[1]).read() if sys.argv[1] else '')
open('pipeline/heads/vince/_probe_tmp.py','w').write(s)
P
python3 pipeline/heads/vince/_probe_tmp.py out/work/vince_head | tail -${2:-4}; rm -f pipeline/heads/vince/_probe_tmp.py
