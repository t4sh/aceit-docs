import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

test("documented npm commands exist in package.json", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  const pages = readdirSync("src/pages/docs", { recursive: true })
    .filter((file) => file.endsWith(".md"))
    .map((file) => `src/pages/docs/${file}`);
  for (const file of [
    "README.md",
    "AGENTS.md",
    "docs/agents/troubleshooting.md",
    "docs/agents/extensions.md",
    "docs/agents/collections.md",
    "docs/agents/sections.md",
    ...pages,
  ]) {
    const doc = readFileSync(file, "utf8");
    for (const match of doc.matchAll(/\bnpm\s+(?:run\s+([\w:.-]+)|(test)\b)/g)) {
      const name = match[1] || match[2];
      assert.ok(Object.hasOwn(scripts, name), `${file}: missing npm script "${name}"`);
    }
  }
});
