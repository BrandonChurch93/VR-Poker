# B16486 — native group output

~~~text
+ date -Ins
2026-12-21T14:48:16,355500164+00:00
+ export VRPOKER_REFERENCE_COPY=/home/user/workspace/qualify66/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798
+ VRPOKER_REFERENCE_COPY=/home/user/workspace/qualify66/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798
+ sha256sum tests/B16486/driver.ts tests/B16486/run.mjs tests/B16486/tap.js
f6926ee46a919d756d5a90e4343d0e7c1d01d056b5e6bb03ce66c753451e3bf0  tests/B16486/driver.ts
494ffefec8032cdd21606d13be84e0823776aa3c5f3dac09fd1fa4a52dee951f  tests/B16486/run.mjs
54af6b156f4455356704974b654e0d952db1b28359f11d6571d3ccde7fac3064  tests/B16486/tap.js
++ df -B1 --output=avail .
++ tail -1
+ test 16366690304 -ge 7516192768
+ npm run typecheck

> vr-poker@0.0.0 typecheck
> tsc --noEmit

+ date -Ins
2026-12-21T14:48:24,938372123+00:00
++ df -B1 --output=avail .
++ tail -1
+ test 16366690304 -ge 7516192768
+ node tests/B16486/run.mjs
{
  stage: 'in-memory bundle',
  available: 16366690304,
  projected: 2147483648,
  reserve: 5368709120
}
vite v8.4.1 building client environment for production...
transforming...
✓ 499 modules transformed.
rendering chunks...
✓ built in 698ms
{
  stage: 'native Web Audio',
  available: 16366690304,
  projected: 2147483648,
  reserve: 5368709120
}
159.0.8154.6 {
  files: [
    '85bb9584203446d6906104090ed63108d11134a4ad5aeefbc2407f53855de041',
    'c198c7776239e7db4a6f7dd596a5d806abcd7fc44d7ac65990227194c5af4eb2'
  ],
  manifest: '82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f'
}
{
  stage: 'early page',
  available: 16365776896,
  projected: 2147483648,
  reserve: 5368709120
}
{
  stage: 'early',
  available: 16365649920,
  projected: 2147483648,
  reserve: 5368709120
}
early {"times":{"rows":635,"kept":597},"starts":{"rows":635,"kept":5}}
early {"what":"row","tick":940,"wall":16669.799999999814,"audio":16.216,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
early {"what":"start","tick":941,"wall":16671.89999999944,"audio":16.216,"state":"running","ours":false,"refused":false,"i":0,"args":[16.216,0],"tag":"85bb9584203446d6906104090ed63108d11134a4ad5aeefbc2407f53855de041","duration":4,"loop":false}
early {"what":"frozen","tick":944,"wall":16723.299999999814,"audio":16.27466666666667,"state":"suspended","ours":true,"refused":false}
early {"what":"model:early","tick":944,"wall":16723.5,"audio":16.27466666666667,"state":"suspended","ours":true,"refused":false}
early {"what":"suspended","tick":1001,"wall":17673.89999999944,"audio":16.27466666666667,"state":"suspended","ours":true,"refused":true,"stops":[],"drops":[]}
early {"what":"before draw","tick":1001,"wall":17729.699999999255,"audio":16.296,"state":"running","ours":false,"refused":false}
early {"what":"disconnect","tick":1238,"wall":21680.799999999814,"audio":20.234666666666666,"state":"running","ours":false,"refused":false,"arguments":0}
early {"what":"PCM","tick":1259,"wall":22037.799999999814,"audio":20.594666666666665,"state":"running","ours":false,"refused":false,"all":{"a":16.27466666666667,"b":20.37466666666667,"n":196736,"absent":0,"peak":0.5635600090026855,"count":195076,"last":977919,"left":0.029464304604455174,"right":0.03561979926608222},"raw":{"a":16.27466666666667,"b":20.37466666666667,"n":196736,"absent":7040,"peak":0.8068901896476746,"count":188553,"last":970751,"left":0.051851592238699534,"right":0.04639102172218985},"body":{"a":16.87466666666667,"b":20.37466666666667,"n":167936,"absent":0,"peak":0.5635600090026855,"count":167916,"last":977919,"left":0.03188269965593563,"right":0.038538186132667955},"msLast":4098.645833333332,"before":{"a":16.23466666666667,"b":16.27466666666667,"n":1408,"absent":0,"peak":2.0345869483764863e-34,"count":0,"last":-1,"left":2.0345869483764863e-34,"right":2.0345869483764863e-34},"first":{"a":16.27466666666667,"b":16.37466666666667,"n":4736,"absent":0,"peak":0.0026129567995667458,"count":3096,"last":785919,"left":0.00019281659474833622,"right":0.00026447046647103405}}
early {"what":"row","tick":1259,"wall":22055,"audio":20.605333333333334,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
early {"what":"start","tick":1260,"wall":22055.599999999627,"audio":20.605333333333334,"state":"running","ours":false,"refused":false,"i":1,"args":[20.605333333333334,0],"tag":"c198c7776239e7db4a6f7dd596a5d806abcd7fc44d7ac65990227194c5af4eb2","duration":4,"loop":false}
early {"what":"recovery","tick":1349,"wall":23539.099999999627,"audio":22.088,"state":"running","ours":false,"refused":false,"a":20.694666666666667,"b":21.894666666666666,"n":57472,"absent":0,"peak":0.24555277824401855,"count":57472,"last":1050879,"left":0.02880856114189356,"right":0.03328346830981878}
NATIVE early {"ok":true,"mode":"early","rate":48000,"all":{"a":16.27466666666667,"b":20.37466666666667,"n":196736,"absent":0,"peak":0.5635600090026855,"count":195076,"last":977919,"left":0.029464304604455174,"right":0.03561979926608222},"raw":{"a":16.27466666666667,"b":20.37466666666667,"n":196736,"absent":7040,"peak":0.8068901896476746,"count":188553,"last":970751,"left":0.051851592238699534,"right":0.04639102172218985},"body":{"a":16.87466666666667,"b":20.37466666666667,"n":167936,"absent":0,"peak":0.5635600090026855,"count":167916,"last":977919,"left":0.03188269965593563,"right":0.038538186132667955},"recovered":{"a":20.694666666666667,"b":21.894666666666666,"n":57472,"absent":0,"peak":0.24555277824401855,"count":57472,"last":1050879,"left":0.02880856114189356,"right":0.03328346830981878}}
{
  stage: 'late page',
  available: 16365592576,
  projected: 2147483648,
  reserve: 5368709120
}
{
  stage: 'late',
  available: 16365592576,
  projected: 2147483648,
  reserve: 5368709120
}
late {"times":{"rows":635,"kept":597},"starts":{"rows":635,"kept":5}}
late {"what":"row","tick":940,"wall":16551.5,"audio":16.184,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
late {"what":"start","tick":941,"wall":16553.39999999944,"audio":16.184,"state":"running","ours":false,"refused":false,"i":0,"args":[16.184,0],"tag":"85bb9584203446d6906104090ed63108d11134a4ad5aeefbc2407f53855de041","duration":4,"loop":false}
late {"what":"frozen","tick":944,"wall":16605.199999999255,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false}
late {"what":"model:late","tick":944,"wall":16605.39999999944,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false}
late {"what":"suspended","tick":1001,"wall":17579.199999999255,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":true,"stops":[],"drops":[]}
late {"what":"suspended","tick":1180,"wall":20562.799999999814,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":true,"stops":[],"drops":[]}
late {"what":"stop","tick":1181,"wall":20579.89999999944,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":true,"when":16.234666666666666}
late {"what":"disconnect","tick":1181,"wall":20580.299999999814,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":true,"arguments":0}
late {"what":"suspended","tick":1181,"wall":20580.5,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":true,"stops":[{"tick":1181,"when":16.234666666666666}],"drops":[1181]}
late {"what":"suspended","tick":1211,"wall":21081.599999999627,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":true,"stops":[{"tick":1181,"when":16.234666666666666}],"drops":[1181]}
late {"what":"before draw","tick":1211,"wall":21142.199999999255,"audio":16.258666666666667,"state":"running","ours":false,"refused":false}
late {"what":"PCM","tick":1469,"wall":25449.099999999627,"audio":20.522666666666666,"state":"running","ours":false,"refused":false,"all":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":0,"peak":0,"count":0,"last":-1,"left":0,"right":0},"raw":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":196736,"peak":0,"count":0,"last":-1,"left":0,"right":0},"body":{"a":16.834666666666667,"b":20.334666666666664,"n":167936,"absent":0,"peak":0,"count":0,"last":-1,"left":0,"right":0},"msLast":null,"before":{"a":16.194666666666667,"b":16.234666666666666,"n":1920,"absent":0,"peak":2.0345869483764863e-34,"count":0,"last":-1,"left":2.0345869483764863e-34,"right":2.0345869483764863e-34},"first":{"a":16.234666666666666,"b":16.334666666666667,"n":4736,"absent":0,"peak":0,"count":0,"last":-1,"left":0,"right":0}}
late {"what":"row","tick":1469,"wall":25465.89999999944,"audio":20.544,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
late {"what":"start","tick":1470,"wall":25466.599999999627,"audio":20.544,"state":"running","ours":false,"refused":false,"i":1,"args":[20.544,0],"tag":"c198c7776239e7db4a6f7dd596a5d806abcd7fc44d7ac65990227194c5af4eb2","duration":4,"loop":false}
late {"what":"recovery","tick":1559,"wall":26950,"audio":22.026666666666667,"state":"running","ours":false,"refused":false,"a":20.622666666666667,"b":21.822666666666667,"n":57472,"absent":0,"peak":0.24555274844169617,"count":57471,"last":1047423,"left":0.028547108710737467,"right":0.03299940453001343}
NATIVE late {"ok":true,"mode":"late","rate":48000,"all":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":0,"peak":0,"count":0,"last":-1,"left":0,"right":0},"raw":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":196736,"peak":0,"count":0,"last":-1,"left":0,"right":0},"body":{"a":16.834666666666667,"b":20.334666666666664,"n":167936,"absent":0,"peak":0,"count":0,"last":-1,"left":0,"right":0},"recovered":{"a":20.622666666666667,"b":21.822666666666667,"n":57472,"absent":0,"peak":0.24555274844169617,"count":57471,"last":1047423,"left":0.028547108710737467,"right":0.03299940453001343}}
{
  stage: 'pending page',
  available: 16365637632,
  projected: 2147483648,
  reserve: 5368709120
}
{
  stage: 'pending',
  available: 16365637632,
  projected: 2147483648,
  reserve: 5368709120
}
pending {"times":{"rows":635,"kept":597},"starts":{"rows":635,"kept":5}}
pending {"what":"row","tick":940,"wall":16672.400000000373,"audio":16.184,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
pending {"what":"start","tick":941,"wall":16674,"audio":16.184,"state":"running","ours":false,"refused":false,"i":0,"args":[16.184,0],"tag":"85bb9584203446d6906104090ed63108d11134a4ad5aeefbc2407f53855de041","duration":4,"loop":false}
pending {"what":"frozen","tick":944,"wall":16728,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false}
pending {"what":"model:pending","tick":944,"wall":16728.200000000186,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false}
pending {"what":"suspended","tick":1001,"wall":17678.799999999814,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
pending {"what":"suspended","tick":1180,"wall":20663.299999999814,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
pending {"what":"suspended","tick":1181,"wall":20680.10000000056,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
pending {"what":"suspended","tick":1211,"wall":21181,"audio":16.234666666666666,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
pending {"what":"before draw","tick":1211,"wall":21182.700000000186,"audio":16.234666666666666,"state":"running","ours":false,"refused":false}
pending {"what":"disconnect","tick":1447,"wall":25117.10000000056,"audio":20.184,"state":"running","ours":false,"refused":false,"arguments":0}
pending {"what":"PCM","tick":1469,"wall":25490.200000000186,"audio":20.554666666666666,"state":"running","ours":false,"refused":false,"all":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":0,"peak":0.5635601282119751,"count":195209,"last":975999,"left":0.029464304498506944,"right":0.035619799164098076},"raw":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":7168,"peak":0.8068901896476746,"count":188681,"last":968831,"left":0.05185159241413839,"right":0.04639102192970522},"body":{"a":16.834666666666667,"b":20.334666666666664,"n":167936,"absent":0,"peak":0.5635601282119751,"count":167921,"last":975999,"left":0.031882631086063075,"right":0.038538143073281926},"msLast":4098.645833333336,"before":{"a":16.194666666666667,"b":16.234666666666666,"n":1920,"absent":0,"peak":2.0345869483764863e-34,"count":0,"last":-1,"left":2.0345869483764863e-34,"right":2.0345869483764863e-34},"first":{"a":16.234666666666666,"b":16.334666666666667,"n":4736,"absent":0,"peak":0.0026129567995667458,"count":3224,"last":783999,"left":0.0002061198022131868,"right":0.000277475818284063}}
pending {"what":"row","tick":1469,"wall":25507.200000000186,"audio":20.573333333333334,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
pending {"what":"start","tick":1470,"wall":25507.799999999814,"audio":20.573333333333334,"state":"running","ours":false,"refused":false,"i":1,"args":[20.573333333333334,0],"tag":"c198c7776239e7db4a6f7dd596a5d806abcd7fc44d7ac65990227194c5af4eb2","duration":4,"loop":false}
pending {"what":"recovery","tick":1559,"wall":26990.60000000056,"audio":22.056,"state":"running","ours":false,"refused":false,"a":20.654666666666667,"b":21.854666666666667,"n":57472,"absent":0,"peak":0.24555276334285736,"count":57472,"last":1048959,"left":0.028594391370562716,"right":0.03305571737847157}
NATIVE pending {"ok":true,"mode":"pending","rate":48000,"all":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":0,"peak":0.5635601282119751,"count":195209,"last":975999,"left":0.029464304498506944,"right":0.035619799164098076},"raw":{"a":16.234666666666666,"b":20.334666666666664,"n":196736,"absent":7168,"peak":0.8068901896476746,"count":188681,"last":968831,"left":0.05185159241413839,"right":0.04639102192970522},"body":{"a":16.834666666666667,"b":20.334666666666664,"n":167936,"absent":0,"peak":0.5635601282119751,"count":167921,"last":975999,"left":0.031882631086063075,"right":0.038538143073281926},"recovered":{"a":20.654666666666667,"b":21.854666666666667,"n":57472,"absent":0,"peak":0.24555276334285736,"count":57472,"last":1048959,"left":0.028594391370562716,"right":0.03305571737847157}}
{
  stage: 'owned page',
  available: 16365617152,
  projected: 2147483648,
  reserve: 5368709120
}
{
  stage: 'owned',
  available: 16365617152,
  projected: 2147483648,
  reserve: 5368709120
}
owned {"times":{"rows":635,"kept":597},"starts":{"rows":635,"kept":5}}
owned {"what":"row","tick":940,"wall":16521.299999999814,"audio":16.205333333333332,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
owned {"what":"start","tick":941,"wall":16523.700000000186,"audio":16.205333333333332,"state":"running","ours":false,"refused":false,"i":0,"args":[16.205333333333332,0],"tag":"85bb9584203446d6906104090ed63108d11134a4ad5aeefbc2407f53855de041","duration":4,"loop":false}
owned {"what":"frozen","tick":944,"wall":16575.39999999944,"audio":16.256,"state":"suspended","ours":true,"refused":false}
owned {"what":"suspended","tick":1001,"wall":17536.299999999814,"audio":16.256,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
owned {"what":"suspended","tick":1180,"wall":20520.200000000186,"audio":16.256,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
owned {"what":"suspended","tick":1181,"wall":20537,"audio":16.256,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
owned {"what":"suspended","tick":1211,"wall":21037.5,"audio":16.256,"state":"suspended","ours":true,"refused":false,"stops":[],"drops":[]}
owned {"what":"before draw","tick":1211,"wall":21041.099999999627,"audio":16.264,"state":"running","ours":false,"refused":false}
owned {"what":"disconnect","tick":1448,"wall":24993.099999999627,"audio":20.224,"state":"running","ours":false,"refused":false,"arguments":0}
owned {"what":"PCM","tick":1469,"wall":25347.799999999814,"audio":20.573333333333334,"state":"running","ours":false,"refused":false,"all":{"a":16.256,"b":20.356,"n":196736,"absent":0,"peak":0.5635601282119751,"count":195209,"last":977023,"left":0.029464304763167457,"right":0.03561979943283007},"raw":{"a":16.256,"b":20.356,"n":196736,"absent":7168,"peak":0.8068901896476746,"count":188681,"last":969855,"left":0.05185159241413839,"right":0.04639102192970522},"body":{"a":16.856,"b":20.356,"n":167936,"absent":0,"peak":0.5635601282119751,"count":167921,"last":977023,"left":0.03188263137288421,"right":0.038538143363915894},"msLast":4098.645833333332,"before":{"a":16.216,"b":16.256,"n":1920,"absent":0,"peak":2.0345869483764863e-34,"count":0,"last":-1,"left":2.0345869483764863e-34,"right":2.0345869483764863e-34},"first":{"a":16.256,"b":16.356,"n":4736,"absent":0,"peak":0.0026129567995667458,"count":3224,"last":785023,"left":0.0002061198022131868,"right":0.000277475818284063}}
owned {"what":"row","tick":1469,"wall":25364.599999999627,"audio":20.594666666666665,"state":"running","ours":false,"refused":false,"action":"play","id":"crackers.string","kind":"sound","at":[0.21,0.74715,0.15],"source":"firecrackers","gain":1,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}
owned {"what":"start","tick":1470,"wall":25365,"audio":20.594666666666665,"state":"running","ours":false,"refused":false,"i":1,"args":[20.594666666666665,0],"tag":"c198c7776239e7db4a6f7dd596a5d806abcd7fc44d7ac65990227194c5af4eb2","duration":4,"loop":false}
owned {"what":"recovery","tick":1559,"wall":26848.599999999627,"audio":22.077333333333332,"state":"running","ours":false,"refused":false,"a":20.673333333333336,"b":21.873333333333335,"n":57472,"absent":0,"peak":0.24555276334285736,"count":57471,"last":1049855,"left":0.028547108559580772,"right":0.03299940445347429}
NATIVE owned {"ok":true,"mode":"owned","rate":48000,"all":{"a":16.256,"b":20.356,"n":196736,"absent":0,"peak":0.5635601282119751,"count":195209,"last":977023,"left":0.029464304763167457,"right":0.03561979943283007},"raw":{"a":16.256,"b":20.356,"n":196736,"absent":7168,"peak":0.8068901896476746,"count":188681,"last":969855,"left":0.05185159241413839,"right":0.04639102192970522},"body":{"a":16.856,"b":20.356,"n":167936,"absent":0,"peak":0.5635601282119751,"count":167921,"last":977023,"left":0.03188263137288421,"right":0.038538143363915894},"recovered":{"a":20.673333333333336,"b":21.873333333333335,"n":57472,"absent":0,"peak":0.24555276334285736,"count":57471,"last":1049855,"left":0.028547108559580772,"right":0.03299940445347429}}
+ date -Ins
2026-12-21T14:50:11,408041050+00:00
~~~
