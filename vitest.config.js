import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    env: {
      NODE_ENV: "test",
      JWT_SECRET_KEY: "test-secret",
      EXPIRES_IN: "1h",
    },
  },
});
