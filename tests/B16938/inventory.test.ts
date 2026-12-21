import { expect, it } from "vitest";
import { join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { verifyGesture } from "../B16829/inventory";
import { audio, delta, face, fixture, grant, json, sha } from "../B16933/packet";

const stem = "audio/voice/cuts/F1.42";
const level = delta.voice.source;
const opus = delta.voice.files.opus, mp3 = delta.voice.files.mp3;
const corrupt = (file: string) => {
  const b = readFileSync(file);
  b[b.length-1] ^= 1;
  writeFileSync(file,b);
};
const edit = (file: string, change: (v: any) => void) => {
  const value = json(file);
  change(value);
  writeFileSync(file,JSON.stringify(value));
};

it.each([stem+".wav",level,opus.file,mp3.file,opus.timing,mp3.timing])("refuses changed bytes: %s", name => {
  const {root,close} = fixture();
  try {
    corrupt(join(root,name));
    expect(() => verifyGesture(root,grant)).toThrow();
  } finally { close(); }
});
it.each(["gain","both paths","piece only","raw repin","owner","alias","false hold","timing"])("refuses changed %s", mode => {
  const {root,close} = fixture();
  try {
    edit(join(root,audio), raw => {
      const p = raw.items[grant.id].pieces[0];
      const v = raw.record.voice.find((r: {id:string}) => r.id === grant.id);
      if (mode === "gain") v.gainDb = -.3;
      if (mode === "both paths") p.source = v.source = stem+".wav";
      if (mode === "piece only") p.source = stem+".wav";
      if (mode === "owner") v.speaker = "Sal";
      if (mode === "alias") p.file = "voice/F1.42."+sha(join(root,level));
      if (mode === "false hold") v.peakHold = { held:false };
      if (mode === "timing") v.timing.sound.from = .04;
    });
    const a = mode === "raw repin" ? {...grant,cut:sha(join(root,level))} : grant;
    expect(() => verifyGesture(root,a)).toThrow();
  } finally { close(); }
});
it.each(["raw stamp","arbitrary","missing full","wrong full tail","wrong side","linked side lie","linked PCM lie"])("refuses %s", mode => {
  const {root,close} = fixture();
  try {
    const baked = join(root,face), pcm = join(root,level);
    if (mode === "linked PCM lie") corrupt(pcm);
    if (mode === "linked side lie") for (const f of [opus,mp3])
      edit(join(root,f.timing),side => { side.bursts[0][0] += .01; });
    edit(baked,b => {
      if (mode === "raw stamp") b.made.sound = grant.cut.slice(0,16);
      if (mode === "arbitrary") b.made.sound = "f".repeat(16);
      if (mode === "missing full") delete b.made.pcmSha256;
      if (mode === "wrong full tail") b.made.pcmSha256 = sha(pcm).slice(0,63)+"0";
      if (mode === "wrong side") b.timing.sha = sha(join(root,stem+".json")).slice(0,16);
      if (mode === "linked side lie") b.timing.sha = sha(join(root,opus.timing)).slice(0,16);
      if (mode === "linked PCM lie") b.made.sound = sha(pcm).slice(0,16);
    });
    expect(() => verifyGesture(root,grant)).toThrow();
  } finally { close(); }
});
