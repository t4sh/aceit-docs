import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

test("setup isolates examples, builds a minimal site and refuses to overwrite a project", (t) => {
  const root = mkdtempSync(join(tmpdir(), "aceit-setup-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const name = "River & Oak";
  const setup = (flag, path) => execFileSync("bash", ["setup.sh", name, flag, path], { stdio: "pipe" });
  assert.throws(() => setup("--typo", join(root, "invalid")), /Usage/);
  assert.ok(!existsSync(join(root, "invalid")));
  for (const mode of ["minimal", "showcase"]) {
    const project = join(root, mode);
    const read = (file) => readFileSync(join(project, file), "utf8");
    setup("--" + mode, project);
    assert.throws(() => setup("--showcase", project), /EEXIST/);
    assert.equal(JSON.parse(read("package.json")).aceitMode, mode);
    assert.equal(JSON.parse(read("package-lock.json")).packages[""].name, "river-oak");
    for (const path of [
      "src/pages/docs/guides",
      "src/pages/docs/release-notes.njk",
      "src/pages/releases/1.2.0.md",
      "src/examples",
      "src/assets/social-preview.png",
    ]) {
      assert.equal(existsSync(join(project, path)), mode === "showcase", path);
    }
    assert.ok(existsSync(join(project, "docs/agents/troubleshooting.md")));
    assert.ok(!existsSync(join(project, "out")));
    assert.ok(!existsSync(join(project, "node_modules")));
    execFileSync(process.execPath, ["scripts/sections.cjs"], { cwd: project });
    if (mode === "minimal") {
      symlinkSync(resolve("node_modules"), join(project, "node_modules"), "junction");
      execFileSync(process.execPath, ["./node_modules/@11ty/eleventy/cmd.cjs", "--quiet"], {
        cwd: project,
        env: { ...process.env, SITE_NAME: "", SITE_INDEXABLE: "false", TAILWIND_MODE: "" },
      });
      assert.ok(read("out/index.html").includes("River &amp; Oak"));
      const index = read("out/assets/search-index.js");
      assert.equal(
        JSON.parse(index.replace(/^window\.docsSearchIndex = /, "").replace(/;\s*$/, "")).length,
        1,
      );
      assert.ok(!read("out/index.html").includes("social-preview.png"));

      const add = (kind) =>
        execFileSync(process.execPath, ["scripts/add-collection.cjs", kind], { cwd: project, stdio: "pipe" });
      assert.throws(() => add("../bad"), /Choose a collection/);
      for (const kind of ["posts", "projects", "team", "products", "testimonials", "releases"]) add(kind);
      execFileSync(process.execPath, ["scripts/cms.cjs", "--demo"], { cwd: project });
      const admin = read("out-cms/admin/index.html");
      for (const kind of ["posts", "projects", "team", "products", "testimonials", "releases"]) {
        assert.ok(admin.includes('"folder": "src/pages/' + kind + '"'), kind);
      }
      assert.ok(!existsSync(join(project, "out/admin")));
      assert.ok(!read("out/index.html").includes("@sveltia/cms"));
      const post = join(project, "src/pages/posts/field-test.md");
      writeFileSync(
        post,
        `---
title: Trail test
description: Walking the north bank
author: Amina
date: "2026-06-24"
---
A second route with **two bridges**.
`,
      );
      assert.throws(() => add("posts"), /already exists/);
      execFileSync(process.execPath, ["./node_modules/@11ty/eleventy/cmd.cjs", "--quiet"], {
        cwd: project,
        env: { ...process.env, ELEVENTY_PATH_PREFIX: "" },
      });
      const listing = read("out/posts/index.html");
      assert.ok(
        listing.includes("Trail test") && listing.indexOf("Trail test") < listing.indexOf("Mapping a trail"),
      );
      assert.ok(!listing.includes("code-blocks.js"));
      assert.ok(read("out/release-notes/index.html").includes("timeline.css"));
      assert.ok(!listing.includes("River walk"));
      const detail = read("out/posts/field-test/index.html");
      assert.ok(detail.includes("<strong>two bridges</strong>"));
      assert.ok(detail.includes("Amina · 24 June 2026"));
      assert.ok(read("out/assets/search-index.js").includes("/posts/field-test/"));
      assert.ok(read("out/release-notes/index.html").includes('id="version-1-0-added"'));
      assert.ok(
        read("out/index.html").includes('href="./posts/"') ||
          read("out/index.html").includes('href="posts/"'),
      );
      const validPost = read("src/pages/posts/field-test.md");
      writeFileSync(post, validPost.replace('"2026-06-24"', "2026-02-29"));
      assert.throws(
        () =>
          execFileSync(process.execPath, ["./node_modules/@11ty/eleventy/cmd.cjs", "--quiet"], {
            cwd: project,
            stdio: "pipe",
          }),
        (error) => {
          const log = String(error.stdout) + String(error.stderr);
          return log.includes("field-test.md") && /2026-02-29|date must/.test(log);
        },
        "An invalid unquoted date must not roll over into March",
      );
      writeFileSync(post, validPost);
      writeFileSync(
        join(project, "src/pages/docs/invalid.njk"),
        `---
title: Bad macro
permalink: /invalid/
---
{% import "macros/timeline.njk" as timeline %}
{% call timeline.entry("release", "v1", "2025-02-29", "29 Feb", "Update") %}Text{% endcall %}`,
      );
      assert.throws(
        () =>
          execFileSync(process.execPath, ["./node_modules/@11ty/eleventy/cmd.cjs", "--quiet"], {
            cwd: project,
            stdio: "pipe",
          }),
        (error) => (String(error.stdout) + String(error.stderr)).includes("timeline-entry.date"),
      );
      writeFileSync(join(project, "docs/agents/sections.md"), "stale");
      assert.throws(
        () => execFileSync(process.execPath, ["scripts/sections.cjs"], { cwd: project, stdio: "pipe" }),
        /Stale .*sections.md/,
      );
    }
  }
});
