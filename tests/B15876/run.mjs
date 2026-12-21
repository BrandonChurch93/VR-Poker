// One browser invocation. No server, public URL, file output or external requests.
import { build } from "esbuild";
import { launch } from "../../tools/lib/browser.mjs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { statfsSync } from "node:fs";
import assert from "node:assert/strict";

const git = (...args) => execFileSync("git", args, {
  maxBuffer: 32 * 1024 * 1024, env: {...process.env, GIT_NO_LAZY_FETCH:"1"},
});
const line = (...args) => git(...args).toString().trim();
const free = () => {
  const s = statfsSync(".");
  const bytes = s.bavail * s.bsize;
  assert(bytes >= 5 * 2 ** 30);
  return bytes;
};
const base = "104552abb731e29e580512f67d25a6c6df0fbbf5";
assert.match(base ?? "", /^[0-9a-f]{40}$/);
assert.equal(line("status","--porcelain"), "");
assert.equal(line("merge-base",base,"HEAD"), base);
assert.equal(line("diff","--name-only",base,"HEAD","--",".",":!tests/B15876"), "");
console.log(JSON.stringify({base, head:line("rev-parse","HEAD"), player:line("rev-parse","HEAD:src/sound/player.ts"), free:free()}));
const files = new Map();
const keep = path => {
  const bytes = git("show", base + ":public/audio/" + path);
  files.set("/audio/" + path, bytes);
  console.log(JSON.stringify({path, bytes:bytes.length, sha256:createHash("sha256").update(bytes).digest("hex")}));
  return bytes;
};
const list = JSON.parse(keep("manifest.json"));
for (const set of Object.values(list.sets)) {
  for (const file of [set.probe, ...["camera.shot","camera.print","camera.charge","clip.on","clip.off"].flatMap(id => list.items[id].pieces.map(p => p.file))])
    keep(set.dir + "/" + file + "." + set.ext);
}
const {outputFiles} = await build({
  entryPoints:["tests/B15876/pcm.mjs"], bundle:true, write:false,
  platform:"browser", format:"esm", target:"es2022", define:{"import.meta.env.BASE_URL":'"/"'},
  plugins:[{name:"no-lazy-graphics",setup(b) {
    b.onResolve({filter:/.*/}, a => a.kind === "dynamic-import" ? {path:a.path,external:true} : undefined);
  }}],
});
const origin = "https://localhost";
const job = await launch({extraArgs:["--host-resolver-rules=MAP * ~NOTFOUND","--disable-background-networking","--disable-component-update","--disable-sync"]});
try {
  console.log(JSON.stringify({browser:job.browser.version()}));
  const page = job.page;
  await page.route("**/*", route => {
    const u = new URL(route.request().url());
    if (u.origin !== origin) return route.abort();
    if (u.pathname === "/") return route.fulfill({contentType:"text/html",body:"<!doctype html><title>PCM witness</title>"});
    if (u.pathname === "/entry.js") return route.fulfill({contentType:"text/javascript",body:Buffer.from(outputFiles[0].contents)});
    const body = files.get(u.pathname);
    return body ? route.fulfill({body}) : route.abort();
  });
  await page.goto(origin + "/");
  await page.evaluate(() => import("/entry.js").then(m => { window.measure = m.measure; }));
  const errors = [];
  for (const choice of ["first","second"]) for (const mode of ["actual","matched","mirror"]) {
    console.log(JSON.stringify({choice,mode,free:free(),utc:new Date().toISOString()}));
    try {
      const result = await page.evaluate(args => window.measure(...args), [choice,mode]);
      console.log(JSON.stringify(result));
      errors.push(...result.failures);
    } catch (e) {
      console.log(String(e));
      errors.push(choice + ": " + String(e));
    }
  }
  errors.push(...job.consoleLines.filter(x => x.startsWith("pageerror:")));
  console.log(JSON.stringify({errors,free:free(),utc:new Date().toISOString()}));
  assert.deepEqual(errors, []);
} finally {
  await job.close();
}
