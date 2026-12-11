// SCRATCH glslope.mjs <way s|g> <samples 4|0>: a blank page, no page of the game, no file of the tree. It runs the signs I read in the swiftshader's source.
// A grey sheet at depth 0 (the "skin") is drawn into a store of <samples> samples; then six thin red strips BEHIND it (each strip's true depth at the
// samples it covers is +0.1, farther than the sheet), each covering ONE column or row of samples of a line of px, with a steep depth plane.
// By a GL that reads a sample's depth at the sample, no strip shows. By a GL that reads it turned over in x within the px, a strip whose plane
// comes nearer than the sheet at the turned place shows at a quarter's weight.
//   A: covers the samples at x .875 of column 10; plane rises to the right (nearer to the left)   -> turned place .125, 0.75 px to the left: NEARER
//   B: covers the samples at x .875 of column 20; plane falls to the right                         -> turned place farther: the control of A
//   C: covers the samples at x .125 of column 30; plane falls to the right (nearer to the right)  -> turned place .875: NEARER
//   D: covers the samples at x .125 of column 40; plane rises to the right                         -> the control of C
//   E: covers the samples at y .875 of row 50; plane rises upward     F: the same on row 56, plane falls upward   (is y turned too?)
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
    const red = [1, 0, 0, 1]; const lo = mid - 0.075, hi = mid + 0.075;  // a slope of 1 a px over a strip 0.15 px wide, +0.1 at its middle
    quad(10.80, 8, 10.95, 40, lo, hi, lo, hi, red);   // A
    quad(20.80, 8, 20.95, 40, hi, lo, hi, lo, red);   // B
    quad(30.05, 8, 30.20, 40, hi, lo, hi, lo, red);   // C
    quad(40.05, 8, 40.20, 40, lo, hi, lo, hi, red);   // D
    quad(8, 50.80, 40, 50.95, lo, lo, hi, hi, red);   // E
    quad(8, 56.80, 40, 56.95, hi, hi, lo, lo, red);   // F
    const out = gl.createFramebuffer(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out); const oc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, oc);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, N, N); gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, oc);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.blitFramebuffer(0, 0, N, N, 0, 0, N, N, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out); const px = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const at = (x, y) => [px[(y * N + x) * 4], px[(y * N + x) * 4 + 1], px[(y * N + x) * 4 + 2]]; const off = (v) => Math.abs(v[0] - 128) > 8 || Math.abs(v[1] - 128) > 8 || Math.abs(v[2] - 128) > 8;
    const colN = (x) => { let n = 0; for (let y = 8; y < 40; y++) if (off(at(x, y))) n++; return n; }; const rowN = (y) => { let n = 0; for (let x = 8; x < 40; x++) if (off(at(x, y))) n++; return n; };
    let all = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (off(at(x, y))) all++;
    return { webgl2: true, renderer, asked: samples, given, complete: status, err: gl.getError(), sheet: at(4, 4), A: colN(10), B: colN(20), C: colN(30), D: colN(40), E: rowN(50), F: rowN(56), of: 32, allOff: all, sampleA: at(10, 20), sampleC: at(30, 20) };
  }, [samples, mid]);
  console.log(`[glslope] way ${way}, samples asked ${samples}, strips at ${mid}, browser ${browser.version()}: ${JSON.stringify(r)}`);
} finally { await browser.close(); }
