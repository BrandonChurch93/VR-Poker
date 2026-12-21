export default {
  test: {
    name: "unit",
    include: ["tests/B15826/window.test.ts"],
    testTimeout: 29_000,
    maxWorkers: 1,
    retry: 0,
  },
};
