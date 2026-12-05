#!/usr/bin/env node
// The table's triangles by shape on the rough tier, and which of them no head in the seat's box can see (the
// lead's ruling B759, item 3). Run from the repository's root:
//   node pipeline/look/bench/table_pack/tri_seen.mjs [--out out/work/table_pack/tri_seen.json] [--size 2048]
// Method. The rough tier's page loads the take (preset hand.before-draw) and draws frame 33 from the seat. Every
// shown shape under the game's "table" is then read as triangles in the room's space (an instanced shape: one copy
// for each row). A second WebGL2 canvas of this script's own draws those triangles, each in a colour that is its
// number, into the six faces of a cube (90 degrees each, <size> x <size> pixels, nearest 0.01 m) from 27 places
// of the head: the 3 x 3 x 3 grid of the box round [0, 1.2, 0.9] (0.30 m to either side, 0.15 m up and down,
// 0.35 m forward (-z), 0.10 m back). A triangle whose number comes back in any pixel of any face from any place is
// "seen". A single-sided material's back faces are not drawn; a double-sided one's are.
// What hides: only the table's own shapes as they stand at this frame. The men, the hands, the room and the walls
// hide nothing here, and a thing that is lifted or moved shows sides this frame does not. So "never seen" here is
// a count at this frame and this sampling (a triangle smaller than a pixel at every place can be missed), not a
// proof for the whole night. A triangle that is never seen can still cast a shadow.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/tri_seen.json"));
const size = Number(a.flag("size", "2048"));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: cfg.seed, query: { preset: "hand.before-draw" } });
try {
  const out = await page.evaluate(async ({ seed, size }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still("room.v1", 33);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    scene.updateMatrixWorld(true);
    const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const mul = (x, y) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += x[k * 4 + r] * y[c * 4 + k]; return o; };
    const pos = [], col = [], shapes = [];
    const batches = { single: { pos: [], col: [] }, double: { pos: [], col: [] } };
    let next = 1;
    const owner = []; // triangle number -> shape index
    table.traverse((o) => {
      if (!o.isMesh || !shown(o) || !o.geometry?.getAttribute("position")) return;
      const path = []; for (let p = o; p && p !== table; p = p.parent) path.unshift(p.name || `(${p.type})`);
      const g = o.geometry, p = g.getAttribute("position"), ix = g.getIndex();
      const range = g.drawRange, total = ix ? ix.count : p.count;
      const first = range.start, count = Math.min(total - range.start, range.count === Infinity ? total : range.count);
      const mats = [o.material].flat();
      const two = mats.some((m) => m.side === 2), clear = mats.some((m) => m.transparent);
      const rows = o.isInstancedMesh ? o.count : 1;
      const shape = { shape: path.join("/"), top: path[0], rows, trianglesOfOne: Math.floor(count / 3), triangles: Math.floor(count / 3) * rows, doubleSided: two, seeThrough: clear, castShadow: o.castShadow, material: mats.map((m) => m.name || m.type).join(","), seen: 0 };
      const si = shapes.push(shape) - 1;
      const into = two ? batches.double : batches.single;
      const im = new Array(16);
      for (let r = 0; r < rows; r++) {
        let m = o.matrixWorld.elements;
        if (o.isInstancedMesh) { for (let k = 0; k < 16; k++) im[k] = o.instanceMatrix.array[r * 16 + k]; m = mul(o.matrixWorld.elements, im); }
        for (let i = 0; i + 2 < count; i += 3) {
          const id = next++;
          owner[id] = si;
          for (let k = 0; k < 3; k++) {
            const vi = ix ? ix.getX(first + i + k) : first + i + k;
            const x = p.getX(vi), y = p.getY(vi), z = p.getZ(vi);
            into.pos.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
            into.col.push(id & 255, (id >> 8) & 255, (id >> 16) & 255);
          }
        }
      }
    });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const gl = canvas.getContext("webgl2", { antialias: false });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "#version 300 es\nin vec3 p; in vec3 c; uniform mat4 vp; flat out vec3 k; void main(){ k = c; gl_Position = vp * vec4(p, 1.0); }"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; flat in vec3 k; out vec4 o; void main(){ o = vec4(k, 1.0); }"));
    gl.bindAttribLocation(prog, 0, "p"); gl.bindAttribLocation(prog, 1, "c");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const made = {};
    for (const [name, b] of Object.entries(batches)) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.pos), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b.col), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, 0, 0);
      made[name] = { vao, n: b.pos.length / 3 };
    }
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT32F, size, size); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("the id target is not complete");
    gl.viewport(0, 0, size, size); gl.enable(gl.DEPTH_TEST); gl.frontFace(gl.CCW); gl.cullFace(gl.BACK);
    const near = 0.01, far = 30;
    const proj = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0];
    const look = (e, d, u) => {
      const f = d, s = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], uu = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
      return [s[0], uu[0], -f[0], 0, s[1], uu[1], -f[1], 0, s[2], uu[2], -f[2], 0, -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]), -(uu[0] * e[0] + uu[1] * e[1] + uu[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1];
    };
    const faces = [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]]];
    const seen = new Uint8Array(next);
    const px = new Uint8Array(size * size * 4);
    const places = [];
    for (const x of [-0.3, 0, 0.3]) for (const y of [1.05, 1.2, 1.35]) for (const z of [0.55, 0.775, 1.0]) places.push([x, y, z]);
    const loc = gl.getUniformLocation(prog, "vp");
    for (const e of places) for (const [d, u] of faces) {
      gl.uniformMatrix4fv(loc, false, new Float32Array(mul(proj, look(e, d, u))));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE); gl.bindVertexArray(made.single.vao); gl.drawArrays(gl.TRIANGLES, 0, made.single.n);
      gl.disable(gl.CULL_FACE); gl.bindVertexArray(made.double.vao); gl.drawArrays(gl.TRIANGLES, 0, made.double.n);
      gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let i = 0; i < px.length; i += 4) { const id = px[i] | (px[i + 1] << 8) | (px[i + 2] << 16); if (id) seen[id] = 1; }
    }
    for (let id = 1; id < next; id++) if (seen[id]) shapes[owner[id]].seen++;
    return { shapes, triangles: next - 1, places, size };
  }, { seed: cfg.seed, size });
  const byTop = {};
  for (const s of out.shapes) { const o = (byTop[s.top] ??= { kind: s.top, shapes: 0, rows: 0, triangles: 0, seen: 0 }); o.shapes++; o.rows = Math.max(o.rows, s.rows); o.triangles += s.triangles; o.seen += s.seen; }
  const kinds = Object.values(byTop).map((k) => ({ ...k, neverSeen: k.triangles - k.seen })).sort((x, y) => y.triangles - x.triangles);
  const full = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), preset: "hand.before-draw", frame: 33, size: out.size, places: out.places, triangles: out.triangles, seen: kinds.reduce((n, k) => n + k.seen, 0), kinds, shapes: out.shapes.map((s) => ({ ...s, neverSeen: s.triangles - s.seen })).sort((x, y) => y.triangles - x.triangles) };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(full, null, 1) + "\n");
  console.log(`${full.commit}: ${full.triangles} triangles of the table shown at frame 33; seen from the head's box ${full.seen}, never seen ${full.triangles - full.seen} (${out.places.length} places x 6 faces at ${out.size}x${out.size})`);
  for (const k of kinds) console.log(`  ${String(k.triangles).padStart(6)} triangles  seen ${String(k.seen).padStart(6)}  never ${String(k.neverSeen).padStart(6)}  ${k.kind}${k.rows > 1 ? ` (${k.rows} rows)` : ""}`);
} finally {
  await close();
}
