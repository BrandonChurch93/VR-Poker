import { readFileSync, writeFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const T = "/tmp/look/tt23", S = "/tmp/look/send/tt23", J = "/tmp/look/mend/tt23/join";
const [name, written] = process.argv.slice(2), OUT = `${S}/one69/${name}.mp4`;
const { twoChannels } = await import(`${T}/tools/lib/cardvideo.mjs`);
const { truePeakDb, integratedLufs } = await import(`${T}/tools/lib/mixer.mjs`);
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
const j = JSON.parse(readFileSync(`${J}/join-69.json`, "utf8")), cut = JSON.parse(readFileSync(`${J}/cut8b.json`, "utf8")), proved = JSON.parse(readFileSync(`${J}/remix.json`, "utf8"));
if (sha(OUT) !== j.fileSha256) throw new Error("the file is not the one join.mjs wrote");
const back = twoChannels(OUT), n = j.samples, FR = n / 1600;
const db = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += back[0][i] ** 2 + back[1][i] ** 2; return +(10 * Math.log10(s / (2 * (b - a)))).toFixed(2); };
const pk = (a, b) => { let p = 0; for (let i = a; i < b; i++) p = Math.max(p, Math.abs(back[0][i]), Math.abs(back[1][i])); return +(20 * Math.log10(p)).toFixed(2); };
const at0 = j.parts.map((p) => ({ row: p.row, truePeakDb: p.atGain0AfterTheCoder }));
const ff = (args) => execFileSync("ffprobe", ["-v", "error", ...args, OUT]).toString().trim().split("\n");
const eb = execFileSync("ffmpeg", ["-nostats", "-hide_banner", "-i", OUT, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"], { stdio: ["ignore", "pipe", "pipe"], encoding: "buffer" });
const TREE = { "1": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "1b": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "2": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "3": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "4": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4" };
const WHAT = { "1": "seed 3, the made-up player plays on (scratch preset): B12.05 to B12.07", "1b": "seed 3, the page's own keys.offer, nobody plays on: B12.05, B12.06, B12.07", "2": "D2.79, Sal", "3": "C5.05, Vince", "4": "E4.09, Donnie", "5": "A10.23, Sal", "6": "A7.12, Sal", "7": "D1.106, Vince", "8": "C10.11, Donnie; cut after its frame 68 (B2070 (2))" };
const rec = {
  what: "Test Talk 23 as ONE file, the one that goes out (the lead's B2040 (3), (4) and B2070 (2): row 8 cut after its frame 68): rows 1, 1b, 2, 3, 4, then 5, 6, 7, 8, end to end, no fade across a seam, one gain for the whole, the sound coded once.",
  written, agent: "sound_owner_ninth",
  file: { name: `${name}.mp4`, bytes: statSync(OUT).size, sha256: j.fileSha256, frames: FR, seconds: +(FR / 30).toFixed(4), fps: 30, format: "1280x720", tier: "rough", probe: ff(["-show_entries", "stream=codec_name,width,height,r_frame_rate,duration,nb_frames,sample_rate,channels", "-of", "csv=p=0"]),
    video: "h264: the nine clips' own picture streams copied as the clip tool drew them (no second coding of the picture); row 8's stream stops after its frame 68",
    audio: "aac 48000 Hz stereo, 192 kb/s: each row's mix before the coder (PCM), set end to end and coded ONCE after one gain; the clips' own AAC tracks are not used" },
  trees: { inWords: "Both are SCRATCH trees, never pushed, on no branch, NOT merged with main. Rows 1 to 4: the join's ac15096738ab71873c52fa4b210fac7a60d945be with the page's e28cb2754b3f8a498796a5831259277569f64c5e and the sound's 04ba7e966ea370db4f2627bd9a7f8458d1e25b2c laid on it, then two scratch commits (take makers, the scratch preset). Rows 5 to 8: the same with the faces' 7d6df7bd6f2e028c4dbeb71ffc2b2d8172ca8b2c merged in (the lead's B2015 (4)).",
    rows1to4: "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", rows5to8: "112bee786c0f45d82d337a3c9bf2c0251da9f9ef" },
  heads: { note: "path and git blob of each head file; the same blobs on both trees", sal: ["public/assets/men/sal-head.rough.glb", "9a9ba35141a503ee4c034ef15f0f98ba638e47d8"], vince: ["public/assets/men/vince-head.rough.glb", "9d97546851b6b11b0c2836bd6c69801ad70da829"], donnie: ["public/assets/men/donnie-head.rough.glb", "f0d99bea3e9813667a6a51f9920cfd1038f14854"] },
  rows: j.parts.map((p) => ({ row: p.row, what: WHAT[p.row], tree: TREE[p.row] ?? "112bee786c0f45d82d337a3c9bf2c0251da9f9ef", firstFrameInTheFile: p.firstFrameInTheJoin, frames: p.frames, firstSecond: +(p.firstFrameInTheJoin / 30).toFixed(4), seconds: +(p.frames / 30).toFixed(4),
    clip: p.clip, clipSha256: sha(`${S}/${p.clip}`), framesOfTheClipUsed: `0 to ${p.frames - 1} of ${p.clipFrames}`, takeFramesDrawn: { from: p.clipFrom, frames: p.clipFrames },
    rowsOwnGainDb: p.rowGainDb, mixBeforeTheCoderSha256: p.mixBeforeTheCoderSha256, readBackInTheFile: p.readBack })),
  sound: {
    theOneGainDb: j.theOneGainDb,
    theOneGainInWords: `${j.theOneGainDb} dB on the whole, after the rows were set end to end; nothing else (no limiter, no fade, no gain of its own for any row beyond the gain its own clip already had: ${j.parts.map((p) => `row ${p.row} ${p.rowGainDb}`).join(", ")} dB, each the mixer's own for that clip).`,
    whyNot0: `With no gain the whole read back from the coder at ${j.tries[0].readBackTruePeakDb} dB true peak, over mix.truePeakMaxDb ${j.maxDb} dB (before the coder ${j.tries[0].handedTruePeakDb}). The tree's own holdPeak (tools/lib/cardvideo.mjs, the call the clip tool makes) lowered the one gain by the overshoot and ${j.marginDb} dB and read back again until it held.`,
    tries: j.tries, truePeakByRowAtGain0AfterTheCoder: at0,
    readBack: { by: "the tree's own meters (tools/lib/mixer.mjs) on the file's decoded sound", lufs: j.readBackOfTheFile.lufs, truePeakDb: j.readBackOfTheFile.truePeakDb, samplesHanded: n, samplesDecoded: back[0].length, samplesNote: `The coder works in frames of 1,024 samples: decoded whole, the sound is ${back[0].length - n} samples (${((back[0].length - n) / 48).toFixed(1)} ms) longer than the ${n} handed to it, the coder's own filling after the last sample; the file's own times give picture and sound the same 37.8 s. Those samples: highest ${pk(n, back[0].length)} dB.`, highestSample: j.readBackOfTheFile.highestSample,
      byFfmpegEbur128: eb.toString().length ? eb.toString() : execFileSync("sh", ["-c", `ffmpeg -nostats -hide_banner -i "${OUT}" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I:|Peak:|LRA:)" | tr -s " " | tr "\\n" ";"`]).toString().trim() },
    beforeTheCoderAtGain0: j.beforeTheCoderAtGain0, pcmSha256: j.allWavSha256,
    seams: "No fade across a seam: each row's samples stand as mixed, the next row's first sample after the last of the one before.",
  },
  row8Cut: {
    asked: "the cut after frame 68, row 8 at 69 frames (B2070 (2)): a file for Brandon does not end 0.083 s into the next line", done: "frames 0 to 68 of 75 kept: 69 frames, 2.3 s, 110,400 samples",
    levelAtTheCutInTheFile: { what: "MEASURED on the file's decoded sound up to the last sample handed to the coder, dB of the mean square of both channels (full scale 0), not LUFS", last50msDb: db(n - 2400, n), last250msDb: db(n - 12000, n), lastSampleDb: pk(n - 1, n), highestSampleInLast50msDb: pk(n - 2400, n) },
    whatSoundsAtTheCutBeforeTheOneGain: { what: "MEASURED on the row's mix before the coder at the row's own gain, each part mixed apart; the file is these less the one gain", ...cut.cuts["after frame 68"] },
    finding: `E3.04 begins on tick ${cut.E304BeginsOnTick} of the take and the cut is at tick 138, so ${cut.E304FromItsStartToFrame68.samples} samples (${cut.E304FromItsStartToFrame68.seconds} s) of its file are under the end: mean ${cut.E304FromItsStartToFrame68.levelDb} dB, highest sample ${cut.E304FromItsStartToFrame68.peakDb} dB before the one gain, against ${cut.restInThoseSamples.levelDb} dB mean and ${cut.restInThoseSamples.peakDb} dB highest for everything else in the same samples. C10.11's own part in the last 50 ms is ${cut.cuts["after frame 68"]["C10.11"].last50msDb} dB. The last frame shows C10.11's plate; no frame shows E3.04's.`,
    theCutSentBefore: { what: "the file sent at 8:26 PM MT, cut after frame 70 (sha256 fca251136fd80af02a9c8a501990b38150678f526c81e2c501814ca594cf5e1c), is NOT the one that goes out", ...cut.cuts["after frame 70"] },
  },
  proof: {
    picture: `MEASURED: the md5 of each of the file's ${FR} decoded frames is the md5 of the same frame decoded from its clip, in order (${FR} of ${FR}), and of the same frame of the file sent at 8:26 PM MT. ${FR} packets, each 1/30 s after the one before, 79 key frames.`,
    sound: `MEASURED: the kept sound.wav of each row was gone (my fault, below), so each row's mix before the coder was made again from the row's take (sha256 as the clip's record names) by the clip tool's own two calls (mixTake, holdPeak). Each made-again mix, put through the clip tool's coder call, gave the same audio packets as the row's clip: md5 of the packets the same for 9 of 9 rows. The gain and the trim of each are the record's (trim 0 on all nine).`,
    perRow: proved.map((p) => ({ row: p.n, packetsMd5OfTheMixMadeAgain: p.codedMd5, packetsMd5OfTheClip: p.clipAudioMd5, same: p.sameAudioPacketsAsTheClip })),
    lookedAt: "Every frame, not every fifth. The file's 15 sheets of 10 by 8 tiles (frame numbers on each) were made again: sheets 1 to 14 (frames 0 to 1,119) are the same bytes as the 14 sheets looked at whole for the file sent at 8:26 PM MT; frames 1,120 to 1,133 were looked at again at 640 by 360 each: every one shows C10.11's plate with its words (\"Why me?\"), the last frame among them; no black, torn or doubled frame. Seams on frames 213, 555, 724, 790, 966, 996, 1,025 and 1,065. On the 10 by 8 sheets a plate is seen as a plate but its letters are not read; the letters were read per clip before, and the frames are the same by md5.",
  },
  howItWasMade: ["remix.mjs: each row's mix before the coder made again and proven against its clip's audio packets", "join.sh: row 8's picture stream copied to its frame 68; the nine picture streams set end to end by ffmpeg's concat with -c:v copy", "join2.mjs: the nine mixes end to end (row 8 to 110,400 samples), holdPeak for the one gain, one coding: -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart", "cut8b.mjs: the level at row 8's cut, each part mixed apart"],
  unknown: ["How any of it sounds, the seams and row 8's cut among it: nobody in the build can hear.", "How the mouths look while speaking.", "How the gap sits by ear: Brandon's word (B1963 (1))."],
  credits: "22,974 of 25,000 before and after; no paid call.",
  faults: ["The kept sound.wav of all nine rows was gone when B2040 came: I removed each row's working folder to hold the clip tool's 5 GB floor. The sound is therefore made again from the takes and proven, not the kept files. From now each row's sound.wav is kept until the lead has taken the join (B2070 (3)).", "The first file (8:26 PM MT) was cut after frame 70 as B2040 (3) worded it and so ended 0.083 s into E3.04; I said so with it, but had not read the take for where E3.04 begins before I cut.", "At 8:20 PM MT I told the lead my chains had removed the PNG frames; written from memory and wrong: tools/clip.mjs removes each chunk's frames itself once the chunk is coded.", "The one gain is not 0: set end to end, the whole read back 0.19 dB over the limit after the coder though each clip alone was under it (rows 4 and 1b read -0.81 and -0.90 dB inside the whole)."],
};
writeFileSync(`${S}/one69/${name}.record.json`, JSON.stringify(rec, null, 1)); console.log(JSON.stringify({ lvl: rec.row8Cut.levelAtTheCutInTheFile, at0, eb: rec.sound.readBack.byFfmpegEbur128, bytes: rec.file.bytes, probe: rec.file.probe }));
