import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import Eleventy from "@11ty/eleventy";
import { chromium } from "playwright-core";

test("the sidebar and offline search open the same nested guide", async (t) => {
  const output = mkdtempSync(join(tmpdir(), "aceit-docs-offline-"));
  t.after(() => rmSync(output, { recursive: true, force: true }));

  const site = new Eleventy(undefined, output, {
    // Give the temporary output path precedence over the project's out/ setting.
    source: "cli",
    quietMode: true,
    config(config) {
      const guide = "docs/guides/packing-list.md";
      if (!existsSync(`src/pages/${guide}`)) {
        config.addTemplate(guide, readFileSync("src/examples/packing-list.md", "utf8"));
      }
    },
  });
  await site.init();
  assert.equal(resolve(site.outputDir), output);
  await site.write();

  const browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  const home = pathToFileURL(`${output}/index.html`).href;
  const guide = new URL("guides/packing-list/index.html", home).href;

  await page.goto(home);
  const sidebar = page.getByRole("navigation", { name: "Documentation", exact: true });
  await sidebar.getByRole("link", { name: "Packing list" }).click();
  assert.equal(page.url(), guide);
  assert.equal(await page.locator("h1").innerText(), "Packing list");

  await page.goto(home);
  await page.locator("[data-search-open]").click();
  await page.getByRole("searchbox").fill("Rain gear");
  await page.getByRole("link", { name: /Packing list › Rain gear/ }).click();
  assert.equal(page.url(), `${guide}#rain-gear`);
  assert.equal((await page.locator("h2:target").innerText()).trim(), "Rain gear");
});
