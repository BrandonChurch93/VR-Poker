export default {
  test: {
    name: "unit",
    include: ["tests/B15878/brush.test.ts"],
    testTimeout: 25_000,
    maxWorkers: 1,
    retry: 0,
  },
};
