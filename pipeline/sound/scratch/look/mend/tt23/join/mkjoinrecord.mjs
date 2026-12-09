import { readFileSync, writeFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const T = "/tmp/look/tt23", S = "/tmp/look/send/tt23", J = "/tmp/look/mend/tt23/join";
const [name, written] = process.argv.slice(2), OUT = `${S}/one/${name}.mp4`;
const { twoChannels } = await import(`${T}/tools/lib/cardvideo.mjs`);
const { truePeakDb, integratedLufs } = await import(`${T}/tools/lib/mixer.mjs`);
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
const j = JSON.parse(readFileSync(`${J}/join.json`, "utf8")), cut = JSON.parse(readFileSync(`${J}/cut8.json`, "utf8")), proved = JSON.parse(readFileSync(`${J}/remix.json`, "utf8"));
if (sha(OUT) !== j.fileSha256) throw new Error("the file is not the one join.mjs wrote");
const back = twoChannels(OUT), n = back[0].length;
const db = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += back[0][i] ** 2 + back[1][i] ** 2; return +(10 * Math.log10(s / (2 * (b - a)))).toFixed(2); };
const pk = (a, b) => { let p = 0; for (let i = a; i < b; i++) p = Math.max(p, Math.abs(back[0][i]), Math.abs(back[1][i])); return +(20 * Math.log10(p)).toFixed(2); };
const g0 = twoChannels(`${J}/try0.mp4`);
const at0 = j.parts.map((p) => { const a = p.firstFrameInTheJoin * 1600, b = a + p.samples; return { row: p.row, truePeakDb: +truePeakDb([g0[0].slice(a, b), g0[1].slice(a, b)]).toFixed(2) }; });
const ff = (args) => execFileSync("ffprobe", ["-v", "error", ...args, OUT]).toString().trim().split("\n");
const eb = execFileSync("ffmpeg", ["-nostats", "-hide_banner", "-i", OUT, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"], { stdio: ["ignore", "pipe", "pipe"], encoding: "buffer" });
const TREE = { "1": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "1b": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "2": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "3": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", "4": "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4" };
const WHAT = { "1": "seed 3, the made-up player plays on (scratch preset): B12.05 to B12.07", "1b": "seed 3, the page's own keys.offer, nobody plays on: B12.05, B12.06, B12.07", "2": "D2.79, Sal", "3": "C5.05, Vince", "4": "E4.09, Donnie", "5": "A10.23, Sal", "6": "A7.12, Sal", "7": "D1.106, Vince", "8": "C10.11, Donnie; cut at the row's end" };
const rec = {
  what: "Test Talk 23 as ONE file (the lead's B2040 (3), (4)): rows 1, 1b, 2, 3, 4, then 5, 6, 7, 8, end to end, no fade across a seam, one gain for the whole, the sound coded once.",
  written, agent: "sound_owner_ninth",
  file: { name: `${name}.mp4`, bytes: statSync(OUT).size, sha256: j.fileSha256, frames: 1136, seconds: +(1136 / 30).toFixed(4), fps: 30, format: "1280x720", tier: "rough", probe: ff(["-show_entries", "stream=codec_name,width,height,r_frame_rate,duration,nb_frames,sample_rate,channels", "-of", "csv=p=0"]),
    video: "h264: the nine clips' own picture streams copied as the clip tool drew them (no second coding of the picture); row 8's stream stops after its frame 70",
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
    readBack: { by: "the tree's own meters (tools/lib/mixer.mjs) on the file's decoded sound", lufs: j.readBackOfTheFile.lufs, truePeakDb: j.readBackOfTheFile.truePeakDb, samples: n, highestSample: j.readBackOfTheFile.highestSample,
      byFfmpegEbur128: eb.toString().length ? eb.toString() : execFileSync("sh", ["-c", `ffmpeg -nostats -hide_banner -i "${OUT}" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I:|Peak:|LRA:)" | tr -s " " | tr "\\n" ";"`]).toString().trim() },
    beforeTheCoderAtGain0: j.beforeTheCoderAtGain0, pcmSha256: j.allWavSha256,
    seams: "No fade across a seam: each row's samples stand as mixed, the next row's first sample after the last of the one before.",
  },
  row8Cut: {
    asked: "cut at the row's end, frames 71 to 74 left out (B2040 (3))", done: "frames 0 to 70 of 75 kept: 71 frames, 2.3667 s, 113,600 samples",
    levelAtTheCutInTheFile: { what: "MEASURED on the file's decoded sound, dB of the mean square of both channels (full scale 0), not LUFS", last50msDb: db(n - 2400, n), last250msDb: db(n - 12000, n), lastSampleDb: pk(n - 1, n), highestSampleInLast50msDb: pk(n - 2400, n) },
    whatSoundsAtTheCutBeforeTheOneGain: { what: "MEASURED on the row's mix before the coder at the row's own gain, each part mixed apart; the file is these less the one gain", ...cut.cuts["after frame 70"] },
    finding: `The next row of the take, E3.04, begins to sound on tick ${cut.E304BeginsOnTick} (the middle of frame 68), three frames before its plate first shows (frame 71). The cut after frame 70 therefore keeps its first ${cut.E304FromItsStartToFrame70.seconds} s: mean ${cut.E304FromItsStartToFrame70.levelDb} dB, highest sample ${cut.E304FromItsStartToFrame70.peakDb} dB before the one gain. C10.11's own part in the last 50 ms is ${cut.cuts["after frame 70"]["C10.11"].last50msDb} dB. No frame of the file shows E3.04's plate.`,
    aCutAfterFrame67or68: { what: "NOT made; MEASURED for the choice. After frame 68 (tick 138) E3.04's part is under -86 dB.", ...cut.cuts["after frame 68"] },
  },
  proof: {
    picture: "MEASURED: the md5 of each of the file's 1,136 decoded frames is the md5 of the same frame decoded from its clip, in order (1,136 of 1,136). 1,136 packets, each 1/30 s after the one before, 79 key frames.",
    sound: `MEASURED: the kept sound.wav of each row was gone (my fault, below), so each row's mix before the coder was made again from the row's take (sha256 as the clip's record names) by the clip tool's own two calls (mixTake, holdPeak). Each made-again mix, put through the clip tool's coder call, gave the same audio packets as the row's clip: md5 of the packets the same for 9 of 9 rows. The gain and the trim of each are the record's (trim 0 on all nine).`,
    perRow: proved.map((p) => ({ row: p.n, packetsMd5OfTheMixMadeAgain: p.codedMd5, packetsMd5OfTheClip: p.clipAudioMd5, same: p.sameAudioPacketsAsTheClip })),
    lookedAt: "Every one of the 1,136 frames looked at on 15 sheets of 10 by 8 tiles with the frame's number on each (not every fifth): the rows stand in the order asked, each seam falls on the frame named above (213, 555, 724, 790, 966, 996, 1,025, 1,065), no black, torn or doubled frame, the last frame is row 8's frame 70 with no plate. At that tile size a plate is seen as a plate but its letters are not read; the letters were read per clip before (each clip's own record and Test Talk 23's record), and the frames are the same by md5.",
  },
  howItWasMade: ["remix.mjs: each row's mix before the coder made again and proven against its clip's audio packets", "join.sh: row 8's picture stream copied to its frame 70; the nine picture streams set end to end by ffmpeg's concat with -c:v copy", "join.mjs: the nine mixes end to end (row 8 to 113,600 samples), holdPeak for the one gain, one coding: -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart", "cut8.mjs: the level at row 8's cut, each part mixed apart"],
  unknown: ["How any of it sounds, the seams and row 8's cut among it: nobody in the build can hear.", "How the mouths look while speaking.", "How the gap sits by ear: Brandon's word (B1963 (1))."],
  credits: "22,974 of 25,000 before and after; no paid call.",
  faults: ["The kept sound.wav of all nine rows was gone when B2040 came: I removed each row's working folder after its clip and record were copied, to hold the clip tool's 5 GB floor. The sound is therefore made again from the takes and proven, not the kept files.", "The PNG frames are never kept: READ in tools/clip.mjs after the file was sent, the clip tool removes each chunk's frames as soon as the chunk is coded and the chunks once the clip is written, so a clip's own picture stream is the one coding of its frames and the only picture there is without a second draw (Test Talk 22's was the same). At 8:20 PM MT I told the lead my chains had removed the frames; that was written from memory and was wrong.", "The one gain is not 0: set end to end, the whole read back 0.19 dB over the limit after the coder though each clip alone was under it: in the whole, rows 4 and 1b read back -0.81 and -0.90 dB after the coder where their own clips read -1.17 and -1.25 (the same samples fall on other frames of the coder). I did not foresee it; it is why the gain is -0.48 dB and not 0."],
};
writeFileSync(`${S}/one/${name}.record.json`, JSON.stringify(rec, null, 1)); console.log(JSON.stringify({ lvl: rec.row8Cut.levelAtTheCutInTheFile, at0, eb: rec.sound.readBack.byFfmpegEbur128, bytes: rec.file.bytes, probe: rec.file.probe }));
