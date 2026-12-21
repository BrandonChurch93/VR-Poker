// Standalone Node observer: no page build, setup script, assets or browser.
export default { test: { include: ["tests/B15799/felt.test.ts"], maxWorkers: 1, retry: 0, testTimeout: 145000 } };
