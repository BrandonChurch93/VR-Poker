// B7713 Item 6(i): Dry match proof (no page, no browser) for src/world/lights.ts l.1638-1653.
import { readFileSync } from "node:fs";

const REPO = "/dev/shm/work_bfa3d3fa";
const src = readFileSync(`${REPO}/src/world/lights.ts`, "utf8");

export const OLD_GRADE = [
  "            const donnieCompExpr = isDonniePainted",
  "              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`",
  "              : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;",
].join("\n");

export const NEW_GRADE = [
  "            const donnieCompExpr = isDonniePainted",
  "              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`",
  '              : entry.man === "donnie"',
  "                ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.10, 1.75), vec3(1.0), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`",
  "                : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;",
].join("\n");

export const OLD_BLOCK = [
  "            const upExpr =",
  '              entry.man === "donnie"',
  '                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"',
  '                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";',
  '            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";',
  "            const capSnippet =",
  "              spec.capKnee > 0",
  "                ? `\\n  if (bsSkinMask > 0.001) {\\n    vec3 bsTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\\n    float bsY = dot(bsTot, vec3(0.2126, 0.7152, 0.0722));\\n    if (bsUp > 0.001 && bsY > ${spec.capStart.toFixed(4)}) {\\n      float bsEx = bsY - ${spec.capStart.toFixed(4)};\\n      float bsNew = ${spec.capStart.toFixed(4)} + (bsEx * ${spec.capKnee.toFixed(4)}) / (${spec.capKnee.toFixed(4)} + bsEx);\\n      float bsCapScale = mix(1.0, bsNew / max(bsY, 0.0001), bsUp * bsSkinMask);\\n      reflectedLight.directDiffuse *= bsCapScale;\\n      reflectedLight.indirectDiffuse *= bsCapScale;\\n    }\\n  }`",
  '                : "";',
  "            const donnieHandLift =",
  '              entry.man === "donnie"',
  "                ? `\\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\\n    reflectedLight.directDiffuse *= bsDonnieLScale;\\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`",
  '                : "";',
].join("\n");

export const NEW_BLOCK = [
  '            const upExpr = "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";',
  '            const bounceSide = "";',
  "            const capSnippet =",
  "              spec.capKnee > 0",
  "                ? `\\n  if (bsSkinMask > 0.001) {\\n    vec3 bsTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\\n    float bsY = dot(bsTot, vec3(0.2126, 0.7152, 0.0722));\\n    if (bsUp > 0.001 && bsY > ${spec.capStart.toFixed(4)}) {\\n      float bsEx = bsY - ${spec.capStart.toFixed(4)};\\n      float bsNew = ${spec.capStart.toFixed(4)} + (bsEx * ${spec.capKnee.toFixed(4)}) / (${spec.capKnee.toFixed(4)} + bsEx);\\n      float bsCapScale = mix(1.0, bsNew / max(bsY, 0.0001), bsUp * bsSkinMask);\\n      reflectedLight.directDiffuse *= bsCapScale;\\n      reflectedLight.indirectDiffuse *= bsCapScale;\\n    }\\n  }`",
  '                : "";',
  "            const donnieHandLift =",
  '              entry.man === "donnie"',
  "                ? `\\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`",
  '                : "";',
].join("\n");

function countOccurrences(haystack, needle) {
  let n = 0, pos = 0;
  while ((pos = haystack.indexOf(needle, pos)) !== -1) {
    n++;
    pos += needle.length;
  }
  return n;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const nGrade = countOccurrences(src, OLD_GRADE);
  const nBlock = countOccurrences(src, OLD_BLOCK);
  const lineGrade = src.slice(0, src.indexOf(OLD_GRADE)).split("\n").length;
  const lineBlock = src.slice(0, src.indexOf(OLD_BLOCK)).split("\n").length;
  console.log(`DRY_MATCH file=src/world/lights.ts oldGrade=${nGrade} (line ${lineGrade}) oldBlock=${nBlock} (line ${lineBlock})`);
  if (nGrade !== 1 || nBlock !== 1) process.exit(1);
}
