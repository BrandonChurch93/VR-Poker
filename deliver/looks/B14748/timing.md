# B14748 · Live timing measurements

Seed 1987, live engine accumulator and room, FakeAudio. Numbers describe scheduled starts, stops and gain, not listening quality. These are extracted rows from the original measurements.

## Radio

Delta is static source stop minus next song start, in milliseconds. Source times and offsets are in seconds. A positive delta by itself does not establish positive gain. The four beds are room tone, fan motor, neon and street. Event ticks did not move: 0, 4885, 4885, 4984, 5002.

Group4 advances four ticks starting at 4984. Cadence continues four-tick frames. Both4 also delays the next song draw by three ticks. Fractional adds 8 ms to the stop draw and removes it from the 5002 draw. The 72 Hz cadence starts at 4984. The first song file normally arrives at 120. LateFile holds the second until 5014; staleFirst holds the first until 5012.

Gameplay base a951fb86ba51bd598e413539e071c51be9aacb1d:

```text
{"label":"72Hz","delta":8.33333333,"static":[[4885,81.43333333,83.39444444]],"gain":[["cancel",83.09444444,0.03162276],["set",83.09444444,0.03162276],["ramp",83.39444444,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.38611111,0,null]],"beds":[1,1,1,1]}
{"label":"group4","delta":50,"static":[[4885,81.43333333,83.43333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.43333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.38333333,0,null]],"beds":[1,1,1,1]}
{"label":"cadence","delta":33.33333333,"static":[[4885,81.43333333,83.43333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.43333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5003,83.4,0,null]],"beds":[1,1,1,1]}
{"label":"fractional","delta":58,"static":[[4885,81.43333333,83.44133333]],"gain":[["cancel",83.14133333,0.03162276],["set",83.14133333,0.03162276],["ramp",83.44133333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.38333333,0,null]],"beds":[1,1,1,1]}
```

Raw gzip SHA-256: `7d64472d4ab244d26187ab2ab7c3326fc1c8a13342970e648fb3b5f45cc85721`

B14744 0478770680be9e9eeaf1b556298faa28dbbace31. The full compressed output was byte-identical to 6570ac30. The frozen return at the boundary restarts a silent source with a zero-to-zero envelope.

```text
{"label":"72Hz","delta":0,"static":[[4885,81.43333333,83.39444444]],"gain":[["cancel",83.09444444,0.03162276],["set",83.09444444,0.03162276],["ramp",83.39444444,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.39444444,0.00833333,null]],"beds":[1,1,1,1]}
{"label":"frozen","delta":50,"static":[[4885,81.43333333,83.41666667],[5002,83.88333333,83.93333333]],"gain":[["cancel",83.88333333,0.03162276],["set",83.88333333,0],["ramp",83.93333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.88333333,0,null]],"beds":[2,2,2,2]}
{"label":"normal","delta":0,"static":[[4885,81.43333333,83.38333333]],"gain":[["cancel",83.08333333,0.03162276],["set",83.08333333,0.03162276],["ramp",83.38333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.38333333,0,null]],"beds":[1,1,1,1]}
{"label":"group4","delta":0,"static":[[4885,81.43333333,83.38333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.38333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.38333333,0,null]],"beds":[1,1,1,1]}
{"label":"cadence","delta":-16.66666667,"static":[[4885,81.43333333,83.38333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.38333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5003,83.4,0,null]],"beds":[1,1,1,1]}
{"label":"both4","delta":-50,"static":[[4885,81.43333333,83.38333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.38333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5005,83.43333333,0,null]],"beds":[1,1,1,1]}
{"label":"lateFile","delta":-200,"static":[[4885,81.43333333,83.38333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.38333333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5014,83.58333333,0.2,null]],"beds":[1,1,1,1]}
{"label":"staleFirst","delta":0,"static":[[4885,81.43333333,83.38333333]],"gain":[["cancel",83.13333333,0.03162276],["set",83.13333333,0.03162276],["ramp",83.38333333,0]],"music":[[5002,83.38333333,0,null]],"beds":[1,1,1,1]}
{"label":"fractional","delta":0,"static":[[4885,81.43333333,83.39133333]],"gain":[["cancel",83.14133333,0.03162276],["set",83.14133333,0.03162276],["ramp",83.39133333,0]],"music":[[120,2.01666667,89.38333333,81.48333333],[5002,83.39133333,0.008,null]],"beds":[1,1,1,1]}
```

Raw gzip SHA-256: `8b88989d052a372d02872212f58b08655aa4df5d60a4a15deeafb64f56087441`

## Cancellation and clock limits

The next song seeks over the wait and starts a 50 ms rise at the actual end of the static. The expiry check tested the file end from the original draw to within 0.1 ms. A reset disconnects the scheduled source; a stop or stand withdraws it before its first sample.

A synthetic very rapid stand-and-return is a limitation, not a demonstrated player gesture. After only 2 ms of audio-clock advance, the retired static is still connected with 6 ms left on its positive ramp when the replay starts. With a 500 ms break, the earlier ramp has already ended. These results were byte-identical on 6570ac30 and B14744.

```text
{"label":"expiry","extra":0.008,"offset":0.008,"now":83.38333333,"first":83.39133333,"rise":[[83.39133333,0],[83.44133333,0.12589254]],"staticEnd":83.39133333,"expiresFromDraw":153.5}
{"label":"expiry","extra":0.016,"offset":0.016,"now":83.38333333,"first":83.39933333,"rise":[[83.39933333,0],[83.44933333,0.12589254]],"staticEnd":83.39933333,"expiresFromDraw":153.5}
{"label":"reset","extra":0.008,"offset":0.008,"now":83.38333333,"first":83.39133333,"rise":[[83.39133333,0],[83.44133333,0.12589254]],"staticEnd":83.39133333,"disconnected":true}
{"label":"stop","extra":0.008,"offset":0.008,"now":83.38333333,"first":83.39133333,"rise":[[83.39133333,0],[83.44133333,0.12589254]],"staticEnd":83.39133333,"withdrawn":83.38333333}
{"label":"stand","extra":0.008,"offset":0.008,"now":83.38333333,"first":83.39133333,"rise":[[83.39133333,0],[83.44133333,0.12589254]],"staticEnd":83.39133333,"withdrawn":83.38333333,"replay":{"offset":0,"when":83.88333333,"rise":[[83.88333333,0],[83.88333333,0.12589254]],"oldStaticConnected":true,"oldStaticStop":83.43333333,"oldGainZero":83.39133333,"master":[[83.88333333,0],[84.38333333,1]]}}
{"label":"quick","extra":0.008,"offset":0.008,"now":83.38333333,"first":83.39133333,"rise":[[83.39133333,0],[83.44133333,0.12589254]],"staticEnd":83.39133333,"withdrawn":83.38333333,"replay":{"offset":0,"when":83.38533333,"rise":[[83.38533333,0],[83.38533333,0.12589254]],"oldStaticConnected":true,"oldStaticStop":83.43333333,"oldGainZero":83.39133333,"master":[[83.38533333,0.96],[83.88533333,1]]}}
{"label":"quick","extra":0.016,"offset":0.016,"now":83.38333333,"first":83.39933333,"rise":[[83.39933333,0],[83.44933333,0.12589254]],"staticEnd":83.39933333,"withdrawn":83.38333333,"replay":{"offset":0,"when":83.39444444,"rise":[[83.39444444,0],[83.39444444,0.12589254]],"oldStaticConnected":true,"oldStaticStop":83.43333333,"oldGainZero":83.39933333,"master":[[83.39444444,0.77777778],[83.89444444,1]]}}
```

Raw gzip SHA-256: `1691a59701c742bdea642c5d604415ce6b27dcae2a7acaa50e6492b953beed1f`

## Three successive orders

B14744, real live night.later preset, existing shop.serve fixture presses flare, darts and ball at ticks 30, 31 and 32. Three independent players read the same stepped world, without modifying it. The held case releases the file at the second cue. The between case stands up after the first delivery and returns after 0.5 s of audio-clock time. Each starts only the expected orders at offset zero.

```text
{"seed":1987,"mode":"live","tick":2048,"cues":[[569,"Sal","bought.1",570],[1215,"Sal","bought.2",1216],[1819,"Sal","bought.3",1820]],"arms":{"bought.1":572,"bought.2":1220,"bought.3":1824},"bought":3,"cases":[{"label":"steady","starts":[[570,"bought.1",0],[1216,"bought.2",0],[1820,"bought.3",0]]},{"label":"held","broke":1216,"starts":[[1216,"bought.2",0],[1820,"bought.3",0]]},{"label":"between","broke":850,"starts":[[570,"bought.1",0],[1216,"bought.2",0],[1820,"bought.3",0]]}]}
```

Raw gzip SHA-256: `17dbc93a00b3bf49f880b1dd199c6b5e881a7de474ced41d106bef883be89e2a`
