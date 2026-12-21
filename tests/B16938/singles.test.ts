import { expect, it } from "vitest";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { verifyGesture } from "../B16829/inventory";
import { json, sha } from "../B16933/packet";
import rows from "./diagnostic.json";

it.runIf(process.env.B16938_SINGLES === "1").each(rows)("diagnostic only $id", row => {
  const dir = "out/work/B16938-" + row.id;
  const capsule = json(join(dir,"capsule.json"));
  expect(capsule.inputs.selected).toEqual([row]);
  const root = mkdtempSync(join(tmpdir(),"single-"));
  try {
    const copy = (file: string, origin: string, expected: string) => {
      expect(file).toMatch(/^([a-z0-9]+\/)+[a-zA-Z0-9.]+$/);
      expect(sha(origin)).toBe(expected);
      mkdirSync(dirname(join(root,file)),{ recursive:true });
      copyFileSync(origin,join(root,file));
    };
    for (const [file,hash] of Object.entries<string>(capsule.output)) copy(file,join(dir,file),hash);
    for (const ext of ["wav","json"] as const) {
      const file = "audio/voice/cuts/" + row.id + "." + ext;
      copy(file,file,row[ext]);
    }
    expect(verifyGesture(root,capsule.proposals[0]).soundSha).toBe(row.wav);
  } finally { rmSync(root,{recursive:true,force:true}); }
});
