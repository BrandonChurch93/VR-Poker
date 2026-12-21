// Run only from the project root. Output is written outside the clean checkout.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, statfsSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { build } from "esbuild";
import { launch } from "../../tools/lib/browser.mjs";

const original = "c69f231d063abafb53430f3dfd9cfc36d78a1c8b";
const base = "09a7d21af6803e885878c3ddf790945e28658a61";
const evidence = "7da93526a2de4f20287f125021595e4a7e1b7f12";
const proof = "30464b6daf3752b77153fc8673a3cdc2d268bd7b";
const player = "src/sound/player.ts";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const blob = ref => execFileSync("git", ["cat-file", "blob", ref], { maxBuffer: 8 * 2 ** 20 });
const freeBytes = () => {
  const { bsize, bavail } = statfsSync(".");
  if (bsize * bavail <= 5 * 2 ** 30) throw Error("not over 5 GiB free");
  return bsize * bavail;
};
const clean = () => {
  if (git("status", "--porcelain")) throw Error("uncommitted changes");
};
const path = resolve(process.argv[2] || ".");
if (existsSync(path) || path.startsWith(process.cwd() + sep)) throw Error("need a new path outside checkout");
clean();
const head = git("rev-parse", "HEAD");
// Candidate-only preflight: original receipts plus exactly one new wrapper over BI.
const oldPlayer = "058c8beaec2cdc2e511491fca09a7de8ce0a4b5c";
const newPlayer = "c6b883a7575f9b88514fd012f47c74a488e72dea";
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
if (git("show","-s","--format=%P",head) !== base+" "+evidence ||
    git("rev-parse",base+"^") !== original ||
    git("rev-parse",original+"^{tree}") !== "1dc776994318f1ee258b73f1d68cafb4cfc4a8cf" ||
    git("rev-parse",base+"^{tree}") !== "b7f45c372656c50019e0141c78ced824302fbf5d" ||
    git("rev-parse",evidence+"^^") !== proof ||
    git("diff","--name-only",original,base) !== player ||
    git("diff","--name-only",base,head).split("\n").some(p=>!p.startsWith("tests/B15771/")) ||
    git("diff","--name-only",evidence,head) !== player+"\ntests/B15771/final.mjs" ||
    git("rev-parse",original+":"+player) !== oldPlayer ||
    git("rev-parse",base+":"+player) !== newPlayer ||
    sha(blob(original+":"+player)) !== "cdb5a213a4619adcee4f51bd0d278a151ffc43d496fc1e62ece8db7862070025" ||
    sha(blob(base+":"+player)) !== "7f1fe9458a5432767509d097eda95dcdbbfee5888a23e815da0b8711bc42dc02")
  throw Error("unapproved tree or player");
for (const [name, digest] of Object.entries({
  "native.mjs":"c52ede4e56a945a915b2dd0cfe79e94cd0187c99fa88c5716a3cf8a96ae88ac9",
  "replay.mjs":"f35261274031d3a7262e9464b0c5b587b8472cae68e99dc798957185f90817cf",
  "second.json":"986fd885975383cb70473845b23a14ddf7447aaae390598b0d9c15a8938093ef"
})) {
  const file = "tests/B15771/"+name;
  if (sha(blob(head+":"+file)) !== digest || git("hash-object",file) !== git("rev-parse",evidence+":"+file))
    throw Error("baseline drift "+name);
}
const traceBytes = blob(proof + ":tests/B15771/first.json");
const traceHash = createHash("sha256").update(traceBytes).digest("hex");
if (traceHash !== "d6271cab7e248f5256cbdf45f6ae2aa0799d5f5cd1506b8a891aec4c7b028330") throw Error("receipt drift");
const trace = JSON.parse(traceBytes);
if (!trace.passed || trace.base !== original || trace.identities[player] !== oldPlayer || trace.routes.length !== 2 ||
    trace.routes.map(r=>r.rows.map(x=>x.i).join(",")).join("/") !== "499,502,503/489,495,496") throw Error("unexpected trace");
const pins = {...trace.identities, [player]:newPlayer,
  "script/lines.json": "03b94527a9d439330998bc5d8968d482299c4f16",
  "src/sound/visibility.ts": "d2742c35f6254f98c75876d622b50735be949d08",
  "src/sound/loader.ts": "0f4cc25875202844bb3fe4e8b4c945853cdfa996",
  "tests/B15771/writer.ts": "e9ad08d114afad29d47387532e66ee06d3341788",
  "tests/B15771/first.json": "a3cf713625735545369d530e8038ea09d868a6c5" };
for (const [file, expected] of Object.entries(pins)) {
  if (git("rev-parse", "HEAD:"+file) !== expected || (!file.includes("/voice/") && git("hash-object",file)!==expected))
    throw Error("identity drift " + file);
}
const record = { original, evidence, base, proof, head, tree:git("rev-parse","HEAD^{tree}"), pins, traceHash,
  player:git("rev-parse",base+":"+player), freeAtStart:freeBytes(), node:process.version, sha256:{}, live:"unknown", listening:"unknown" };
const code = await build({
  entryPoints: ["tests/B15771/replay.mjs"], write:false, bundle:true, platform:"browser", format:"esm", target:"es2022",
  plugins: [{name:"no-lazy", setup(b) {
    b.onResolve({filter:/.*/}, a=>a.kind==="dynamic-import"?{path:a.path,external:true}:undefined);
  }}],
});

// Only a blank intercepted origin for native AudioWorklet. No server or game page.
const files = new Map();
for (const key of ["manifest.json", ...["opus", "mp3"].flatMap(set =>
  ["decode-test", "voice/D1.r03", "voice/D1.11", "voice/C14.07"]
    .map(name => set + "/" + name + (set === "opus" ? ".ogg" : ".mp3")))]) {
  const filename = "public/audio/" + key, body = blob(base + ":" + filename);
  record.sha256[filename] = createHash("sha256").update(body).digest("hex");
  files.set("/audio/" + key, body);
}
const browserJob = await launch();
try {
  const { page, browser, consoleLines } = browserJob;
  record.browser = browser.version();
  const host = "http://localhost";
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== host) return route.abort();
    if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Offline wake measurements</title>" });
    const body = files.get(url.pathname);
    return body ? route.fulfill({ body }) : route.abort();
  });
  await page.exposeFunction("freeBytes", freeBytes);
  await page.goto(host);
  record.sets = await page.evaluate(async ({ source, routes }) => {
    const probe = await import(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    return probe.run(routes);
  }, {source:code.outputFiles[0].text,routes:trace.routes});
  record.console = consoleLines;
  record.passed = record.sets.every(set => !set.faults.length) && !consoleLines.some(s => s.startsWith("pageerror:"));
} finally {
  await browserJob.close();
}
clean();
writeFileSync(path, JSON.stringify(record, null, 2) + "\n", { flag: "wx" });
console.log(record.head, record.browser, record.sets.map(s => [s.set, s.id, s.arms.length, s.faults]));
if (!record.passed) process.exitCode = 1;
