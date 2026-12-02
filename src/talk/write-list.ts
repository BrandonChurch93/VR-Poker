// Writes the trigger list for the manager: npx tsx src/talk/write-list.ts [file]
// The copy under out/work/talk/ is not committed (out/work/ is ignored).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { triggerListMarkdown } from "./list";

export const writeTriggerList = (file = "out/work/talk/trigger-list.md"): string => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, triggerListMarkdown());
  return file;
};

if (process.argv[1]?.endsWith("write-list.ts")) console.log(`trigger list written to ${writeTriggerList(process.argv[2])}`);
