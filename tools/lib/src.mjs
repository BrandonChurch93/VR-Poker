// Reads a module of the game's own code (src/, TypeScript) from a command of tools/, so that a number of the
// game is imported and never copied. Under node the files go through tsx; where TypeScript is read already (vitest) they are read as they are.
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let registered = false;

/** The module at src/<...parts>, e.g. fromSrc("sound", "tuning.ts"). */
export const fromSrc = async (...parts) => {
  const file = join(root, "src", ...parts);
  // Inside a vitest worker TypeScript is read already, and tsx is not asked for. (A command that a test
  // starts is plain node again, whatever its environment says.)
  if (globalThis.__vitest_worker__) return import(/* @vite-ignore */ file);
  if (!registered) {
    const { register } = await import("tsx/esm/api");
    register();
    registered = true;
  }
  return import(pathToFileURL(file).href);
};
