// No page plugins or application build. Match the unit timeout; one worker/file.
export default {
  test: {
    name: "unit",
    include: ["tests/B15796/welcome.test.ts"],
    testTimeout: 30_000,
    maxWorkers: 1,
    retry: 0,
  },
};
