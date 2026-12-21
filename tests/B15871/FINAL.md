# B15871 · final start 3 of 3

Pass, exit 0. This extends RESULT.md (starts 1–2); unlike the first correction the final product also changes scoped table returns. Product-only tip 7bd6023ac8f26f484fa3a5e31a0a42fb531449a8, observer 9f159d7b607a05be18c6f77b786dd067570523d3 (+100 lines, none removed), clean tested evidence merge 82e426d2737a86e3960a911939b2f5594c65eeab. One invocation, two live-mode Node prefixes of night.later seed 1987, no retry, install, build, render, headset hardware or audio playback. Estimated 25 s; cap 50 s.

The first night records an actual XR-controller emulation release, loss, open-near wait, withdrawal and one exchange after 72 ticks. The second replays the same input prefix through poker, breaks the session and switches to mouseHands. The five IDs and slots were retained, the offered card started its ordinary face-down row path and no draw or knock was proposed during 152 idle ticks. Only explicit pokerKeys 2 then D traded slot 1. The 80-tick observation including that command saw one acceptance and no duplicate.

The other continuations are hands/table/reader probes, not poker outcomes. The stand-pat case supplies an accepted count-zero event at the table boundary; reclaim uses the table grip directly. Fresh single and desktop controls reset the reader on existing geometry. They do not demonstrate a full one-controller draw without a fan. Multi-card, hand-switch and peer-lays-down-during-loss cases were not exercised. No new timeout or game rule.

## Sanitized run log

Working directory, test labels and display decoration omitted. The invocation was timed by the shell.

    Free bytes: 13272633344
    Mon Dec 21 07:36:36 UTC 2026
    time timeout -k 1 49 ../../../node_modules/.bin/vitest run tests/B15871/empty-choice.test.ts --maxWorkers=1 --retry=0 --testTimeout=45000 --no-color
    RUN v4.1.12
    THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
    LIVE {"release":{"id":"card.10","t":2220,"tracked":true,"pinch":0,"curl":[0.34107692307692306,0.31846153846153846,0.389,0.389,0.389],"prior":"card.10","at":2220,"past":true},"settled":[2238,0.5380603197168607,2309],"near":[2284,0.11597416947071616,2356],"nearLost":[2432,0.11597416947071616,2504],"openNear":[2512,0.11597416947071616,2584],"away":{"away":2513,"since":2522,"moves":[2594],"swaps":[2594],"slides":[2594]}}
    held-loss {"stages":[{"name":"lost","start":2170,"ticks":152,"tracked":[true,false],"holds":["fan.You",null],"past":false,"rest":true,"inFan":true,"gap":0.09026303191721503}],"issued":[]}
    both-loss {"stages":[{"name":"lost","start":2239,"ticks":152,"tracked":[false,false],"holds":[null,null],"past":false,"rest":true,"inFan":true,"gap":null}],"issued":[]}
    far-loss {"stages":[{"name":"lost","start":2239,"ticks":152,"tracked":[true,false],"holds":["fan.You",null],"past":true,"rest":true,"inFan":false,"gap":0.3538577056871706},{"name":"closed","start":2391,"ticks":88,"tracked":[true,true],"holds":["fan.You",null],"past":true,"rest":true,"inFan":false,"gap":0.5380603197168607},{"name":"open","start":2479,"ticks":96,"tracked":[true,true],"holds":["fan.You",null],"past":true,"rest":true,"inFan":false,"gap":0.5380603197168607}],"issued":[["open",72,[1]]]}
    brief-loss {"stages":[{"name":"lost","start":2239,"ticks":12,"tracked":[true,false],"holds":["fan.You",null],"past":true,"rest":true,"inFan":false,"gap":0.3538577056871706},{"name":"closed","start":2251,"ticks":88,"tracked":[true,true],"holds":["fan.You",null],"past":true,"rest":true,"inFan":false,"gap":0.5380603197168607},{"name":"open","start":2339,"ticks":96,"tracked":[true,true],"holds":["fan.You",null],"past":true,"rest":true,"inFan":false,"gap":0.5380603197168607}],"issued":[["open",72,[1]]]}
    single [72]
    desktop [72]
    desktop-live {"break":2239,"sent":2391,"accepted":[2391],"decision":16,"next":17}
    fan {"holds":[null,null],"past":0}
    fan-held {"holds":[null,"card.10"],"past":0}
    stood {"holds":["fan.You",null],"past":0}
    reclaimed card.10
    tests/B15871/empty-choice.test.ts (1 test) 12938ms
    Test Files  1 passed (1)
    Tests  1 passed (1)
    Start at  07:36:36
    Duration  16.97s (transform 3.13s, setup 0ms, import 3.87s, tests 12.94s, environment 0ms)
    real 0m17.430s
    user 0m26.210s
    sys 0m1.226s
