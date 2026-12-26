import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Vite proxies the API to the local backend", async () => {
  const config = await readFile(new URL("../vite.config.js", import.meta.url), "utf8");
  assert.match(config, /["']\/api["']/);
  assert.match(config, /target:\s*["']http:\/\/localhost:5000["']/);
  assert.match(config, /changeOrigin:\s*true/);
});
