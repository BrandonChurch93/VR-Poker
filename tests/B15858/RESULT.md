# B15858 · grouped head · paired Opus null

PASS. Final start 3 (after B15849 and B15852), one invocation, one render. Clean observer 2830e3b1e87d16fd8ad365e68837230f9383ba26 directly on BN d8a7906215f926f64056f2ef6f153a3d72aac60a; player blob dd82051b5f417da97456afd190cc0565018c4480. No product edits. Chromium 159.0.8154.6. Estimate 35 s, hard 70 s. Free bytes 13298909184 before, 13298913280 after; clean afterward. No installs or audio exports.

    timeout -k 1 69 node tests/B15858/run.mjs
    exit 0   real 4.320s   user 1.469s   sys 0.605s

Verified Git blobs and SHA-256 before decode:

    tape.donnie 680230e4b0f5df3a1cb543e9a9a8d6411d5225ad 33e4924cd0af2a5be571a271cc2ae8079a120c52a10362a627f805d4e3e6bb61
    tape.hiss 5e014aa788b0d4ce0161d6e98fe86018629a18ea bf617b91c1016b114a68636392e2a83fc96a123ff66a1088192564665481def6
    manifest 48219cb8271a9cbd58860769acc8e16d03320886 60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a

Stock Opus decoded once, stereo 48 kHz, music 9218508 frames and hiss 350400. One context, two players. The test controls buffer availability, not actual asynchronous decoder speed. Tick:frame stamps 4886:0, 4985:79232, 4987:80768, 4988:81536. Play appended at 4985. Both files available on first sight for warm; both held until 4988 for cold. Both arms issued hiss then music starts, warm at frame 80768, cold at 81536, all targeting frame 83168 with hiss offset 0.5 s and music offset 0. Timing true.

Measurements transcribed losslessly by collapsing identical warm and cold RMS columns. Every entry below had max absolute difference 0, RMS difference 0 and first mismatch null. Prefixes start at 83168; no alignment or normalization. All energies finite and positive.

| Tap | RMS 1600 frames | RMS 2400 frames | RMS 24000 frames |
|---|---:|---:|---:|
| rawMusicL | 0.09418821927538518 | 0.1317556977680608 | 0.10500686963968978 |
| rawMusicR | 0.07799939311149907 | 0.11998573626754415 | 0.11270556169238738 |
| rawHissL | 0.0030381685925840404 | 0.0028823687484421483 | 0.0030919017177274727 |
| rawHissR | 0.002883913698783206 | 0.002899540664327527 | 0.0028480535319497275 |
| gainMusic | 0.03248890041893297 | 0.04520454244021447 | 0.022631433782719645 |
| gainHiss | 0.001103200219293654 | 0.0014730142092798867 | 0.0027213843006951718 |
| masterL | 0.009903656938528594 | 0.03841608642421056 | 0.02457801291464453 |
| masterR | 0.009629286051373533 | 0.039105010869353106 | 0.024864081397885388 |

Raw taps are the two source outputs before row gain. Gain taps are mono, before speaker filters. Master is combined stereo including placement (HRTF) and room, guard off. The gate carrier is silent; no static audio or overlap measurement. This establishes numeric equality for this paired grouped admission only, not subjective quality, other formats, the guarded mix or a full game.
