import base from "../../vite.config.ts";

export default {
  ...base,
  test: { ...base.test, setupFiles: ["tests/responses-matrix/observe.mjs"] },
};
