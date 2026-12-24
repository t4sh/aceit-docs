import test from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import Eleventy from "@11ty/eleventy";
import { chromium } from "playwright-core";

test("open a nested page via the sidebar and offline search", async (t) => {
  const output = mkdtempSync(join(tmpdir(), "docs-offline-"));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  const site = new Eleventy(undefined, output, {
    source: "cli",
    quietMode: true,
    config(config) {
      config.addTemplate(
        "docs/check/reader.md",
        `---
title: Reader check
permalink: /check/reader/
eleventyNavigation:
  key: Reader check
---

## Offline result
`,
      );
    },
  });
  await site.write();
  const browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  const home = pathToFileURL(join(output, "index.html"));
  const guide = new URL("check/reader/index.html", home).href;
  await page.goto(home.href);
  await page
    .getByRole("navigation", { name: "Documentation", exact: true })
    .getByRole("link", { name: "Reader check" })
    .click();
  await page.waitForURL(guide);
  await page.goto(home.href);
  await page.locator("[data-search-open]").click();
  await page.getByRole("searchbox").fill("Offline result");
  await page.getByRole("link", { name: /Reader check › Offline result/ }).click();
  await page.waitForURL(guide + "#offline-result");
  await page.locator("h2:target").waitFor();
});
