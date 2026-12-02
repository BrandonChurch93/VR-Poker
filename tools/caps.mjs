#!/usr/bin/env node
// npm run caps: the graphics limits of the browser that draws every frame here (kit/05-ARCHITECTURE.md).
// Writes out/work/caps.json and prints the lines for "Workspace record" in kit/PROGRESS.md.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, browserVersion } from "./lib/browser.mjs";
import { workDir, machine, mountainTime, config } from "./lib/paths.mjs";

const cfg = config();
const { browser, page } = await launch({ width: 640, height: 360 });
await page.goto("about:blank");
const caps = await page.evaluate((xrFeature) => {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "high-performance" });
  if (!gl) return { webgl2: false, webgl1: !!canvas.getContext("webgl") };
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const p = (name) => gl.getParameter(gl[name]);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const exts = gl.getSupportedExtensions() ?? [];
  const policy = document.featurePolicy ?? document.permissionsPolicy;
  return {
    webgl2: true,
    version: p("VERSION"),
    shadingLanguage: p("SHADING_LANGUAGE_VERSION"),
    vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : p("VENDOR"),
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : p("RENDERER"),
    maxTextureSize: p("MAX_TEXTURE_SIZE"),
    max3dTextureSize: p("MAX_3D_TEXTURE_SIZE"),
    maxArrayTextureLayers: p("MAX_ARRAY_TEXTURE_LAYERS"),
    maxCubeMapSize: p("MAX_CUBE_MAP_TEXTURE_SIZE"),
    maxRenderbufferSize: p("MAX_RENDERBUFFER_SIZE"),
    maxViewportDims: Array.from(p("MAX_VIEWPORT_DIMS")),
    maxSamples: p("MAX_SAMPLES"),
    maxDrawBuffers: p("MAX_DRAW_BUFFERS"),
    maxColorAttachments: p("MAX_COLOR_ATTACHMENTS"),
    maxTextureUnits: p("MAX_COMBINED_TEXTURE_IMAGE_UNITS"),
    maxFragmentTextureUnits: p("MAX_TEXTURE_IMAGE_UNITS"),
    maxVertexTextureUnits: p("MAX_VERTEX_TEXTURE_IMAGE_UNITS"),
    maxVertexUniformVectors: p("MAX_VERTEX_UNIFORM_VECTORS"),
    maxFragmentUniformVectors: p("MAX_FRAGMENT_UNIFORM_VECTORS"),
    maxVertexAttribs: p("MAX_VERTEX_ATTRIBS"),
    maxUniformBlockSize: p("MAX_UNIFORM_BLOCK_SIZE"),
    maxAnisotropy: aniso ? gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0,
    floatColorBuffer: exts.includes("EXT_color_buffer_float"),
    halfFloatColorBuffer: exts.includes("EXT_color_buffer_half_float"),
    floatLinear: exts.includes("OES_texture_float_linear"),
    floatBlend: exts.includes("EXT_float_blend"),
    compressed: exts.filter((e) => /compressed/.test(e)),
    multiview: exts.includes("OVR_multiview2"),
    parallelCompile: exts.includes("KHR_parallel_shader_compile"),
    extensions: exts,
    xrInNavigator: "xr" in navigator,
    xrPolicyOnBlankPage: policy && policy.allowsFeature ? policy.allowsFeature(xrFeature) : "no policy interface",
    userAgent: navigator.userAgent,
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemory: navigator.deviceMemory ?? null,
    audio: {
      ogg: document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"'),
      opus: document.createElement("audio").canPlayType('audio/ogg; codecs="opus"'),
      mp3: document.createElement("audio").canPlayType("audio/mpeg"),
      aac: document.createElement("audio").canPlayType('audio/mp4; codecs="mp4a.40.2"'),
      wav: document.createElement("audio").canPlayType("audio/wav"),
    },
  };
}, cfg.host.xrCheck);
await browser.close();

const record = { at: new Date().toISOString(), mt: mountainTime(), machine: machine(), browser: browserVersion(), caps };
const out = join(workDir(), "caps.json");
writeFileSync(out, JSON.stringify(record, null, 2) + "\n");

const c = caps;
console.log(`MEASURED ${record.mt} on ${record.machine.host} (${record.machine.cores} cores, ${record.machine.memoryGb} GB, ${record.machine.cpu}).`);
console.log(`Browser: ${record.browser.version} at ${record.browser.path}`);
if (!c.webgl2) {
  console.log("WebGL2: NOT AVAILABLE in this browser. " + (c.webgl1 ? "WebGL1 only." : "No WebGL at all."));
  process.exit(1);
}
console.log(`WebGL2: yes. ${c.version}. Drawn by: ${c.renderer} (${c.vendor}).`);
console.log(`Largest texture ${c.maxTextureSize}, 3D texture ${c.max3dTextureSize}, array layers ${c.maxArrayTextureLayers}, renderbuffer ${c.maxRenderbufferSize}, viewport ${c.maxViewportDims.join("x")}, samples ${c.maxSamples}.`);
console.log(`Texture units ${c.maxTextureUnits} (fragment ${c.maxFragmentTextureUnits}, vertex ${c.maxVertexTextureUnits}); uniform vectors vertex ${c.maxVertexUniformVectors}, fragment ${c.maxFragmentUniformVectors}; anisotropy ${c.maxAnisotropy}.`);
console.log(`Float targets: ${c.floatColorBuffer ? "yes" : "no"} (half ${c.halfFloatColorBuffer ? "yes" : "no"}, linear filter ${c.floatLinear ? "yes" : "no"}, blend ${c.floatBlend ? "yes" : "no"}). Compressed textures: ${c.compressed.length ? c.compressed.join(", ") : "none"}. Multiview: ${c.multiview ? "yes" : "no"}.`);
console.log(`WebXR object in this browser: ${c.xrInNavigator ? "yes" : "no"}. Sound it can decode: ${Object.entries(c.audio).map(([k, v]) => `${k} ${v || "no"}`).join(", ")}.`);
console.log(`Record: ${out}`);
