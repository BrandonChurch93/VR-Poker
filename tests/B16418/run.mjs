// Run from repo root. No web server: every browser request terminates in this process.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const base = "52cfee69ec9ae9fd7a29951c972dccd6995f1fd0";
const git = (...args) => execFileSync("git",args,{maxBuffer:128*1024*1024});
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
git("diff","--exit-code",base,"--","src","public","config","script","sound","audio/FORMAT.json","package-lock.json");
const assets = new Map(), receipt = {};
for (const name of ["audio/manifest.json","audio/opus/decode-test.ogg",
  "audio/opus/sfx/money.jacket.1.ogg","audio/opus/sfx/money.jacket.2.ogg",
  "assets/men/donnie-body.rough.glb","assets/men/donnie-head.rough.glb"]) {
  const blob = git("rev-parse",base+":public/"+name).toString().trim();
  const bytes = git("cat-file","blob",blob);
  assert.equal(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),blob);
  if (name.startsWith("audio/")) assert.ok(bytes.equals(readFileSync("public/"+name)));
  assets.set("/"+name,bytes);
  receipt[name] = {blob,bytes:bytes.length,sha256:sha(bytes)};
}
console.log("input",JSON.stringify({base,head:git("rev-parse","HEAD").toString().trim(),receipt}));
const bundle = (await build({entryPoints:["tests/B16418/fixture.js"],platform:"browser",target:"chrome120",
  bundle:true,format:"esm",loader:{".ttf":"dataurl"},write:false,legalComments:"none"})).outputFiles[0].contents;
const browser = await chromium.launch({headless:true,args:["--disable-background-networking"]});
try {
  console.log("browser",browser.version(),"bundle-sha256",sha(bundle));
  const page = await browser.newPage({serviceWorkers:"block"});
  const errors = [], requests = new Map();
  page.on("pageerror",e=>{ console.error("pageerror",e.stack); errors.push(e.message); });
  page.on("console",m=>{ if (m.type()==="error" || m.text().startsWith("proof:")) console.log(m.text()); });
  const origin = "https://b16418.invalid";
  await page.route("**/*",async route=>{
    const u = new URL(route.request().url()), p=u.pathname;
    assert.equal(u.origin,origin);
    requests.set(p,(requests.get(p)??0)+1);
    if (p==="/") return route.fulfill({contentType:"text/html",body:'<!doctype html><button disabled>Start fixture</button><script type="module" src="/fixture.js"></script>'});
    if (p==="/fixture.js") return route.fulfill({contentType:"text/javascript",body:Buffer.from(bundle)});
    const file = assets.get(p) ?? (/^\/audio\/opus\/[a-zA-Z0-9_./ -]+\.ogg$/.test(p) ? readFileSync("public"+p) : null);
    if (!file) { errors.push("not allowed: "+p); return route.abort(); }
    return route.fulfill({contentType:p.endsWith(".json")?"application/json":p.endsWith(".ogg")?"audio/ogg":"model/gltf-binary",body:file});
  });
  await page.goto(origin,{timeout:90000});
  await page.waitForFunction(()=>typeof window.prepareFixture==="function",null,{timeout:30000});
  const meter=readFileSync("tests/B16418/meter.js","utf8");
  console.log("worklet-sha256",sha(meter));
  await page.evaluate(({input,meter})=>window.prepareFixture(input,meter),{input:receipt,meter});
  await page.locator("button").click();
  const result = await page.evaluate(()=>window.measurement);
  console.log("result",JSON.stringify(result));
  console.log("requests",JSON.stringify({unique:requests.size,assets:Object.fromEntries([...assets.keys()].map(p=>[p,requests.get(p)])),errors}));
  assert.deepEqual(errors,[]);
  assert.equal(result.starts.length,1);
  assert.equal(result.hashMatchedStarts,1);
  const [s] = result.starts;
  assert.equal(s.running,true);
  assert.equal(s.ended,true);
  assert.equal(s.panning,"HRTF");
  assert.ok(s.path.includes("AudioDestinationNode"));
  assert.equal(s.sha256,receipt[result.file].sha256);
  assert.ok(result.errorMm<5 && result.seatGapMm>50 && result.parameterErrorMm<.01);
  assert.equal(result.panner.channels.length,2);
  for (const meter of [result.source,result.panner]) {
    assert.ok(meter.frames>0 && meter.gaps===0 && meter.channels.length>0);
    for (const c of meter.channels) {
      assert.ok(Number.isFinite(c.sumSquares) && c.sumSquares>0 && c.peak>0);
      assert.ok(Number.isFinite(c.onsetMs) && c.onsetMs>=-0.1 && c.onsetMs<1000);
    }
  }
  assert.ok(result.unchanged && result.trusted && !result.hidden);
  console.log("PASS controlled native jacket only");
} finally {
  await browser.close();
}
