import { execFileSync } from "node:child_process";
import { defineConfig } from "vitest/config";

// Test the one-file candidate without making it part of this branch.
const pin = "6a1096d58dc2d6919235ed905652f27f28518278";
export default defineConfig({
  test: { include: ["tests/B17011/interrupt.test.ts"] },
  plugins: [{
    name:"candidate-hears", enforce:"pre",
    load(id) {
      if (!id.endsWith("/src/shop/hears.ts")) return;
      console.log("CANDIDATE",pin);
      return execFileSync("git",["-c","gc.auto=0","-c","maintenance.auto=false","show",pin+":src/shop/hears.ts"],
        {encoding:"utf8",env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
    },
  }],
});
