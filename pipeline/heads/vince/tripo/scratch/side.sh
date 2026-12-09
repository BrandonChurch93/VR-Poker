# side.sh [samples]: finish, render A and B from the working tree, print the front six and the side numbers, make the side crop
cd /home/user/workspace/VR-Poker
python3 pipeline/heads/vince/finish_head.py out/work/vince_head > /tmp/vh/finish.log 2>&1 || { tail -5 /tmp/vh/finish.log; exit 1; }
bash /tmp/vh/tr.sh "A B" ${1:-12} > /dev/null 2>&1
bash /tmp/vh/em.sh /tmp/vh/tr/A_pair.png | tail -12
python3 pipeline/heads/vince/under_iris_measure.py /tmp/vh/tr/A_pair.png | python3 -c "import json,sys; d=json.load(sys.stdin); print(json.dumps(d)[:600])"
python3 pipeline/heads/vince/profile_measure.py /tmp/vh/tr/B_pair.png 1200 0 2400 896 --mask /tmp/vh/pmR.png | python3 -c "import json,sys; d=json.load(sys.stdin); print('SIDE', d['px'], 'root', d['rootColumn'], d['rootRow'], 'P2: long 57 high 29 band 15 front 54')"
python3 /tmp/vh/sidecrop.py /tmp/vh/tr/B_pair.png /tmp/vh/sideeye.png
