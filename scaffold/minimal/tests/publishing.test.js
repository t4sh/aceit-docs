import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("the homepage is in the sidebar, search index and public sitemap", (t) => {
  const output = mkdtempSync(join(tmpdir(), "docs-publishing-"));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  execFileSync(process.execPath, ["./node_modules/@11ty/eleventy/cmd.cjs", "--quiet", "--output=" + output], {
    env: { ...process.env, SITE_BASE_URL: "https://example.com/manual/" },
  });
  const read = (file) => readFileSync(join(output, file), "utf8");
  const home = read("index.html");
  assert.ok(home.includes('rel="canonical" href="https://example.com/manual/"'));
  assert.match(home, /<nav aria-label="Documentation">[\s\S]*?aria-current="page"/);
  assert.ok(read("sitemap.xml").includes("<loc>https://example.com/manual/</loc>"));
  const pages = JSON.parse(
    read("assets/search-index.js").split(" = ").slice(1).join(" = ").replace(/;\s*$/, ""),
  );
  assert.ok(pages.some((entry) => entry.url === "/"));
});
