export default {
  test: {
    name: "unit",
    include: ["tests/B15870/camera.test.ts"],
    testTimeout: 15_000,
    maxWorkers: 1,
    retry: 0,
  },
};
