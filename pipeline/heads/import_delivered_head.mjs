#!/usr/bin/env node
/**
 * Step 6: Single-command delivered-head pipeline for Sal, Vince, and Donnie.
 *
 * Takes a delivered head-only or whole-body file (.glb, .gltf, .obj, .ply, .fbx)
 * of any scale, axis, or topology with one or several colour textures, and produces
 * tested film + rough head GLBs in a scratch folder off public/, a JSON metrics/test
 * report, and a 2-row proof sheet (rest front/side/3-quarter beside copies of that
 * man's approved F and P pictures; plus rest, smile, laugh, scowl).
 *
 * Usage:
 *   node pipeline/heads/import_delivered_head.mjs \
 *     --man sal|vince|donnie \
 *     --in <delivered_file.glb> \
 *     --out <scratch_dir_off_public> \
 *     [--samples 16] [--bake-size 1536]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "..", "..");
const BLENDER = path.join(REPO, ".tools", "blender", "blender");
const WRAP_SCRIPT = path.join(REPO, "pipeline", "heads", "sal", "wrap_head_to_target.py");
const PROOF_SCRIPT = path.join(REPO, "pipeline", "heads", "render_delivered_proof.py");
const PRESETS_JSON = path.join(REPO, "pipeline", "blender", "sal", "sal.json");

const MAN_REFS = {
  sal: {
    f: "VR Poker - R4 F1 - 2400x1792.png",
    p: "VR Poker - R4 P1 - 2400x1792.png",
  },
  vince: {
    f: "VR Poker - R4 F2 - 2400x1792.png",
    p: "VR Poker - R4 P2 - 2400x1792.png",
  },
  donnie: {
    f: "VR Poker - R4 F3 - 2400x1792.png",
    p: "VR Poker - R4 P3 - 2400x1792.png",
  },
};

const SUPPORTED_EXTS = new Set([".glb", ".gltf", ".obj", ".ply", ".fbx"]);
const MAX_GLB_BYTES = 10 * 1024 * 1024;
const PUBLIC_MAX_GLB_BYTES = Math.floor(9.5 * 1024 * 1024);

function fail(msg) {
  console.error(`Cannot take this input: ${msg}`);
  process.exit(2);
}

function parseArgs(argv) {
  const args = { samples: 16, bakeSize: 1536 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--man") args.man = (argv[++i] || "").toLowerCase();
    else if (k === "--in") args.inFile = argv[++i];
    else if (k === "--out") args.outDir = argv[++i];
    else if (k === "--samples") args.samples = Number(argv[++i]);
    else if (k === "--bake-size") args.bakeSize = Number(argv[++i]);
    else if (k === "--help" || k === "-h") {
      console.log(
        "Usage: node pipeline/heads/import_delivered_head.mjs --man sal|vince|donnie --in <file> --out <scratch_dir> [--samples 16] [--bake-size 1536]\n" +
          "Accepts: .glb, .gltf, .obj, .ply, .fbx (head-only, bust, or whole-body; any scale/axis/topology; 1 or more textures).\n" +
          "Rejects: unsupported formats, missing/empty files, point clouds (0 faces), <100 verts, flat/NaN meshes, or --out inside public/."
      );
      process.exit(0);
    } else {
      fail(`unknown option '${k}'`);
    }
  }
  if (!args.man || !MAN_REFS[args.man]) {
    fail(`--man must be one of: sal, vince, donnie (got '${args.man || ""}')`);
  }
  if (!args.inFile) fail("missing --in <delivered_file>");
  if (!args.outDir) fail("missing --out <scratch_dir>");
  const inAbs = path.resolve(args.inFile);
  if (!fs.existsSync(inAbs) || !fs.statSync(inAbs).isFile()) {
    fail(`input file does not exist: ${inAbs}`);
  }
  const ext = path.extname(inAbs).toLowerCase();
  if (!SUPPORTED_EXTS.has(ext)) {
    fail(`unsupported format '${ext}'; supported formats are ${[...SUPPORTED_EXTS].join(", ")}`);
  }
  const outAbs = path.resolve(args.outDir);
  const publicDir = path.join(REPO, "public");
  if (outAbs === publicDir || outAbs.startsWith(publicDir + path.sep)) {
    fail(`--out must be a scratch folder off public/ (got ${outAbs})`);
  }
  return { ...args, inAbs, outAbs };
}

function readGlbJson(glbPath) {
  const buf = fs.readFileSync(glbPath);
  if (buf.length < 20 || buf.toString("ascii", 0, 4) !== "glTF") {
    throw new Error(`Not a valid GLB file: ${glbPath}`);
  }
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
}

function verifyHeadGlb(glbPath, expectedMinShapes) {
  const bytes = fs.statSync(glbPath).size;
  const gltf = readGlbJson(glbPath);
  const headMesh = (gltf.meshes || []).find((m) => m.name === "head") || (gltf.meshes || [])[0];
  const targetNames = headMesh?.extras?.targetNames || [];
  const prim0 = headMesh?.primitives?.[0] || {};
  const hasUv = Boolean(prim0.attributes?.TEXCOORD_0 !== undefined);
  const posAcc = gltf.accessors?.[prim0.attributes?.POSITION];
  const pointCount = posAcc?.count || 0;
  const checks = {
    bytes,
    mb: Number((bytes / (1024 * 1024)).toFixed(2)),
    under_10mb: bytes <= MAX_GLB_BYTES,
    under_9_5mb_public_cap: bytes <= PUBLIC_MAX_GLB_BYTES,
    point_count: pointCount,
    has_uv: hasUv,
    shape_count: targetNames.length,
    shapes_ok: targetNames.length >= expectedMinShapes,
  };
  checks.pass = checks.under_9_5mb_public_cap && checks.has_uv && checks.shapes_ok && checks.point_count > 0;
  return checks;
}

function runBlender(script, scriptArgs) {
  try {
    return execFileSync(
      BLENDER,
      ["--background", "--factory-startup", "--python-exit-code", "1", "--python", script, "--", ...scriptArgs],
      {
        cwd: REPO,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }
    );
  } catch (err) {
    const stderr = (err.stderr || "").toString();
    const rej = stderr
      .split("\n")
      .find((l) => l.includes("WRAP_REJECTED:"));
    if (rej) {
      console.error(rej.trim());
      process.exit(2);
    }
    throw new Error(`Blender failed (${script}):\n${stderr}\n${(err.stdout || "").toString()}`);
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(opts.outAbs, { recursive: true });

  const filmSrc = path.join(REPO, "public", "models", "sal", "sal-head.film.glb");
  const roughSrc = path.join(REPO, "public", "models", "sal", "sal-head.rough.glb");
  if (!fs.existsSync(filmSrc) || !fs.existsSync(roughSrc)) {
    fail(`missing source head rig templates at ${filmSrc} / ${roughSrc}`);
  }

  const filmOut = path.join(opts.outAbs, `${opts.man}-head.film.glb`);
  const roughOut = path.join(opts.outAbs, `${opts.man}-head.rough.glb`);
  const filmRepPath = path.join(opts.outAbs, "film_wrap_report.json");
  const roughRepPath = path.join(opts.outAbs, "rough_wrap_report.json");

  console.log(`[1/4] Wrapping film head for ${opts.man} from ${opts.inAbs} ...`);
  runBlender(WRAP_SCRIPT, [
    "--source", filmSrc,
    "--target", opts.inAbs,
    "--out", filmOut,
    "--report", filmRepPath,
    "--bake-size", String(opts.bakeSize),
  ]);

  console.log(`[2/4] Wrapping rough head for ${opts.man} ...`);
  runBlender(WRAP_SCRIPT, [
    "--source", roughSrc,
    "--target", opts.inAbs,
    "--out", roughOut,
    "--report", roughRepPath,
    "--bake-size", "512",
  ]);

  console.log(`[3/4] Running head contract checks ...`);
  const filmCheck = verifyHeadGlb(filmOut, 68);
  const roughCheck = verifyHeadGlb(roughOut, 53);
  const roughSmaller = roughCheck.bytes < filmCheck.bytes;
  const allPass = filmCheck.pass && roughCheck.pass && roughSmaller;

  // Stage read-only copies of approved references into outAbs/_ref_copies (never pass references/approved/ to Blender)
  const stageDir = path.join(opts.outAbs, "_stage");
  fs.mkdirSync(stageDir, { recursive: true });
  const refF = path.join(stageDir, "ref_f.png");
  const refP = path.join(stageDir, "ref_p.png");
  fs.copyFileSync(path.join(REPO, "references", "approved", MAN_REFS[opts.man].f), refF);
  fs.copyFileSync(path.join(REPO, "references", "approved", MAN_REFS[opts.man].p), refP);

  const proofSheet = path.join(opts.outAbs, `${opts.man}_proof_sheet.png`);
  const rawDir = path.join(stageDir, "renders");
  console.log(`[4/4] Rendering proof sheet (${opts.samples} spp) to ${proofSheet} ...`);
  runBlender(PROOF_SCRIPT, [
    "--glb", filmOut,
    "--man", opts.man,
    "--presets", PRESETS_JSON,
    "--tmp-dir", rawDir,
    "--samples", String(opts.samples),
  ]);

  const composePy = `
import os, sys
from PIL import Image, ImageDraw, ImageFont
ref_f, ref_p, raw_dir, out_sheet, size_line = sys.argv[1:6]
def fit_cover(im, w, h):
    im = im.convert("RGB")
    s = max(w / im.width, h / im.height)
    nw, nh = max(1, int(round(im.width * s))), max(1, int(round(im.height * s)))
    r = im.resize((nw, nh), Image.LANCZOS)
    return r.crop(((nw - w) // 2, (nh - h) // 2, (nw + w) // 2, (nh + h) // 2))
rf = Image.open(ref_f).convert("RGB"); fw, fh = rf.size
rp = Image.open(ref_p).convert("RGB"); pw, ph = rp.size
f_rest = rf.crop((int(fw * 0.065), int(fh * 0.015), int(fw * 0.405), int(fh * 0.445)))
p_side = rp.crop((int(pw * 0.425), int(ph * 0.080), int(pw * 0.635), int(ph * 0.320)))
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
except Exception:
    font = ImageFont.load_default()
    font_sm = font
tw, th, pad, hdr, ftr = 290, 306, 12, 26, 26
row1 = [
    ("Target Front", f_rest),
    ("Rest Front", Image.open(os.path.join(raw_dir, "front_rest.png"))),
    ("Target Side", p_side),
    ("Rest Side", Image.open(os.path.join(raw_dir, "side_rest.png"))),
    ("Rest 3/4", Image.open(os.path.join(raw_dir, "q3_rest.png"))),
]
row2 = [
    ("Rest", Image.open(os.path.join(raw_dir, "front_rest.png"))),
    ("Smile", Image.open(os.path.join(raw_dir, "front_smile.png"))),
    ("Laugh", Image.open(os.path.join(raw_dir, "front_laugh.png"))),
    ("Scowl", Image.open(os.path.join(raw_dir, "front_scowl.png"))),
]
W, H = 5 * tw + 6 * pad, 2 * (th + hdr) + 3 * pad + ftr
canvas = Image.new("RGB", (W, H), (242, 242, 242))
draw = ImageDraw.Draw(canvas)
for i, (lbl, im) in enumerate(row1):
    x = pad + i * (tw + pad)
    draw.text((x + 4, pad), lbl, fill=(25, 25, 25), font=font)
    canvas.paste(fit_cover(im, tw, th), (x, pad + hdr))
y2 = 2 * pad + th + hdr
for i, (lbl, im) in enumerate(row2):
    x = pad + i * (tw + pad)
    draw.text((x + 4, y2), lbl, fill=(25, 25, 25), font=font)
    canvas.paste(fit_cover(im, tw, th), (x, y2 + hdr))
draw.text((pad + 4, H - ftr), size_line, fill=(50, 50, 50), font=font_sm)
canvas.save(out_sheet, optimize=True)
`;
  const sizeLine = `${opts.man}: film ${filmCheck.mb.toFixed(2)} MB (${filmCheck.shape_count} shapes, ${filmCheck.point_count} verts) | rough ${roughCheck.mb.toFixed(2)} MB (${roughCheck.shape_count} shapes, ${roughCheck.point_count} verts) | public cap 9.50 MB`;
  execFileSync("python3", ["-c", composePy, refF, refP, rawDir, proofSheet, sizeLine], {
    cwd: REPO,
    stdio: "inherit",
  });

  const filmWrap = JSON.parse(fs.readFileSync(filmRepPath, "utf8"));
  const roughWrap = JSON.parse(fs.readFileSync(roughRepPath, "utf8"));
  const summary = {
    man: opts.man,
    input: opts.inAbs,
    out_dir: opts.outAbs,
    film_glb: filmOut,
    rough_glb: roughOut,
    proof_sheet: proofSheet,
    contract_pass: allPass,
    rough_smaller_than_film: roughSmaller,
    film_check: filmCheck,
    rough_check: roughCheck,
    step5_numbers: {
      target_body_kind: filmWrap.target_body_kind,
      axis_canonicalization: filmWrap.axis_canonicalization,
      target_material_count: filmWrap.target_material_count,
      surface_dist_mean_mm: filmWrap.surface_dist_mean_mm,
      surface_dist_p95_mm: filmWrap.surface_dist_p95_mm,
      mouth_gap_delta_mm: filmWrap.mouth_gap_delta_mm,
      lid_eye_offset_mm: filmWrap.lid_eye_offset_mm,
      jaw_neck_roughness_mm: filmWrap.jaw_neck_roughness_mm,
      target_had_color: filmWrap.target_had_color,
      film_bytes: filmCheck.bytes,
      rough_bytes: roughCheck.bytes,
      rough_surface_dist_mean_mm: roughWrap.surface_dist_mean_mm,
    },
  };
  const summaryPath = path.join(opts.outAbs, "report.json");
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
  console.log("IMPORT_SUMMARY", JSON.stringify(summary.step5_numbers));
  if (!allPass) {
    console.error("CONTRACT_CHECK_FAILED", JSON.stringify({ filmCheck, roughCheck, roughSmaller }));
    process.exit(1);
  }
}

main();
