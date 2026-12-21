// Run from repository root: node tests/B16777/replay.mjs <new output directory>
// Requires the B16773 evidence commit locally. No network or file server.
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const base="0af3f6419aff512098280419ce3f97e7a6f5c64b", trace="8b7d86a2cc242e61ee79d97e7b3206e2a826bdde";
const out=process.argv[2];
mkdirSync(out);
const git=path=>execFileSync("git",["cat-file","blob",path],{maxBuffer:16000000});
const sha=b=>createHash("sha256").update(b).digest("hex");
const log=git(trace+":tests/B16773/B16773-j3.log");
assert.equal(sha(log),"cc8da202a91d3776ae27de1736c6fae54230dd81f7b15dcf3f69e88058cf5bce");
const [ordinary,full]=log.toString().split("B16773 physical ").slice(1,3).map(x=>JSON.parse(x.split("\n")[0]));
assert(full.defer&&full.others===48&&ordinary.others===47);
assert.deepEqual(full.rows,ordinary.rows);
const rows=full.rows.filter(x=>x.tick>=461);
assert.deepEqual(rows.map(x=>x.tick),[461,473,512,696,708,742]);
const manifest=JSON.parse(git(base+":public/audio/manifest.json"));
manifest.items=Object.fromEntries(["spray.stream","spray.burst"].map(id=>[id,manifest.items[id]]));
const files={};
for(const {dir,ext,probe} of Object.values(manifest.sets)){
  for(const f of [probe,...Object.values(manifest.items).flatMap(x=>x.pieces.map(p=>p.file))]){
    const url="audio/"+dir+"/"+f+"."+ext,b=git(base+":public/"+url);
    console.log(url,b.length,sha(b));
    files[url]=b.toString("base64");
  }
}
console.log({base,trace,sha:sha(log),rows});
const script=await build({entryPoints:["tests/B16777/render.js"],bundle:true,platform:"browser",write:false,define:{"import.meta.env.BASE_URL":JSON.stringify("/")}});
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
let failed=false;
try {
  console.log(browser.version());
  const page=await browser.newPage();
  page.on("console",x=>console.log(x.text()));
  page.on("pageerror",x=>console.error(x));
  await page.route("**/*",r=>r.request().url()==="https://localhost/"?r.fulfill({contentType:"text/html",body:"<!doctype html>"}):r.abort());
  await page.goto("https://localhost/");
  await page.addScriptTag({content:script.outputFiles[0].text});
  for(const codec of ["opus","mp3"]){
    const {report,pcm}=await page.evaluate(x=>window.replay(x),{files,manifest,rows,samples:full.samples,codec});
    console.log(JSON.stringify(report));
    const audio=Buffer.from(pcm,"base64"),header=Buffer.alloc(44);
    header.write("RIFF");header.writeUInt32LE(audio.length+36,4);header.write("WAVEfmt ",8);
    header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22);
    header.writeUInt32LE(48000,24);header.writeUInt32LE(192000,28);header.writeUInt16LE(4,32);
    header.writeUInt16LE(16,34);header.write("data",36);header.writeUInt32LE(audio.length,40);
    const wav=Buffer.concat([header,audio]);
    console.log(codec,"stereo PCM16",wav.length,sha(wav));
    writeFileSync(out+"/"+codec+".wav",wav,{flag:"wx"});
    if(report.errors.length) failed=true;
  }
} finally { await browser.close(); }
assert(!failed,"See report.errors");
