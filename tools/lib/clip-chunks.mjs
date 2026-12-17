// Transport for the *unmixed* chunks of one whole clip. Workers never acquire
// one another's locks: assign disjoint [first,end) index ranges externally.
// A receipt is a corruption check, not a signature. Exchange file hashes with
// known workers over the assignment channel; retain packets until acceptance.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, fsyncSync, linkSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { isDeepStrictEqual as equal } from "node:util";
import { findBrowser, root as repo } from "./paths.mjs";

const sha = (v) => createHash("sha256").update(v).digest("hex");
const jsonHash = (v) => sha(JSON.stringify(v));
const hex = (s) => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
const need = (ok, why) => { if (!ok) throw new Error("Clip chunks: " + why); };
const stem = (i) => "chunk-" + String(i).padStart(4, "0");
const ip = (v) => Number.isSafeInteger(v) && v >= 0;
const git = (...args) => execFileSync("git", args, { cwd:repo, encoding: "utf8" }).trim();

export function cleanHead() {
  const head = git("rev-parse", "HEAD");
  need(!git("status", "--porcelain"), "requires a clean checkout");
  return head;
}

export function chunkMode(o) {
  const modes = ["chunk-plan", "chunk-range", "assemble-chunks"].filter(k => k in o);
  if (!modes.length && !("plan-sha" in o)) return null;
  need(modes.length === 1, "choose one of --chunk-plan, --chunk-range FIRST:END, --assemble-chunks INBOX");
  const mode = modes[0];
  need(o.take && o.name && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(o.name) && !o.name.endsWith("_") && o.attached && !o.detached &&
    !o.fresh && !o.status && !o.dir && !o.sounds && !o.preset && !o.seed && !("from" in o) && !("seconds" in o) &&
    o.captions && !o["no-captions"] && o.shipped && o.tier === "preview" && o.format === "preview" && o.view === "eyes" &&
    o.chunk === "15", "requires named --take --view eyes --tier preview --format preview --captions --shipped --chunk 15 --attached; no fresh, alternate directory, offsets or overrides");
  need(mode === "chunk-plan" ? !("plan-sha" in o) : hex(o["plan-sha"]), "supply the exact --plan-sha from --chunk-plan");
  need(mode === "chunk-range" || !("max-chunks" in o), "--max-chunks is for workers only");
  return mode;
}

export function rangeOf(text, count) {
  need(/^(0|[1-9]\d*):[1-9]\d*$/.test(text), "range is FIRST:END (exclusive chunk indices)");
  const [first, end] = text.split(":").map(Number);
  need(first < end && end <= count, "empty or out-of-bounds range");
  return { first, end };
}

// Name and worker selection are deliberately not part of the request. A
// take's SHA includes all recorded slices, not just the seed and duration.
export const contractOf = (settings, plan) => {
  const binding = { version: 1, ...settings, planSha: jsonHash(plan) };
  return { binding, plan, id: jsonHash(binding) };
};

const plainDir = (dir) => need(realpathSync(dir) === resolve(dir) && lstatSync(dir).isDirectory(), "expected real directory: " + dir);
const plainFile = (file) => {
  const st = lstatSync(file);
  need(st.isFile() && st.size > 0 && st.size <= 64 * 1024 * 1024, "invalid packet or chunk file " + file);
  return readFileSync(file);
};

// A single link publishes both metadata and video at once, never overwriting
// another receipt. The temporary file lives outside the outbound directory.
function publish(file, bytes, replace = false) {
  const tmp = mkdtempSync(join(replace ? dirname(file) : dirname(dirname(file)), ".saving-"));
  try {
    const path = join(tmp, "data");
    const fd = openSync(path, "wx");
    try { writeFileSync(fd, bytes); fsyncSync(fd); } finally { closeSync(fd); }
    if (replace) renameSync(path, file);
    else linkSync(path, file);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

export const saveState = (dir, state) => publish(join(dir, "clip.state.json"), JSON.stringify(state, null, 2) + "\n", true);

// Raw MP4, with a bounded JSON header and a digest of the complete body.
export function pack(contract, row, mp4) {
  validateRow(contract, row);
  need(sha(mp4) === row.sha256, "video SHA mismatch");
  const header = Buffer.from(JSON.stringify({ contract: contract.id, row }));
  const size = Buffer.alloc(4);
  size.writeUInt32BE(header.length);
  const body = Buffer.concat([size, header, mp4]);
  return Buffer.concat([Buffer.from(sha(body), "hex"), body]);
}

export function unpack(contract, bytes) {
  need(bytes.length > 36 && sha(bytes.subarray(32)) === bytes.subarray(0,32).toString("hex"), "packet SHA mismatch");
  const end = 36 + bytes.readUInt32BE(32);
  need(end < bytes.length && end < 4 * 1024 * 1024, "invalid packet header");
  const header = JSON.parse(bytes.subarray(36,end).toString());
  need(header.contract === contract.id, "wrong plan, take, checkout, site, request or renderer");
  const row = header.row, video = bytes.subarray(end);
  validateRow(contract, row);
  need(row.sha256 === sha(video), "video SHA mismatch");
  return { row, video };
}

export function validateRow({ binding, plan, expected }, row) {
  const c = plan.chunks[row.index];
  need(ip(row.index) && c && c.index === row.index && row.from === c.from && row.frames === c.count &&
    row.file === stem(c.index) + ".mp4" && hex(row.sha256), "invalid absolute chunk, filename, offset, count or digest");
  need(Array.isArray(row.plates) && Array.isArray(row.words) && Array.isArray(row.mouths) && row.mouths.length === c.count &&
    Array.isArray(row.readings) && row.readings.length === c.count && Number.isFinite(row.drawSeconds) && row.drawSeconds >= 0, "missing frame evidence");
  let words = 0;
  const plates = [];
  for (let k = 0; k < c.count; k++) {
    const m = row.mouths[k], a = row.readings[k], frame = c.from + k;
    const tick = binding.startTick + frame * plan.ticksPerFrame;
    need(m.frame === frame && m.jaw && !Array.isArray(m.jaw) && typeof m.jaw === "object" &&
      Object.entries(m.jaw).every(([name,v]) => ["Sal","Vince","Donnie"].includes(name) && Number.isFinite(v) && v >= 0 && v <= 1), "invalid jaw at frame " + frame);
    need(a.frame === frame && a.tick === tick && a.captions === true && ip(a.plates) && ip(a.sounds) && hex(a.png) &&
      ip(a.men) && a.men === Object.keys(m.jaw).length, "bad reading at frame " + frame);
    if (frame === 0 || frame === plan.frames - 1) need(Array.isArray(a.standIns) && a.standIns.every(s=>typeof s==="string"), "missing endpoint stand-ins");
    if (expected) need(a.sounds === expected[frame].sounds && a.plates === expected[frame].plates, "wrong take evidence at frame " + frame);
    if (a.plates) plates.push(frame);
    if (a.sounds || a.plates) {
      const w = row.words[words++];
      need(w && w.frame === frame && w.tick === tick && w.sounds === a.sounds && Array.isArray(w.owed) &&
        w.namedBy === "speaker" && w.listed === a.plates && Array.isArray(w.plates) && w.plates.length === a.plates &&
        w.plates.every(b => typeof b.text === "string" && b.text.trim() && typeof b.lineId === "string" && typeof b.man === "string" &&
          ((b.box === null && b.seen === 0) || (Array.isArray(b.box) && b.box.length === 4 && b.box.every(Number.isFinite))) &&
          Number.isFinite(b.seen) && b.seen >= 0 && b.seen <= 1),
      "bad word or plate evidence at frame " + frame);
      if (expected) need(equal(w,expected[frame].word(w.plates)), "speech or lettering differs from the take at frame " + frame);
    }
  }
  need(words === row.words.length && equal(plates, row.plates), "inconsistent plate or word rows");
}

// Count decoded frames as well as packets. Independent closed GOPs with zero
// B-frames are the recorder's format; every timestamp must be exact.
export function checkMedia(file, contract, count, mixed = false) {
  const { width, height } = contract.binding, fps = contract.plan.fps;
  const result = spawnSync("ffprobe", ["-v","error","-count_frames","-show_entries",
    "stream=codec_type,codec_name,width,height,pix_fmt,has_b_frames,r_frame_rate,time_base,start_pts,duration_ts,nb_read_frames,channels,sample_rate:packet=stream_index,pts,dts,duration,flags",
    "-of","json",file], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  need(result.status === 0 && !result.stderr.trim(), "decode failure: " + (result.error ?? result.stderr));
  const { streams, packets } = JSON.parse(result.stdout);
  const [v,a] = streams;
  need(streams.length === (mixed ? 2 : 1) && v.codec_type === "video" && v.codec_name === "h264" && v.width === width && v.height === height &&
    v.pix_fmt === "yuv420p" && v.has_b_frames === 0 && v.r_frame_rate === fps + "/1" && v.time_base === "1/" + (fps * 512) &&
    v.start_pts === 0 && v.duration_ts === count * 512 && Number(v.nb_read_frames) === count, "wrong video or decoded count");
  const video = packets.filter(p => p.stream_index === 0);
  need(video.length === count && video[0].flags.includes("K") &&
    video.every((p,i) => p.pts === i*512 && p.dts === p.pts && p.duration === 512), "missing keyframe or bad video clock");
  if (mixed) {
    const audio = packets.filter(p => p.stream_index === 1);
    need(a.codec_name === "aac" && a.channels === 2 && a.sample_rate === "48000" && a.time_base === "1/48000" &&
      a.start_pts === 0 && a.duration_ts === count*48000/fps && audio[0].pts === -1024 && audio[0].flags.includes("D"), "wrong audio clock");
    let cursor = 0;
    for (const p of audio.slice(1)) {
      need(p.pts === cursor && p.dts === cursor && p.duration === Math.min(1024,a.duration_ts-cursor), "audio packet discontinuity");
      cursor += p.duration;
    }
    need(cursor === a.duration_ts, "incomplete audio");
  }
}

export function exportPart(dir, contract, row) {
  const file = join(dir, row.file);
  validateRow(contract, row);
  const data = pack(contract, row, plainFile(file));
  checkMedia(file, contract, row.frames);
  const packet = stem(row.index) + ".vpc";
  const folder = join(dir, "parts");
  plainDir(folder);
  publish(join(folder, packet), data);
  return { ...row, packetSha256: sha(data) };
}

// For workers, recover even a receipt published immediately before a crash
// between the atomic packet and state commits. Never silently forget a receipt.
export function readParts(folder, contract, destination = null) {
  plainDir(folder);
  const rows = new Map();
  for (const name of readdirSync(folder).sort()) {
    need(/^chunk-\d+\.vpc$/.test(name), "unexpected or duplicate inbox entry: " + name);
    const data = plainFile(join(folder, name));
    const { row, video } = unpack(contract, data);
    need(!rows.has(row.index) && name === stem(row.index) + ".vpc", "duplicate or misnamed chunk " + row.index);
    if (destination) {
      const file = join(destination, row.file);
      writeFileSync(file, video, { flag: "wx" });
      checkMedia(file, contract, row.frames);
    }
    rows.set(row.index, { ...row, packetSha256: sha(data) });
  }
  return [...rows.values()].sort((a,b) => a.index - b.index);
}

// Publish an import with a single directory rename. The destination is new;
// never merge a partial import into a live recorder's directory.
export function stageNew(dir, fill) {
  need(!existsSync(dir), "refusing to replace existing job");
  const tmp = mkdtempSync(join(dirname(dir), ".import-"));
  try {
    const result = fill(tmp);
    renameSync(tmp, dir);
    return result;
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

export function complete(folder, contract, destination) {
  const rows = readParts(folder, contract, destination);
  const missing = contract.plan.chunks.filter(c => !rows.some(r => r.index === c.index));
  need(!missing.length, "missing chunks: " + missing.map(c=>c.index).join(","));
  return rows;
}

export function verifyImported(dir, rows) {
  for (const d of rows) need(sha(plainFile(join(dir,d.file))) === d.sha256, "imported video changed: " + d.file);
}

export function reconcile(state, rows) {
  const byIndex = new Map(rows.map(d => [d.index,d]));
  need(byIndex.size === rows.length && new Set(state.done.map(d=>d.index)).size === state.done.length &&
    state.done.every(d=>equal(d, byIndex.get(d.index))), "completed packet missing or changed; recover it before resuming");
  state.done = rows;
  state.drawSeconds = rows.reduce((s,d)=>s+d.drawSeconds,0);
  if (!rows.length) return;
  const first = rows[0].readings[0], last = rows.at(-1).readings.at(-1);
  if (first.frame === 0) Object.assign(state,{ firstFrameSha256:first.png, captionsFirst:first.captions, standInsFirst:first.standIns });
  if (last.frame === state.plan.frames-1) Object.assign(state,{ lastFrameSha256:last.png, captionsLast:last.captions, standInsLast:last.standIns });
}

export async function withJobLock(dir, run) {
  mkdirSync(dirname(dir),{recursive:true});
  plainDir(dirname(dir));
  const file = dir + ".worker.lock";
  try { writeFileSync(file,String(process.pid),{flag:"wx"}); }
  catch (e) {
    if (e.code !== "EEXIST") throw e;
    throw new Error("Worker lock exists: " + file + ". Only remove a stale lock after verifying its PID stopped.");
  }
  try { return await run(); } finally { rmSync(file,{force:true}); }
}

export async function prepareChunks({ mode, o, name, dir, root, base, request, takeText, take:t, expected, plan, buildSite, siteHash, width, height, samples, sha256Of }) {
  const commit = cleanHead();
  need(commit.startsWith(base.commit) && base.commit.length >= 7 && t.format === "vr-poker-world-take" &&
    t.captions === true && ip(t.startTick) && t.clock.tickHz === 60 && t.clock.captureFps === 30 && !base.browser.startsWith("unknown") &&
    width === 1280 && height === 720 && samples === 4 && plan.fps === 30 && plan.chunk === 15 && plan.from === 0 &&
    plan.frames*2 === t.ticks && plan.chunks.at(-1).count === 15, "expected a clean, whole, captioned 1280x720 preview with complete 15-frame chunks");
  // The pinned browser may be executable but deliberately not readable.
  const settings = { commit, request, take:sha(takeText), startTick:t.startTick, browser:base.browser, executable:realpathSync(findBrowser()), node:process.version,
    ffmpeg:execFileSync("ffmpeg",["-version"],{encoding:"utf8"}).split("\n")[0], width, height, samples, view:o.view, tier:o.tier, format:o.format,
    shipped:true, captions:true, config:base.configSha256, look:base.lookSha256, helper:sha256Of(join(root,"tools/lib/clip-chunks.mjs")) };
  const worker = mode === "chunk-range", planOnly = mode === "chunk-plan";
  const range = worker ? rangeOf(o[mode],plan.chunks.length) : null;
  const work = join(root,"out/work");
  need(dirname(dir) === join(work,"clips"), "use default clips directory");
  mkdirSync(dirname(dir),{recursive:true});
  plainDir(dirname(dir));
  const existing = !planOnly && existsSync(dir);
  const stage = existing ? null : mkdtempSync(join(dirname(dir),".building-"));
  try {
    if (existing) plainDir(dir);
    const site = join(stage ?? dir,"site");
    if (existing) plainDir(site);
    const built = existing ? siteHash(site) : await buildSite(site);
    const contract = contractOf({...settings,site:built.sha256},plan);
    contract.expected = expected;
    need(cleanHead() === commit, "checkout changed during preparation");
    if (planOnly) {
      console.log(JSON.stringify({planSha:contract.id,binding:contract.binding,plan},null,2));
      return null;
    }
    need(contract.id === o["plan-sha"], "wrong --plan-sha, checkout, frozen site, settings or take");
    const folder = worker ? join(dir,"parts") : resolve(o[mode]);
    need(folder.startsWith(work + sep), "inbox must be inside out/work");
    let state;
    if (existing) {
      state = JSON.parse(plainFile(join(dir,"clip.state.json")));
      need(state.distributed?.id === contract.id && equal(state.distributed.binding,contract.binding) &&
        state.distributed.mode === mode && state.request === request && state.name === name &&
        plainFile(join(dir,"clip.plan.sha256")).toString() === contract.id &&
        state.site.sha256 === built.sha256 && state.site.commit === base.commit && equal(state.plan,plan) &&
        sha256Of(join(dir,"take.json")) === settings.take, "job changed; never restart under this name");
      const rows = readParts(folder,contract);
      if (!worker) {
        need(rows.length === plan.chunks.length && equal(rows,state.done),"inbox changed after import");
        verifyImported(dir,rows);
      }
      reconcile(state,rows);
    } else {
      state = stageNew(dir, tmp => {
        const s = { name, request, plan, done:[], now:null, started:base.made, pid:null, log:null, failed:null, finished:null, output:null,
          drawSeconds:0, distributed:{id:contract.id,binding:contract.binding,mode}, site:{...built,commit:base.commit,built:base.made},
          take:{preset:t.preset,seed:t.seed,sha256:settings.take} };
        if (worker) mkdirSync(join(tmp,"parts"));
        else reconcile(s,complete(folder,contract,tmp));
        renameSync(site,join(tmp,"site"));
        writeFileSync(join(tmp,"take.json"),takeText);
        writeFileSync(join(tmp,"clip.plan.sha256"),contract.id);
        saveState(tmp,s);
        return s;
      });
    }
    return { contract, range, state, worker };
  } finally { if (stage) rmSync(stage,{recursive:true,force:true}); }
}
