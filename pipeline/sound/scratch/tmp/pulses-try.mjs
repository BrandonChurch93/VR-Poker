import { laughPulses } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
for (const k of ["a-shipped","b-take3-whole","c-take2-cut"]) {
  const c = decode(`/home/user/workspace/VR-Poker/audio/trials/laugh9/${k}/cuts/C6.21.wav`);
  const p = laughPulses(c.mono, c.rate);
  console.log(k, c.seconds, p.length);
  console.log(p.map((x) => `${x.start}-${x.peak}-${x.end} ${x.level}(${x.underLoudest})`).join("  "));
}
