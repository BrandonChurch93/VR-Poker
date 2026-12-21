# B15650 — first mixed return, RED

AW 525ae34f190d14f99b693bdf905e750771befa46 → 67b066ecc9e74b4303c12990c56e180383c18637 (fixture only). Test blob 38961a889ac14832e8da3be2c3da2efa273b81cb, system.ts 4ceed27abca6e7761ba3448afbf34d1841f6804c. Simulated controllers, rough, seed 1060. The poses below are production line targets and hand-state readings, not rendered wrist distances.

One test failed; six assertions concern the duplicate claim. Vince's right hand held the ball for 48 ticks. During 24 of those ticks the shop also held the dart and credited a board throw despite no corresponding G3.05 pose during its hold. The later free dart had six such poses. Hand one settled and the next turn was reached.

Separate fixture limitation: first post-step air sample 2964 vs expected 2962. The shop sent the roll back at 2961. The table sets air before physics, not necessarily after it. The precise post-step whereabouts at 2962 were not logged. Do not infer late return from this assertion.

Raw SHA-256 000fe5aaca71ac1620b73947883a4efeb006a56aa38c53f0d2ff6e775cca73e4. Working path removed and whitespace normalized below.

```text
NO_COLOR=1 timeout 70s node_modules/.bin/vitest run tests/B15650/mixed.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
RUN  v4.1.12

stdout | tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
B15650 served {"tick":1008,"darts":[["bought.1",[0.2,0.746,0.15]],["bought.1.2",[0.22,0.746,0.15]],["bought.1.3",[0.24,0.746,0.15]]],"paid":[{"kind":"money_spent","to":"house","stacks":2,"dollars":20,"what":"darts","tick":421,"hand":1}]}
B15650 pack {"orders":[{"uid":"bought.1","item":"darts","tick":1007},{"uid":"bought.2","item":"ball","tick":1655}],"things":[["bought.1",[0.2,0.746,0.15],"table"],["bought.1.2",[0.22,0.746,0.15],"table"],["bought.1.3",[0.24,0.746,0.15],"table"],["bought.2",[-0.18,0.77,0.07],"table"]]}
B15650 grip {"s":"left","tick":1743,"id":"bought.2","chosen":"bought.2","g":{"p":[-0.1789162716745641,0.8410620691695295,0.14956141382753724],"q":[0.07492427108389706,-0.012011708110558721,0.0009025710639973452,0.997116471549983],"pinch":0,"curl":[0.05,0.08,0.1,0.1,0.1]},"body":[0.007781621762313696,-0.0734243824434234,-0.2769732726253396],"blend":1}
B15650 grip {"s":"right","tick":1887,"id":"bought.1.3","chosen":"bought.1.3","g":{"p":[0.25610933967081445,0.7935170618559292,0.23223266465692521],"q":[0.07490311758239641,-0.026563389329491077,0.001995998100338393,0.9968349538992656],"pinch":0,"curl":[0.05,0.08,0.1,0.1,0.1]},"body":[0.017603659378692033,-0.07733118427705175,-0.20950431397984898],"blend":1}
B15650 pre {"tick":2900,"action":"idle","pending":{"actor":"You","what":"turn"},"free":true,"left":"bought.2","right":"bought.1.3"}
B15650 release {"s":"left","id":"bought.2","launch":2903,"initial":[-0.0810837,0.9589379,0.5404386],"aim":[-0.859,0.9589379,0],"delta":[-0.04722254528629774,0.013999999999999999,-0.03280672517462784],"where":"air","p":[-0.26996204001961865,1.0128941500000004,0.409219876225601],"v":[-2.8324083278042416,0.6765,-1.967747420177875],"peakStep":0.0591798107465714,"peakHead":0,"extent":0.20839765979726246}
B15650 first {"tick":2912,"stage":"before_draw","preFree":true,"preHeld":[],"row":{"what":"hit","id":"bought.2","at":[-0.6536845618647962,1.0074722750000003,0.14263790121615397],"speed":3.439091352011165,"on":"Vince"},"action":"idle","where":"air","L":[-0.499,0.865,0],"R":[-0.5504,0.79,0.1689],"pose":null}
B15650 release {"s":"right","id":"bought.1.3","launch":2917,"initial":[0.1738907,1.012483,0.5377674],"aim":[-0.859,1.012483,0],"delta":[-0.05100153454290299,0.013999999999999999,-0.026553596258681703],"where":"air","p":[-0.030102685324604653,1.0664392500000004,0.4315596413637],"v":[-3.0590721543025587,0.6765,-1.5926847723226614],"peakStep":0.0591798107465714,"peakHead":0,"extent":0.28142823058037275}
B15650 first {"tick":2930,"stage":"before_draw","preFree":true,"preHeld":[],"preSide":"handR","ball":{"id":"bought.2","man":"Vince","p":[-0.5695200062398983,0.875,0.17476731296133508],"hand":[-0.5504,0.79,0.1689],"since":2913,"carry":{"p":[-0.18,0.771,0.02],"how":"roll","side":"handR","from":2921,"to":2961}},"row":{"what":"hit","id":"bought.1.3","at":[-0.6585417881121367,0.9859705000000001,0.10436716575015575],"speed":3.4345086262986766,"on":"Vince"},"action":"lean in","where":"air","L":[-0.499,0.865,0],"R":[-0.5504,0.79,0.1689],"pose":null}
B15650 pair {"tick":2998,"flights":[{"id":"bought.2","side":"left","launch":2903,"hit":2912,"target":"Vince","first":"hit","asks":[2912],"held":[2913,2914,2915,2916,2917,2918,2919,2920,2921,2922,2923,2924,2925,2926,2927,2928,2929,2930,2931,2932,2933,2934,2935,2936,2937,2938,2939,2940,2941,2942,2943,2944,2945,2946,2947,2948,2949,2950,2951,2952,2953,2954,2955,2956,2957,2958,2959,2960],"away":2913,"board":-1,"firstFree":true,"poses":[2916,2920,2924,2928,2932,2936,2940,2944,2948,2952,2956,2960]},{"id":"bought.1.3","side":"right","launch":2917,"hit":2930,"target":"Vince","first":"hit","asks":[2930],"held":[2931,2932,2933,2934,2935,2936,2937,2938,2939,2940,2941,2942,2943,2944,2945,2946,2947,2948,2949,2950,2951,2952,2953,2954],"away":2931,"board":2955,"firstFree":true,"poses":[]}],"ballAtRest":true,"activeR":true,"overlap":24,"returns":[{"tick":2961,"id":"bought.2","how":"roll","where":"away"}],"returnedAt":2964,"phases":[[0,"none"],[121,"ante"],[2312,"deal"],[2313,"before_draw"]],"heard":[{"tick":2912,"by":"throw","what":"ball.throw_at_man"},{"tick":2930,"by":"throw","what":"darts.throw_at_man"}],"dispatch":[{"event":"use.ball.catch.vince","man":"Vince","moment":"G3.m09","raisedTick":2913,"dispatchedTick":2913,"givenTick":2914},{"event":"use.darts.hit.vince","man":"Vince","moment":"G3.m04","raisedTick":2931,"dispatchedTick":2931,"givenTick":2932}],"sounds":[{"id":"catch.palm","tick":2913,"source":"Vince"},{"id":"catch.palm","tick":2931,"source":"Vince"},{"id":"darts.board","tick":2967,"source":"thing:bought.1.3"}],"board":[{"id":"bought.1.3","p":[-0.4715094888895082,1.733080668331706,-1.9121665069452374],"q":[-0.9563433193305308,0.22761061730567936,0,0.18330538033999394],"on":"dartboard","tick":2967,"by":"Vince","from":[-0.652196279208972,0.9738955000000001,0.10767090846112164],"fromTick":2955}],"state":[["bought.1","table",null],["bought.1.2","table",null],["bought.1.3","away",null]]}
B15650 samples [{"tick":2904,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":[],"held":[],"board":[],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","air",[-0.31715704443730697,1.0221254000000004,0.37643228438139004]]]},{"tick":2908,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":[],"held":[],"board":[],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","air",[-0.5057798109578086,1.0318004,0.24539116345117956]]]},{"tick":2912,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":["bought.2"],"held":[],"board":[],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","air",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]]]},{"ball":["bought.2",2913,"handR",null],"tick":2916,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[],"pose":"G3.10","target":{"at":[-0.5935200062398983,0.886,0.17476731296133508],"along":[0.94,0.15,-0.19],"share":0.22222222222222224,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]]]},{"ball":["bought.2",2913,"handR",null],"tick":2920,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[],"pose":"G3.10","target":{"at":[-0.5935200062398983,0.886,0.17476731296133508],"along":[0.94,0.15,-0.19],"share":0.5,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","air",[-0.18296709488191792,1.085958,0.3519718431518806]]]},{"ball":["bought.2",2913,"handR",null],"tick":2924,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[],"pose":"G3.10","target":{"at":[-0.5848870273781984,0.8878126996252704,0.17133718634428421],"along":[0.94,0.13891843971631204,-0.18711879432624112],"share":0.7777777777777777,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","air",[-0.38654864400363853,1.0738330000000007,0.24597851679114754]]]},{"ball":["bought.2",2913,"handR",null],"tick":2928,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[],"pose":"G3.10","target":{"at":[-0.5437940479965071,0.8938822996831145,0.1550097836471221],"along":[0.94,0.08617021276595745,-0.17340425531914894],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","air",[-0.589858909348299,1.018108,0.14012643245378223]]]},{"ball":["bought.2",2913,"handR",null],"tick":2930,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":["bought.1.3"],"held":[],"board":[],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","air",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2932,"stage":"before_draw","preFree":true,"preHeld":["bought.1.3"],"action":"lean in","asked":[],"held":[["bought.1.3",2931,2955]],"board":[],"pose":"G3.10","target":{"at":[-0.5023557494603477,0.8957202354006338,0.13854517588527793],"along":[0.94,0.03297872340425531,-0.1595744680851064],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2936,"stage":"before_draw","preFree":true,"preHeld":["bought.1.3"],"action":"lean in","asked":[],"held":[["bought.1.3",2931,2955]],"board":[],"pose":"G3.10","target":{"at":[-0.46091745092418823,0.8932575826165686,0.12208056812343376],"along":[0.94,-0.02021276595744681,-0.14574468085106385],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2940,"stage":"before_draw","preFree":true,"preHeld":["bought.1.3"],"action":"lean in","asked":[],"held":[["bought.1.3",2931,2955]],"board":[],"pose":"G3.10","target":{"at":[-0.4194791523880288,0.886494341330919,0.1056159603615896],"along":[0.94,-0.07340425531914899,-0.13191489361702127],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2944,"stage":"before_draw","preFree":true,"preHeld":["bought.1.3"],"action":"lean in","asked":[],"held":[["bought.1.3",2931,2955]],"board":[],"pose":"G3.10","target":{"at":[-0.3780408538518695,0.875430511543685,0.08915135259974545],"along":[0.94,-0.12659574468085108,-0.11808510638297873],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2948,"stage":"before_draw","preFree":true,"preHeld":["bought.1.3"],"action":"lean in","asked":[],"held":[["bought.1.3",2931,2955]],"board":[],"pose":"G3.10","target":{"at":[-0.33660255531571004,0.8600660932548665,0.07268674483790129],"along":[0.94,-0.17978723404255323,-0.10425531914893617],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2952,"stage":"before_draw","preFree":true,"preHeld":["bought.1.3"],"action":"lean in","asked":[],"held":[["bought.1.3",2931,2955]],"board":[],"pose":"G3.10","target":{"at":[-0.29516425677955066,0.8404010864644635,0.05622213707605714],"along":[0.94,-0.23297872340425532,-0.09042553191489362],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2956,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.2537259582433913,0.8164354911724763,0.039757529314212975],"along":[0.94,-0.28617021276595744,-0.07659574468085106],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",null],"tick":2960,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.21263297886169988,0.7884226287032846,0.02343012661705085],"along":[0.94,-0.3389184397163121,-0.06288120567375888],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"ball":["bought.2",2913,"handR",2961],"tick":2961,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","away",[-0.6448593066020214,0.9978754000000002,0.14876902364669486]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2964,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":1,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","air",[-0.21633196261060367,0.7706,-0.051793531411532825]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2968,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.9671268902038133,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.1879324932645891,0.77,-0.017948361790650826]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2972,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.8846153846153846,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.1637368548859245,0.77,0.01088687717223306]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2976,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.7991452991452992,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.1437450474746098,0.77,0.03471218547711884]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2980,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.7136752136752136,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.12795707103064513,0.77,0.05352756312400649]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2984,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.6282051282051282,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.11637292555403042,0.77,0.06733301011289604]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2988,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.5427350427350427,"lift":0.025},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10899261104476568,0.77,0.07612852644378745]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]},{"tick":2992,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"pose":"G3.10","target":{"at":[-0.264,0.782,-0.08],"along":[0.94,-0.35,-0.06],"share":0.4572649572649573,"lift":0.025},"hand":[-0.5503,0.79,0.1689],"objects":[["bought.2","table",[-0.10581612750285091,0.77,0.07991411211668077]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]]]}]
B15650 grip {"s":"left","tick":3149,"id":"bought.1.2","chosen":"bought.1","g":{"p":[0.14370270301190147,0.7935170618559292,0.21206719192167328],"q":[0.0726924935487361,-0.24185381328008643,0.018173123387184027,0.9674152531203455],"pinch":0,"curl":[0.05,0.08,0.1,0.1,0.1]},"body":[0.13515297462969617,-0.0969235970323022,-0.27051333766765934],"blend":1}
B15650 release {"s":"left","id":"bought.1.2","launch":3209,"initial":[-0.0237027,0.982483,0.5579328],"aim":[-0.859,0.982483,0],"delta":[-0.047814658727348885,0.013999999999999999,-0.03193757052105184],"where":"air","p":[-0.21494940533284249,1.0364392500000004,0.43019051394892255],"v":[-2.8679232865244306,0.6765,-1.9156155018292835],"peakStep":0.0591798107465714,"peakHead":0,"extent":0.28142823058037275}
B15650 first {"tick":3219,"stage":"before_draw","preFree":true,"preHeld":[],"row":{"what":"hit","id":"bought.1.2","at":[-0.6710676168989058,1.0101205,0.12552856002497434],"speed":3.437372076034261,"on":"Vince"},"action":"idle","where":"air","L":[-0.499,0.865,0],"R":[-0.5504,0.79,0.1689],"pose":null}
B15650 third {"tick":3290,"flights":[{"id":"bought.2","side":"left","launch":2903,"hit":2912,"target":"Vince","first":"hit","asks":[2912],"held":[2913,2914,2915,2916,2917,2918,2919,2920,2921,2922,2923,2924,2925,2926,2927,2928,2929,2930,2931,2932,2933,2934,2935,2936,2937,2938,2939,2940,2941,2942,2943,2944,2945,2946,2947,2948,2949,2950,2951,2952,2953,2954,2955,2956,2957,2958,2959,2960],"away":2913,"board":-1,"firstFree":true,"poses":[2916,2920,2924,2928,2932,2936,2940,2944,2948,2952,2956,2960]},{"id":"bought.1.3","side":"right","launch":2917,"hit":2930,"target":"Vince","first":"hit","asks":[2930],"held":[2931,2932,2933,2934,2935,2936,2937,2938,2939,2940,2941,2942,2943,2944,2945,2946,2947,2948,2949,2950,2951,2952,2953,2954],"away":2931,"board":2955,"firstFree":true,"poses":[]},{"id":"bought.1.2","side":"left","launch":3209,"hit":3219,"target":"Vince","first":"hit","asks":[3219],"held":[3220,3221,3222,3223,3224,3225,3226,3227,3228,3229,3230,3231,3232,3233,3234,3235,3236,3237,3238,3239,3240,3241,3242,3243],"away":3220,"board":3244,"firstFree":true,"poses":[3220,3224,3228,3232,3236,3240]}],"ballAtRest":true,"activeR":true,"overlap":24,"returns":[{"tick":2961,"id":"bought.2","how":"roll","where":"away"}],"returnedAt":2964,"phases":[[0,"none"],[121,"ante"],[2312,"deal"],[2313,"before_draw"]],"heard":[{"tick":2912,"by":"throw","what":"ball.throw_at_man"},{"tick":2930,"by":"throw","what":"darts.throw_at_man"},{"tick":3219,"by":"throw","what":"darts.throw_at_man"}],"dispatch":[{"event":"use.ball.catch.vince","man":"Vince","moment":"G3.m09","raisedTick":2913,"dispatchedTick":2913,"givenTick":2914},{"event":"use.darts.hit.vince","man":"Vince","moment":"G3.m04","raisedTick":2931,"dispatchedTick":2931,"givenTick":2932},{"event":"use.darts.hit.vince","man":"Vince","moment":"G3.m04","raisedTick":3220,"dispatchedTick":3220,"givenTick":3221}],"sounds":[{"id":"catch.palm","tick":2913,"source":"Vince"},{"id":"catch.palm","tick":2931,"source":"Vince"},{"id":"darts.board","tick":2967,"source":"thing:bought.1.3"},{"id":"catch.palm","tick":3220,"source":"Vince"},{"id":"darts.board","tick":3256,"source":"thing:bought.1.2"}],"board":[{"id":"bought.1.3","p":[-0.4715094888895082,1.733080668331706,-1.9121665069452374],"q":[-0.9563433193305308,0.22761061730567936,0,0.18330538033999394],"on":"dartboard","tick":2967,"by":"Vince","from":[-0.652196279208972,0.9738955000000001,0.10767090846112164],"fromTick":2955},{"id":"bought.1.2","p":[-0.47267488467032825,1.724932555127387,-1.911763488924976],"q":[-0.9502190247186783,0.25832748194062205,0,0.1742145721141066],"on":"dartboard","tick":3256,"by":"Vince","from":[-0.6680901403245012,1.00612675,0.12751735371405873],"fromTick":3244}],"state":[["bought.1","table",null],["bought.1.2","away",null],["bought.1.3","away",null]]}
B15650 samples [{"tick":3212,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","air",[-0.3582619451281577,1.055958,0.3344655954588151]]]},{"tick":3216,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":[],"held":[],"board":[["bought.1.3",2955,2967]],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","air",[-0.5491225185251306,1.0438330000000007,0.20698119766993706]]]},{"tick":3219,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":["bought.1.2"],"held":[],"board":[["bought.1.3",2955,2967]],"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","air",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3220,"stage":"before_draw","preFree":true,"preHeld":[],"action":"idle","asked":[],"held":[["bought.1.2",3220,3244]],"board":[["bought.1.3",2955,2967]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":0.12962962962962962,"lift":0.015},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3224,"stage":"before_draw","preFree":true,"preHeld":["bought.1.2"],"action":"lean in","asked":[],"held":[["bought.1.2",3220,3244]],"board":[["bought.1.3",2955,2967]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":0.3148148148148148,"lift":0.015},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3228,"stage":"before_draw","preFree":true,"preHeld":["bought.1.2"],"action":"lean in","asked":[],"held":[["bought.1.2",3220,3244]],"board":[["bought.1.3",2955,2967]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":0.5,"lift":0.015},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3232,"stage":"before_draw","preFree":true,"preHeld":["bought.1.2"],"action":"lean in","asked":[],"held":[["bought.1.2",3220,3244]],"board":[["bought.1.3",2955,2967]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":0.6851851851851851,"lift":0.015},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3236,"stage":"before_draw","preFree":true,"preHeld":["bought.1.2"],"action":"lean in","asked":[],"held":[["bought.1.2",3220,3244]],"board":[["bought.1.3",2955,2967]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":0.8703703703703703,"lift":0.015},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3240,"stage":"before_draw","preFree":true,"preHeld":["bought.1.2"],"action":"lean in","asked":[],"held":[["bought.1.2",3220,3244]],"board":[["bought.1.3",2955,2967]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":1,"lift":0.015},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3244,"stage":"before_draw","preFree":true,"preHeld":["bought.1.2"],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6680901403245012,1.00612675,0.12751735371405873],"along":[0.78,0.15,-0.57],"share":1,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3248,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6580901403245012,1.01612675,0.10418402038072538],"along":[0.7216666666666667,0.16999999999999998,-0.6549999999999999],"share":1,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3252,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6447568069911679,1.0294600833333334,0.07307290926961428],"along":[0.643888888888889,0.19666666666666666,-0.7683333333333333],"share":1,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3256,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6314234736578346,1.0427934166666666,0.04196179815850318],"along":[0.5661111111111112,0.22333333333333333,-0.8816666666666666],"share":1,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3260,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6180901403245012,1.05612675,0.01085068704739206],"along":[0.4883333333333334,0.25,-0.9949999999999999],"share":1,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3264,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6080901403245011,1.06612675,-0.012482646285941285],"along":[0.43000000000000005,0.27,-1.08],"share":1,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3268,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6080901403245011,1.06612675,-0.012482646285941285],"along":[0.43000000000000005,0.27,-1.08],"share":0.9320987654320988,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3272,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6080901403245011,1.06612675,-0.012482646285941285],"along":[0.43000000000000005,0.27,-1.08],"share":0.808641975308642,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3276,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6080901403245011,1.06612675,-0.012482646285941285],"along":[0.43000000000000005,0.27,-1.08],"share":0.6851851851851851,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3280,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6080901403245011,1.06612675,-0.012482646285941285],"along":[0.43000000000000005,0.27,-1.08],"share":0.5617283950617284,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]},{"tick":3284,"stage":"before_draw","preFree":true,"preHeld":[],"action":"lean in","asked":[],"held":[],"board":[["bought.1.3",2955,2967],["bought.1.2",3244,3256]],"pose":"G3.05","target":{"at":[-0.6080901403245011,1.06612675,-0.012482646285941285],"along":[0.43000000000000005,0.27,-1.08],"share":0.43827160493827166,"lift":0},"hand":[-0.5504,0.79,0.1689],"objects":[["bought.2","table",[-0.10567885520602065,0.77,0.08007770686959188]],["bought.1.3","away",[-0.652196279208972,0.9738955000000001,0.10767090846112164]],["bought.1.2","away",[-0.6680901403245012,1.00612675,0.12751735371405873]]]}]
B15650 settled {"tick":7916,"money":[28,15,15,14,5],"phases":[[0,"none"],[121,"ante"],[2312,"deal"],[2313,"before_draw"],[3826,"draw"],[4473,"after_draw"],[5386,"showdown"],[5916,"pot"],[6661,"none"],[6781,"ante"],[7361,"deal"],[7362,"before_draw"]],"events":[{"kind":"money_spent","to":"house","stacks":2,"dollars":20,"what":"darts","tick":421,"hand":1},{"kind":"money_spent","to":"house","stacks":1,"dollars":10,"what":"ball","tick":1068,"hand":1},{"kind":"pot_ended","endedBy":"showdown","keysHand":false,"winners":["You"],"potStacks":16,"potDollars":160,"shares":{"You":16},"oddStacksLeft":0,"putInStacks":{"Donnie":4,"You":4,"Vince":4,"Sal":4},"lostAtTheEnd":["Donnie","Vince","Sal"],"tie":null,"lastBetOrRaiseBy":"Donnie","lastBetOrRaiseCalled":true,"winnerKind":"two_pair","winnerStrength":"strong","winnerWasBluffing":false,"tick":5915,"hand":1},{"kind":"hand_ended","dollarsAfter":{"Donnie":160,"You":290,"Vince":160,"Sal":160},"tick":6660,"hand":1}]}

 × |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release 18802ms
   → expected 2964 to be 2962 // Object.is equality
   → expected [ 2913, 2931, 3220 ] to deeply equal [ 2913, 3220 ]
   → expected [ 'bought.1.3', 'bought.1.2' ] to deeply equal [ 'bought.1.2' ]
   → expected [ 'thing:bought.1.3', …(1) ] to deeply equal [ 'thing:bought.1.2' ]
   → expected 24 to be +0 // Object.is equality
   → expected { id: 'bought.1.3', …(11) } to match object { asks: [], held: [], board: -1, …(1) }
(8 matching properties omitted from actual)
   → expected [ 'catch.palm' ] to deeply equal [ 'darts.bounce' ]

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected 2964 to be 2962 // Object.is equality

- Expected
+ Received

- 2962
+ 2964

 ❯ trial tests/B15650/mixed.test.ts:272:27
    270|   expect.soft(one.poses.length).toBeGreaterThan(0);
    271|   expect.soft(returns).toEqual([{tick:one.hit+1+ballHold,id:one.id,how…
    272|   expect.soft(returnedAt).toBe(one.hit+2+ballHold);
       |                           ^
    273|   expect.soft(three.launch).toBeGreaterThan(returnedAt);
    274|   expect.soft(shop.dispatchedEvents().filter(e=>e.event==="use.ball.ca…
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/7]⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected [ 2913, 2931, 3220 ] to deeply equal [ 2913, 3220 ]

- Expected
+ Received

  [
    2913,
+   2931,
    3220,
  ]

 ❯ trial tests/B15650/mixed.test.ts:278:87
    276|   expect.soft(three.hit).toBeGreaterThan(two.hit+hold);
    277|   const sounds=shop.engine().sounds;
    278|   expect.soft(sounds.filter(s=>s.source===man && s.id==="catch.palm").…
       |                                                                                       ^
    279|   expect.soft(credited).toEqual([three.id]);
    280|   expect.soft(sounds.filter(s=>s.id==="darts.board").map(s=>s.source))…
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected [ 'bought.1.3', 'bought.1.2' ] to deeply equal [ 'bought.1.2' ]

- Expected
+ Received

  [
+   "bought.1.3",
    "bought.1.2",
  ]

 ❯ trial tests/B15650/mixed.test.ts:279:25
    277|   const sounds=shop.engine().sounds;
    278|   expect.soft(sounds.filter(s=>s.source===man && s.id==="catch.palm").…
    279|   expect.soft(credited).toEqual([three.id]);
       |                         ^
    280|   expect.soft(sounds.filter(s=>s.id==="darts.board").map(s=>s.source))…
    281|   expect.soft(shop.dispatchedEvents().filter(e=>e.event==="use.darts.b…
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected [ 'thing:bought.1.3', …(1) ] to deeply equal [ 'thing:bought.1.2' ]

- Expected
+ Received

  [
+   "thing:bought.1.3",
    "thing:bought.1.2",
  ]

 ❯ trial tests/B15650/mixed.test.ts:280:72
    278|   expect.soft(sounds.filter(s=>s.source===man && s.id==="catch.palm").…
    279|   expect.soft(credited).toEqual([three.id]);
    280|   expect.soft(sounds.filter(s=>s.id==="darts.board").map(s=>s.source))…
       |                                                                        ^
    281|   expect.soft(shop.dispatchedEvents().filter(e=>e.event==="use.darts.b…
    282|   for (const f of [three]) {
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected 24 to be +0 // Object.is equality

- Expected
+ Received

- 0
+ 24

 ❯ trial tests/B15650/mixed.test.ts:290:24
    288|     expect.soft(sounds.some(s=>s.source===man && s.id==="catch.palm" &…
    289|   }
    290|   expect.soft(overlap).toBe(0);
       |                        ^
    291|   expect.soft(two).toMatchObject({asks:[],held:[],board:-1,away:-1});
    292|   expect.soft(sounds.filter(s=>s.source===man && s.tick===two.hit+1 &&…
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/7]⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected { id: 'bought.1.3', …(11) } to match object { asks: [], held: [], board: -1, …(1) }
(8 matching properties omitted from actual)

- Expected
+ Received

  {
-   "asks": [],
-   "away": -1,
-   "board": -1,
-   "held": [],
+   "asks": [
+     2930,
+   ],
+   "away": 2931,
+   "board": 2955,
+   "held": [
+     2931,
+     2932,
+     2933,
+     2934,
+     2935,
+     2936,
+     2937,
+     2938,
+     2939,
+     2940,
+     2941,
+     2942,
+     2943,
+     2944,
+     2945,
+     2946,
+     2947,
+     2948,
+     2949,
+     2950,
+     2951,
+     2952,
+     2953,
+     2954,
+   ],
  }

 ❯ trial tests/B15650/mixed.test.ts:291:20
    289|   }
    290|   expect.soft(overlap).toBe(0);
    291|   expect.soft(two).toMatchObject({asks:[],held:[],board:-1,away:-1});
       |                    ^
    292|   expect.soft(sounds.filter(s=>s.source===man && s.tick===two.hit+1 &&…
    293|   expect.soft(shop.heardByHands().filter(e=>e.by==="throw").map(e=>e.t…
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/7]⎯

 FAIL  |unit| tests/B15650/mixed.test.ts > Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release
AssertionError: expected [ 'catch.palm' ] to deeply equal [ 'darts.bounce' ]

- Expected
+ Received

  [
-   "darts.bounce",
+   "catch.palm",
  ]

 ❯ trial tests/B15650/mixed.test.ts:292:132
    290|   expect.soft(overlap).toBe(0);
    291|   expect.soft(two).toMatchObject({asks:[],held:[],board:-1,away:-1});
    292|   expect.soft(sounds.filter(s=>s.source===man && s.tick===two.hit+1 &&…
       |                                                                                                                                    ^
    293|   expect.soft(shop.heardByHands().filter(e=>e.by==="throw").map(e=>e.t…
    294|   expect.soft(shop.dispatchedEvents().some(e=>e.event===event)).toBe(t…
 ❯ tests/B15650/mixed.test.ts:40:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/7]⎯


 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  05:37:05
   Duration  23.18s (transform 3.35s, setup 0ms, import 4.20s, tests 18.80s, environment 0ms)
```
