export default {
  test: {
    name: "unit",
    include: ["tests/B15816/reveal.test.ts"],
    testTimeout: 30_000,
    maxWorkers: 1,
    retry: 0,
  },
};
