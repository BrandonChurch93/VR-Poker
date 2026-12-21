export default {
  test: {
    name: "unit", include: ["tests/B15922/wall.test.ts"],
    testTimeout: 40_000, maxWorkers: 1, retry: 0,
  },
};
