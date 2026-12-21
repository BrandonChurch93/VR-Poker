// Start 3 FINAL. One paired 48 kHz render; no network, playback or audio export.
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync, statfsSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const disk = statfsSync(".");
assert(disk.bavail * disk.bsize >= 5 * 2**30);
assert.equal(git("status","--porcelain"), "");
assert.equal(git("rev-parse","HEAD^"), "d8a7906215f926f64056f2ef6f153a3d72aac60a");
console.log(git("rev-parse","HEAD"), git("rev-parse","HEAD:src/sound/player.ts"));
const files = {};
for (const [id,path,sha] of [
  ["tape.donnie","opus/music/tape.donnie.ogg","33e4924cd0af2a5be571a271cc2ae8079a120c52a10362a627f805d4e3e6bb61"],
  ["tape.hiss","opus/sfx/tape.hiss.ogg","bf617b91c1016b114a68636392e2a83fc96a123ff66a1088192564665481def6"],
  ["manifest","manifest.json","60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a"]
]) {
  const file = "public/audio/" + path, bytes = readFileSync(file);
  const blob = git("hash-object",file);
  assert.equal(blob,git("rev-parse","HEAD:"+file));
  assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
  console.log(id,blob,sha);
  files[id] = id === "manifest" ? JSON.parse(bytes).items : bytes.toString("base64");
}
const result = await build({
  entryPoints:["tests/B15858/pair.mjs"], bundle:true, write:false, platform:"browser",
  format:"esm", target:"es2022", define:{"import.meta.env.BASE_URL":'"/"'},
  plugins:[{name:"no-lazy-graphics",setup(b) {
    b.onResolve({filter:/.*/}, a => a.kind === "dynamic-import" ? {path:a.path,external:true} : undefined);
  }}],
});
const browser = await chromium.launch({headless:true,args:["--disable-background-networking","--disable-component-update","--disable-sync","--mute-audio"]});
try {
  console.log(browser.version());
  const page = await browser.newPage();
  await page.context().setOffline(true);
  const report = await page.evaluate(async ({code,files}) => {
    const url = URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
    return (await import(url)).pair(files);
  }, {code:result.outputFiles[0].text,files});
  console.log(JSON.stringify(report));
  if (!report.pass) process.exitCode = 1;
} finally {
  await browser.close();
}
