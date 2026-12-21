// External only. Do not serve this directory or bundle this file into either site.
import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import { mkdirSync, statfsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { strict as assert } from "node:assert";
import { decode, encode, restore } from "./frame.mjs";

const commits = {
  A: "570624497894a5f88d80ea0c329435096ed11d2f",
  B: "bd04d2aa93792f33eafb11bad4aa9feb8c76ad8c",
};
const [a, b, folder, executablePath] = process.argv.slice(2);
const start = performance.now();
const sec = () => +(0.001 * (performance.now() - start)).toFixed(3);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const checkFree = dir => {
  const s = statfsSync(dir);
  const n = s.bavail * s.bsize;
  assert(n > 5 * 1024 ** 3, "free space");
  return n;
};
const W = 1280, H = 720, pixels = W * H;
const query = "?mode=capture&tier=rough&w=1280&h=720&seed=1987&preset=hand.before-draw";
const receipt = { status: "incomplete", commits, query, pages: {}, errors: [], files: {} };
const save = (name, bytes) => {
  writeFileSync(join(folder, name), bytes, { flag: "wx" });
  receipt.files[name] = { sha256: sha(bytes), bytes: Buffer.byteLength(bytes) };
};
const hardware = s => /NVIDIA/i.test(s) && /\bT4\b/.test(s) && /ANGLE/.test(s) &&
  !/swiftshader|software|llvmpipe/i.test(s);

// Runs only for the two measured stills per arm. No replacements for shaders,
// output, render targets, sample counts or uniforms. Restore all state we touch.
function observe({ width, height }) {
  const v = window.vrPoker;
  const gl = document.getElementById("view").getContext("webgl2");
  function check(ok, text) { if (!ok) throw new Error(text); }
  const get = key => gl.getParameter(key);
  const proto = WebGL2RenderingContext.prototype;
  const instanced = proto.drawElementsInstanced;
  const indexed = proto.drawElements;
  const draws = [];
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  check(debug && gl.getExtension("EXT_color_buffer_float"), "GPU extensions");
  const renderer = get(debug.UNMASKED_RENDERER_WEBGL);
  check(gl.drawingBufferWidth === width && gl.drawingBufferHeight === height, "resolution");
  check(gl.getError() === gl.NO_ERROR && !gl.isContextLost(), "before observation");
  let gradeInput, grades = 0;
  proto.drawElementsInstanced = function (...args) {
    if (this === gl && args[1] === 288 && args[4] === 3) {
      const program = get(gl.CURRENT_PROGRAM);
      const loc = gl.getUniformLocation(program, "uThick");
      if (loc !== null) {
        const source = gl.getAttachedShaders(program).map(s => gl.getShaderSource(s));
        const frag = source.find(s => s.includes("pow(across, 1.85)"));
        check(frag && source.length === 2, "thread program identity");
        const raw = "float across = 1.0 - abs(vAcross.x * 2.0 - 1.0);";
        const guard = "float across = max(0.0, 1.0 - abs(vAcross.x * 2.0 - 1.0));";
        check(frag.includes(raw) !== frag.includes(guard), "unexpected edge");
        const uniforms = {};
        for (const name of ["uThick", "uThread", "uWave", "uShift", "flagged", "viewMatrix", "projectionMatrix"]) {
          const u = gl.getUniformLocation(program, name);
          check(u !== null, "missing " + name);
          const x = gl.getUniform(program, u);
          uniforms[name] = typeof x === "number" ? x : Array.from(x);
        }
        draws.push({
          args, uniforms, source, guard: frag.includes(guard), normalized: frag.replace(guard, raw),
          precision: frag.match(/precision\s+\w+\s+float\s*;/)?.[0] ?? "unknown",
          samples: get(gl.SAMPLES), sampleBuffers: get(gl.SAMPLE_BUFFERS),
          viewport: Array.from(get(gl.VIEWPORT)), blend: gl.isEnabled(gl.BLEND),
          state: [gl.BLEND_EQUATION_RGB, gl.BLEND_EQUATION_ALPHA, gl.BLEND_SRC_RGB,
            gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA, gl.DEPTH_FUNC,
            gl.FRONT_FACE, gl.CULL_FACE_MODE].map(get),
          depthTest: gl.isEnabled(gl.DEPTH_TEST), write: get(gl.DEPTH_WRITEMASK),
          offscreen: get(gl.DRAW_FRAMEBUFFER_BINDING) !== null,
        });
      }
    }
    return instanced.apply(this, args);
  };
  proto.drawElements = function (...args) {
    // Grade is the onscreen indexed two-triangle quad. Identify the exact resolved
    // texture by the active program's tSum unit, not by guessing the last blit.
    if (this === gl && args[1] === 6 && get(gl.DRAW_FRAMEBUFFER_BINDING) === null) {
      const p = get(gl.CURRENT_PROGRAM);
      const u = gl.getUniformLocation(p, "tSum");
      if (u !== null) {
        const old = get(gl.ACTIVE_TEXTURE);
        try {
          gl.activeTexture(gl.TEXTURE0 + gl.getUniform(p, u));
          gradeInput = get(gl.TEXTURE_BINDING_2D);
          grades++;
        } finally { gl.activeTexture(old); }
      }
    }
    return indexed.apply(this, args);
  };
  let png;
  try { png = v.still("eyes"); }
  finally {
    proto.drawElementsInstanced = instanced;
    proto.drawElements = indexed;
  }
  check(draws.length && grades === 1 && gradeInput, "missing threads or grade");
  check(gl.getError() === gl.NO_ERROR && !gl.isContextLost(), "draw failed");
  const rgba = new Uint8Array(width * height * 4);
  const linear = new Float32Array(rgba.length);
  const previous = get(gl.READ_FRAMEBUFFER_BINDING);
  const fb = gl.createFramebuffer();
  check(fb && !get(gl.PIXEL_PACK_BUFFER_BINDING) && !get(gl.PACK_ROW_LENGTH) &&
    !get(gl.PACK_SKIP_ROWS) && !get(gl.PACK_SKIP_PIXELS), "unexpected read state");
  try {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gradeInput, 0);
    check(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE, "grade input incomplete");
    const att = k => gl.getFramebufferAttachmentParameter(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, k);
    check(att(gl.FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE) === gl.FLOAT &&
      [gl.FRAMEBUFFER_ATTACHMENT_RED_SIZE, gl.FRAMEBUFFER_ATTACHMENT_GREEN_SIZE,
       gl.FRAMEBUFFER_ATTACHMENT_BLUE_SIZE, gl.FRAMEBUFFER_ATTACHMENT_ALPHA_SIZE].every(k => att(k) === 16),
      "grade input not RGBA16F");
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, linear);
  } finally {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, previous);
    gl.deleteFramebuffer(fb);
  }
  check(gl.getError() === gl.NO_ERROR && !gl.isContextLost(), "readback failed");
  const encode = bytes => {
    const parts = [];
    for (let i = 0; i < bytes.length; i += 24576)
      parts.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))));
    return parts.join("");
  };
  return { png, renderer, draws, tick: v.info().game.tick, rgba: encode(rgba),
    linear: encode(new Uint8Array(linear.buffer)) };
}

let browser;
async function runArm(name, origin) {
  const log = receipt.pages[name] = { start: sec(), free: checkFree(folder), frames: [] };
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1,
    acceptDownloads: false, serviceWorkers: "block" });
  try {
    await context.route("**/*", route => {
      const u = new URL(route.request().url());
      if (u.origin === origin) return route.continue();
      receipt.errors.push("external request");
      return route.abort();
    });
    const page = await context.newPage();
    page.on("pageerror", () => receipt.errors.push("page error"));
    page.on("console", m => { if (m.type() === "error" || /shader error|INVALID_OPERATION/i.test(m.text())) receipt.errors.push("console error"); });
    page.on("requestfailed", () => receipt.errors.push("transport failure"));
    page.on("response", r => { if (r.status() >= 400) receipt.errors.push("HTTP " + r.status()); });
    await page.goto(origin + "/" + query, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => !!window.vrPoker?.ready, null, { timeout: 120000 });
    log.info = await page.evaluate(async () => {
      const v = window.vrPoker;
      await v.ready;
      const { mode, tier, sceneTier, game, format, preset, seed, hashes, samples,
        versions, diagnostic, standInUnits, assets } = v.info();
      return { mode, tier, sceneTier, game, format, preset, seed, hashes, samples,
        versions, diagnostic, standInUnits, assets };
    });
    const i = log.info;
    assert(/^[a-f0-9]{7,40}$/.test(i.hashes.commit) && commits[name].startsWith(i.hashes.commit), "wrong site");
    assert(i.mode === "capture" && i.sceneTier === "rough" && i.tier === "rough" && i.samples === 4 &&
      i.game && i.seed === 1987 && i.preset === "hand.before-draw" && i.diagnostic === "none" &&
      i.format.width === W && i.format.height === H && i.standInUnits.length === 0, "capture mismatch");
    checkFree(folder);
    const stock = await page.evaluate(async () => {
      const v = window.vrPoker;
      const png = v.still("eyes");
      const gl = document.getElementById("view").getContext("webgl2");
      if (gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)) throw new Error("control target");
      const data = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, data);
      if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw new Error("control read");
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
      return { png, tick: v.info().game.tick, rgba: Array.from(digest) };
    });
    assert(stock.png.startsWith("data:image/png;base64,") && stock.tick === i.game.tick);
    const bytes = Buffer.from(stock.png.split(",")[1], "base64");
    log.control = { png: sha(bytes), rgba: Buffer.from(stock.rgba).toString("hex"), tick: stock.tick, time: sec() };
    let first;
    for (let n = 1; n <= 2; n++) {
      checkFree(folder);
      const out = await page.evaluate(observe, { width: W, height: H });
      const linear = Buffer.from(out.linear, "base64"), rgba = Buffer.from(out.rgba, "base64");
      assert(linear.length === pixels * 16 && rgba.length === pixels * 4);
      const draws = out.draws.map(({ source, normalized, guard, ...d }) => {
        assert(guard === (name === "B"), "wrong shader");
        assert(d.samples === 4 && d.sampleBuffers === 1 && d.offscreen && d.blend && d.depthTest &&
          !d.write && d.uniforms.uThick > 0 && d.uniforms.flagged === 0, "thread state");
        assert.deepEqual(d.viewport, [0, 0, W, H]);
        return { ...d, program: source.map(s => sha(s.includes("pow(across, 1.85)") ? normalized : s)),
          original: source.map(sha) };
      });
      const frame = { tick: out.tick, renderer: out.renderer, draws, linear: sha(linear), rgba: sha(rgba),
        png: sha(Buffer.from(out.png.split(",")[1], "base64")) };
      log.frames.push({ time: sec(), ...frame });
      assert(hardware(frame.renderer) && frame.tick === i.game.tick, "hardware or tick mismatch");
      assert.equal(frame.png, log.control.png, "observer/control difference");
      assert.equal(frame.rgba, log.control.rgba, "observer/control pixels differ");
      if (!first) first = { frame, linear, rgba };
      else assert.deepEqual(frame, first.frame, "nonrepeatable fixed frame");
    }
    assert.equal(receipt.errors.length, 0, "browser errors");
    return first;
  } finally {
    await context.close();
    log.end = sec();
  }
}

function compare(A, B) {
  const signature = name => {
    const { info, frames } = receipt.pages[name];
    const { commit, ...hashes } = info.hashes;
    const { renderer, draws, tick } = frames[0];
    return { ...info, hashes, renderer, tick, draws: draws.map(({ original, ...rest }) => rest) };
  };
  assert.deepEqual(signature("A"), signature("B"), "different inputs or non-guard program changes");
  const plane = x => new Float32Array(x.linear.buffer, x.linear.byteOffset, pixels * 4);
  const la = plane(A), lb = plane(B);
  const mask = (p, j) => {
    let m = 0;
    for (let c = 0; c < 4; c++) {
      const v = p[j+c];
      if (!Number.isFinite(v)) m |= 1 << (c + (Number.isNaN(v) ? 0 : 4));
    }
    return m;
  };
  const result = { invalidA: 0, invalidRGB_A: 0, invalidB: 0, changed: 0, outside: 0,
    linearOutside: 0, restoredBlack: 0, newBlack: 0, rows: 0 };
  const rows = new Set();
  const csv = ["x,y,maskA,maskB,rA,gA,bA,rB,gB,bB,linearChanged,displayChanged"];
  for (let p = 0; p < pixels; p++) {
    const j = 4 * p, x = p % W, y = H - 1 - Math.floor(p / W);
    const ma = mask(la, j), mb = mask(lb, j);
    const a = A.rgba, b = B.rgba;
    const changed = a.readUInt32LE(j) !== b.readUInt32LE(j);
    const diff = A.linear.compare(B.linear, j*4, j*4+16, j*4, j*4+16) !== 0;
    if (!ma && !mb && !changed && !diff) continue;
    if (ma) result.invalidA++;
    if (ma & 0x77) result.invalidRGB_A++;
    if (mb) result.invalidB++;
    if (changed) result.changed++;
    if (changed && !ma) result.outside++;
    if (diff && !ma) result.linearOutside++;
    const maxA = Math.max(a[j], a[j+1], a[j+2]), maxB = Math.max(b[j], b[j+1], b[j+2]);
    if ((ma & 0x77) && !mb && maxA === 0 && maxB > 0) { result.restoredBlack++; rows.add(y); }
    if (maxA > 0 && maxB === 0) result.newBlack++;
    if (csv.length <= 50000) csv.push([x,y,ma,mb,a[j],a[j+1],a[j+2],b[j],b[j+1],b[j+2],+diff,+changed].join(","));
    else result.truncated = true;
  }
  result.rows = rows.size;
  const delta = csv.join("\n") + "\n";
  save("pixels.csv", delta);
  receipt.comparison = result;
  const original = encode(A.rgba);
  save("A.png", original);
  const decoded = decode(original);
  assert(decoded.equals(A.rgba) && restore(decoded, delta).equals(B.rgba), "packet recovery failed");
  const recovered = encode(B.rgba);
  assert(decode(recovered).equals(B.rgba));
  receipt.reconstructedB = sha(recovered);
  assert(original.length + Buffer.byteLength(delta) + 32768 < 1950000, "oversize packet");
  assert(!result.truncated && result.restoredBlack > 0 && result.rows > 1 &&
    !result.newBlack && !result.invalidB && !result.outside && !result.linearOutside,
    "same-pixel attribution gate not met");
}

assert(process.argv.length === 6 && executablePath && folder);
const origins = [a,b].map(value => {
  const u = new URL(value);
  assert(u.protocol === "http:" && u.hostname === "127.0.0.1" && u.port && u.href === u.origin + "/");
  return u.origin;
});
assert.notEqual(origins[0], origins[1]);
receipt.freeAtStart = checkFree(dirname(resolve(folder)));
mkdirSync(folder);
const alarm = setTimeout(() => {
  receipt.status = "timeout";
  writeFileSync(join(folder, "timeout.json"), JSON.stringify(receipt), { flag: "wx" });
  process.exit(124);
}, 480000);
try {
  browser = await chromium.launch({ executablePath, headless: true, args: [
    "--use-gl=angle","--use-angle=gl-egl","--enable-gpu","--disable-software-rasterizer",
    "--disable-gpu-sandbox","--ozone-platform=headless","--ignore-gpu-blocklist","--enable-webgl",
    "--force-color-profile=srgb","--force-device-scale-factor=1","--mute-audio","--disable-background-networking"
  ] });
  receipt.browser = browser.version();
  const session = await browser.newBrowserCDPSession();
  receipt.hardware = (await session.send("SystemInfo.getInfo")).gpu.auxAttributes.glRenderer;
  await session.detach();
  assert(hardware(receipt.hardware), "not hardware T4");
  const A = await runArm("A", origins[0]);
  const B = await runArm("B", origins[1]);
  assert.equal(receipt.errors.length, 0);
  compare(A, B);
  receipt.status = "matched-pixels-awaiting-whole-frame-review";
} catch (error) {
  receipt.reason = String(error.message).split("\n")[0].slice(0, 200);
  process.exitCode = 1;
} finally {
  try { await browser?.close(); }
  catch {
    receipt.status = "incomplete";
    receipt.reason = "browser shutdown failed";
    process.exitCode = 1;
  }
  finally {
    clearTimeout(alarm);
    receipt.seconds = sec();
    writeFileSync(join(folder, "receipt.json"), JSON.stringify(receipt, null, 2) + "\n", { flag: "wx" });
    console.log(receipt.status, receipt.seconds);
  }
}
