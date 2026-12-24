import test from "node:test";
import assert from "node:assert/strict";
import { validateNavigation } from "../lib/navigation.js";

function page(key, parent) {
  return { inputPath: `${key}.md`, data: { eleventyNavigation: { key, parent } } };
}

test("navigation supports forward references and rejects ambiguous or disconnected trees", () => {
  const guide = page("Install", "Guides");
  const parent = page("Guides");
  validateNavigation([guide, parent]);
  assert.throws(() => validateNavigation([parent, parent]), /duplicate navigation key/);
  assert.throws(() => validateNavigation([guide]), /missing navigation parent "Guides"/);
  assert.throws(() => validateNavigation([guide, page("Guides", "Install")]), /navigation cycle/);
});
