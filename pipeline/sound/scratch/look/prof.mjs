import { spawnSync } from "node:child_process";
const wav = process.argv[2];
const raw = spawnSync("ffmpeg", ["-v","error","-i",wav,"-f","s16le","-ac","1","-ar","48000","-"], {maxBuffer:1<<28}).stdout;
const s = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset+(raw.length&~1)));
let top=0; for (const x of s) top=Math.max(top,Math.abs(x));
const out=[]; const step=1440; // 30 ms
for (let i=0;i<s.length;i+=step){let m=0;for(let k=i;k<Math.min(s.length,i+step);k++)m=Math.max(m,Math.abs(s[k]));out.push(Math.round(20*Math.log10(Math.max(1,m)/top)));}
console.log(wav.split("/").pop(), "peak", (20*Math.log10(top/32768)).toFixed(1), "dBFS; per 30 ms, dB under the take's peak:\n", out.join(" "));
