// B3343 (2): THE SHIPPED SCRIPT HOLDS NO CHAT ADDRESS AND NO KIT FILE NAME.
//
// The page took in all of config/showcase.json, and with it two strings no code of the page reads: `manager.chat`
// (the address of a chat) and `repo.sharedRulesNote` (which names a file of the kit). Both rode in the script of
// the built folder, where anyone who opens the page's source reads them. The page now takes from the config only
// what it reads (vite.config.ts, pageConfig); config/showcase.json itself is unchanged.
//
// The row builds the page's script in memory with the build's own config (nothing is written, dist/ is not
// touched, so it stands beside the tests that read dist/) and counts each string in every file that comes out.
import fs from "node:fs";
import path from "node:path";
import { build } from "vite";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");
const WANTED_OUT = ["perplexity.ai/computer/tasks", "PERPLEXITY-FACTS"] as const;

const count = (text: string, word: string): number => text.split(word).length - 1;

describe("B3343 (2): the built script holds no chat address and no kit file name", () => {
  it("the config still holds both strings, so the row reads something that is there to leak", () => {
    const config = fs.readFileSync(path.join(ROOT, "config/showcase.json"), "utf8");
    for (const word of WANTED_OUT) expect(count(config, word), `config/showcase.json: ${word}`).toBeGreaterThan(0);
  });

  it("0 of each in every file the page's build makes", async () => {
    const made = await build({ root: ROOT, configFile: path.join(ROOT, "vite.config.ts"), logLevel: "silent", publicDir: false, build: { write: false } });
    const outputs = (Array.isArray(made) ? made : [made]).flatMap((one) => ("output" in one ? one.output : []));
    const texts = outputs.map((o) => ({ name: o.fileName, text: o.type === "chunk" ? o.code : typeof o.source === "string" ? o.source : Buffer.from(o.source).toString("latin1") }));
    expect(texts.some((t) => t.name.endsWith(".js") && t.text.length > 1_000_000), "the page's main script came out of the build").toBe(true);
    const found = texts.flatMap((t) => WANTED_OUT.map((word) => ({ file: t.name, word, times: count(t.text, word) }))).filter((row) => row.times > 0);
    console.info(`B3343 (2) MEASURED: ${texts.length} files from the build, ${texts.reduce((n, t) => n + t.text.length, 0)} characters; ${WANTED_OUT.map((word) => `${word}: ${texts.reduce((n, t) => n + count(t.text, word), 0)}`).join("; ")}`);
    expect(found).toEqual([]);
  }, 300_000);
});
