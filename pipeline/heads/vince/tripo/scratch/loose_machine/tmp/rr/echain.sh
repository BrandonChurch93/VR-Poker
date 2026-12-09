bash /tmp/vh/rr/etrial.sh f105 '{"ofTheStep": 1.05}' draw
bash /tmp/vh/rr/etrial.sh e9 '{"ofTheStep": 0.9, "theLipsOwnJawUnderM": -0.03}' draw
date -u +%H:%M:%S > /tmp/vh/rr/echain.drawn
bash /tmp/vh/rr/gate2.sh f105 /dev/shm/vh/pairs/f105 > /tmp/vh/rr/gate2.f105.out 2>&1
touch /tmp/vh/rr/echain.done
