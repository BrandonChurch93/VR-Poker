# VR Poker · B14755 · Sal's reach in captured playback

MEASURED Dec 20, 2026, 1:49 PM MT. Clean baseline b97633f7cc0f7a36bbd3d3faf1212b8134a8ce0a and clean correction 571d05153f77b620e62a2ac9411d858c0121e73d. The list read: 772 items; 635 of 657 lines timed from the list, 597 word rows kept. Both real purchases used piece index 0 and bought.1. The comparison is of actual mixer voice starts, not a rendered mix or a listening claim.

| Preset | Start of take in night | Original event in night | Mixer start before → after, relative to take | First matching serve, relative to take |
| --- | ---: | ---: | ---: | ---: |
| hand.draw | 5849 | 6155 | [306] → [390] | 391 |
| night.later | 0 | 764 | [764] → [764] | 768 |

MEASURED: Sal dealt three to Donnie at relative state 311. In the interrupted case his first matching serve was state 6240 of the night, so the live rule returned row 6239, visible in the next state. At 60 ticks/s this corrects an 84-tick (1.4 s) displacement. The original selected WAV, Opus and MP3 all passed -40 dB at 0.112979 s: the quiet lead did not cover the displacement. UNKNOWN: listening quality. No mix, generation, purchase, render or deployment.

STATED: tools/mix.mjs calls soundLogOf before renderMix; tools/lib/mixer.mjs uses voicesOf, stable by tick then original index, and starts at startTick times samples per tick. A from-tick cut is made after scheduling the whole take. The new reader asks liveReach about private views of worldAt, never changing the stored event, its count or a slice. Rows whose original state predates the recorded window are left alone. A held row cancelled before the arm or still awaiting service at the end of the take has no voice in that window.

## Reproduce from each clean checkout

Run from its root with dependencies installed. The probe reports preset, start, take and playback SHA-256, absolute event, piece index, mixer starts, relative and absolute serve, serve arguments, intervening deal and arguments.

```sh
git rev-parse HEAD
git status --porcelain
df -h .
node --import tsx --input-type=module -e '
import {makeWorldTake,worldTakeText} from "./src/capture/worldtake.ts";
import {readTheList} from "./src/sound/testing/listread.ts";
import {createHash} from "node:crypto";
import {soundLogOf} from "./tools/mix.mjs";
import {voicesOf} from "./tools/lib/mixer.mjs";
console.log((await readTheList()).said);
const sha=s=>createHash("sha256").update(s).digest("hex");
for(const preset of ["hand.draw","night.later"]){
  const t=makeWorldTake({preset,seed:1,autoplay:true,ticks:800,script:[{tick:1,presses:["shop.buy:beer"]}]});
  const log=soundLogOf(t),row=t.sound.find(r=>r.id==="shop.under");
  const arm=t.slices.men.find(([,m])=>m.Sal.action==="serve");
  const deal=t.slices.men.find(([k,m])=>k>row.tick-t.startTick&&k<arm[0]&&m.Sal.action==="deal the draw");
  console.log(preset,t.startTick,sha(worldTakeText(t)),sha(JSON.stringify(log)),row.tick,row.take,
    voicesOf(log,t.ticks).voices.filter(v=>v.row.id===row.id).map(v=>v.startTick),arm[0],
    arm[1].Sal.actionSince,arm[1].Sal.args,deal?.[0],deal?.[1].Sal.args);
}'
for f in audio/sfx/cuts/shop.under.piece1.wav public/audio/opus/sfx/shop.under.1.ogg public/audio/mp3/sfx/shop.under.1.mp3; do
  ffmpeg -hide_banner -i "$f" -af silencedetect=n=-40dB:d=0.01 -f null - 2>&1 | rg silence_end | head -1
done
```

MEASURED SHA-256:

```text
hand.draw take, both       c6abd96b4dba67ed6157d64dfa95bcc3dce4612590c040114ec6d5afd1ccf9a8
hand.draw playback before  d26504b9ec140236c2e7effefd6a666aa0c4d406a8b58960b1287f3f7d3cd807
hand.draw playback after   7689ef73bbcacd8d9b8a74018abf361ba1bea97103e8f36697e6ddbae2c79b58
night.later take, both     3d8141b7e429e52cf43d43eeb2dafbc3060bd767ab5513122560fb733addb4f6
night.later playback, both 07531776d96fa2651970c0d3d14bce0ea647f9db3225e429a606594176ce73c2
```

## Verification

MEASURED: 69 tests passed in seven files (14 new); three existing engine take checks and one existing mixer reader check passed separately. Repeated the two real scenarios and reader against the clean product commit: 3/3. TypeScript and both indexes matched (89 game rows, 49 shop/music rows, including the pre-existing one without a file). No timing pins changed.

```sh
npm test -- tests/capture-reach tests/shop-under-live tests/shop.take.test.ts tests/capture.fencedsound.test.ts tests/livesound.played.test.ts tests/livesound.playedshop.test.ts --maxWorkers=2
npm test -- tests/engine.test.ts -t 'a take made twice|a frame read alone|writes down every sound event'
npm test -- tests/tools.media.test.ts -t 'reads a take of the game'
npm test -- tests/tools.media.test.ts tests/capture-reach -t 'reads a take of the game|only a real interruption' --maxWorkers=1
npm run typecheck
npm run sound:played -- --check
npm run sound:played -- --shop-music --check
```
