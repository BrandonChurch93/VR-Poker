cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; W=$PWD/out/work/vince_tripo/scratch_wl; D=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
for L in B A; do LIP_CREST_WORK=$W/lit_$L bash $T/lip_crest_lit.sh /tmp/vh/join $D /tmp/vh/wl/$L /tmp/vh/wl/$L.lit.json > /tmp/vh/wl/$L.lit.log 2>&1; done
rm -rf $T/__pycache__; echo done > /tmp/vh/b3009/done_r13
