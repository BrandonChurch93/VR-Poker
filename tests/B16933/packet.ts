import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import type { Acceptance } from "../../src/sound/gesture-approval";

export const json = (p: string) => JSON.parse(readFileSync(p, "utf8"));
export const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");
export const base = "tests/B16933/private/";
export const delta = json(base + "delta.json");
export const grant: Acceptance = delta.receipt.proposals[0];
export const alias = grant.id + "." + grant.cut;
export const face = "public/faces/" + alias + ".json";
export const audio = "public/audio/manifest.json";
export const index = "public/faces/index.json";

// Never overlay a working tree. Only supply the inventory reader with its own inputs.
export function fixture() {
  const { item, voice, receipt, listenFirst, position } = delta;
  const { id, cut } = grant;
  assert.equal(id, "F1.42");
  assert.equal(sha(audio), receipt.inputs.manifest);
  assert.equal(sha(index), receipt.inputs.index);
  const catalog = json(audio), faces = json(index);
  assert.ok(!catalog.items[id] && !faces.rows[alias] && faces.rows[id].silent);
  assert.ok(!catalog.record.voice.some((v: Acceptance) => v.id === id));
  catalog.items[id] = item;
  catalog.record.voice.push(voice);
  catalog.record.voice.sort((a: Acceptance,b: Acceptance) => a.id.localeCompare(b.id,"en",{numeric:true}));
  catalog.listenFirst.splice(position, 0, listenFirst);
  faces.rows[alias] = delta.face;
  const root = mkdtempSync(join(tmpdir(), "private42-"));
  const close = () => rmSync(root, { recursive:true, force:true });
  try {
    const copy = (src: string, name: string, hash: string) => {
      assert.match(name, /^(?:[a-z0-9]+\/)+F1\.42[.a-z0-9]+$/);
      assert.equal(sha(src), hash);
      mkdirSync(dirname(join(root,name)), { recursive:true });
      copyFileSync(src, join(root,name));
    };
    const stem = "audio/voice/cuts/" + id;
    copy(stem+".wav",stem+".wav",cut);
    copy(stem+".json",stem+".json",receipt.inputs.selected[0].json);
    for (const [name,hash] of Object.entries<string>(receipt.output))
      if (name !== audio && name !== index) copy(base+name,name,hash);
    writeFileSync(join(root,audio),JSON.stringify(catalog));
    writeFileSync(join(root,index),JSON.stringify(faces));
    return { root, close, catalog };
  } catch (e) { close(); throw e; }
}
