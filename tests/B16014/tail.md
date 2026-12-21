# B16014 | Final 37 ms, shipped Opus

Base P b77881f3bf6f14286ebb38533b6c5f55719c441f. Compressed stream passed straight to FFmpeg, no media output retained. The manifest specifies 48 kHz, stereo and SHA-256 prefix d71765f6597c8c54 at public/audio/manifest.json:130124–130130. Sample peaks and RMS only, no filters, reverb, volume adjustment or mixing.

```sh
test $(df -B1 --output=avail .|tail -1) -ge 5368709120 && time timeout -s KILL 20 bash -o pipefail -c '
git show b77881f3bf6f14286ebb38533b6c5f55719c441f:public/audio/opus/music/radio.apero_hour.ogg |
tee >(sha256sum >&2) |
ffmpeg -v error -i pipe:0 -map 0:a:0 -f f32le pipe:1 |
node -e "
const n=48000*0.037*8;
let total=0, tail=Buffer.alloc(0);
process.stdin.on(\"data\",b=>{total+=b.length; tail=Buffer.concat([tail,b]).subarray(-n)});
process.stdin.on(\"end\",()=>{
 console.log({frames:total/8,seconds:total/8/48000,tailFrames:tail.length/8});
 for(let c=0;c<2;c++){
  let peak=0,sum=0;
  for(let i=c*4;i<tail.length;i+=8){const x=tail.readFloatLE(i);peak=Math.max(peak,Math.abs(x));sum+=x*x}
  console.log({channel:c,peak,peakDbFS:20*Math.log10(peak),rmsDbFS:10*Math.log10(sum/(tail.length/8))});
 }
});"
'
```

Exit 0:

```text
{ frames: 13585764, seconds: 283.03675, tailFrames: 1776 }
{
  channel: 0,
  peak: 1.401298464324817e-45,
  peakDbFS: -897.069387078664,
  rmsDbFS: -897.069387078664
}
{
  channel: 1,
  peak: 1.401298464324817e-45,
  peakDbFS: -897.069387078664,
  rmsDbFS: -897.069387078664
}
d71765f6597c8c5499a3a8aa19ebe69e8ce336abf4357fb921e0c2fdc16d1ed6  -

real	0m1.304s
user	0m1.257s
sys	0m0.431s

```
