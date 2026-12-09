cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
bash pipeline/heads/vince/tripo/laugh_noshadow.sh /tmp/vh/join /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /tmp/vh/fl/sh/s /dev/shm/vh/work/8b3461e8/s_noshadow /tmp/vh/rr/out/laugh_noshadow.8b3461e8.s.record.json
LIP_CREST_WORK=/dev/shm/vh/work/8b3461e8/lit_s bash pipeline/heads/vince/tripo/lip_crest_lit.sh /tmp/vh/join /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /tmp/vh/fl/sh/s /tmp/vh/rr/out/lip_crest_lit.8b3461e8.s.record.json | tail -1
bash pipeline/heads/vince/tripo/flat_patch_row.sh /tmp/vh/join /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /tmp/vh/fl/sh/s /dev/shm/vh/work/8b3461e8/lit_s /tmp/vh/F2_laugh.png /tmp/vh/rr/out/flat_patch_row.8b3461e8.s.record.json
echo ==== shadows off
python3 -B pipeline/heads/vince/tripo/flat_patch_row.py /dev/shm/vh/work/8b3461e8/lit_s /dev/shm/vh/work/8b3461e8/s_noshadow/lit /dev/shm/vh/work/8b3461e8/lit_s/tri /tmp/vh/F2_laugh.png /tmp/vh/rr/out/flat_patch_row.8b3461e8.s.shadowsOff.record.json
date -u +%H:%M:%S; touch /tmp/vh/rr/nosh_flag
