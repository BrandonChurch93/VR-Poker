// SCRATCH glslope2.mjs <way s|g> <samples> [front] (B6035 (4)): glslope.mjs with ONE thing changed, named: the strips are 0.4 px wide (a px's
// right or left part, .55 to .95 or .05 to .45; rows likewise in y), so that they cover a sample at 2, 4 and 8 samples alike, where glslope.mjs's
// 0.15 px strips covered the 4-sample places only. The depth plane has a slope of 1 a px: from 0.02 behind the sheet at one edge of the strip to
// 0.42 behind at the other, so every place the strip covers is truly BEHIND the sheet; "front" turns both signs, so every place is truly BEFORE it.
//   A: a px's right part (column 10), nearer to the left   -> the place turned over in x is nearer than the sheet (behind) / still before (front)
//   B: the same part (column 20), nearer to the right      -> A's control: turned place farther (behind) / BEHIND the sheet (front)
//   C: a px's left part (column 30), nearer to the right   D: the same (column 40), nearer to the left: C's control
//   E: a row's upper part in GL's y (row 50), nearer downward   F: the same (row 56), nearer upward
// It prints the store's own sample count and, at one px of A and of C, how many samples of the px hold the strip (from the colour).
import { createRequire } from "node:module";
const require = createRequire("/tmp/wtJ/package.json"); const { chromium } = require("playwright");
const way = process.argv[2] ?? "s"; const samples = Number(process.argv[3] ?? 4); const mid = process.argv[4] === "front" ? -0.1 : 0.1;  // "front": the strips truly BEFORE the sheet, the check that the tool is not blind
const args = (way === "g" ? ["--use-gl=angle", "--use-angle=gl"] : ["--use-gl=angle", "--use-angle=swiftshader"]).concat(["--enable-webgl", "--ignore-gpu-blocklist"]);
const browser = await chromium.launch({ args });
try {
  const page = await browser.newPage();
  const r = await page.evaluate(([samples, mid]) => {
    const N = 64; const c = document.createElement("canvas"); c.width = N; c.height = N; const gl = c.getContext("webgl2", { antialias: false });
    if (!gl) return { webgl2: false };
    const e = gl.getExtension("WEBGL_debug_renderer_info"); const renderer = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nin vec3 a; void main(){ gl_Position = vec4(a, 1.0); }"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; uniform vec4 c; out vec4 o; void main(){ o = c; }"));
    gl.linkProgram(p); gl.useProgram(p); const loc = gl.getUniformLocation(p, "c");
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const col = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, col); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, N, N);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, col);
    const dep = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, dep); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, N, N);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dep);
    const given = gl.getRenderbufferParameter(gl.RENDERBUFFER, gl.RENDERBUFFER_SAMPLES); const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.viewport(0, 0, N, N); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.clearColor(0, 0, 1, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const nd = (v) => 2 * v / N - 1;
    const quad = (x0, y0, x1, y1, z00, z10, z01, z11, rgba) => {  // z at (x0,y0), (x1,y0), (x0,y1), (x1,y1); a plane when z00 + z11 = z10 + z01
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([nd(x0), nd(y0), z00, nd(x1), nd(y0), z10, nd(x0), nd(y1), z01, nd(x0), nd(y1), z01, nd(x1), nd(y0), z10, nd(x1), nd(y1), z11]), gl.STATIC_DRAW);
      gl.uniform4fv(gl.getUniformLocation(p, "c"), rgba); gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    quad(0, 0, N, N, 0, 0, 0, 0, [0.5, 0.5, 0.5, 1]);  // the sheet
    const red = [1, 0, 0, 1]; const n_ = mid > 0 ? 0.02 : -0.42, f_ = mid > 0 ? 0.42 : -0.02;  // the nearer edge's depth and the farther edge's
    quad(10.55, 8, 10.95, 40, n_, f_, n_, f_, red);   // A: nearer to the left
    quad(20.55, 8, 20.95, 40, f_, n_, f_, n_, red);   // B: nearer to the right
    quad(30.05, 8, 30.45, 40, f_, n_, f_, n_, red);   // C: nearer to the right
    quad(40.05, 8, 40.45, 40, n_, f_, n_, f_, red);   // D: nearer to the left
    quad(8, 50.55, 40, 50.95, n_, n_, f_, f_, red);   // E: nearer downward
    quad(8, 56.55, 40, 56.95, f_, f_, n_, n_, red);   // F: nearer upward
    const out = gl.createFramebuffer(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out); const oc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, oc);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, N, N); gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, oc);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.blitFramebuffer(0, 0, N, N, 0, 0, N, N, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out); const px = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const at = (x, y) => [px[(y * N + x) * 4], px[(y * N + x) * 4 + 1], px[(y * N + x) * 4 + 2]]; const off = (v) => Math.abs(v[0] - 128) > 8 || Math.abs(v[1] - 128) > 8 || Math.abs(v[2] - 128) > 8;
    const colN = (x) => { let n = 0; for (let y = 8; y < 40; y++) if (off(at(x, y))) n++; return n; }; const rowN = (y) => { let n = 0; for (let x = 8; x < 40; x++) if (off(at(x, y))) n++; return n; };
    let all = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (off(at(x, y))) all++;
    return { webgl2: true, renderer, asked: samples, given, complete: status, err: gl.getError(), sheet: at(4, 4), A: colN(10), B: colN(20), C: colN(30), D: colN(40), E: rowN(50), F: rowN(56), of: 32, allOff: all, sampleA: at(10, 20), sampleC: at(30, 20), heldA: given ? Math.round((at(10, 20)[0] - 128) / 127 * given) : (at(10, 20)[0] > 136 ? 1 : 0), heldC: given ? Math.round((at(30, 20)[0] - 128) / 127 * given) : (at(30, 20)[0] > 136 ? 1 : 0), maxSamples: gl.getParameter(gl.MAX_SAMPLES) };
  }, [samples, mid]);
  console.log(`[glslope2] way ${way}, samples asked ${samples}, strips at ${mid}, browser ${browser.version()}: ${JSON.stringify(r)}`);
} finally { await browser.close(); }
